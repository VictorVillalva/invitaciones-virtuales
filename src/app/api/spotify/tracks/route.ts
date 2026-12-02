import { NextRequest } from "next/server";
import {
  getSpotifyClientKey,
  handleSpotifyRouteError,
  spotifyJsonResponse,
} from "@/lib/server/security/spotify-http";
import { checkSpotifyWriteRateLimit } from "@/lib/server/security/spotify-rate-limit";
import { addTrackToAuthorizedPlaylist } from "@/lib/server/services/spotify.service";
import { spotifyAddTrackBodySchema } from "@/lib/validation/spotify.schema";

const MAX_BODY_BYTES = 16_384;

export async function POST(req: NextRequest) {
  const contentType = req.headers.get("content-type") ?? "";
  if (!contentType.toLowerCase().includes("application/json")) {
    return spotifyJsonResponse({ error: "Tipo de contenido no soportado." }, 415);
  }

  let rawText: string;
  try {
    rawText = await req.text();
  } catch {
    return spotifyJsonResponse(
      { error: "No se pudo leer el cuerpo de la solicitud." },
      400
    );
  }

  if (Buffer.byteLength(rawText, "utf8") > MAX_BODY_BYTES) {
    return spotifyJsonResponse(
      { error: "El cuerpo excede el tamaño máximo permitido." },
      413
    );
  }

  let jsonBody: unknown;
  try {
    jsonBody = JSON.parse(rawText);
  } catch {
    return spotifyJsonResponse({ error: "Cuerpo JSON inválido." }, 400);
  }

  const parsedBody = spotifyAddTrackBodySchema.safeParse(jsonBody);
  if (!parsedBody.success) {
    return spotifyJsonResponse(
      {
        error:
          parsedBody.error.issues[0]?.message ??
          "Datos inválidos para agregar canción.",
      },
      400
    );
  }

  const rate = checkSpotifyWriteRateLimit({
    eventKey: parsedBody.data.event,
    clientKey: getSpotifyClientKey(req),
    songId: parsedBody.data.songId,
  });
  if (!rate.allowed) {
    return spotifyJsonResponse(
      { error: "Demasiadas solicitudes. Intenta nuevamente más tarde." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds ?? 60) }
    );
  }

  try {
    const result = await addTrackToAuthorizedPlaylist(parsedBody.data);
    return spotifyJsonResponse({ data: result }, 200);
  } catch (err) {
    return handleSpotifyRouteError(err);
  }
}
