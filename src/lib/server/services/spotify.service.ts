import "server-only";
import axios from "axios";
import type { SpotifySongs } from "@/types";
import {
  getServerSpotifyEnv,
  resolveAuthorizedPlaylist,
  ServerConfigError,
} from "@/lib/server/env";
import {
  normalizeSpotifyTrack,
  upstreamAddItemsResponseSchema,
  upstreamPlaylistItemsResponseSchema,
  upstreamSearchResponseSchema,
  upstreamTokenResponseSchema,
} from "@/lib/validation/spotify.schema";

const UPSTREAM_TIMEOUT_MS = 8000;
const MAX_READ_RESPONSE_BYTES = 262_144;
const MAX_TOKEN_RESPONSE_BYTES = 16_384;
const MAX_REQUEST_BYTES = 16_384;
const TOKEN_EXPIRY_SAFETY_MARGIN_MS = 30_000;

interface CachedToken {
  value: string;
  expiresAt: number | null;
}

let cachedToken: CachedToken | null = null;
let inFlightTokenPromise: Promise<string> | null = null;

export class SpotifyServiceError extends Error {
  readonly status: number;
  readonly retryAfterSeconds?: number;

  constructor(message: string, status: number, retryAfterSeconds?: number) {
    super(message);
    this.name = "SpotifyServiceError";
    this.status = status;
    this.retryAfterSeconds = retryAfterSeconds;
  }
}

function parseRetryAfter(rawHeader: unknown): number | undefined {
  if (typeof rawHeader !== "string" && typeof rawHeader !== "number") {
    return undefined;
  }
  const parsed = Number(rawHeader);
  if (!Number.isFinite(parsed) || parsed <= 0) {
    return undefined;
  }
  return Math.min(300, Math.ceil(parsed));
}

function mapSpotifyAxiosError(
  err: unknown,
  phase: "token" | "api"
): SpotifyServiceError {
  if (err instanceof SpotifyServiceError) return err;
  if (err instanceof ServerConfigError) {
    return new SpotifyServiceError("Configuración de Spotify no disponible.", 503);
  }
  if (axios.isAxiosError(err)) {
    if (err.code === "ECONNABORTED" || err.code === "ETIMEDOUT") {
      return new SpotifyServiceError(
        "Tiempo de espera agotado al conectar con Spotify.",
        504
      );
    }
    const status = err.response?.status;
    if (phase === "token") {
      return new SpotifyServiceError(
        "Servicio de autorización de Spotify no disponible.",
        status && status >= 500 ? 502 : 503
      );
    }
    if (status === 400) {
      return new SpotifyServiceError("Solicitud inválida para Spotify.", 400);
    }
    if (status === 401) {
      return new SpotifyServiceError(
        "La autorización de Spotify expiró o es inválida.",
        401
      );
    }
    if (status === 403) {
      return new SpotifyServiceError(
        "Spotify rechazó los permisos para esta playlist.",
        403
      );
    }
    if (status === 404) {
      return new SpotifyServiceError("Playlist o recurso no encontrado en Spotify.", 404);
    }
    if (status === 429) {
      const retryAfter = parseRetryAfter(err.response?.headers?.["retry-after"]);
      return new SpotifyServiceError(
        "Límite de solicitudes de Spotify alcanzado. Intenta nuevamente más tarde.",
        429,
        retryAfter
      );
    }
    if (status && status >= 500) {
      return new SpotifyServiceError("Error en el servicio externo de Spotify.", 502);
    }
    return new SpotifyServiceError("No fue posible conectar con Spotify.", 503);
  }
  return new SpotifyServiceError("Error interno al procesar Spotify.", 502);
}

async function fetchFreshAccessToken(): Promise<string> {
  const { spotifyTokenEndpoint, spotifyTokenApiKey } = getServerSpotifyEnv();
  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (spotifyTokenApiKey) {
    headers["x-api-key"] = spotifyTokenApiKey;
  }

  let responseData: unknown;
  try {
    const response = await axios.get(spotifyTokenEndpoint, {
      headers,
      timeout: UPSTREAM_TIMEOUT_MS,
      maxRedirects: 0,
      maxContentLength: MAX_TOKEN_RESPONSE_BYTES,
    });
    responseData = response.data;
  } catch (err) {
    throw mapSpotifyAxiosError(err, "token");
  }

  const parsed = upstreamTokenResponseSchema.safeParse(responseData);
  if (!parsed.success) {
    throw new SpotifyServiceError(
      "Respuesta inválida del proveedor de autorización de Spotify.",
      502
    );
  }

  const token = parsed.data.accessToken ?? parsed.data.access_token;
  if (!token) {
    throw new SpotifyServiceError(
      "Token de acceso ausente en respuesta del proveedor.",
      502
    );
  }

  const expiresInSec = parsed.data.expiresIn ?? parsed.data.expires_in;
  if (typeof expiresInSec === "number" && expiresInSec > 0) {
    cachedToken = {
      value: token,
      expiresAt: Date.now() + expiresInSec * 1000,
    };
  } else {
    // No inventar duración cuando el proveedor no la comunica
    cachedToken = null;
  }

  return token;
}

export async function getSpotifyAccessToken(): Promise<string> {
  if (
    cachedToken &&
    cachedToken.expiresAt !== null &&
    cachedToken.expiresAt - TOKEN_EXPIRY_SAFETY_MARGIN_MS > Date.now()
  ) {
    return cachedToken.value;
  }

  if (inFlightTokenPromise) {
    return inFlightTokenPromise;
  }

  inFlightTokenPromise = fetchFreshAccessToken().finally(() => {
    inFlightTokenPromise = null;
  });

  return inFlightTokenPromise;
}

