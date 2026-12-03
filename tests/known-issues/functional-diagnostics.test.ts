import { describe, it, expect } from "vitest";
import fs from "node:fs";
import path from "node:path";

describe("Diagnóstico Fase 04.1 — Reproducción de defectos FUNC-001 y RESP-001", () => {
  it("[FUNC-001] app-sidebar y breadcrumbs admin apuntan a rutas sin prefijo /gestor-invitaciones", () => {
    const sidebar = fs.readFileSync(
      path.resolve(process.cwd(), "src/components/components-admin/app-sidebar.tsx"),
      "utf8"
    );
    const lista = fs.readFileSync(
      path.resolve(
        process.cwd(),
        "src/app/gestor-invitaciones/administrador/lista-invitados/page.tsx"
      ),
      "utf8"
    );
    expect(sidebar).toContain('href="/administrador/dashboard"');
    expect(lista).toContain('href: "/administrador/lista-invitados"');
  });

  it("[RESP-001] GaleriaFotos-Invitation usa ancho fijo w-[360px] que desborda 320px", () => {
    const galeria = fs.readFileSync(
      path.resolve(
        process.cwd(),
        "src/components/components-invitations/GaleriaFotos-Invitation.tsx"
      ),
      "utf8"
    );
    expect(galeria).toContain('className="w-[360px]"');
  });
});
