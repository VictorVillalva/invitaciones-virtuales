import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";
import { checkRuntime } from "../../../scripts/check-runtime.mjs";

const pkg = JSON.parse(
  fs.readFileSync(path.resolve(process.cwd(), "package.json"), "utf8")
);

describe("Lote 5 — Validación de runtime Node.js y npm (check-runtime)", () => {
  it("acepta el runtime de referencia (Node 24.18.0 + npm 11.16.0)", () => {
    const res = checkRuntime({ nodeVersion: "v24.18.0", npmVersion: "11.16.0", pkg });
    expect(res.ok).toBe(true);
    expect(res.errors).toEqual([]);
  });

  it("acepta versión mínima compatible dentro del rango (Node 24.18.0 + npm 11.16.0)", () => {
    const res = checkRuntime({ nodeVersion: "24.18.0", npmVersion: "11.16.0", pkg });
    expect(res.ok).toBe(true);
  });

  it("rechaza Node.js inferior al mínimo (24.17.9 y 22.22.2)", () => {
    const res1 = checkRuntime({ nodeVersion: "v24.17.9", npmVersion: "11.16.0", pkg });
    expect(res1.ok).toBe(false);
    expect(res1.errors[0]).toContain("Node.js incompatible");

    const res2 = checkRuntime({ nodeVersion: "v22.22.2", npmVersion: "11.16.0", pkg });
    expect(res2.ok).toBe(false);
    expect(res2.errors[0]).toContain("Node.js incompatible");
  });

  it("rechaza major de Node.js no soportada (25.0.0 y 26.0.0)", () => {
    const res = checkRuntime({ nodeVersion: "v25.0.0", npmVersion: "11.16.0", pkg });
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toContain("24.18.0");
  });

  it("rechaza versión de npm incompatible (10.9.0 y 12.0.0)", () => {
    const res1 = checkRuntime({ nodeVersion: "v24.18.0", npmVersion: "10.9.0", pkg });
    expect(res1.ok).toBe(false);
    expect(res1.errors[0]).toContain("npm incompatible");

    const res2 = checkRuntime({ nodeVersion: "v24.18.0", npmVersion: "12.0.0", pkg });
    expect(res2.ok).toBe(false);
  });

  it("rechaza con mensaje claro cuando npm no es identificable", () => {
    const res = checkRuntime({ nodeVersion: "v24.18.0", npmVersion: null, pkg });
    expect(res.ok).toBe(false);
    expect(res.errors[0]).toContain("No se pudo identificar la versión de npm");
  });
});
