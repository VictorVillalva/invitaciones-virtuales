import { test, expect } from "@playwright/test";

test.describe("Fase 04.2 — Landing Page (/) funcional y multimedia", () => {
  test("carga imágenes sin 404, valida anclas y menú móvil en viewport 390x844", async ({
    page,
  }) => {
    const pageErrors: string[] = [];
    const failedAssets: string[] = [];
    page.on("pageerror", (err) => pageErrors.push(err.message));
    page.on("response", (res) => {
      if (res.status() >= 400 && !res.url().includes("favicon")) {
        failedAssets.push(`${res.status()} ${res.url()}`);
      }
    });

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/", { waitUntil: "networkidle" });

    // Verifica que todas las imágenes visibles cargaron correctamente
    const brokenImages = await page.evaluate(() =>
      Array.from(document.querySelectorAll("img"))
        .filter((img) => img.complete && img.naturalWidth === 0)
        .map((img) => img.getAttribute("src") || img.alt)
    );
    expect(brokenImages).toEqual([]);

    // Verifica menú móvil: abre, cierra con Escape, abre y cierra al navegar
    const toggle = page.getByRole("button", {
      name: /Abrir menú de navegación|Cerrar menú de navegación/i,
    });
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(toggle).toHaveAttribute("aria-expanded", "false");

    await toggle.click();
    await page.locator("#mobile-nav-drawer a", { hasText: "Beneficios" }).click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await expect(page).toHaveURL(/#beneficios-landing-page/);

    // Verifica sección destino CTA, WhatsApp y ocultación de Facebook/Instagram
    await expect(page.locator("#CTO-Section-landing-page")).toBeVisible();
    await expect(page.getByRole("link", { name: "WhatsApp" })).toHaveAttribute(
      "href",
      "https://wa.me/5219613744444"
    );
    await expect(page.getByRole("link", { name: /Facebook/i })).toHaveCount(0);
    await expect(page.getByRole("link", { name: /Instagram/i })).toHaveCount(0);

    // Verifica los 3 botones "Ver Invitación" deshabilitados, con "Próximamente" y sin navegación
    const verButtons = page.getByRole("button", { name: /Ver Invitación/i });
    await expect(verButtons).toHaveCount(3);
    await expect(page.getByText("Próximamente", { exact: true })).toHaveCount(3);
    const urlBeforeClick = page.url();
    for (let i = 0; i < 3; i++) {
      await expect(verButtons.nth(i)).toBeDisabled();
      await verButtons
        .nth(i)
        .evaluate((el) =>
          el.scrollIntoView({ block: "center", behavior: "instant" })
        );
      await verButtons.nth(i).click({ force: true });
      expect(page.url()).toBe(urlBeforeClick);
    }

    expect(pageErrors).toEqual([]);
    expect(failedAssets).toEqual([]);
  });

  test("Fase 07.4.1 — abrir Select RSVP del Hero no genera franja blanca lateral ni altera geometría", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/", { waitUntil: "networkidle" });

    await page.getByRole("tab", { name: "Graduación" }).click();

    const trigger = page.locator("main section").first().getByRole("combobox");
    await trigger.evaluate((el) =>
      el.scrollIntoView({ block: "center", behavior: "instant" })
    );

    const measure = () =>
      page.evaluate(() => {
        const html = document.documentElement;
        const body = document.body;
        const hero = document.querySelector("main section")!;
        const header = document.querySelector("header")!;
        const hr = hero.getBoundingClientRect();
        const hdr = header.getBoundingClientRect();
        return {
          clientWidth: html.clientWidth,
          scrollWidth: html.scrollWidth,
          marginRight: getComputedStyle(body).marginRight,
          dataScrollLocked: body.getAttribute("data-scroll-locked"),
          heroLeft: hr.left,
          heroWidth: hr.width,
          headerLeft: hdr.left,
          headerWidth: hdr.width,
          scrollY: window.scrollY,
        };
      });

    const before = await measure();

    const box = await trigger.boundingBox();
    expect(box).not.toBeNull();
    await page.mouse.move(box!.x + box!.width / 2, box!.y + box!.height / 2);
    await trigger.click();

    const listbox = page.getByRole("listbox");
    await expect(listbox).toBeVisible();

    const open = await measure();
    expect(open.scrollWidth).toBeLessThanOrEqual(open.clientWidth + 1);
    expect(open.marginRight).toBe("0px");
    expect(Math.abs(open.heroWidth - before.heroWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(open.heroLeft - before.heroLeft)).toBeLessThanOrEqual(1);
    expect(Math.abs(open.headerWidth - before.headerWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(open.headerLeft - before.headerLeft)).toBeLessThanOrEqual(1);

    await page.getByRole("option", { name: "No podremos asistir" }).click();
    await expect(listbox).toBeHidden();
    await expect(trigger).toContainText("No podremos asistir");

    const after = await measure();
    expect(after.dataScrollLocked).toBeNull();
    expect(after.marginRight).toBe("0px");
    expect(after.scrollWidth).toBeLessThanOrEqual(after.clientWidth + 1);
    expect(Math.abs(after.heroWidth - before.heroWidth)).toBeLessThanOrEqual(1);
    expect(Math.abs(after.scrollY - before.scrollY)).toBeLessThanOrEqual(1);
  });
});
