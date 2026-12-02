import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import ConfirmacionInvitation from "@/components/components-invitations/Confirmacion/CardConfirmacion-Invitation2";
import {
  syntheticGuestAdultsOnly,
  worstCaseGuest,
} from "../fixtures/synthetic-data";

vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

// Mock ligero del select Radix para evitar dependencias de pointer-capture en jsdom
vi.mock(
  "@/components/components-invitations/Confirmacion/SelectConfirmation-Invitation",
  () => ({
    default: ({
      onSelect,
    }: {
      onSelect: (val: string) => void;
    }) => (
      <select
        aria-label="Adultos"
        defaultValue=""
        onChange={(e) => onSelect(e.target.value)}
      >
        <option value="">Selecciona</option>
        <option value="0">0</option>
        <option value="1">1</option>
        <option value="2">2</option>
        <option value="5">5</option>
      </select>
    ),
  })
);

describe("CardConfirmacion-Invitation2", () => {
  beforeEach(() => {
    mockedAxios.post.mockReset();
  });

  it("muestra el nombre del invitado (incluyendo caso extremo con Unicode y emoji)", () => {
    render(
      <ConfirmacionInvitation
        params="INV-WORST-001"
        datos={worstCaseGuest}
        title="Confirmación"
        familia={worstCaseGuest.name}
      />
    );

    expect(screen.getByText(worstCaseGuest.name)).toBeInTheDocument();
    expect(
      screen.getByRole("heading", { name: "Confirma tu asistencia" })
    ).toBeInTheDocument();
  });

  it("muestra modal de validación cuando se intenta enviar sin seleccionar pases", async () => {
    const user = userEvent.setup();

    render(
      <ConfirmacionInvitation
        params="INV-SYNTH-002"
        datos={syntheticGuestAdultsOnly}
        title="Confirmación"
        familia={syntheticGuestAdultsOnly.name}
      />
    );

    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    expect(screen.getByText("Olvidaste confirmar")).toBeInTheDocument();
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("muestra error de límite cuando la cantidad supera invitationQty", async () => {
    const user = userEvent.setup();

    render(
      <ConfirmacionInvitation
        params="INV-SYNTH-002"
        datos={syntheticGuestAdultsOnly}
        title="Confirmación"
        familia={syntheticGuestAdultsOnly.name}
      />
    );

    await user.selectOptions(screen.getByLabelText("Adultos"), "5");
    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    expect(screen.getByText("¡Ups! Creo que te has pasado")).toBeInTheDocument();
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("envía la confirmación válida y muestra el pase de entrada", async () => {
    const user = userEvent.setup();
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } });

    render(
      <ConfirmacionInvitation
        params="INV-SYNTH-002"
        datos={syntheticGuestAdultsOnly}
        title="Confirmación"
        familia={syntheticGuestAdultsOnly.name}
      />
    );

    await user.selectOptions(screen.getByLabelText("Adultos"), "2");
    await user.click(screen.getByRole("button", { name: /confirmar/i }));

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledTimes(1);
    });
    expect(
      screen.getByText("¡Haz confirmado tu asistencia con éxito!")
    ).toBeInTheDocument();

    await user.click(screen.getByRole("button", { name: "Continuar" }));

    expect(
      screen.getByRole("heading", { name: "Pase de entrada" })
    ).toBeInTheDocument();
    expect(
      screen.getByText("Haz confirmado tu asistencia")
    ).toBeInTheDocument();
  });
});
