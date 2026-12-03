import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";

export function parseSemver(raw) {
  if (typeof raw !== "string") return null;
  const match = raw.trim().match(/^v?(\d+)\.(\d+)\.(\d+)/);
  if (!match) return null;
  return {
    major: Number(match[1]),
    minor: Number(match[2]),
    patch: Number(match[3]),
    raw: `${match[1]}.${match[2]}.${match[3]}`,
  };
}

export function compareSemver(a, b) {
  if (a.major !== b.major) return a.major - b.major;
  if (a.minor !== b.minor) return a.minor - b.minor;
  return a.patch - b.patch;
}

export function satisfiesRange(versionStr, rangeStr) {
  const ver = parseSemver(versionStr);
  if (!ver || typeof rangeStr !== "string") return false;
  const comparators = rangeStr.trim().split(/\s+/);
  for (const comp of comparators) {
    const m = comp.match(/^(>=|<=|>|<|=)?v?(\d+(?:\.\d+)?(?:\.\d+)?)$/);
    if (!m) return false;
    const op = m[1] || "=";
    const parts = m[2].split(".").map(Number);
    const target = {
      major: parts[0] ?? 0,
      minor: parts[1] ?? 0,
      patch: parts[2] ?? 0,
    };
    const cmp = compareSemver(ver, target);
    if (op === ">=" && cmp < 0) return false;
    if (op === ">" && cmp <= 0) return false;
    if (op === "<=" && cmp > 0) return false;
    if (op === "<" && cmp >= 0) return false;
    if (op === "=" && cmp !== 0) return false;
  }
  return true;
}

export function detectNpmVersionFromEnv(env = process.env) {
  const ua = env.npm_config_user_agent;
  if (typeof ua === "string") {
    const match = ua.match(/\bnpm\/(\d+\.\d+\.\d+)/);
    if (match) return match[1];
  }
  try {
    const npmBin = process.platform === "win32" ? "npm.cmd" : "npm";
    const out = execFileSync(npmBin, ["--version"], {
      encoding: "utf8",
      shell: process.platform === "win32",
      stdio: ["ignore", "pipe", "ignore"],
    });
    const parsed = parseSemver(out);
    return parsed ? parsed.raw : null;
  } catch {
    return null;
  }
}

export function checkRuntime({ nodeVersion, npmVersion, pkg }) {
  const nodeRange = pkg?.engines?.node;
  const npmRange = pkg?.engines?.npm;
  const errors = [];

  const parsedNode = parseSemver(nodeVersion);
  if (!parsedNode) {
    errors.push(`No se pudo identificar la versión de Node.js ("${String(nodeVersion)}"). Rango requerido: ${nodeRange}.`);
  } else if (!satisfiesRange(parsedNode.raw, nodeRange)) {
    errors.push(
      `Versión de Node.js incompatible: v${parsedNode.raw}. Este proyecto requiere Node.js ${nodeRange} (referencia: 24.18.0 LTS).`
    );
  }

  const parsedNpm = parseSemver(npmVersion);
  if (!parsedNpm) {
    errors.push(`No se pudo identificar la versión de npm ("${String(npmVersion)}"). Rango requerido: ${npmRange}.`);
  } else if (!satisfiesRange(parsedNpm.raw, npmRange)) {
    errors.push(
      `Versión de npm incompatible: ${parsedNpm.raw}. Este proyecto requiere npm ${npmRange} (referencia: 11.16.0).`
    );
  }

  return {
    ok: errors.length === 0,
    node: parsedNode?.raw ?? null,
    npm: parsedNpm?.raw ?? null,
    nodeRange,
    npmRange,
    errors,
  };
}

function main() {
  const __dirname = path.dirname(fileURLToPath(import.meta.url));
  const pkgPath = path.resolve(__dirname, "..", "package.json");
  const pkg = JSON.parse(fs.readFileSync(pkgPath, "utf8"));

  const result = checkRuntime({
    nodeVersion: process.version,
    npmVersion: detectNpmVersionFromEnv(),
    pkg,
  });

  if (!result.ok) {
    console.error("[check-runtime] ERROR de compatibilidad de entorno:");
    for (const err of result.errors) {
      console.error(`  - ${err}`);
    }
    process.exit(1);
  }

  console.log(
    `[check-runtime] OK — Node.js v${result.node} (rango ${result.nodeRange}) | npm ${result.npm} (rango ${result.npmRange})`
  );
}

const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isDirectRun) {
  main();
}
