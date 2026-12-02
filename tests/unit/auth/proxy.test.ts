import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

describe("Proxy de protección administrativa (src/proxy.ts)", () => {
  it.each([
    "/gestor-invitaciones/administrador",
    "/gestor-invitaciones/administrador/dashboard",
    "/gestor-invitaciones/administrador/lista-invitados",
    "/gestor-invitaciones/administrador/otra/subruta",
  ])("redirige a login cuando falta la cookie en %s", (pathname) => {
    const req = new NextRequest(`http://127.0.0.1:3000${pathname}`);
    const res = proxy(req);

    expect(res.status).toBe(307);
    const location = res.headers.get("location");
    expect(location).not.toBeNull();
    expect(new URL(location as string).pathname).toBe(
      "/gestor-invitaciones/login"
    );
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it("rechaza cookies vacías o solo espacios", () => {
    for (const cookieVal of ["", "   "]) {
      const req = new NextRequest(
        "http://127.0.0.1:3000/gestor-invitaciones/administrador/lista-invitados",
        { headers: { cookie: `token=${cookieVal}` } }
      );
      const res = proxy(req);
      expect(res.status).toBe(307);
    }
  });

  it("permite continuar con token opaco no vacío en rutas administrativas y añade no-store", () => {
    const req = new NextRequest(
      "http://127.0.0.1:3000/gestor-invitaciones/administrador/lista-invitados",
      { headers: { cookie: "token=opaque-session-token-123" } }
    );
    const res = proxy(req);

    expect(res.status).toBe(200);
    expect(res.headers.get("cache-control")).toContain("no-store");
  });

  it.each([
    "/",
    "/gestor-invitaciones/login",
    "/gestor-invitaciones/administrador-publico",
    "/misXV/darinka-raquel",
    "/api/rsvp/INV-01",
    "/api/spotify/search?q=vals",
  ])("no bloquea ni provoca bucles en rutas públicas o prefijos similares (%s)", (pathname) => {
    const req = new NextRequest(`http://127.0.0.1:3000${pathname}`);
    const res = proxy(req);

    expect(res.status).toBe(200);
  });
});
