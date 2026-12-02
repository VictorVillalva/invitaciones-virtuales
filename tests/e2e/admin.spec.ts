import { expect, test } from "@playwright/test";
import { mockExternalApis } from "../mocks/playwright-routes";

test.describe("Panel Administrativo (E2E con backend simulado)", () => {
  test("Redirige a /gestor-invitaciones/login al acceder al dashboard o lista-invitados sin sesión", async ({
    page,
  }) => {
    await page.goto("/gestor-invitaciones/administrador/dashboard");
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);
    await expect(
      page.getByRole("heading", { name: "¡Bienvenido de nuevo!" })
    ).toBeVisible();

    await page.goto("/gestor-invitaciones/administrador/lista-invitados");
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);
  });

  test("Inicia sesión, navega y recarga dashboard/lista-invitados, cierra sesión en UI y bloquea acceso posterior e historial", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await mockExternalApis(page);
    await page.goto("/gestor-invitaciones/login");

    await page.getByLabel("Usuario").fill("usuario.prueba");
    await page.getByLabel("Contraseña", { exact: true }).fill("clave-sintetica-123");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(page).toHaveURL(
      /\/gestor-invitaciones\/administrador\/dashboard/
    );
    await expect(page.getByText("Adultos Confirmados")).toBeVisible();
    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();

    // Recargar dashboard
    await page.reload();
    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();

    // Navegar mediante enlace/ruta a lista-invitados, recargar y filtrar
    await page.goto("/gestor-invitaciones/administrador/lista-invitados");
    await expect(
      page.getByRole("heading", { name: "Lista de Invitados" })
    ).toBeVisible();
    await page.reload();
    await expect(page.getByText("Familia Pérez Demo")).toBeVisible();

    const searchInput = page.getByPlaceholder("Nombre...");
    await searchInput.fill("Aleksandra");
    await expect(
      page.getByText("Aleksandra Wiśniewska-Kowalczyk")
    ).toBeVisible();
    await expect(page.getByText("Familia Pérez Demo")).toHaveCount(0);

    // Cerrar sesión desde la interfaz real (NavUserProvisional)
    await page.getByRole("button", { name: /Demo/i }).click();
    await page.getByRole("menuitem", { name: /Cerrar Sesión/i }).click();

    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);

    // Confirmar eliminación de cookie y localStorage.userData
    const cookiesAfterLogout = await context.cookies();
    expect(cookiesAfterLogout.find((c) => c.name === "token")).toBeUndefined();
    const storedAfterLogout = await page.evaluate(() =>
      localStorage.getItem("userData")
    );
    expect(storedAfterLogout).toBeNull();

    // Intentar regresar mediante historial y acceso directo después de logout
    await page.goBack();
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);

    await page.goto("/gestor-invitaciones/administrador/dashboard");
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);

    expect(errors).toEqual([]);
  });

  test("Muestra error cuando el backend rechaza el login", async ({ page }) => {
    await mockExternalApis(page, { loginStatus: 401 });
    await page.goto("/gestor-invitaciones/login");

    await page.getByLabel("Usuario").fill("usuario.invalido");
    await page.getByLabel("Contraseña", { exact: true }).fill("clave-erronea");
    await page.getByRole("button", { name: "Ingresar" }).click();

    await expect(
      page.getByText("Credenciales inválidas. Por favor, inténtalo de nuevo.")
    ).toBeVisible();
  });

  test("HTTP 401 con cookie arbitraria/expirada limpia sesión, no renderiza datos y redirige a login", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.route("**/api/guests/invitation/**", async (route) => {
      await route.fulfill({
        status: 401,
        contentType: "application/json",
        body: JSON.stringify({ message: "Token expirado o inválido" }),
      });
    });

    await context.addCookies([
      {
        name: "token",
        value: "arbitrary.or.expired.token",
        domain: "127.0.0.1",
        path: "/",
      },
    ]);
    await page.goto("/gestor-invitaciones/login");
    await page.evaluate(() => {
      localStorage.setItem(
        "userData",
        JSON.stringify({
          uuid: "00000000-0000-0000-0000-000000000001",
          username: "usuario.prueba",
        })
      );
    });

    await page.goto("/gestor-invitaciones/administrador/dashboard");
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);

    const cookiesAfter401 = await context.cookies();
    expect(cookiesAfter401.find((c) => c.name === "token")).toBeUndefined();
    const storedAfter401 = await page.evaluate(() =>
      localStorage.getItem("userData")
    );
    expect(storedAfter401).toBeNull();
    expect(errors).toEqual([]);
  });

  test("HTTP 403 mantiene la sesión y muestra estado de acceso denegado sin pantalla en blanco", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await page.route("**/api/guests/invitation/**", async (route) => {
      await route.fulfill({
        status: 403,
        contentType: "application/json",
        body: JSON.stringify({ message: "Forbidden" }),
      });
    });

    await context.addCookies([
      {
        name: "token",
        value: "valid.session.without.permission",
        domain: "127.0.0.1",
        path: "/",
      },
    ]);
    await page.goto("/gestor-invitaciones/login");
    await page.evaluate(() => {
      localStorage.setItem(
        "userData",
        JSON.stringify({
          uuid: "00000000-0000-0000-0000-000000000001",
          username: "usuario.prueba",
        })
      );
    });

    await page.goto("/gestor-invitaciones/administrador/dashboard");
    await expect(page.getByText(/Acceso denegado/i)).toBeVisible();
    const cookiesAfter403 = await context.cookies();
    expect(cookiesAfter403.find((c) => c.name === "token")).toBeDefined();
    expect(errors).toEqual([]);
  });

  test("Maneja localStorage corrupto sin excepciones y redirige a login de forma segura", async ({
    page,
    context,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));

    await context.addCookies([
      {
        name: "token",
        value: "synthetic.token",
        domain: "127.0.0.1",
        path: "/",
      },
    ]);
    await page.addInitScript(() => {
      localStorage.setItem("userData", "{json-corrupto");
    });

    await page.goto("/gestor-invitaciones/administrador/dashboard");
    await expect(page).toHaveURL(/\/gestor-invitaciones\/login/);
    expect(errors).toEqual([]);
  });
});
