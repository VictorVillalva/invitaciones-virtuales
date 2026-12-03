import { describe, it, expect, vi, beforeEach } from "vitest";
import { renderHook, waitFor, act } from "@testing-library/react";
import { AxiosError } from "axios";

const replaceMock = vi.fn();
const routerMock = { replace: replaceMock, push: vi.fn() };
vi.mock("next/navigation", () => ({
  useRouter: () => routerMock,
}));

const apiGetMock = vi.fn();
vi.mock("@/lib/api", () => ({
  default: {
    get: (...args: unknown[]) => apiGetMock(...args),
  },
}));

import { useAdminGuests } from "@/hooks/useAdminGuests";
import {
  clearAdminSession,
  persistAdminSession,
} from "@/lib/auth/session";

describe("useAdminGuests", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    clearAdminSession();
    localStorage.clear();
  });

  it("limpia sesión y redirige al login si falta token o uuid", async () => {
    const { result } = renderHook(() => useAdminGuests());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.data).toEqual([]);
    expect(replaceMock).toHaveBeenCalledWith("/gestor-invitaciones/login");
    expect(apiGetMock).not.toHaveBeenCalled();
  });

  it("carga la lista de invitados cuando la sesión es válida", async () => {
    persistAdminSession({
      token: "synth-token-123",
      uuid: "evt-uuid-1",
      username: "admin",
      honereeName: "Aimee",
      eventType: "XV",
      eventDate: "2026-12-01",
      eventDeadLine: "2026-11-15",
    });
    apiGetMock.mockResolvedValueOnce({
      data: {
        data: {
          guestList: [
            {
              id: "g1",
              name: "Sofía",
              hasConfirmed: true,
              invitationQty: 2,
              kidsNo: 0,
              adultsNo: 2,
              phoneNumber: "5551234567",
              message: "Nos vemos",
            },
          ],
        },
      },
    });

    const { result } = renderHook(() => useAdminGuests());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(apiGetMock).toHaveBeenCalledWith("/api/guests/invitation/evt-uuid-1");
    expect(result.current.data).toHaveLength(1);
    expect(result.current.accessDenied).toBe(false);
    expect(result.current.errorMessage).toBeNull();
  });

  it("marca accessDenied y mensaje claro ante HTTP 403", async () => {
    persistAdminSession({
      token: "synth-token-123",
      uuid: "evt-uuid-1",
      username: "admin",
      honereeName: "Aimee",
      eventType: "XV",
      eventDate: "2026-12-01",
      eventDeadLine: "2026-11-15",
    });
    const err = new AxiosError("Forbidden", "ERR_BAD_REQUEST", undefined, undefined, {
      status: 403,
      statusText: "Forbidden",
      headers: {},
      config: {} as never,
      data: {},
    });
    apiGetMock.mockRejectedValueOnce(err);

    const { result } = renderHook(() => useAdminGuests());

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.accessDenied).toBe(true);
    expect(result.current.data).toEqual([]);
    expect(result.current.errorMessage).toContain("Acceso denegado");
  });

  it("limpia datos cuando ocurre clearAdminSession y descarta respuestas de época obsoleta", async () => {
    persistAdminSession({
      token: "synth-token-123",
      uuid: "evt-uuid-1",
      username: "admin",
      honereeName: "Aimee",
      eventType: "XV",
      eventDate: "2026-12-01",
      eventDeadLine: "2026-11-15",
    });
    let resolveReq!: (v: unknown) => void;
    apiGetMock.mockReturnValueOnce(
      new Promise((r) => {
        resolveReq = r;
      })
    );

    const { result } = renderHook(() => useAdminGuests());

    act(() => {
      clearAdminSession();
    });
    await act(async () => {
      resolveReq({ data: { data: { guestList: [{ id: "late", name: "Tardío" }] } } });
    });

    await waitFor(() => {
      expect(result.current.loading).toBe(false);
    });
    expect(result.current.data).toEqual([]);
  });
});