async function executeReadWithToken<T>(
  operation: (token: string, apiBaseUrl: string) => Promise<T>
): Promise<T> {
  const { spotifyApiBaseUrl } = getServerSpotifyEnv();
  const hadCached = Boolean(cachedToken);
  const token = await getSpotifyAccessToken();

  try {
    return await operation(token, spotifyApiBaseUrl);
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401 && hadCached) {
      cachedToken = null;
      const refreshedToken = await getSpotifyAccessToken();
      try {
        return await operation(refreshedToken, spotifyApiBaseUrl);
      } catch (retryErr) {
        throw mapSpotifyAxiosError(retryErr, "api");
      }
    }
    throw mapSpotifyAxiosError(err, "api");
  }
}

export async function searchSpotifyTracks(params: {
  q: string;
  limit: number;
  offset: number;
}): Promise<SpotifySongs[]> {
  return executeReadWithToken(async (token, apiBaseUrl) => {
    const response = await axios.get(`${apiBaseUrl}/search`, {
      params: {
        q: params.q,
        type: "track",
        limit: params.limit,
        offset: params.offset,
      },
      headers: {
        Authorization: `Bearer ${token}`,
        Accept: "application/json",
      },
      timeout: UPSTREAM_TIMEOUT_MS,
      maxRedirects: 0,
      maxContentLength: MAX_READ_RESPONSE_BYTES,
    });

    const parsed = upstreamSearchResponseSchema.safeParse(response.data);
    if (!parsed.success) {
      throw new SpotifyServiceError(
        "Respuesta de búsqueda de Spotify malformada.",
        502
      );
    }

    const rawItems = parsed.data.tracks?.items ?? [];
    const normalized: SpotifySongs[] = [];
    for (const rawItem of rawItems) {
      const song = normalizeSpotifyTrack(rawItem);
      if (song) normalized.push(song);
    }
    return normalized;
  });
}

export async function getAuthorizedPlaylistTracks(params: {
  event: string;
  limit: number;
  offset: number;
}): Promise<SpotifySongs[]> {
  let authorized: ReturnType<typeof resolveAuthorizedPlaylist>;
  try {
    authorized = resolveAuthorizedPlaylist(params.event);
  } catch (err) {
    throw mapSpotifyAxiosError(err, "api");
  }

  if (!authorized || !authorized.allowRead) {
    throw new SpotifyServiceError("Evento o playlist no autorizado.", 403);
  }

  const playlistId = authorized.playlistId;

  return executeReadWithToken(async (token, apiBaseUrl) => {
    const response = await axios.get(
      `${apiBaseUrl}/playlists/${encodeURIComponent(playlistId)}/items`,
      {
        params: {
          limit: params.limit,
          offset: params.offset,
        },
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        timeout: UPSTREAM_TIMEOUT_MS,
        maxRedirects: 0,
        maxContentLength: MAX_READ_RESPONSE_BYTES,
      }
    );

    const parsed = upstreamPlaylistItemsResponseSchema.safeParse(response.data);
    if (!parsed.success) {
      throw new SpotifyServiceError(
        "Respuesta de playlist de Spotify malformada.",
        502
      );
    }

    const songs: SpotifySongs[] = [];
    for (const entry of parsed.data.items) {
      if (typeof entry !== "object" || entry === null) continue;
      const record = entry as { item?: unknown; track?: unknown };
      // Spotify Web API Feb 2026 usa `item`; se soporta `track` como fallback estructural en la normalización
      const rawTrack = record.item ?? record.track;
      const song = normalizeSpotifyTrack(rawTrack);
      if (song) songs.push(song);
    }
    return songs;
  });
}

export async function addTrackToAuthorizedPlaylist(params: {
  event: string;
  songId: string;
}): Promise<{ snapshotId: string | null }> {
  let authorized: ReturnType<typeof resolveAuthorizedPlaylist>;
  let spotifyApiBaseUrl: string;
  try {
    const env = getServerSpotifyEnv();
    spotifyApiBaseUrl = env.spotifyApiBaseUrl;
    authorized = resolveAuthorizedPlaylist(params.event);
  } catch (err) {
    throw mapSpotifyAxiosError(err, "api");
  }

  if (!authorized || !authorized.allowWrite) {
    throw new SpotifyServiceError(
      "Operación no autorizada para este evento.",
      403
    );
  }

  const token = await getSpotifyAccessToken();

  try {
    // Sin reintentos automáticos en POST para evitar inserciones duplicadas
    const response = await axios.post(
      `${spotifyApiBaseUrl}/playlists/${encodeURIComponent(authorized.playlistId)}/items`,
      { uris: [`spotify:track:${params.songId}`] },
      {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
          Accept: "application/json",
        },
        timeout: UPSTREAM_TIMEOUT_MS,
        maxRedirects: 0,
        maxContentLength: MAX_TOKEN_RESPONSE_BYTES,
        maxBodyLength: MAX_REQUEST_BYTES,
      }
    );

    const parsed = upstreamAddItemsResponseSchema.safeParse(response.data ?? {});
    return {
      snapshotId: parsed.success ? (parsed.data.snapshot_id ?? null) : null,
    };
  } catch (err) {
    if (axios.isAxiosError(err) && err.response?.status === 401) {
      cachedToken = null;
    }
    throw mapSpotifyAxiosError(err, "api");
  }
}

export function resetSpotifyServiceForTests(): void {
  cachedToken = null;
  inFlightTokenPromise = null;
}
