import "server-only";
import { NextRequest, NextResponse } from "next/server";
import { SpotifyServiceError } from "@/lib/server/services/spotify.service";

export const SPOTIFY_NO_STORE_HEADERS: Record<string, string> = {
  "Cache-Control": "no-store, no-cache, must-revalidate, private",
  Pragma: "no-cache",
  "X-Content-Type-Options": "nosniff",
  "Referrer-Policy": "no-referrer",
};

export function getSpotifyClientKey(req: NextRequest): string {
  // Solo confiar en cabeceras de proxy cuando el despliegue confirma un proxy inverso confiable
  if (process.env.TRUST_PROXY_HEADERS === "true") {
    const realIp = req.headers.get("x-real-ip")?.trim();
    if (realIp && realIp.length <= 64) {
      return `ip:${realIp}`;
    }
    const forwarded = req.headers.get("x-forwarded-for");
    if (forwarded) {
      const first = forwarded.split(",")[0]?.trim();
      if (first && first.length <= 64) {
        return `ip:${first}`;
      }
    }
  }
  return "client:direct";
}

export function spotifyJsonResponse(
  body: unknown,
  status: number,
  extraHeaders?: Record<string, string>
) {
  return NextResponse.json(body, {
    status,
    headers: {
      ...SPOTIFY_NO_STORE_HEADERS,
      ...extraHeaders,
    },
  });
}

export function handleSpotifyRouteError(err: unknown) {
  if (err instanceof SpotifyServiceError) {
    const extra = err.retryAfterSeconds
      ? { "Retry-After": String(err.retryAfterSeconds) }
      : undefined;
    return spotifyJsonResponse({ error: err.message }, err.status, extra);
  }
  return spotifyJsonResponse({ error: "Error interno del servidor." }, 502);
}
