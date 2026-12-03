import { spawn, execSync } from "node:child_process";
import net from "node:net";
import http from "node:http";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, "..");

function isPortOpen(port, host = "127.0.0.1") {
  return new Promise((resolve) => {
    const socket = new net.Socket();
    socket.setTimeout(500);
    socket.once("connect", () => {
      socket.destroy();
      resolve(true);
    });
    socket.once("timeout", () => {
      socket.destroy();
      resolve(false);
    });
    socket.once("error", () => {
      resolve(false);
    });
    socket.connect(port, host);
  });
}

function waitForPort(port, host = "127.0.0.1", timeoutMs = 30000) {
  const start = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      const req = http.get({ host, port, path: "/" }, (res) => {
        res.resume();
        resolve();
      });
      req.on("error", () => {
        if (Date.now() - start > timeoutMs) {
          reject(new Error(`Timeout esperando servicio en ${host}:${port}`));
        } else {
          setTimeout(check, 250);
        }
      });
    };
    check();
  });
}

if (await isPortOpen(4010)) {
  console.error(
    `[run-e2e-clean] ERROR: El puerto 4010 ya está ocupado por otro proceso. Libéralo manualmente antes de ejecutar la suite.`
  );
  process.exit(1);
}

let appPort = Number(process.env.PW_PORT || 3000);
if (await isPortOpen(appPort)) {
  if (process.env.PW_PORT) {
    console.error(
      `[run-e2e-clean] ERROR: El puerto ${appPort} ya está ocupado por otro proceso.`
    );
    process.exit(1);
  }
  let found = null;
  for (let p = 3100; p <= 3110; p++) {
    if (!(await isPortOpen(p))) {
      found = p;
      break;
    }
  }
  if (!found) {
    console.error("[run-e2e-clean] ERROR: Puerto 3000 ocupado y sin puertos alternativos libres (3100-3110).");
    process.exit(1);
  }
  console.log(`[run-e2e-clean] Puerto 3000 ocupado por proceso externo; usando puerto alternativo ${found}.`);
  appPort = found;
}

const nodeBin = process.execPath;
const upstream = spawn(nodeBin, [path.join(rootDir, "tests", "mocks", "mock-upstream-server.mjs")], {
  cwd: rootDir,
  stdio: "ignore",
});

const nextServer = spawn(
  nodeBin,
  [path.join(rootDir, "node_modules", "next", "dist", "bin", "next"), "start", "-H", "127.0.0.1", "-p", String(appPort)],
  {
    cwd: rootDir,
    stdio: "ignore",
    env: {
      ...process.env,
      BACKEND_URL: "http://127.0.0.1:4010",
      TOKEN_ACCESS_API: "SYNTHETIC_SECRET_DO_NOT_EXPOSE_98765",
      SPOTIFY_TOKEN_ENDPOINT: "http://127.0.0.1:4010/spotify-auth/token",
      SPOTIFY_API_BASE_URL: "http://127.0.0.1:4010/spotify-api/v1",
      SPOTIFY_PLAYLIST_ID: "synthPlaylistDefault01",
      SPOTIFY_PLAYLIST_ID_PAMELA: "synthPlaylistPamela02",
      SPOTIFY_EVENT_PLAYLISTS_JSON: '{"readonly-event":"synthPlaylistDefault01"}',
      SPOTIFY_PUBLIC_WRITE_EVENTS: "default,pamela",
      ALLOW_LOCAL_HTTP_UPSTREAM: "true",
    },
  }
);

function cleanupChildren() {
  for (const child of [upstream, nextServer]) {
    if (!child?.pid) continue;
    try {
      child.kill("SIGTERM");
    } catch {}
    if (process.platform === "win32") {
      try {
        execSync(`taskkill /PID ${child.pid} /T /F`, { stdio: "ignore" });
      } catch {}
    }
  }
}

process.on("SIGINT", () => {
  cleanupChildren();
  process.exit(130);
});
process.on("SIGTERM", () => {
  cleanupChildren();
  process.exit(143);
});

let exitCode = 1;
try {
  await waitForPort(4010);
  await waitForPort(appPort);
  const t0 = Date.now();
  const projectArg = process.env.PW_PROJECT || "chromium";
  const pwArgs = [
    path.join(rootDir, "node_modules", "@playwright", "test", "cli.js"),
    "test",
    "--reporter=list",
  ];
  if (projectArg !== "all") {
    pwArgs.push(`--project=${projectArg}`);
  }
  const pw = spawn(nodeBin, pwArgs, {
    cwd: rootDir,
    stdio: "inherit",
    env: {
      ...process.env,
      PW_EXTERNAL_SERVERS: "1",
      PW_BASE_URL: `http://127.0.0.1:${appPort}`,
    },
  });
  exitCode = await new Promise((resolve) => pw.on("close", (code) => resolve(code ?? 1)));
  const dur = ((Date.now() - t0) / 1000).toFixed(2);
  console.log(`PW_CLEAN_EXIT:${exitCode} | DUR:${dur}s`);
} finally {
  cleanupChildren();
}
process.exit(exitCode);
