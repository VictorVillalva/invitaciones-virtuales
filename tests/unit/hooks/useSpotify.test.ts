import { act, renderHook, waitFor } from "@testing-library/react";
import axios, { AxiosError } from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  useSpotify,
  useSpotifyInvitation,
  useSpotifyPamela,
} from "@/hooks/useSpotify";
import { syntheticSpotifyTracks } from "../../fixtures/synthetic-data";

vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

describe("useSpotify y variantes (migrado a BFF /api/spotify/*)", () => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
    mockedAxios.post.mockReset();
  });

  it("obtiene la playlist inicial al montar useSpotify mediante /api/spotify/playlist", async () => {
    mockedAxios.get.mockResolvedValueOnce({
      data: { data: { songs: syntheticSpotifyTracks } },
    });

    const { result } = renderHook(() => useSpotify());

    await waitFor(() => {
      expect(result.current.playlistSongs).toHaveLength(2);
    });
    expect(mockedAxios.get).toHaveBeenCalledWith(
      "/api/spotify/playlist",
      expect.objectContaining({
        params: { event: "default" },
        timeout: 10_000,
      })
    );
    expect(result.current.playlistSongs[0].name).toBe("Canción Sintética Uno");
    expect(result.current.isLoading).toBe(false);
  });

  it("busca canciones exitosamente vía /api/spotify/search y actualiza songs", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { data: { songs: [] } } })
      .mockResolvedValueOnce({
        data: { data: { songs: syntheticSpotifyTracks } },
      });

    const { result } = renderHook(() => useSpotify());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.setQuery("demo");
    });

    await act(async () => {
      await result.current.searchSong();
    });

    expect(mockedAxios.get).toHaveBeenLastCalledWith(
      "/api/spotify/search",
      expect.objectContaining({
        params: { q: "demo", limit: 10 },
        timeout: 10_000,
      })
    );
    expect(result.current.songs).toHaveLength(2);
    expect(result.current.error).toBeNull();
  });

  it("muestra mensaje cuando la búsqueda devuelve resultados vacíos", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { data: { songs: [] } } })
      .mockResolvedValueOnce({ data: { data: { songs: [] } } });

    const { result } = renderHook(() => useSpotify());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    act(() => {
      result.current.setQuery("inexistente");
    });

    await act(async () => {
      await result.current.searchSong();
    });

    expect(result.current.songs).toEqual([]);
    expect(result.current.error).toBe("No se encontraron canciones");
    expect(result.current.showAlert).toBe(true);
  });

  it("maneja fallo al cargar playlist en useSpotifyPamela sin lanzar excepción", async () => {
    mockedAxios.get.mockRejectedValueOnce(new Error("BFF unavailable"));

    const { result } = renderHook(() => useSpotifyPamela());

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Lamentamos las molestas, pero la Playlist no esta disponible por el momento, por favor intenta mas tarde."
      );
    });
    expect(result.current.showAlert).toBe(true);
    expect(result.current.isLoading).toBe(false);
  });

  it("agrega una canción a la playlist exitosamente en useSpotify vía /api/spotify/tracks", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { data: { songs: [] } } })
      .mockResolvedValueOnce({
        data: { data: { songs: [syntheticSpotifyTracks[0]] } },
      });
    mockedAxios.post.mockResolvedValueOnce({
      data: { data: { snapshotId: "snap-1" } },
    });

    const { result } = renderHook(() => useSpotify());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      result.current.handleSelectSong("track-synth-01");
    });

    await waitFor(() => {
      expect(mockedAxios.post).toHaveBeenCalledWith(
        "/api/spotify/tracks",
        {
          event: "default",
          songId: "track-synth-01",
        },
        { timeout: 10_000 }
      );
    });
    expect(result.current.success).toBe("La cancion fue agregada con exito.");
  });

  it("reporta error y no marca éxito si falla agregar una canción; permite reintentar", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { data: { songs: [] } } })
      .mockResolvedValueOnce({
        data: { data: { songs: [syntheticSpotifyTracks[0]] } },
      });
    mockedAxios.post
      .mockRejectedValueOnce(new Error("500 Internal Server Error"))
      .mockResolvedValueOnce({ data: { data: { snapshotId: "snap-retry" } } });

    const { result } = renderHook(() => useSpotify());
    await waitFor(() => expect(result.current.isLoading).toBe(false));

    await act(async () => {
      result.current.handleSelectSong("track-synth-01");
    });

    await waitFor(() => {
      expect(result.current.error).toBe(
        "Error al agregar la canción a la lista de reproducción."
      );
    });
    expect(result.current.success).toBeNull();
    expect(result.current.showAlert).toBe(true);

    // Reintento exitoso
    await act(async () => {
      result.current.handleSelectSong("track-synth-01");
    });

    await waitFor(() => {
      expect(result.current.success).toBe("La cancion fue agregada con exito.");
    });
  });

  it.each([
    { variant: "useSpotify" as const },
    { variant: "useSpotifyPamela" as const },
    { variant: "useSpotifyInvitation" as const },
  ])(
    "[DIAG-005] $variant.searchSong reporta error HTTP 429/500, termina loading y permite reintentar",
    async ({ variant }) => {
      const axiosErr = new AxiosError(
        "Too Many Requests",
        "ERR_BAD_REQUEST",
        undefined,
        undefined,
        {
          status: 429,
          statusText: "Too Many Requests",
          data: { error: "Límite de solicitudes alcanzado." },
          headers: {},
          config: {} as never,
        }
      );

      mockedAxios.get
        .mockResolvedValueOnce({ data: { data: { songs: [] } } })
        .mockRejectedValueOnce(axiosErr)
        .mockResolvedValueOnce({ data: { data: { songs: syntheticSpotifyTracks } } });

      const { result } = renderHook(() => {
        if (variant === "useSpotify") return useSpotify();
        if (variant === "useSpotifyPamela") return useSpotifyPamela();
        return useSpotifyInvitation({ event: "invitation" });
      });
      await waitFor(() => expect(result.current.isLoading).toBe(false));

      act(() => {
        result.current.setQuery("musica");
      });

      await act(async () => {
        await result.current.searchSong();
      });

      expect(result.current.error).not.toBeNull();
      expect(result.current.showAlert).toBe(true);
      expect(result.current.isLoading).toBe(false);
      expect(result.current.success).toBeNull();

      // Reintento
      await act(async () => {
        await result.current.searchSong();
      });

      expect(result.current.error).toBeNull();
      expect(result.current.songs).toHaveLength(2);
    }
  );

  it("[DIAG-016] useSpotifyInvitation usa BFF por evento y nunca construye URLs con [object Object] ni tokens", async () => {
    mockedAxios.get.mockResolvedValueOnce({ data: { data: { songs: [] } } });
    mockedAxios.post.mockResolvedValueOnce({
      data: { data: { snapshotId: "snap-inv-1" } },
    });

    const { result } = renderHook(() =>
      useSpotifyInvitation({
        event: "pamela",
        apiRefreshToken: "http://legacy-should-never-be-called.test/token",
        spotifyPlaylistId: "should-not-be-used-directly",
      })
    );

    await waitFor(() => expect(mockedAxios.get).toHaveBeenCalledTimes(1));

    expect(mockedAxios.get).toHaveBeenCalledWith(
      "/api/spotify/playlist",
      expect.objectContaining({
        params: { event: "pamela" },
        timeout: 10_000,
      })
    );
    expect(String(mockedAxios.get.mock.calls[0][0])).not.toContain("[object Object]");
    expect(String(mockedAxios.get.mock.calls[0][0])).not.toContain("legacy-should-never-be-called");

    await act(async () => {
      result.current.handleSelectSong("trackSynth01");
    });

    await waitFor(() => expect(mockedAxios.post).toHaveBeenCalledTimes(1));
    expect(mockedAxios.post).toHaveBeenCalledWith(
      "/api/spotify/tracks",
      {
        event: "pamela",
        songId: "trackSynth01",
      },
      { timeout: 10_000 }
    );
  });
});
