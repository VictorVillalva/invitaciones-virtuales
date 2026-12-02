import "server-only";

export interface ServerRsvpEnv {
  backendUrl: string;
  tokenAccessApi: string;
}

export interface AuthorizedSpotifyPlaylist {
  playlistId: string;
  allowRead: boolean;
  allowWrite: boolean;
}

export interface ServerSpotifyEnv {
  spotifyTokenEndpoint: string;
  spotifyApiBaseUrl: string;
  spotifyTokenApiKey?: string;
  eventPlaylists: Record<string, AuthorizedSpotifyPlaylist>;
}

export class ServerConfigError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ServerConfigError";
  }
}

const LOCAL_HOSTS = new Set(["127.0.0.1", "localhost", "::1"]);

function isLocalHttpAllowed(parsedUrl: URL): boolean {
  if (parsedUrl.protocol !== "http:") return false;
  const isLocalHost = LOCAL_HOSTS.has(parsedUrl.hostname);
  if (!isLocalHost) return false;
  if (process.env.NODE_ENV !== "production") return true;
  return process.env.ALLOW_LOCAL_HTTP_UPSTREAM === "true";
}

export function getServerRsvpEnv(): ServerRsvpEnv {
  const rawBackendUrl = process.env.BACKEND_URL?.trim();
  const tokenAccessApi = process.env.TOKEN_ACCESS_API?.trim();

  if (!rawBackendUrl) {
    throw new ServerConfigError("Configuración del servidor incompleta.");
  }
  if (!tokenAccessApi) {
    throw new ServerConfigError("Configuración del servidor incompleta.");
  }

  let parsed: URL;
  try {
    parsed = new URL(rawBackendUrl);
  } catch {
    throw new ServerConfigError("Configuración del servidor inválida.");
  }

  const isHttps = parsed.protocol === "https:";
  if (!isHttps && !isLocalHttpAllowed(parsed)) {
    throw new ServerConfigError("Protocolo de upstream no permitido.");
  }

  // Normaliza eliminando slash final para evitar dobles barras al construir rutas
  const normalizedUrl = parsed.toString().replace(/\/+$/, "");

  return {
    backendUrl: normalizedUrl,
    tokenAccessApi,
  };
}

const EVENT_KEY_REGEX = /^[a-z0-9_-]{1,64}$/;
const SPOTIFY_ID_REGEX = /^[A-Za-z0-9_-]{4,64}$/;

function parseAndValidateUpstreamUrl(rawUrl: string | undefined): string {
  const trimmed = rawUrl?.trim();
  if (!trimmed) {
    throw new ServerConfigError("Configuración de Spotify incompleta.");
  }

  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new ServerConfigError("Configuración de Spotify inválida.");
  }

  const isHttps = parsed.protocol === "https:";
  if (!isHttps && !isLocalHttpAllowed(parsed)) {
    throw new ServerConfigError("Protocolo de upstream Spotify no permitido.");
  }

  return parsed.toString().replace(/\/+$/, "");
}

function parsePublicWriteEvents(): Set<string> {
  const raw = process.env.SPOTIFY_PUBLIC_WRITE_EVENTS?.trim();
  if (!raw) return new Set();
  const keys = raw
    .split(",")
    .map((k) => k.trim())
    .filter((k) => k.length > 0);
  for (const key of keys) {
    if (!EVENT_KEY_REGEX.test(key)) {
      throw new ServerConfigError("Configuración de eventos de escritura inválida.");
    }
  }
  return new Set(keys);
}

function registerPlaylist(
  map: Record<string, AuthorizedSpotifyPlaylist>,
  eventKey: string,
  rawPlaylistId: string | undefined,
  publicWriteEvents: Set<string>
) {
  const playlistId = rawPlaylistId?.trim();
  if (!playlistId) return;
  if (!EVENT_KEY_REGEX.test(eventKey) || !SPOTIFY_ID_REGEX.test(playlistId)) {
    throw new ServerConfigError("Identificador de playlist o evento inválido.");
  }
  map[eventKey] = {
    playlistId,
    allowRead: true,
    // Seguro por defecto: la escritura pública anónima solo se habilita si el evento está listado explícitamente
    allowWrite: publicWriteEvents.has(eventKey),
  };
}

export function getServerSpotifyEnv(): ServerSpotifyEnv {
  const spotifyTokenEndpoint = parseAndValidateUpstreamUrl(
    process.env.SPOTIFY_TOKEN_ENDPOINT
  );
  const spotifyApiBaseUrl = parseAndValidateUpstreamUrl(
    process.env.SPOTIFY_API_BASE_URL
  );
  const spotifyTokenApiKey = process.env.SPOTIFY_TOKEN_API_KEY?.trim() || undefined;
  const publicWriteEvents = parsePublicWriteEvents();

  const eventPlaylists: Record<string, AuthorizedSpotifyPlaylist> = {};
  registerPlaylist(
    eventPlaylists,
    "default",
    process.env.SPOTIFY_PLAYLIST_ID,
    publicWriteEvents
  );
  registerPlaylist(
    eventPlaylists,
    "pamela",
    process.env.SPOTIFY_PLAYLIST_ID_PAMELA,
    publicWriteEvents
  );

  const extraJson = process.env.SPOTIFY_EVENT_PLAYLISTS_JSON?.trim();
  if (extraJson) {
    let parsedExtra: unknown;
    try {
      parsedExtra = JSON.parse(extraJson);
    } catch {
      throw new ServerConfigError("Configuración de playlists por evento inválida.");
    }
    if (
      typeof parsedExtra !== "object" ||
      parsedExtra === null ||
      Array.isArray(parsedExtra)
    ) {
      throw new ServerConfigError("Configuración de playlists por evento inválida.");
    }
    for (const [key, value] of Object.entries(parsedExtra)) {
      if (typeof value !== "string") {
        throw new ServerConfigError("Configuración de playlists por evento inválida.");
      }
      registerPlaylist(eventPlaylists, key, value, publicWriteEvents);
    }
  }

  return {
    spotifyTokenEndpoint,
    spotifyApiBaseUrl,
    spotifyTokenApiKey,
    eventPlaylists,
  };
}

export function resolveAuthorizedPlaylist(
  eventKey: string
): AuthorizedSpotifyPlaylist | null {
  const { eventPlaylists } = getServerSpotifyEnv();
  if (!Object.prototype.hasOwnProperty.call(eventPlaylists, eventKey)) {
    return null;
  }
  return eventPlaylists[eventKey];
}
