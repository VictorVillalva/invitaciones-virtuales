import { test, expect } from "@playwright/test";
import { mockExternalApis } from "../mocks/playwright-routes";

const SUPPORTED_VIEWPORTS = [
  { name: "mobile-390", width: 390, height: 844 },
  { name: "mobile-430", width: 430, height: 932 },
  { name: "tablet-768", width: 768, height: 1024 },
  { name: "laptop-1366", width: 1366, height: 768 },
  { name: "desktop-1440", width: 1440, height: 900 },
  { name: "desktop-1920", width: 1920, height: 1080 },
  { name: "ultrawide-2560", width: 2560, height: 1080 },
  { name: "landscape-844x390", width: 844, height: 390 },
];

const ROUTES = [
  "/",
  "/misXV/darinka-raquel",
  "/misXV/aimee-sabbagh/INV-SYNTH-001",
  "/gestor-invitaciones/login",
];

test.describe("Bloque I — Matriz responsive (390px–2560px + landscape)", () => {
  test("rutas clave no presentan desbordamiento horizontal ni errores JS", async ({
    page,
  }) => {
    await mockExternalApis(page);
    const jsErrors: string[] = [];
    page.on("pageerror", (err) => jsErrors.push(err.message));

    for (const route of ROUTES) {
      await page.goto(route, { waitUntil: "domcontentloaded" });
      for (const vp of SUPPORTED_VIEWPORTS) {
        await page.setViewportSize({ width: vp.width, height: vp.height });
        const overflow = await page.evaluate(
          () => document.documentElement.scrollWidth > window.innerWidth
        );
        expect(
          overflow,
          `Desbordamiento horizontal en ${route} @ ${vp.name} (${vp.width}x${vp.height})`
        ).toBe(false);
      }
    }

    expect(jsErrors).toEqual([]);
  });
});
