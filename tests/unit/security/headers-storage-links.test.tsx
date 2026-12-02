import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import nextConfig from "../../../next.config";
import ConfirmacionWhatsapp from "@/components/components-invitations/Confirmacion/Confirmacion-Whatsapp";
import {
  readBoundedSearchCache,
  writeBoundedSearchCache,
} from "@/hooks/useSearch";

describe("S4 — Cabeceras, enlaces externos y almacenamiento acotado", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it("next.config.ts desactiva X-Powered-By y define cabeceras de seguridad, CSP, no-store y noindex sin contradicciones", async () => {
    expect(nextConfig.poweredByHeader).toBe(false);
    const rules = await nextConfig.headers?.();
    expect(rules).toBeDefined();

    const bySource = new Map(
      (rules ?? []).map((r) => [
        r.source,
        new Map(r.headers.map((h) => [h.key, h.value])),
      ])
    );

    const global = bySource.get("/:path*");
    expect(global?.get("X-Content-Type-Options")).toBe("nosniff");
    expect(global?.get("X-Frame-Options")).toBe("DENY");
    expect(global?.get("Referrer-Policy")).toBe(
      "strict-origin-when-cross-origin"
    );
    expect(global?.get("Permissions-Policy")).toContain("camera=()");
    expect(global?.get("Permissions-Policy")).toContain("microphone=()");
    expect(global?.get("Permissions-Policy")).not.toContain("interest-cohort");

    const enforcedCsp = global?.get("Content-Security-Policy") ?? "";
    expect(enforcedCsp).toContain("frame-ancestors 'none'");
    expect(enforcedCsp).toContain("object-src 'none'");
    expect(enforcedCsp).toContain("base-uri 'self'");
    expect(enforcedCsp).toContain("form-action 'self'");

    const reportOnlyCsp = global?.get("Content-Security-Policy-Report-Only") ?? "";
    expect(reportOnlyCsp).not.toContain("unsafe-eval");
    expect(reportOnlyCsp).not.toContain("report-uri");
    expect(reportOnlyCsp).not.toContain("report-to");

    expect(bySource.get("/misXV/:path*")?.get("Referrer-Policy")).toBe(
      "no-referrer"
    );
    expect(
      bySource.get("/misXV/aimee-sabbagh/:path*")?.get("X-Robots-Tag")
    ).toContain("noindex");
    expect(
      bySource.get("/misXV/aimee-sabbagh/:path*")?.get("Cache-Control")
    ).toContain("no-store");
    expect(
      bySource.get("/gestor-invitaciones/:path*")?.get("X-Robots-Tag")
    ).toContain("noindex");
    expect(bySource.get("/api/:path*")?.get("Cache-Control")).toContain(
      "no-store"
    );
  });

  it("ConfirmacionWhatsapp incluye rel='noopener noreferrer' y sanitiza el teléfono", () => {
    render(
      <ConfirmacionWhatsapp
        phone="+52 (55) 1234-5678"
        messageText="Confirmo asistencia"
        buttonText="Confirmar WA"
      />
    );

    const link = screen.getByRole("link", { name: /Confirmar WA/i });
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");
    expect(link).toHaveAttribute(
      "href",
      "https://wa.me/525512345678?text=Confirmo%20asistencia"
    );
  });

  it("useSearch cache acota cantidad, respeta TTL, limpia JSON corrupto y preserva claves ajenas", () => {
    localStorage.setItem("userData", '{"uuid":"keep"}');

    const now = 1_700_000_000_000;
    writeBoundedSearchCache("vals", 3, now);
    expect(readBoundedSearchCache("vals", now + 1000)).toBe(true);
    // Expirado tras 10 minutos
    expect(readBoundedSearchCache("vals", now + 11 * 60 * 1000)).toBe(false);
    expect(localStorage.getItem("spotify_search_cache:vals")).toBeNull();

    // JSON corrupto se limpia sin lanzar excepción
    localStorage.setItem("spotify_search_cache:corrupta", "{bad-json");
    expect(readBoundedSearchCache("corrupta", now)).toBe(false);
    expect(localStorage.getItem("spotify_search_cache:corrupta")).toBeNull();

    // Límite máximo de 20 entradas
    for (let i = 0; i < 25; i += 1) {
      writeBoundedSearchCache(`cancion-${i}`, 1, now + i * 1000);
    }
    let cacheCount = 0;
    for (let i = 0; i < localStorage.length; i += 1) {
      if (localStorage.key(i)?.startsWith("spotify_search_cache:")) {
        cacheCount += 1;
      }
    }
    expect(cacheCount).toBeLessThanOrEqual(20);
    expect(localStorage.getItem("userData")).toBe('{"uuid":"keep"}');

    // Límite de 32,768 bytes reales (no escribe entradas sobredimensionadas)
    writeBoundedSearchCache("x".repeat(40_000), 1, now);
    expect(
      localStorage.getItem(`spotify_search_cache:${"x".repeat(40_000)}`)
    ).toBeNull();
  });

  it("useSearch cache maneja QuotaExceededError y SecurityError sin lanzar excepciones", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("Quota exceeded", "QuotaExceededError");
    });
    expect(() => writeBoundedSearchCache("test", 1)).not.toThrow();

    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("Denied", "SecurityError");
    });
    expect(readBoundedSearchCache("test")).toBe(false);
  });
});
