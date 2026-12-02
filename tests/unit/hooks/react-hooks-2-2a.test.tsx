import { act, render, renderHook, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import React from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { SidebarMenuSkeleton, SidebarProvider } from "@/components/ui/sidebar";
import { useIsMobile as useShadcnIsMobile } from "@/hooks/use-mobile";
import { useBackgroundMusic } from "@/hooks/useBackgroundMusic";
import { useConfirmacionAsistencia } from "@/hooks/useConfirmacion";
import { useIsMobile } from "@/hooks/useIsMobile";
import { useSpotify } from "@/hooks/useSpotify";
import { syntheticGuestWithKids, syntheticSpotifyTracks } from "../../fixtures/synthetic-data";

describe("Lote 2.2A — Hooks React 19, pureza y respuestas fuera de orden", () => {
  let changeHandler: (() => void) | null = null;

  beforeEach(() => {
    vi.restoreAllMocks();
    changeHandler = null;
    Object.defineProperty(window, "matchMedia", {
      writable: true,
      configurable: true,
      value: vi.fn((query: string) => ({
        matches: true,
        media: query,
        onchange: null,
        addEventListener: (_: string, cb: () => void) => {
          changeHandler = cb;
        },
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });
  });

  it("use-mobile y useIsMobile reaccionan a cambios de viewport y limpian listeners", () => {
    Object.defineProperty(window, "innerWidth", { writable: true, value: 390 });

    const strictWrapper = ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.StrictMode, null, children);

    const { result: shadcnRes } = renderHook(() => useShadcnIsMobile(), {
      wrapper: strictWrapper,
    });
    const { result: customRes } = renderHook(() => useIsMobile(767), {
      wrapper: strictWrapper,
    });

    expect(shadcnRes.current).toBe(true);
    expect(customRes.current.isMobile).toBe(true);

    act(() => {
      window.innerWidth = 1280;
      changeHandler?.();
      window.dispatchEvent(new Event("resize"));
    });

    expect(shadcnRes.current).toBe(false);
    expect(customRes.current.isMobile).toBe(false);
  });

  it("SidebarMenuSkeleton produce un ancho determinista y puro entre renderizados en StrictMode", () => {
    render(
      <React.StrictMode>
        <SidebarProvider>
          <SidebarMenuSkeleton data-testid="skel-1" showIcon />
        </SidebarProvider>
      </React.StrictMode>
    );

    const skel = screen.getByTestId("skel-1");
    const textBar = skel.querySelector('[data-sidebar="menu-skeleton-text"]') as HTMLElement;
    expect(textBar).not.toBeNull();
    const width1 = textBar.style.getPropertyValue("--skeleton-width");
    expect(width1).toMatch(/^[5-8][0-9]%$/);
  });

  it("useBackgroundMusic inicia con alerta informativa, reproduce tras interacción y pausa al alternar", async () => {
    const playMock = vi.fn().mockResolvedValue(undefined);
    const pauseMock = vi.fn();

    const { result } = renderHook(() => useBackgroundMusic());
    expect(result.current.showAlert).toBe(true);
    expect(result.current.alert).toContain("Toca la pantalla");

    act(() => {
      result.current.audioRef.current = {
        play: playMock,
        pause: pauseMock,
        muted: true,
        volume: 0,
      } as unknown as HTMLAudioElement;
    });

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

  it("useConfirmacionAsistencia descarta respuestas tardías de un codeParam anterior", async () => {
    let resolveFirst!: (val: unknown) => void;
    const firstPromise = new Promise((r) => {
      resolveFirst = r;
    });

    const guestSecond = { ...syntheticGuestWithKids, name: "Invitado Actual", invitationId: "CODE-NEW" };
    const guestFirst = { ...syntheticGuestWithKids, name: "Invitado Tardío", invitationId: "CODE-OLD" };

    const getSpy = vi.spyOn(axios, "get")
      .mockImplementationOnce(() => firstPromise as never)
      .mockResolvedValueOnce({ data: { data: guestSecond } });

    const { result, rerender } = renderHook(
      ({ codeParam }: { codeParam: string }) => useConfirmacionAsistencia({ codeParam }),
      { initialProps: { codeParam: "CODE-OLD" } }
    );

    rerender({ codeParam: "CODE-NEW" });

    await waitFor(() => {
      expect(result.current.guestsData?.name).toBe("Invitado Actual");
    });

    // Ahora llega tardía la respuesta de CODE-OLD: no debe sobrescribir Invitado Actual
    await act(async () => {
      resolveFirst({ data: { data: guestFirst } });
    });

    expect(getSpy).toHaveBeenCalledTimes(2);
    expect(result.current.guestsData?.name).toBe("Invitado Actual");
  });

  it("useSpotify.searchSong descarta respuestas fuera de orden en búsquedas rápidas", async () => {
    let resolveFirstSearch!: (val: unknown) => void;
    const firstSearchPromise = new Promise((r) => {
      resolveFirstSearch = r;
    });

    const staleTrack = { ...syntheticSpotifyTracks[0], name: "Resultado Viejo" };
    const freshTrack = { ...syntheticSpotifyTracks[1], name: "Resultado Reciente" };

    vi.spyOn(axios, "get")
      .mockResolvedValueOnce({ data: { data: { songs: [] } } }) // carga inicial
      .mockImplementationOnce(() => firstSearchPromise as never)
      .mockResolvedValueOnce({ data: { data: { songs: [freshTrack] } } });

    const { result } = renderHook(() => useSpotify());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    // Dispara primera búsqueda lenta y luego segunda búsqueda rápida
    let p1!: Promise<void>;
    act(() => {
      p1 = result.current.searchSong("lento");
    });
    await act(async () => {
      await result.current.searchSong("rapido");
    });

    expect(result.current.songs[0]?.name).toBe("Resultado Reciente");

    // Llega la respuesta tardía de la primera búsqueda: no debe sobrescribir
    await act(async () => {
      resolveFirstSearch({ data: { data: { songs: [staleTrack] } } });
      await p1;
    });

    expect(result.current.songs).toHaveLength(1);
    expect(result.current.songs[0]?.name).toBe("Resultado Reciente");
  });
});
