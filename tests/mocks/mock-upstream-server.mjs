import http from "node:http";

const PORT = 4010;
const EXPECTED_TOKEN = "SYNTHETIC_SECRET_DO_NOT_EXPOSE_98765";
const EXPECTED_SPOTIFY_TOKEN = "SYNTHETIC_SPOTIFY_TOKEN_DO_NOT_EXPOSE_554433";

const playlists = {
  synthPlaylistDefault01: [
    {
      id: "trackDefault01",
      name: "Canción Inicial Default",
      type: "track",
      artists: [{ name: "Artista Default" }],
      album: { images: [{ url: "https://i.scdn.co/image/default-01" }] },
    },
  ],
  synthPlaylistPamela02: [
    {
      id: "trackPamela01",
      name: "Canción Inicial Pamela",
      type: "track",
      artists: [{ name: "Artista Pamela" }],
      album: { images: [{ url: "https://i.scdn.co/image/pamela-01" }] },
    },
  ],
};

const guests = {
  "INV-SYNTH-001": {
    hasKids: true,
    invitationQty: 4,
    name: "Familia Pérez Demo",
    invitationId: "INV-SYNTH-001",
    uuid: "00000000-0000-0000-0000-000000000010",
    hasConfirmed: false,
    adultsNo: null,
    kidsNo: null,
  },
  "INV-FAIL-001": {
    hasKids: false,
    invitationQty: 2,
    name: "Invitado Error Demo",
    invitationId: "INV-FAIL-001",
    uuid: "00000000-0000-0000-0000-000000000099",
    hasConfirmed: false,
    adultsNo: null,
    kidsNo: null,
  },
};

const server = http.createServer(async (req, res) => {
  const parsedUrl = new URL(req.url ?? "/", `http://127.0.0.1:${PORT}`);
  const pathname = parsedUrl.pathname;

  if (pathname === "/spotify-auth/token" && req.method === "GET") {
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(
      JSON.stringify({
        accessToken: EXPECTED_SPOTIFY_TOKEN,
        expiresIn: 3600,
      })
    );
    return;
  }

  if (pathname.startsWith("/spotify-api/v1/")) {
    if (req.headers.authorization !== `Bearer ${EXPECTED_SPOTIFY_TOKEN}`) {
      res.writeHead(401, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: { status: 401, message: "Unauthorized" } }));
      return;
    }

    if (pathname === "/spotify-api/v1/search" && req.method === "GET") {
      const q = parsedUrl.searchParams.get("q") ?? "";
      if (q === "ratelimit") {
        res.writeHead(429, {
          "Content-Type": "application/json",
          "Retry-After": "10",
        });
        res.end(JSON.stringify({ error: { status: 429, message: "Too Many Requests" } }));
        return;
      }
      if (q === "vacio") {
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
                id: "trackSearch01",
                name: `Resultado ${q}`,
                type: "track",
                artists: [{ name: "Artista Búsqueda" }],
                album: { images: [{ url: "https://i.scdn.co/image/search-01" }] },
              },
            ],
          },
        })
      );
      return;
    }

    const spItemsMatch = pathname.match(
      /^\/spotify-api\/v1\/playlists\/([^/]+)\/items$/
    );
    if (spItemsMatch && req.method === "GET") {
      const playlistId = decodeURIComponent(spItemsMatch[1]);
      const items = playlists[playlistId];
      if (!items) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: { status: 404, message: "Not found" } }));
        return;
      }
      res.writeHead(200, { "Content-Type": "application/json" });
      res.end(
        JSON.stringify({
          items: items.map((item) => ({ item })),
        })
      );
      return;
    }

    if (spItemsMatch && req.method === "POST") {
      const playlistId = decodeURIComponent(spItemsMatch[1]);
      if (!playlists[playlistId]) {
        res.writeHead(404, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: { status: 404, message: "Not found" } }));
        return;
      }
      const chunks = [];
      for await (const chunk of req) {
        chunks.push(Buffer.from(chunk));
      }
      const body = JSON.parse(Buffer.concat(chunks).toString("utf8"));
      if (
        Array.isArray(body.uris) &&
        body.uris.includes("spotify:track:trackFail500")
      ) {
        res.writeHead(500, { "Content-Type": "application/json" });
        res.end(JSON.stringify({ error: "Simulated Spotify failure" }));
        return;
      }
      res.writeHead(201, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ snapshot_id: "snap-e2e-2026" }));
      return;
    }

    res.writeHead(404);
    res.end();
    return;
  }

  const auth = req.headers.authorization;
  if (auth !== EXPECTED_TOKEN) {
    res.writeHead(401, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ error: "Unauthorized" }));
    return;
  }

  const getMatch = req.url?.match(/^\/api\/guests\/([^/]+)$/);
  if (getMatch && req.method === "GET") {
    const code = decodeURIComponent(getMatch[1]);
    const guest = guests[code];
    if (!guest) {
      res.writeHead(404, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Not found" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ data: guest }));
    return;
  }

  const postMatch = req.url?.match(
    /^\/api\/guests\/confirm-assistance\/([^/]+)$/
  );
  if (postMatch && req.method === "POST") {
    const code = decodeURIComponent(postMatch[1]);
    if (code === "INV-FAIL-001") {
      res.writeHead(500, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Simulated upstream failure" }));
      return;
    }
    res.writeHead(200, { "Content-Type": "application/json" });
    res.end(JSON.stringify({ ok: true }));
    return;
  }

  res.writeHead(404);
  res.end();
});

server.listen(PORT, "127.0.0.1", () => {
  console.log(`Mock upstream RSVP/Spotify listening on http://127.0.0.1:${PORT}`);
});

const shutdown = () => {
  server.closeAllConnections?.();
  server.close(() => process.exit(0));
};
process.on("SIGTERM", shutdown);
process.on("SIGINT", shutdown);
