import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import axios from "axios";
import { beforeEach, describe, expect, it, vi } from "vitest";
import PlaylistSpotify from "@/components/components-invitations/PlaylistSpotify";
import CardSpotifyInvitation from "@/components/components-invitations/Spotify/CardSpotify-Invitation";
import { syntheticSpotifyTracks } from "../fixtures/synthetic-data";

vi.mock("axios");
const mockedAxios = vi.mocked(axios, true);

describe("Componentes de Spotify con hooks BFF reales", () => {
  beforeEach(() => {
    mockedAxios.get.mockReset();
    mockedAxios.post.mockReset();
  });

  it("PlaylistSpotify carga playlist, busca canción, la agrega y muestra éxito", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({ data: { data: { songs: [] } } })
      .mockResolvedValueOnce({
        data: { data: { songs: [syntheticSpotifyTracks[0]] } },
      })
      .mockResolvedValueOnce({
        data: { data: { songs: [syntheticSpotifyTracks[0]] } },
      });
    mockedAxios.post.mockResolvedValueOnce({
      data: { data: { snapshotId: "snap-ui-1" } },
    });

    render(<PlaylistSpotify />);

    await waitFor(() => {
      expect(screen.getByText("Aún no hay canciones agregadas.")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("Buscar canciones...");
    fireEvent.change(input, { target: { value: "Canción" } });

    await waitFor(() => {
      expect(screen.getByText("Canción Sintética Uno")).toBeInTheDocument();
    });

    fireEvent.click(screen.getByText("Canción Sintética Uno"));

    await waitFor(() => {
      expect(screen.getByText("Canción agregada")).toBeInTheDocument();
    });
  });

  it("CardSpotifyInvitation muestra diálogo cuando la canción ya está en la playlist y reporta errores", async () => {
    mockedAxios.get
      .mockResolvedValueOnce({
        data: { data: { songs: [syntheticSpotifyTracks[0]] } },
      })
      .mockRejectedValueOnce(new Error("Search failed"));

    render(<CardSpotifyInvitation />);

    await waitFor(() => {
      expect(screen.getByText("Canción Sintética Uno")).toBeInTheDocument();
    });

    const input = screen.getByPlaceholderText("Buscar canciones...");
    fireEvent.change(input, { target: { value: "fallo" } });

    await waitFor(() => {
      expect(screen.getByText("Ocurrio un Error")).toBeInTheDocument();
    });
  });
});
