import { expect, test } from "@playwright/test";
import { syntheticUser } from "../fixtures/synthetic-data";
import { mockExternalApis } from "../mocks/playwright-routes";

const VIEWPORTS = [
  { name: "mobile-390x844", width: 390, height: 844 },
  { name: "tablet-768x1024", width: 768, height: 1024 },
  { name: "desktop-1440x900", width: 1440, height: 900 },
  { name: "ultrawide-2560x1080", width: 2560, height: 1080 },
];

const PUBLIC_VIEWS = [
  { slug: "landing", url: "/" },
  { slug: "darinka-raquel", url: "/misXV/darinka-raquel" },
  { slug: "aimee-sabbagh", url: "/misXV/aimee-sabbagh/INV-SYNTH-001" },
  {
    slug: "aimee-confirmacion",
    url: "/misXV/aimee-sabbagh/confirmacion/INV-SYNTH-001",
  },
  { slug: "admin-login", url: "/gestor-invitaciones/login" },
];

test.describe("Línea base de regresión visual", () => {
  for (const view of PUBLIC_VIEWS) {
    for (const vp of VIEWPORTS) {
      test(`Compara baseline ${view.slug} en ${vp.name}`, async ({ page }) => {
        await page.clock.install({ time: new Date("2026-06-01T12:00:00Z") });
        await mockExternalApis(page);
        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(view.url);
        if (view.slug === "landing") {
          await page.waitForLoadState("networkidle");
          await page.evaluate(async () => {
            await document.fonts.ready;
            const waitImages = Promise.all(
              Array.from(document.images).map(async (img) => {
                if (!img.complete && img.loading !== "lazy") {
                  await new Promise<void>((resolve) => {
                    img.addEventListener("load", () => resolve(), { once: true });
                    img.addEventListener("error", () => resolve(), { once: true });
                  });
                }
                if (img.complete) {
                  await img.decode().catch(() => {});
                }
              })
            );
            await Promise.race([
              waitImages,
              new Promise<void>((resolve) => setTimeout(resolve, 1500)),
            ]);
          });
        } else {
          await page.waitForLoadState("load");
          await page.evaluate(async () => {
            await document.fonts.ready;
            await Promise.all(
              Array.from(document.images).map((img) =>
                img.complete ? img.decode().catch(() => {}) : Promise.resolve()
              )
            );
          });
        }

        await expect(page).toHaveScreenshot(`${view.slug}__${vp.name}.png`, {
          animations: "disabled",
          fullPage: false,
        });
      });
    }
  }

  for (const adminView of [
    { slug: "admin-dashboard", url: "/gestor-invitaciones/administrador/dashboard" },
    { slug: "admin-lista", url: "/gestor-invitaciones/administrador/lista-invitados" },
  ]) {
    for (const vp of VIEWPORTS) {
      test(`Compara baseline ${adminView.slug} en ${vp.name}`, async ({
        page,
        context,
      }) => {
        await page.clock.install({ time: new Date("2026-06-01T12:00:00Z") });
        await mockExternalApis(page);
        await context.addCookies([
          {
            name: "token",
            value: syntheticUser.token,
            domain: "127.0.0.1",
            path: "/",
          },
        ]);
        await page.addInitScript((userStr) => {
          localStorage.setItem("userData", userStr);
        }, JSON.stringify(syntheticUser));

        await page.setViewportSize({ width: vp.width, height: vp.height });
        await page.goto(adminView.url);
        await page.waitForLoadState("load");
        await page.evaluate(async () => {
          await document.fonts.ready;
          const waitImages = Promise.all(
            Array.from(document.images).map((img) =>
              img.complete ? img.decode().catch(() => {}) : Promise.resolve()
            )
          );
          await Promise.race([
            waitImages,
            new Promise<void>((resolve) => setTimeout(resolve, 1500)),
          ]);
        });

        await expect(page).toHaveScreenshot(
          `${adminView.slug}__${vp.name}.png`,
          {
            animations: "disabled",
            fullPage: false,
          }
        );
      });
    }
  }
});
