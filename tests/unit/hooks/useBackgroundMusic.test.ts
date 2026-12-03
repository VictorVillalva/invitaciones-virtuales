import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";

describe("useBackgroundMusic", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it("inicia con sugerencia visible y reproduce/pausa al llamar togglePlay", async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();

    const { result } = renderHook(() => useBackgroundMusic());
    expect(result.current.showAlert).toBe(true);
    expect(result.current.isPlaying).toBe(false);

    result.current.audioRef.current = {
      play: playMock,
      pause: pauseMock,
      muted: true,
      volume: 0,
    } as unknown as HTMLAudioElement;

    await act(async () => {
      result.current.togglePlay();
    });

    expect(playMock).toHaveBeenCalledTimes(1);
    expect(result.current.isPlaying).toBe(true);
    expect(result.current.showAlert).toBe(false);

    act(() => {
      result.current.togglePlay();
    });
    expect(pauseMock).toHaveBeenCalledTimes(1);
    expect(result.current.isPlaying).toBe(false);
  });

  it("muestra alerta de error si play() falla y la oculta tras 8s", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const playMock = vi.fn().mockRejectedValue(new Error("Autoplay blocked"));

    const { result } = renderHook(() => useBackgroundMusic());
    result.current.audioRef.current = {
      play: playMock,
      pause: vi.fn(),
      muted: true,
      volume: 0,
    } as unknown as HTMLAudioElement;

    await act(async () => {
      result.current.togglePlay();
    });

    expect(result.current.isPlaying).toBe(false);
    expect(result.current.showAlert).toBe(true);
    expect(result.current.typeAlert).toBe("error");

    act(() => {
      vi.advanceTimersByTime(8000);
    });
    expect(result.current.showAlert).toBe(false);
  });
});
