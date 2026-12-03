import React from "react";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, within } from "@testing-library/react";

const useAdminGuestsMock = vi.fn();
const useUserDataMock = vi.fn();

vi.mock("@/hooks/useAdminGuests", () => ({
  useAdminGuests: () => useAdminGuestsMock(),
}));

vi.mock("@/hooks/useProvider", () => ({
  useUserData: () => useUserDataMock(),
}));

vi.mock("@/components/components-admin/app-sidebar-header", () => ({
  default: () => <div data-testid="sidebar-header" />,
}));

import Dashboard from "@/app/gestor-invitaciones/administrador/dashboard/page";

describe("Dashboard — Cálculo de indicadores de asistencia", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("suma adultos, menores y total solo de invitados con hasConfirmed=true", () => {
    useUserDataMock.mockReturnValue({
      username: "admin",
      eventDate: "2026-12-27T14:00:00",
      eventDeadLine: "invalid-date",
    });
    useAdminGuestsMock.mockReturnValue({
      loading: false,
      accessDenied: false,
      errorMessage: null,
      data: [
        {
          id: "1",
          name: "Confirmado A",
          hasConfirmed: true,
          invitationQty: 4,
          adultsNo: 2,
          kidsNo: 1,
          phoneNumber: "5551112233",
          message: "",
        },
        {
          id: "2",
          name: "Pendiente B",
          hasConfirmed: false,
          invitationQty: 3,
          adultsNo: 3,
          kidsNo: 2,
          phoneNumber: "5554445566",
          message: "",
        },
        {
          id: "3",
          name: "Confirmado C",
          hasConfirmed: true,
          invitationQty: 2,
          adultsNo: 2,
          kidsNo: 0,
          phoneNumber: "5557778899",
          message: "",
        },
      ],
    });

    render(<Dashboard />);

    const adultosCard = screen.getByText("Adultos Confirmados").parentElement!.parentElement!;
    const menoresCard = screen.getByText("Menores Confirmados").parentElement!.parentElement!;
    const totalCard = screen.getByText("Total de Personas Confirmadas").parentElement!.parentElement!;

    expect(within(adultosCard).getAllByText("4").length).toBeGreaterThanOrEqual(1); // 2 + 2
    expect(within(menoresCard).getAllByText("1").length).toBeGreaterThanOrEqual(1); // 1 + 0
    expect(within(totalCard).getAllByText("5").length).toBeGreaterThanOrEqual(1); // 3 + 2
    expect(screen.getByText("Fecha no disponible")).toBeInTheDocument();
  });
});
