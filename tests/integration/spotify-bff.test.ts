// @vitest-environment node
import http from "node:http";
import type { AddressInfo } from "node:net";
import { NextRequest } from "next/server";
import { afterAll, beforeAll, beforeEach, describe, expect, it } from "vitest";
import { GET as GET_PLAYLIST } from "@/app/api/spotify/playlist/route";
import { GET as GET_SEARCH } from "@/app/api/spotify/search/route";
import { POST as POST_TRACKS } from "@/app/api/spotify/tracks/route";
import { getServerSpotifyEnv, ServerConfigError } from "@/lib/server/env";
import { resetSpotifyRateLimiterForTests } from "@/lib/server/security/spotify-rate-limit";
import { resetSpotifyServiceForTests } from "@/lib/server/services/spotify.service";

describe("BFF Spotify — Configuración privada, Servicio y Route Handlers", () => {
  let upstreamServer: http.Server;
  let upstreamUrl: string;

  const SYNTH_TOKEN = "SYNTH_SPOTIFY_ACCESS_TOKEN_7788";
  const SYNTH_TOKEN_REFRESHED = "SYNTH_SPOTIFY_ACCESS_TOKEN_9900";
  const SYNTH_API_KEY = "SYNTH_SPOTIFY_TOKEN_API_KEY_1122";

  let tokenFetchCount = 0;
  let upstreamPostCount = 0;
  let upstreamReadCount = 0;
  let lastUpstreamPath = "";
  let lastUpstreamPostBody: unknown = null;
  let lastUpstreamAuthHeader: string | undefined;
  let lastTokenApiKeyHeader: string | undefined;

  let tokenBehavior: "ok" | "ok-with-ttl" | "invalid-shape" | "error-500" = "ok";
  let searchBehavior: "ok" | "empty" | "malformed" | "429" | "delay" = "ok";
  let playlistBehavior: "ok-2026" | "ok-legacy" | "401-once" | "403" | "404" = "ok-2026";
  let postBehavior: "ok" | "500" | "403" = "ok";

  const PLAYLIST_A = "synthPlaylistEventA123";
  const PLAYLIST_B = "synthPlaylistEventB456";

  beforeAll(async () => {
    upstreamServer = http.createServer(async (req, res) => {
      const parsedUrl = new URL(req.url ?? "/", "http://127.0.0.1");
      const path = parsedUrl.pathname;

      if (path === "/token" && req.method === "GET") {
        tokenFetchCount += 1;
        lastTokenApiKeyHeader = req.headers["x-api-key"] as string | undefined;

        if (tokenBehavior === "error-500") {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "token provider down" }));
          return;
        }
        if (tokenBehavior === "invalid-shape") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ unexpected: true }));
          return;
        }
        if (tokenBehavior === "ok-with-ttl") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ accessToken: SYNTH_TOKEN, expiresIn: 3600 }));
          return;
        }
        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ accessToken: SYNTH_TOKEN }));
        return;
      }

      lastUpstreamPath = path;
      lastUpstreamAuthHeader = req.headers.authorization;

      if (path === "/v1/search" && req.method === "GET") {
        upstreamReadCount += 1;
        if (searchBehavior === "429") {
          res.writeHead(429, {
            "Content-Type": "application/json",
            "Retry-After": "12",
          });
          res.end(JSON.stringify({ error: { status: 429, message: "Rate limit" } }));
          return;
        }
        if (searchBehavior === "malformed") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ tracks: "not-an-object" }));
          return;
        }
        if (searchBehavior === "empty") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ tracks: { items: [] } }));
          return;
        }
        if (searchBehavior === "delay") {
          await new Promise((r) => setTimeout(r, 200));
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ tracks: { items: [] } }));
          return;
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            tracks: {
              items: [
                {
                  id: "trackSynth01",
                  name: "Canción BFF Uno",
                  type: "track",
                  artists: [{ name: "Artista Demo" }],
                  album: {
                    images: [{ url: "https://i.scdn.co/image/synth-1" }],
                  },
                  available_markets: ["MX"],
                },
              ],
            },
          })
        );
        return;
      }

      const itemsMatch = path.match(/^\/v1\/playlists\/([^/]+)\/items$/);
      if (itemsMatch && req.method === "GET") {
        upstreamReadCount += 1;
        if (playlistBehavior === "401-once") {
          playlistBehavior = "ok-2026";
          res.writeHead(401, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: { status: 401, message: "Expired" } }));
          return;
        }
        if (playlistBehavior === "403") {
          res.writeHead(403, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: { status: 403, message: "Forbidden" } }));
          return;
        }
        if (playlistBehavior === "404") {
          res.writeHead(404, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: { status: 404, message: "Not found" } }));
          return;
        }

        const playlistId = decodeURIComponent(itemsMatch[1]);
        const trackName =
          playlistId === PLAYLIST_A ? "Track Evento A" : "Track Evento B";

        if (playlistBehavior === "ok-legacy") {
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(
            JSON.stringify({
              items: [
                {
                  track: {
                    id: "trackLegacy01",
                    name: trackName,
                    artists: [{ name: "Artista Legacy" }],
                    album: { images: [{ url: "https://i.scdn.co/image/legacy" }] },
                  },
                },
              ],
            })
          );
          return;
        }

        res.writeHead(200, { "Content-Type": "application/json" });
        res.end(
          JSON.stringify({
            items: [
              { item: null },
              {
                item: {
                  id: "track202601",
                  name: trackName,
                  type: "track",
                  artists: [{ name: "Artista 2026" }],
                  album: { images: [{ url: "https://i.scdn.co/image/2026" }] },
                },
              },
            ],
          })
        );
        return;
      }

      if (itemsMatch && req.method === "POST") {
        upstreamPostCount += 1;
        const chunks: Buffer[] = [];
        for await (const chunk of req) {
          chunks.push(Buffer.from(chunk));
        }
        lastUpstreamPostBody = JSON.parse(Buffer.concat(chunks).toString("utf8"));

        if (postBehavior === "500") {
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Upstream fail" }));
          return;
        }
        if (postBehavior === "403") {
          res.writeHead(403, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: "Spotify scope denied" }));
          return;
        }
        res.writeHead(201, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ snapshot_id: "snap-bff-2026" }));
        return;
      }

      res.writeHead(404);
      res.end();
    });

    await new Promise<void>((resolve) => {
      upstreamServer.listen(0, "127.0.0.1", () => resolve());
    });
    const addr = upstreamServer.address() as AddressInfo;
    upstreamUrl = `http://127.0.0.1:${addr.port}`;
  });

  afterAll(async () => {
    await new Promise<void>((resolve) => upstreamServer.close(() => resolve()));
  });

  beforeEach(() => {
    resetSpotifyRateLimiterForTests();
    resetSpotifyServiceForTests();
    tokenFetchCount = 0;
    upstreamPostCount = 0;
    upstreamReadCount = 0;
    lastUpstreamPath = "";
    lastUpstreamPostBody = null;
    lastUpstreamAuthHeader = undefined;
    lastTokenApiKeyHeader = undefined;
    tokenBehavior = "ok";
    searchBehavior = "ok";
    playlistBehavior = "ok-2026";
    postBehavior = "ok";

    process.env.SPOTIFY_TOKEN_ENDPOINT = `${upstreamUrl}/token`;
    process.env.SPOTIFY_API_BASE_URL = `${upstreamUrl}/v1`;
    process.env.SPOTIFY_TOKEN_API_KEY = SYNTH_API_KEY;
    process.env.SPOTIFY_PLAYLIST_ID = PLAYLIST_A;
    process.env.SPOTIFY_PLAYLIST_ID_PAMELA = PLAYLIST_B;
    delete process.env.SPOTIFY_EVENT_PLAYLISTS_JSON;
    process.env.SPOTIFY_PUBLIC_WRITE_EVENTS = "default,pamela";
    process.env.TRUST_PROXY_HEADERS = "true";
    process.env.ALLOW_LOCAL_HTTP_UPSTREAM = "true";
  });

  it("configuración privada valida variables presentes y rechaza ausentes o sin fallback público", () => {
    const env = getServerSpotifyEnv();
    expect(env.spotifyTokenEndpoint).toBe(`${upstreamUrl}/token`);
    expect(env.eventPlaylists.default.playlistId).toBe(PLAYLIST_A);
    expect(env.eventPlaylists.pamela.playlistId).toBe(PLAYLIST_B);

    const prev = process.env.SPOTIFY_TOKEN_ENDPOINT;
    delete process.env.SPOTIFY_TOKEN_ENDPOINT;
    process.env.NEXT_PUBLIC_API_REFRESH_TOKEN = "http://legacy-public.test/token";
    expect(() => getServerSpotifyEnv()).toThrow(ServerConfigError);
    process.env.SPOTIFY_TOKEN_ENDPOINT = prev;
    delete process.env.NEXT_PUBLIC_API_REFRESH_TOKEN;
  });

  it("reutiliza token cuando expiresIn está presente, deduplica concurrencia y nunca filtra el token", async () => {
    tokenBehavior = "ok-with-ttl";

    const req1 = new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=uno");
    const req2 = new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=dos");

    const [res1, res2] = await Promise.all([GET_SEARCH(req1), GET_SEARCH(req2)]);
    expect(res1.status).toBe(200);
    expect(res2.status).toBe(200);
    expect(tokenFetchCount).toBe(1);
    expect(lastTokenApiKeyHeader).toBe(SYNTH_API_KEY);
    expect(lastUpstreamAuthHeader).toBe(`Bearer ${SYNTH_TOKEN}`);

    const text1 = await res1.text();
    expect(text1).not.toContain(SYNTH_TOKEN);
    expect(text1).not.toContain(SYNTH_API_KEY);
    expect(res1.headers.get("cache-control")).toContain("no-store");
  });

  it("maneja respuesta inválida o error 500 del proveedor de tokens sin exponer detalles", async () => {
    tokenBehavior = "invalid-shape";
    const resInvalid = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=demo")
    );
    expect(resInvalid.status).toBe(502);

    tokenBehavior = "error-500";
    const resErr = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=demo")
    );
    expect(resErr.status).toBe(502);
    const body = await resErr.json();
    expect(JSON.stringify(body)).not.toContain(SYNTH_TOKEN);
    expect(JSON.stringify(body)).not.toContain("token provider down");
  });

  it("renueva token tras 401 upstream cuando existía token en caché", async () => {
    tokenBehavior = "ok-with-ttl";
    await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=warmup")
    );
    expect(tokenFetchCount).toBe(1);

    playlistBehavior = "401-once";
    const res = await GET_PLAYLIST(
      new NextRequest("http://127.0.0.1:3000/api/spotify/playlist?event=default")
    );
    expect(res.status).toBe(200);
    expect(tokenFetchCount).toBe(2);
    expect(SYNTH_TOKEN_REFRESHED).toBeTruthy();
  });

  it("GET /api/spotify/search valida término, maneja vacío, malformado, 429 y error de red", async () => {
    const emptyQuery = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=")
    );
    expect(emptyQuery.status).toBe(400);

    const extraParam = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=hola&playlistId=evil")
    );
    expect(extraParam.status).toBe(400);

    searchBehavior = "empty";
    const resEmpty = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=nada")
    );
    expect(resEmpty.status).toBe(200);
    expect(await resEmpty.json()).toEqual({ data: { songs: [] } });

    searchBehavior = "malformed";
    const resMalformed = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=mal")
    );
    expect(resMalformed.status).toBe(502);

    searchBehavior = "429";
    const res429 = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=rate")
    );
    expect(res429.status).toBe(429);
    expect(res429.headers.get("retry-after")).toBe("12");

    // Fallo de conexión
    process.env.SPOTIFY_API_BASE_URL = "http://127.0.0.1:1/v1";
    const resDown = await GET_SEARCH(
      new NextRequest("http://127.0.0.1:3000/api/spotify/search?q=down")
    );
    expect(resDown.status).toBe(503);
  });

  it("GET /api/spotify/playlist aísla 2 eventos/playlists, usa /items 2026 y bloquea eventos no autorizados", async () => {
    const resA = await GET_PLAYLIST(
      new NextRequest("http://127.0.0.1:3000/api/spotify/playlist?event=default")
    );
    expect(resA.status).toBe(200);
    expect(lastUpstreamPath).toBe(`/v1/playlists/${PLAYLIST_A}/items`);
    expect(lastUpstreamPath).not.toContain("[object Object]");
    const bodyA = await resA.json();
    expect(bodyA.data.songs).toHaveLength(1);
    expect(bodyA.data.songs[0].name).toBe("Track Evento A");

    const resB = await GET_PLAYLIST(
      new NextRequest("http://127.0.0.1:3000/api/spotify/playlist?event=pamela")
    );
    expect(resB.status).toBe(200);
    expect(lastUpstreamPath).toBe(`/v1/playlists/${PLAYLIST_B}/items`);
    const bodyB = await resB.json();
    expect(bodyB.data.songs[0].name).toBe("Track Evento B");

    const readsBeforeReject = upstreamReadCount;
    const resForbidden = await GET_PLAYLIST(
      new NextRequest("http://127.0.0.1:3000/api/spotify/playlist?event=evento-ajeno")
    );
    expect(resForbidden.status).toBe(403);
    expect(upstreamReadCount).toBe(readsBeforeReject);

    const resTampered = await GET_PLAYLIST(
      new NextRequest(
        `http://127.0.0.1:3000/api/spotify/playlist?event=default&playlistId=${PLAYLIST_B}`
      )
    );
    expect(resTampered.status).toBe(400);
    expect(upstreamReadCount).toBe(readsBeforeReject);
  });

  it("POST /api/spotify/tracks valida payload, bloquea playlistId arbitrario/evento ajeno y no reintenta tras 500", async () => {
    const okRes = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.10",
        },
        body: JSON.stringify({ event: "default", songId: "trackValid01" }),
      })
    );
    expect(okRes.status).toBe(200);
    expect(lastUpstreamPath).toBe(`/v1/playlists/${PLAYLIST_A}/items`);
    expect(lastUpstreamPostBody).toEqual({
      uris: ["spotify:track:trackValid01"],
    });
    expect(upstreamPostCount).toBe(1);

    // Cooldown anti-duplicado para misma canción/cliente/evento
    const dupRes = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.10",
        },
        body: JSON.stringify({ event: "default", songId: "trackValid01" }),
      })
    );
    expect(dupRes.status).toBe(429);
    expect(upstreamPostCount).toBe(1);

    // Rechaza playlistId extra y evento no autorizado sin llamar upstream
    const extraRes = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          event: "default",
          songId: "trackValid02",
          playlistId: PLAYLIST_B,
        }),
      })
    );
    expect(extraRes.status).toBe(400);
    expect(upstreamPostCount).toBe(1);

    const forbiddenRes = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "evento-ajeno", songId: "trackValid02" }),
      })
    );
    expect(forbiddenRes.status).toBe(403);
    expect(upstreamPostCount).toBe(1);

    // Error upstream 500 -> 502 sin reintento automático
    postBehavior = "500";
    const errRes = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.11",
        },
        body: JSON.stringify({ event: "pamela", songId: "trackValid03" }),
      })
    );
    expect(errRes.status).toBe(502);
    expect(upstreamPostCount).toBe(2);
  });

  it("seguro por defecto: bloquea escritura pública si SPOTIFY_PUBLIC_WRITE_EVENTS no habilita el evento y verifica escenarios de autorización", async () => {
    delete process.env.SPOTIFY_PUBLIC_WRITE_EVENTS;
    process.env.SPOTIFY_EVENT_PLAYLISTS_JSON = JSON.stringify({
      "evento-a": PLAYLIST_A,
      "evento-b": PLAYLIST_B,
    });

    // Lectura permitida en evento-a y evento-b
    const readA = await GET_PLAYLIST(
      new NextRequest("http://127.0.0.1:3000/api/spotify/playlist?event=evento-a")
    );
    expect(readA.status).toBe(200);

    // Escritura bloqueada por defecto (403) sin llegar al upstream
    const writeDefaultBlocked = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "evento-a", songId: "trackBlocked01" }),
      })
    );
    expect(writeDefaultBlocked.status).toBe(403);
    expect(upstreamPostCount).toBe(0);

    // Evento vacío, manipulado y sin contexto -> 400 sin llegar al upstream
    for (const badBody of [
      { event: "", songId: "track01" },
      { event: "../pamela", songId: "track01" },
      { songId: "track01" },
    ]) {
      const res = await POST_TRACKS(
        new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify(badBody),
        })
      );
      expect(res.status).toBe(400);
    }
    expect(upstreamPostCount).toBe(0);

    // Habilitando solo evento-a: escritura en evento-b sigue bloqueada (403)
    process.env.SPOTIFY_PUBLIC_WRITE_EVENTS = "evento-a";
    const writeA = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "evento-a", songId: "trackAllowed01" }),
      })
    );
    expect(writeA.status).toBe(200);
    expect(upstreamPostCount).toBe(1);

    const writeB = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ event: "evento-b", songId: "trackDenied02" }),
      })
    );
    expect(writeB.status).toBe(403);
    expect(upstreamPostCount).toBe(1);
  });

  it("no confía en x-forwarded-for cuando TRUST_PROXY_HEADERS no es true y rechaza cuerpos reales > 16KB", async () => {
    delete process.env.TRUST_PROXY_HEADERS;

    // 11 solicitudes con x-forwarded-for distintos deben compartir bucket client:direct y disparar 429 en la #11
    let lastStatus = 200;
    for (let i = 0; i < 11; i += 1) {
      const res = await POST_TRACKS(
        new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            "x-forwarded-for": `198.51.100.${i + 1}`,
          },
          body: JSON.stringify({ event: "default", songId: `trackRate${i}` }),
        })
      );
      lastStatus = res.status;
    }
    expect(lastStatus).toBe(429);

    // Cuerpo > 16KB rechazado con 413
    const oversized = JSON.stringify({
      event: "default",
      songId: "a".repeat(20_000),
    });
    const res413 = await POST_TRACKS(
      new NextRequest("http://127.0.0.1:3000/api/spotify/tracks", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: oversized,
      })
    );
    expect(res413.status).toBe(413);
  });
});
