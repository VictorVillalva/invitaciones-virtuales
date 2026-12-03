import { expect, test } from "@playwright/test";
import { mockExternalApis } from "../mocks/playwright-routes";

test.describe("Landing Page y Rutas de Invitaciones", () => {
  test("Landing page (/) carga sin errores JS ni desbordamiento horizontal", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");
    await page.waitForLoadState("load");

    await expect(
      page.getByRole("heading", { name: /Invitaciones digitales que cobran vida/i })
    ).toBeVisible();
    await expect(page.getByRole("tab", { name: "XV Años" })).toBeVisible();

    const hasOverflowDesktop = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasOverflowDesktop).toBe(false);
    expect(errors).toEqual([]);
  });

  test("Invitación Darinka Raquel (/misXV/darinka-raquel) carga en móvil con contenido, WhatsApp y sin errores JS", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/darinka-raquel");
    await page.waitForLoadState("load");

    await expect(page.getByText("Darinka Raquel").first()).toBeVisible();
    await expect(page.getByText("21 de Diciembre 2025")).toBeVisible();

    const waLink = page.locator('a[href^="https://wa.me/"]').first();
    await expect(waLink).toHaveAttribute("href", /https:\/\/wa\.me\//);
    expect(errors).toEqual([]);
  });

  test("Invitación Aimee Sabbagh (/misXV/aimee-sabbagh/[code]) carga con datos sintéticos mockeados", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await mockExternalApis(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/aimee-sabbagh/INV-SYNTH-001");
    await page.waitForLoadState("networkidle");

    await expect(
      page.getByText("Aimee Lizeth Sabbagh Martínez").first()
    ).toBeVisible();
    await expect(page.getByText("27 de Diciembre de 2025")).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Confirmación Aimee Sabbagh (/misXV/aimee-sabbagh/confirmacion/[code]) muestra invitado mockeado", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await mockExternalApis(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/aimee-sabbagh/confirmacion/INV-SYNTH-001");
    await page.waitForLoadState("networkidle");

    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Confirma tu asistencia" })
    ).toBeVisible();
    expect(errors).toEqual([]);
  });

  test("Confirmación Aimee Sabbagh permite seleccionar pases con Radix Select real y confirmar", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await mockExternalApis(page);
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/aimee-sabbagh/confirmacion/INV-SYNTH-001");
    await page.waitForLoadState("load");

    const triggers = page.locator('button[role="combobox"]');
    await expect(triggers).toHaveCount(2);

    // Select real de adultos (Radix UI)
    await triggers.nth(0).click();
    await page.getByRole("option", { name: "2 adultos" }).click();

    // Select real de menores (Radix UI)
    await triggers.nth(1).click();
    await page.getByRole("option", { name: "1 niño" }).click();

    await page.getByRole("button", { name: "Confirmar" }).click();
    await expect(
      page.getByText("¡Haz confirmado tu asistencia con éxito!")
    ).toBeVisible();
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(
      page.getByRole("heading", { name: "Pase de entrada" })
    ).toBeVisible();
    expect(errors).toEqual([]);
  });
});
