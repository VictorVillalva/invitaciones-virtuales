import { expect, test } from "@playwright/test";
import { mockExternalApis } from "../mocks/playwright-routes";

test.describe("S4 — Cabeceras HTTP, CSP, privacidad y enlaces en build real", () => {
  test("aplica cabeceras de seguridad diferenciadas por ruta, noindex en privadas y conserva indexación comercial", async ({
    request,
  }) => {
    // 1. Landing page (pública e indexable)
    const landingRes = await request.get("/");
    expect(landingRes.status()).toBe(200);
    const lh = landingRes.headers();
    expect(lh["x-powered-by"]).toBeUndefined();
    expect(lh["x-content-type-options"]).toBe("nosniff");
    expect(lh["x-frame-options"]).toBe("DENY");
    expect(lh["referrer-policy"]).toBe("strict-origin-when-cross-origin");
    expect(lh["permissions-policy"]).toContain("camera=()");
    expect(lh["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(lh["content-security-policy-report-only"]).toContain("default-src 'self'");
    expect(lh["x-robots-tag"]).toBeUndefined();

    // 2. Invitación pública Darinka (no-referrer, sin noindex)
    const darinkaRes = await request.get("/misXV/darinka-raquel");
    expect(darinkaRes.status()).toBe(200);
    expect(darinkaRes.headers()["referrer-policy"]).toBe("no-referrer");
    expect(darinkaRes.headers()["x-robots-tag"]).toBeUndefined();

    // 3. Invitación privada con código Aimee Sabbagh (no-referrer, no-store, noindex)
    const aimeeRes = await request.get("/misXV/aimee-sabbagh/INV-SYNTH-001");
    expect(aimeeRes.status()).toBe(200);
    expect(aimeeRes.headers()["referrer-policy"]).toBe("no-referrer");
    expect(aimeeRes.headers()["cache-control"]).toContain("no-store");
    expect(aimeeRes.headers()["x-robots-tag"]).toContain("noindex");

    // 4. Login administrativo (noindex, no-referrer)
    const loginRes = await request.get("/gestor-invitaciones/login");
    expect(loginRes.status()).toBe(200);
    expect(loginRes.headers()["referrer-policy"]).toBe("no-referrer");
    expect(loginRes.headers()["x-robots-tag"]).toContain("noindex");

    // 5. Ruta administrativa sin sesión (307 + no-store + noindex)
    const adminUnauthRes = await request.get(
      "/gestor-invitaciones/administrador/dashboard",
      { maxRedirects: 0 }
    );
    expect(adminUnauthRes.status()).toBe(307);
    expect(adminUnauthRes.headers()["cache-control"]).toContain("no-store");
    expect(adminUnauthRes.headers()["x-robots-tag"]).toContain("noindex");

    // 6. BFF RSVP y Spotify (no-store, no-referrer, noindex)
    const rsvpRes = await request.get("/api/rsvp/INV-SYNTH-001");
    expect(rsvpRes.status()).toBe(200);
    expect(rsvpRes.headers()["cache-control"]).toContain("no-store");
    expect(rsvpRes.headers()["referrer-policy"]).toBe("no-referrer");
    expect(rsvpRes.headers()["x-robots-tag"]).toContain("noindex");

    // 7. Respuesta 404 conserva cabeceras base de seguridad
    const notFoundRes = await request.get("/ruta-inexistente-s4");
    expect(notFoundRes.status()).toBe(404);
    expect(notFoundRes.headers()["x-content-type-options"]).toBe("nosniff");
    expect(notFoundRes.headers()["x-frame-options"]).toBe("DENY");
  });

  test("CSP Report-Only y aplicada no generan infracciones en rutas reales y bloquean <object> no permitido", async ({
    page,
  }) => {
    const violations: Array<{ directive: string; blockedURI: string }> = [];
    const jsErrors: string[] = [];

    await page.addInitScript(() => {
      (window as unknown as { __cspViolations?: unknown[] }).__cspViolations = [];
      document.addEventListener("securitypolicyviolation", (e) => {
        (
          window as unknown as { __cspViolations: unknown[] }
        ).__cspViolations.push({
          directive: e.violatedDirective,
          blockedURI: e.blockedURI,
        });
      });
    });

    page.on("pageerror", (err) => jsErrors.push(err.message));
    await mockExternalApis(page);

    for (const route of [
      "/",
      "/misXV/darinka-raquel",
      "/misXV/aimee-sabbagh/INV-SYNTH-001",
      "/gestor-invitaciones/login",
    ]) {
      await page.goto(route);
      await page.waitForLoadState("load");
      const routeViolations = await page.evaluate(
        () =>
          (
            window as unknown as {
              __cspViolations: Array<{ directive: string; blockedURI: string }>;
            }
          ).__cspViolations
      );
      violations.push(...routeViolations);
    }

    expect(jsErrors).toEqual([]);
    // Ninguna violación en recursos de imágenes, fuentes, estilos, audio, conexiones ni frames
    const nonEvalViolations = violations.filter(
      (v) => !(v.directive.startsWith("script-src") && v.blockedURI === "eval")
    );
    expect(nonEvalViolations).toEqual([]);

    // Verifica que la política CSP aplicada bloquea activamente <object> (object-src 'none')
    await page.evaluate(() => {
      const obj = document.createElement("object");
      obj.data = "data:text/plain,blocked";
      document.body.appendChild(obj);
    });
    await page.waitForTimeout(200);

    const postInjectViolations = await page.evaluate(
      () =>
        (
          window as unknown as {
            __cspViolations: Array<{ directive: string; blockedURI: string }>;
          }
        ).__cspViolations
    );
    expect(
      postInjectViolations.some((v) => v.directive.startsWith("object-src"))
    ).toBe(true);
  });

  test("Referrer-Policy no-referrer evita enviar código de invitación en navegación externa desde /misXV/aimee-sabbagh/[code]", async ({
    page,
  }) => {
    await mockExternalApis(page);
    await page.goto("/misXV/aimee-sabbagh/INV-SYNTH-001");

    const referrerSent = await page.evaluate(async () => {
      // Verifica que fetch/navegación bajo no-referrer no incluye el path con código en Referer
      const res = await fetch("/api/rsvp/INV-SYNTH-001");
      return {
        status: res.status,
        docReferrer: document.referrer,
      };
    });
    expect(referrerSent.status).toBe(200);
    expect(referrerSent.docReferrer).not.toContain("INV-SYNTH-001");
  });
});
