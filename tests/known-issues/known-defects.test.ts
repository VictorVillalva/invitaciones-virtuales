import { NextRequest } from "next/server";
import { describe, expect, it } from "vitest";
import { proxy } from "@/proxy";

/**
 * Suite de defectos preexistentes (KNOWN FAILURE).
 * Cada prueba describe el comportamiento ESPERADO tras remediar el hallazgo DIAG correspondiente.
 * No se deben silenciar ni adaptar estas expectativas para forzar verde.
 */
describe("Defectos preexistentes documentados", () => {
  it("[DIAG-003] middleware debería rechazar una cookie token arbitraria/inválida en dashboard", () => {
    const req = new NextRequest(
      "http://127.0.0.1:3000/gestor-invitaciones/administrador/dashboard",
      { headers: { cookie: "token=cookie-arbitraria-sin-firma" } }
    );
    const res = proxy(req);

    expect(res.status).toBe(307);
    expect(res.headers.get("location")).toContain("/gestor-invitaciones/login");
  });
});
