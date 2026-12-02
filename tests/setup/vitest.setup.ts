import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, vi } from "vitest";

// Variables de entorno sintéticas para aislar servicios externos
process.env.NEXT_PUBLIC_BACKEND_URL = "http://mock-backend.test";
process.env.BACKEND_URL = "http://127.0.0.1:49999";
process.env.TOKEN_ACCESS_API = "synthetic-server-only-token";
process.env.ALLOW_LOCAL_HTTP_UPSTREAM = "true";
process.env.TRUST_PROXY_HEADERS = "true";
process.env.SPOTIFY_TOKEN_ENDPOINT = "http://127.0.0.1:49998/token";
process.env.SPOTIFY_API_BASE_URL = "http://127.0.0.1:49998/v1";
process.env.SPOTIFY_PLAYLIST_ID = "synthetic-playlist-1";
process.env.SPOTIFY_PLAYLIST_ID_PAMELA = "synthetic-playlist-2";
process.env.SPOTIFY_EVENT_PLAYLISTS_JSON = JSON.stringify({
  invitation: "synthetic-playlist-3",
});
process.env.SPOTIFY_PUBLIC_WRITE_EVENTS = "default,pamela,invitation";
process.env.NEXT_PUBLIC_WHATSAPP_NUMBER_DARINKA_RAQUEL = "5210000000000";

vi.mock("server-only", () => ({}));

// Mock global de next/image para pruebas unitarias y de componentes en jsdom
vi.mock("next/image", () => ({
  default: (props: React.ImgHTMLAttributes<HTMLImageElement> & { src: unknown }) => {
    const src =
      typeof props.src === "string"
        ? props.src
        : typeof props.src === "object" && props.src !== null && "src" in props.src
          ? String((props.src as { src: string }).src)
          : "/synthetic-image.png";
    return React.createElement("img", { ...props, src, alt: props.alt ?? "" });
  },
}));

// Mock global de next/font/google para evitar llamadas externas en Vitest
vi.mock("next/font/google", () => {
  const mockFont = () => ({ className: "mock-font", style: { fontFamily: "mock-font" } });
  return {
    Inter: mockFont,
    Ephesis: mockFont,
    Fleur_De_Leah: mockFont,
    Inspiration: mockFont,
    Lexend: mockFont,
    Literata: mockFont,
    Lobster_Two: mockFont,
    Playfair_Display: mockFont,
    Playwrite_US_Trad: mockFont,
    Poppins: mockFont,
    Quicksand: mockFont,
    Roboto: mockFont,
    Zain: mockFont,
    Libre_Caslon_Text: mockFont,
  };
});

beforeEach(() => {
  if (typeof window !== "undefined") {
    localStorage.clear();
  }
  if (typeof document !== "undefined") {
    document.cookie.split(";").forEach((c) => {
      const name = c.split("=")[0]?.trim();
      if (name) {
        document.cookie = `${name}=;expires=Thu, 01 Jan 1970 00:00:00 GMT;path=/`;
      }
    });
  }
});

afterEach(() => {
  cleanup();
});
