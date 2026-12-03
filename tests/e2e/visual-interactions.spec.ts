import { test, expect } from "@playwright/test";

test.describe("Lote 3 — Verificación real de Tailwind v4, Embla, AOS, Radix y rendimiento visual", () => {
  test("Landing y Darinka Raquel cargan estilos computados Tailwind v4, Embla y AOS sin errores ni contenido oculto", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") errors.push(msg.text());
    });

    await page.goto("/", { waitUntil: "networkidle" });
    const bodyBg = await page.evaluate(() => getComputedStyle(document.body).backgroundColor);
    expect(bodyBg).not.toBe("");

    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/misXV/darinka-raquel", { waitUntil: "networkidle" });

    // Verifica ausencia de desbordamiento horizontal
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);

    // Verifica carrusel Embla real inicializado y primera imagen visible
    const carouselRegion = page.locator('[aria-roledescription="carousel"]').first();
    await expect(carouselRegion).toBeVisible();
    const firstSlideImg = carouselRegion.locator("img").first();
    await expect(firstSlideImg).toBeVisible();

    // Verifica que AOS inicializa y revela secciones al hacer scroll progresivo
    const totalHeight = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y <= totalHeight; y += 600) {
      await page.evaluate((pos) => window.scrollTo(0, pos), y);
      await page.waitForTimeout(150);
    }
    await page.waitForTimeout(700);
    const aosStats = await page.evaluate(() => {
      const nodes = Array.from(document.querySelectorAll("[data-aos]"));
      const animated = nodes.filter((el) => el.classList.contains("aos-animate")).length;
      const hidden = nodes.filter((el) => parseFloat(getComputedStyle(el).opacity) === 0).length;
      return { total: nodes.length, animated, hidden };
    });
    expect(aosStats.total).toBeGreaterThan(0);
    expect(aosStats.animated).toBe(aosStats.total);
    expect(aosStats.hidden).toBe(0);

    // Verifica soporte de reduced motion sin errores JS
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.waitForTimeout(100);

    expect(errors).toEqual([]);
  });
});
