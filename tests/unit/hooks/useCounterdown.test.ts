import { act, renderHook } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useCounterDown } from "@/hooks/useCounterdown";

describe("useCounterDown", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("calcula correctamente días, horas, minutos y segundos para una fecha futura", () => {
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    // 2 días, 3 horas, 4 minutos, 5 segundos en el futuro
    const targetDate = new Date("2026-01-03T03:04:05.000Z");

    const { result } = renderHook(() => useCounterDown({ targetDate }));

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(result.current.timeLeft).toEqual({
      days: 2,
      hours: 3,
      minutes: 4,
      seconds: 4,
    });
  });

  it("maneja el cambio de día al avanzar el temporizador", () => {
    vi.setSystemTime(new Date("2026-01-01T23:59:58.000Z"));
    const targetDate = new Date("2026-01-03T00:00:00.000Z");

    const { result } = renderHook(() => useCounterDown({ targetDate }));

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.timeLeft).toEqual({
      days: 1,
      hours: 0,
      minutes: 0,
      seconds: 1,
    });

    act(() => {
      vi.advanceTimersByTime(1000);
    });
    expect(result.current.timeLeft).toEqual({
      days: 1,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  it("devuelve ceros y no valores negativos cuando la fecha es presente o pasada", () => {
    vi.setSystemTime(new Date("2026-05-10T12:00:00.000Z"));

    const { result: presentResult } = renderHook(() =>
      useCounterDown({ targetDate: new Date("2026-05-10T12:00:00.000Z") })
    );
    const { result: pastResult } = renderHook(() =>
      useCounterDown({ targetDate: new Date("2025-01-01T00:00:00.000Z") })
    );

    act(() => {
      vi.advanceTimersByTime(1000);
    });

    expect(presentResult.current.timeLeft).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
    expect(pastResult.current.timeLeft).toEqual({
      days: 0,
      hours: 0,
      minutes: 0,
      seconds: 0,
    });
  });

  it("limpia el intervalo al desmontar el hook", () => {
    const clearIntervalSpy = vi.spyOn(globalThis, "clearInterval");
    vi.setSystemTime(new Date("2026-01-01T00:00:00.000Z"));
    const targetDate = new Date("2026-01-02T00:00:00.000Z");

    const { unmount } = renderHook(() => useCounterDown({ targetDate }));
    unmount();

    expect(clearIntervalSpy).toHaveBeenCalled();
  });
});
