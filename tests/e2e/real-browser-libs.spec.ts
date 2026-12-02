import { expect, test } from "@playwright/test";
import { syntheticAdminGuestList, syntheticUser } from "../fixtures/synthetic-data";

test.describe("Integración real en navegador: Axios (browser adapter) y js-cookie", () => {
  test("LoginForm envía JSON real, persiste cookie real en navegador y dashboard envía cabecera Authorization", async ({
    page,
  }) => {
    let capturedLoginPayload: unknown = null;
    let capturedAuthHeader: string | undefined;

    await page.route("**/api/invitation/sign-in", async (route) => {
      capturedLoginPayload = route.request().postDataJSON();
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: syntheticUser }),
      });
    });

    await page.route("**/api/guests/invitation/**", async (route) => {
      capturedAuthHeader = route.request().headers()["authorization"];
      await route.fulfill({
        status: 200,
        contentType: "application/json",
        body: JSON.stringify({ data: { guestList: syntheticAdminGuestList } }),
      });
    });

    await page.goto("/gestor-invitaciones/login");
    await page.getByLabel("Usuario").fill("usuario.prueba");
    await page
      .getByLabel("Contraseña", { exact: true })
      .fill("clave-sintetica-123");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(
      /\/gestor-invitaciones\/administrador\/dashboard/
    );
    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();

    expect(capturedLoginPayload).toEqual({
      credentials: {
        username: "usuario.prueba",
        password: "clave-sintetica-123",
      },
    });
    expect(capturedAuthHeader).toBe(syntheticUser.token);

    const cookies = await page.context().cookies();
    const tokenCookie = cookies.find((c) => c.name === "token");
    expect(tokenCookie?.value).toBe(syntheticUser.token);
  });
});
