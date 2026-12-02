import { NextRequest } from "next/server";
import {
  getSpotifyClientKey,
  handleSpotifyRouteError,
  spotifyJsonResponse,
} from "@/lib/server/security/spotify-http";
import { checkSpotifyReadRateLimit } from "@/lib/server/security/spotify-rate-limit";
import { getAuthorizedPlaylistTracks } from "@/lib/server/services/spotify.service";
import { spotifyPlaylistQuerySchema } from "@/lib/validation/spotify.schema";

export async function GET(req: NextRequest) {
  const searchParams = req.nextUrl.searchParams;
  const rawQuery: Record<string, string> = {};
  for (const [key, value] of searchParams.entries()) {
    rawQuery[key] = value;
  }

  const parsed = spotifyPlaylistQuerySchema.safeParse(rawQuery);
  if (!parsed.success) {
    return spotifyJsonResponse(
      {
        error:
          parsed.error.issues[0]?.message ??
          "Parámetros de playlist inválidos.",
      },
      400
    );
  }

  const rate = checkSpotifyReadRateLimit({
    scopeKey: `playlist:${parsed.data.event}`,
    clientKey: getSpotifyClientKey(req),
  });
  if (!rate.allowed) {
    return spotifyJsonResponse(
      { error: "Demasiadas solicitudes. Intenta nuevamente más tarde." },
      429,
      { "Retry-After": String(rate.retryAfterSeconds ?? 60) }
    );
  }

  try {
    const songs = await getAuthorizedPlaylistTracks(parsed.data);
    return spotifyJsonResponse({ data: { songs } }, 200);
  } catch (err) {
    return handleSpotifyRouteError(err);
  }
}
