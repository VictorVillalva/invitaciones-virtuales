import React from "react";
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import Home from "@/app/page";

describe("Fase 07.4 — Landing interactiva Rabe con reproducción real", () => {
  beforeEach(() => {
    vi.spyOn(window.HTMLMediaElement.prototype, "load").mockImplementation(() => {});
    vi.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(function (
      this: HTMLMediaElement
    ) {
      Object.defineProperty(this, "paused", { value: true, configurable: true });
      this.dispatchEvent(new Event("pause"));
    });
    vi.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(function (
      this: HTMLMediaElement
    ) {
      Object.defineProperty(this, "paused", { value: false, configurable: true });
      this.dispatchEvent(new Event("play"));
      return Promise.resolve();
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("permite cambiar celebraciones, abrir/cerrar sobre, reproducir música real sin simultaneidad y confirmar RSVP", async () => {
    const user = userEvent.setup();
    render(<Home />);

    // Selector de celebraciones: inicia en XV Años y cambia a Boda
    expect(screen.getByRole("tab", { name: "XV Años" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getAllByText("Sofía Valdés").length).toBeGreaterThanOrEqual(1);

    await user.click(screen.getByRole("tab", { name: "Boda" }));
    expect(screen.getByRole("tab", { name: "Boda" })).toHaveAttribute(
      "aria-selected",
      "true"
    );
    expect(screen.getAllByText("Camila & Diego").length).toBeGreaterThanOrEqual(1);

    // Sobre digital: cerrar y volver a abrir
    await user.click(screen.getByRole("button", { name: /Cerrar sobre/i }));
    await user.click(screen.getByRole("button", { name: /Abrir sobre/i }));

    // Reproductor de música real en Hero y exclusión mutua con Beneficios
    const playButtons = screen.getAllByRole("button", {
      name: /Reproducir música de fondo/i,
    });
    expect(playButtons).toHaveLength(2);
    const [heroMusicBtn, benefitsMusicBtn] = playButtons;

    await user.click(heroMusicBtn);
    expect(heroMusicBtn).toHaveAttribute("aria-pressed", "true");
    expect(benefitsMusicBtn).toHaveAttribute("aria-pressed", "false");

    // Al reproducir en Beneficios, el reproductor del Hero se pausa automáticamente
    await user.click(benefitsMusicBtn);
    expect(benefitsMusicBtn).toHaveAttribute("aria-pressed", "true");
    expect(heroMusicBtn).toHaveAttribute("aria-pressed", "false");

    // Confirmación RSVP local y reinicio
    await user.click(screen.getByRole("button", { name: /Confirmar ejemplo/i }));
    expect(screen.getByText(/Asistencia confirmada/i)).toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: /Reiniciar simulación/i }));
    expect(
      screen.getByRole("button", { name: /Confirmar ejemplo/i })
    ).toBeInTheDocument();

    // Control discreto de pausa ambiental (WCAG 2.2.2)
    const pauseMotionBtn = screen.getByRole("button", {
      name: /Pausar animaciones ambientales/i,
    });
    await user.click(pauseMotionBtn);
    expect(pauseMotionBtn).toHaveAttribute("aria-pressed", "true");
    await user.click(pauseMotionBtn);
    expect(pauseMotionBtn).toHaveAttribute("aria-pressed", "false");
  });

  it("permite interactuar con beneficios Bento (estilos, copia y RSVP) y línea de tiempo del proceso", async () => {
    const user = userEvent.setup();
    render(<Home />);

    // Beneficio 1: Personalización (cambio de estilo Botánico -> Gala)
    const galaBtn = screen.getByRole("button", { name: "Gala" });
    await user.click(galaBtn);
    expect(galaBtn).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("Noche de Gala")).toBeInTheDocument();

    // Beneficio 3: Simulación de copia de enlace
    await user.click(screen.getByRole("button", { name: /Probar copia/i }));
    expect(screen.getByText(/Copiado \(ejemplo\)/i)).toBeInTheDocument();

    // Beneficio 4: Confirmación en línea (contador local)
    await user.click(
      screen.getByRole("button", { name: /Simular confirmación/i })
    );
    expect(screen.getByText(/26 pases \(ejemplo\)/i)).toBeInTheDocument();

    // Proceso de contratación interactivo (4 pasos visibles y selección dinámica)
    expect(screen.getByText(/Paso 01 de 04/i)).toBeInTheDocument();
    await user.click(
      screen.getByRole("button", { name: /Ver siguiente paso/i })
    );
    expect(screen.getByText(/Paso 02 de 04/i)).toBeInTheDocument();
  });

  it("preserva reglas comerciales: 3 paquetes, WhatsApp seguro, 3 Ver Invitación deshabilitados y sin Facebook/Instagram", () => {
    const { container } = render(<Home />);

    expect(screen.getByText("Invitación Core")).toBeInTheDocument();
    expect(screen.getByText("Invitación Rise")).toBeInTheDocument();
    expect(screen.getByText("Invitación Nova")).toBeInTheDocument();

    const viewButtons = screen.getAllByRole("button", { name: /Ver Invitación/i });
    expect(viewButtons).toHaveLength(3);
    for (const btn of viewButtons) {
      expect(btn).toBeDisabled();
    }
    expect(screen.getAllByText("Próximamente")).toHaveLength(3);

    expect(screen.queryByRole("link", { name: /Facebook/i })).toBeNull();
    expect(screen.queryByRole("link", { name: /Instagram/i })).toBeNull();

    const waLinks = Array.from(container.querySelectorAll("a")).filter((a) =>
      (a.getAttribute("href") ?? "").startsWith("https://wa.me/")
    );
    expect(waLinks.length).toBeGreaterThanOrEqual(3);
    for (const wa of waLinks) {
      expect(wa).toHaveAttribute("rel", "noopener noreferrer");
      expect(wa).toHaveAttribute("target", "_blank");
    }
  });

  it("menú móvil abre, cierra con Escape restaurando foco y navega", async () => {
    const user = userEvent.setup();
    render(<Home />);

    const toggle = screen.getByRole("button", {
      name: /Abrir menú de navegación/i,
    });
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");

    await user.keyboard("{Escape}");
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(document.activeElement).toBe(toggle);

    await user.click(toggle);
    const drawer = document.getElementById("mobile-nav-drawer") as HTMLElement;
    await user.click(within(drawer).getByRole("link", { name: "Paquetes" }));
    expect(toggle).toHaveAttribute("aria-expanded", "false");
  });

  it("Fase 08.2 — incluye enlace de salto al contenido y estados dinámicos polite sin saturar la cuenta regresiva", () => {
    const { container } = render(<Home />);

    const skipLink = screen.getByRole("link", {
      name: /Saltar al contenido principal/i,
    });
    expect(skipLink).toHaveAttribute("href", "#hero-heading");

    const liveRegions = container.querySelectorAll("[aria-live]");
    expect(liveRegions.length).toBeGreaterThanOrEqual(1);
    for (const region of Array.from(liveRegions)) {
      expect(region.textContent).not.toMatch(/Segundos/i);
    }
  });
});
