import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  useFechaConfirmacion,
  useFechaConfirmacionInvitation,
} from "@/hooks/useFechaConfirmacion";

describe("useFechaConfirmacionInvitation", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("permite confirmar cuando la fecha actual es anterior al límite", () => {
    vi.setSystemTime(new Date("2026-06-01T10:00:00.000Z"));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: "2026-06-10T23:59:59.000Z" })
    );

    expect(result.current.puedeConfirmar).toBe(true);
  });

  it("permite confirmar cuando la fecha actual es exactamente igual al límite", () => {
    const exact = "2026-06-10T23:59:59.000Z";
    vi.setSystemTime(new Date(exact));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: exact })
    );

    expect(result.current.puedeConfirmar).toBe(true);
  });

  it("bloquea confirmar cuando la fecha actual es posterior al límite", () => {
    vi.setSystemTime(new Date("2026-06-11T00:00:00.000Z"));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: "2026-06-10T23:59:59.000Z" })
    );

    expect(result.current.puedeConfirmar).toBe(false);
  });

  it("cambia de true a false al cruzar el segundo límite", () => {
    vi.setSystemTime(new Date("2026-06-10T23:59:59.000Z"));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: "2026-06-10T23:59:59.000Z" })
    );
    expect(result.current.puedeConfirmar).toBe(true);

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.puedeConfirmar).toBe(false);
  });

  it("devuelve false ante una fecha inválida (NaN <= now es false)", () => {
    vi.setSystemTime(new Date("2026-06-01T10:00:00.000Z"));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: "fecha-invalida" })
    );

    expect(result.current.puedeConfirmar).toBe(false);
  });

  it("respeta offsets de zona horaria explícitos en formato ISO", () => {
    // 2026-06-10T23:59:59-06:00 equivale a 2026-06-11T05:59:59.000Z
    vi.setSystemTime(new Date("2026-06-11T04:00:00.000Z"));
    const { result } = renderHook(() =>
      useFechaConfirmacionInvitation({ fechaLimite: "2026-06-10T23:59:59-06:00" })
    );

    expect(result.current.puedeConfirmar).toBe(true);
  });
});

describe("useFechaConfirmacion (fecha fija heredada)", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("retorna false en fechas posteriores a 2025-08-19T00:00:00", () => {
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const { result } = renderHook(() => useFechaConfirmacion());
    expect(result.current.puedeConfirmar).toBe(false);
  });
});
