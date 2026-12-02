import { act, renderHook, waitFor } from "@testing-library/react";
import axios from "axios";
import type React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  useConfirmacion,
  useConfirmacion2,
  useConfirmacionAsistencia,
  useConfirmacionAsistenciaPamela,
  useConfirmacionPamela,
} from "@/hooks/useConfirmacion";
import {
  syntheticGuestAdultsOnly,
  syntheticGuestWithKids,
} from "../../fixtures/synthetic-data";

vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

const createFormEvent = () =>
  ({ preventDefault: vi.fn() }) as unknown as React.FormEvent<HTMLFormElement>;

describe.each([
  {
    name: "useConfirmacion",
    hook: useConfirmacion,
    guestAdults: syntheticGuestAdultsOnly,
    guestWithKids: syntheticGuestWithKids,
  },
  {
    name: "useConfirmacionPamela",
    hook: useConfirmacionPamela,
    guestAdults: { ...syntheticGuestAdultsOnly, adultsNo: 2 },
    guestWithKids: { ...syntheticGuestWithKids, adultsNo: 2 },
  },
  {
    name: "useConfirmacion2",
    hook: useConfirmacion2,
    guestAdults: syntheticGuestAdultsOnly,
    guestWithKids: syntheticGuestWithKids,
  },
])("$name (parametrizado)", ({ hook, guestAdults, guestWithKids }) => {
  beforeEach(() => {
    mockedAxios.post.mockReset();
  });

  it("exige seleccionar adultos cuando hasKids es false", async () => {
    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-002", datos: guestAdults })
    );

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(result.current.isModalOpen).toBe(true);
    expect(result.current.headerError).toBe("Olvidaste confirmar");
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("exige seleccionar adultos y niños cuando hasKids es true", async () => {
    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-001", datos: guestWithKids })
    );

    act(() => {
      result.current.handleSelectChange("2");
    });

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(result.current.isModalOpen).toBe(true);
    expect(result.current.headerError).toBe("Olvidaste confirmar");
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("rechaza cuando la suma de adultos y niños supera invitationQty", async () => {
    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-001", datos: guestWithKids })
    );

    act(() => {
      result.current.handleSelectChange("3");
      result.current.handleSelectKidsChange("2");
    });

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(result.current.isModalOpen).toBe(true);
    expect(result.current.headerError).toContain("pasado");
    expect(mockedAxios.post).not.toHaveBeenCalled();
  });

  it("acepta la cantidad máxima exacta de pases y envía payload al backend", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } });

    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-001", datos: guestWithKids })
    );

    act(() => {
      result.current.handleSelectChange("2");
      result.current.handleSelectKidsChange("2");
      result.current.handleMessageChange({
        target: { value: "Ahí estaremos" },
      } as React.ChangeEvent<HTMLTextAreaElement>);
    });

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/rsvp/INV-SYNTH-001",
      {
        adultsNo: 2,
        kidsNo: 2,
        message: "Ahí estaremos",
      },
      { timeout: 10_000 }
    );
    expect(result.current.isSubmitted).toBe(true);
    expect(result.current.isModalConfirmationOpen).toBe(true);
  });

  it("revierte/mantiene isSubmitted en false ante error del BFF y permite reintentar (DIAG-004)", async () => {
    mockedAxios.post
      .mockRejectedValueOnce(new Error("502 Bad Gateway"))
      .mockResolvedValueOnce({ data: { data: { ok: true } } });

    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-002", datos: guestAdults })
    );

    act(() => {
      result.current.handleSelectChange("2");
    });

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(result.current.isSubmitted).toBe(false);
    expect(result.current.isModalConfirmationOpen).toBe(false);
    expect(result.current.isModalOpen).toBe(true);
    expect(result.current.headerError).toBe("Ocurrió un error");

    // Reintento exitoso
    act(() => {
      result.current.handleCloseModal();
    });
    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(result.current.isSubmitted).toBe(true);
    expect(result.current.isModalConfirmationOpen).toBe(true);
  });

  it("normaliza valores no numéricos o negativos a 0 (no asiste)", async () => {
    mockedAxios.post.mockResolvedValueOnce({ data: { ok: true } });

    const { result } = renderHook(() =>
      hook({ params: "INV-SYNTH-002", datos: guestAdults })
    );

    act(() => {
      result.current.handleSelectChange("abc");
    });

    await act(async () => {
      await result.current.handleSubmit(createFormEvent());
    });

    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/rsvp/INV-SYNTH-002",
      {
        adultsNo: 0,
        kidsNo: 0,
        message: "",
      },
      { timeout: 10_000 }
    );
    expect(result.current.headerError).toBe("Lamentamos que no puedas asistir");
  });
});

describe.each([
  { name: "useConfirmacionAsistencia", hook: useConfirmacionAsistencia },
  { name: "useConfirmacionAsistenciaPamela", hook: useConfirmacionAsistenciaPamela },
])("$name (carga de invitado)", ({ hook }) => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
  });

  it("carga datos del invitado cuando el backend responde correctamente", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { data: syntheticGuestWithKids },
    });

    const { result } = renderHook(() => hook({ codeParam: "INV-SYNTH-001" }));

    await waitFor(() => {
      expect(result.current.guestsData).toEqual(syntheticGuestWithKids);
    });
  });

  it("mantiene guestsData en null si falla la petición o no hay codeParam", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("Network Error"));

    const { result } = renderHook(() => hook({ codeParam: "INV-404" }));

    await waitFor(() => {
      expect(mockedAxios.get).toHaveBeenCalledTimes(1);
    });
    expect(result.current.guestsData).toBeNull();
  });
});
