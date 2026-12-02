import { expect, test } from "@playwright/test";

const SYNTHETIC_SECRET = "SYNTHETIC_SECRET_DO_NOT_EXPOSE_98765";

test.describe("E2E real BFF RSVP (/api/rsvp/[code] contra upstream local)", () => {
  test("consulta invitado, confirma con Radix Select real, y no expone secreto ni llama directo al upstream", async ({
    page,
  }) => {
    const externalRequests: string[] = [];
    const leakedSecrets: string[] = [];

    page.on("request", (req) => {
      const url = req.url();
      if (url.includes("127.0.0.1:4010")) {
        externalRequests.push(url);
      }
      if (JSON.stringify(req.headers()).includes(SYNTHETIC_SECRET)) {
        leakedSecrets.push(`REQ_HEADER:${url}`);
      }
    });

    page.on("response", async (res) => {
      const url = res.url();
      if (url.includes("/api/rsvp/") || url.includes("/misXV/")) {
        const text = await res.text().catch(() => "");
        if (text.includes(SYNTHETIC_SECRET)) {
          leakedSecrets.push(`RES_BODY:${url}`);
        }
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/aimee-sabbagh/confirmacion/INV-SYNTH-001");
    await page.waitForLoadState("load");

    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();

    const triggers = page.locator('button[role="combobox"]');
    await expect(triggers).toHaveCount(2);

    await triggers.nth(0).click();
    await page.getByRole("option", { name: "2 adultos" }).click();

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

    expect(externalRequests).toEqual([]);
    expect(leakedSecrets).toEqual([]);
  });

  test("cuando el upstream falla (500), el BFF rechaza y la UI permite reintentar sin falso éxito (DIAG-004)", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/aimee-sabbagh/confirmacion/INV-FAIL-001");
    await page.waitForLoadState("load");

    await expect(page.getByText("Invitado Error Demo")).toBeVisible();

    const triggers = page.locator('button[role="combobox"]');
    await triggers.nth(0).click();
    await page.getByRole("option", { name: "1 adulto" }).click();

    await page.getByRole("button", { name: "Confirmar" }).click();

    await expect(
      page.getByRole("heading", { name: /Ocurrió un error/ })
    ).toBeVisible();
    await expect(page.getByRole("heading", { name: "Pase de entrada" })).toHaveCount(0);
    await page.getByRole("button", { name: "Continuar" }).click();
    await expect(
      page.getByRole("heading", { name: "Confirma tu asistencia" })
    ).toBeVisible();
  });
});
