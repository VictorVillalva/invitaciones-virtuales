import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import ApartaFechaInvitation from "@/components/components-invitations/ApartaFecha-Invitation";
import ConfirmacionWhatsapp from "@/components/components-invitations/Confirmacion/Confirmacion-Whatsapp";
import { worstCaseGuest } from "../fixtures/synthetic-data";

describe("Componentes compartidos de invitaciones", () => {
  describe("ConfirmacionWhatsapp", () => {
    it("genera enlace de WhatsApp con mensaje codificado correctamente", () => {
      render(
        <ConfirmacionWhatsapp
          phone="5210000000000"
          messageText="¡Hola! Confirmo asistencia para 2 personas & niños."
          buttonText="Confirmar por WhatsApp"
        />
      );

      const link = screen.getByRole("link", {
        name: /Confirmar por WhatsApp/i,
      });
      expect(link).toHaveAttribute(
        "href",
        "https://wa.me/5210000000000?text=%C2%A1Hola!%20Confirmo%20asistencia%20para%202%20personas%20%26%20ni%C3%B1os."
      );
      expect(link).toHaveAttribute("target", "_blank");
    });

    it("renderiza textos largos y caracteres especiales sin truncar el enlace", () => {
      render(
        <ConfirmacionWhatsapp
          phone="5210000000000"
          title="Confirmación Especial"
          message={`Invitado: ${worstCaseGuest.name}`}
          messageText={`Hola, soy ${worstCaseGuest.name}`}
        />
      );

      expect(
        screen.getByText(`Invitado: ${worstCaseGuest.name}`)
      ).toBeInTheDocument();
      const link = screen.getByRole("link", { name: /Confirmar/i });
      expect(link.getAttribute("href")).toContain("https://wa.me/5210000000000?text=");
    });
  });

  describe("ApartaFechaInvitation", () => {
    it("renderiza título por defecto y fecha proporcionada", () => {
      render(<ApartaFechaInvitation date="27 de Diciembre de 2026" />);

      expect(
        screen.getByRole("heading", { name: "Aparta la fecha" })
      ).toBeInTheDocument();
      expect(screen.getByText("27 de Diciembre de 2026")).toBeInTheDocument();
    });

    it("renderiza título personalizado", () => {
      render(
        <ApartaFechaInvitation
          title="Save the Date"
          date="31 de Enero de 2027"
        />
      );

      expect(
        screen.getByRole("heading", { name: "Save the Date" })
      ).toBeInTheDocument();
      expect(screen.getByText("31 de Enero de 2027")).toBeInTheDocument();
    });
  });
});
