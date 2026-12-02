import { expect, test } from "@playwright/test";

const SYNTHETIC_SPOTIFY_TOKEN = "SYNTHETIC_SPOTIFY_TOKEN_DO_NOT_EXPOSE_554433";
const SYNTHETIC_RSVP_TOKEN = "SYNTHETIC_SECRET_DO_NOT_EXPOSE_98765";

test.describe("E2E real BFF Spotify (/api/spotify/* contra upstream local)", () => {
  test("aísla playlists por evento, busca y agrega canción sin exponer tokens ni llamar directo al upstream", async ({
    page,
  }) => {
    const jsErrors: string[] = [];
    const externalSpotifyCalls: string[] = [];
    const leakedSecrets: string[] = [];

    page.on("pageerror", (err) => jsErrors.push(err.message));
    page.on("request", (req) => {
      const url = req.url();
      if (url.includes(":4010") || url.includes("api.spotify.com")) {
        externalSpotifyCalls.push(url);
      }
      const headersJson = JSON.stringify(req.headers());
      if (
        headersJson.includes(SYNTHETIC_SPOTIFY_TOKEN) ||
        headersJson.includes(SYNTHETIC_RSVP_TOKEN)
      ) {
        leakedSecrets.push(`request:${url}`);
      }
    });
    page.on("response", async (res) => {
      if (res.url().includes("/api/spotify/")) {
        const body = await res.text().catch(() => "");
        if (
          body.includes(SYNTHETIC_SPOTIFY_TOKEN) ||
          body.includes(SYNTHETIC_RSVP_TOKEN)
        ) {
          leakedSecrets.push(`response:${res.url()}`);
        }
      }
    });

    await page.goto("/");

    const html = await page.content();
    expect(html).not.toContain(SYNTHETIC_SPOTIFY_TOKEN);
    expect(html).not.toContain("synthPlaylistDefault01");
    expect(html).not.toContain("synthPlaylistPamela02");

    // 1. Consulta playlist evento "default" vs "pamela" desde el navegador
    const playlistResults = await page.evaluate(async () => {
      const resA = await fetch("/api/spotify/playlist?event=default");
      const jsonA = await resA.json();
      const resB = await fetch("/api/spotify/playlist?event=pamela");
      const jsonB = await resB.json();
      const resForbidden = await fetch("/api/spotify/playlist?event=evento-ajeno");
      const resReadonlyGet = await fetch("/api/spotify/playlist?event=readonly-event");
      const resReadonlyPost = await fetch("/api/spotify/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "readonly-event", songId: "trackSearch03" }),
      });
      return {
        statusA: resA.status,
        songsA: jsonA.data?.songs ?? [],
        statusB: resB.status,
        songsB: jsonB.data?.songs ?? [],
        statusForbidden: resForbidden.status,
        statusReadonlyGet: resReadonlyGet.status,
        statusReadonlyPost: resReadonlyPost.status,
        cacheControlA: resA.headers.get("cache-control"),
      };
    });

    expect(playlistResults.statusA).toBe(200);
    expect(playlistResults.songsA[0]?.name).toBe("Canción Inicial Default");
    expect(playlistResults.statusB).toBe(200);
    expect(playlistResults.songsB[0]?.name).toBe("Canción Inicial Pamela");
    expect(playlistResults.statusForbidden).toBe(403);
    expect(playlistResults.statusReadonlyGet).toBe(200);
    expect(playlistResults.statusReadonlyPost).toBe(403);
    expect(playlistResults.cacheControlA).toContain("no-store");

    // 2. Búsqueda y alta de canción
    const searchAndAdd = await page.evaluate(async () => {
      const searchRes = await fetch("/api/spotify/search?q=vals&limit=10");
      const searchJson = await searchRes.json();
      const firstId = searchJson.data?.songs?.[0]?.id;

      const addRes = await fetch("/api/spotify/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "default", songId: firstId }),
      });
      const addJson = await addRes.json();

      // Intento de manipular playlistId debe rechazarse (400)
      const tamperedRes = await fetch("/api/spotify/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          event: "default",
          songId: "trackSearch02",
          playlistId: "synthPlaylistPamela02",
        }),
      });

      return {
        searchStatus: searchRes.status,
        firstId,
        addStatus: addRes.status,
        snapshotId: addJson.data?.snapshotId,
        tamperedStatus: tamperedRes.status,
      };
    });

    expect(searchAndAdd.searchStatus).toBe(200);
    expect(searchAndAdd.firstId).toBe("trackSearch01");
    expect(searchAndAdd.addStatus).toBe(200);
    expect(searchAndAdd.snapshotId).toBe("snap-e2e-2026");
    expect(searchAndAdd.tamperedStatus).toBe(400);

    expect(jsErrors).toEqual([]);
    expect(externalSpotifyCalls).toEqual([]);
    expect(leakedSecrets).toEqual([]);
  });

  test("maneja error upstream (500 -> 502) y rate limit (429) sin filtrar tokens y permite reintento", async ({
    page,
  }) => {
    const leakedSecrets: string[] = [];
    page.on("response", async (res) => {
      if (res.url().includes("/api/spotify/")) {
        const body = await res.text().catch(() => "");
        if (body.includes(SYNTHETIC_SPOTIFY_TOKEN)) {
          leakedSecrets.push(res.url());
        }
      }
    });

    await page.goto("/");

    const errorFlow = await page.evaluate(async () => {
      const rateRes = await fetch("/api/spotify/search?q=ratelimit");
      const failAddRes = await fetch("/api/spotify/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "pamela", songId: "trackFail500" }),
      });
      const retryOkRes = await fetch("/api/spotify/tracks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ event: "pamela", songId: "trackRetryOk01" }),
      });
      return {
        rateStatus: rateRes.status,
        retryAfter: rateRes.headers.get("retry-after"),
        failAddStatus: failAddRes.status,
        failAddBody: await failAddRes.json(),
        retryOkStatus: retryOkRes.status,
      };
    });

    expect(errorFlow.rateStatus).toBe(429);
    expect(errorFlow.retryAfter).toBe("10");
    expect(errorFlow.failAddStatus).toBe(502);
    expect(JSON.stringify(errorFlow.failAddBody)).not.toContain("Simulated Spotify failure");
    expect(errorFlow.retryOkStatus).toBe(200);
    expect(leakedSecrets).toEqual([]);
  });
});
