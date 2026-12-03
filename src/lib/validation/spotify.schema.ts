import { z } from "@/lib/validation/zod-config";
import type { SpotifySongs } from "@/types";

export const spotifyEventSchema = z
  .string()
  .trim()
  .min(1, "Evento requerido.")
  .max(64, "Evento inválido.")
  .regex(/^[a-z0-9_-]+$/, "Evento inválido.");

export const spotifySongIdSchema = z
  .string()
  .trim()
  .min(1, "Identificador de canción inválido.")
  .max(64, "Identificador de canción inválido.")
  .regex(/^[A-Za-z0-9_-]+$/, "Identificador de canción inválido.");

export const spotifySearchQuerySchema = z
  .object({
    q: z
      .string()
      .trim()
      .min(1, "Ingresa un término de búsqueda.")
      .max(100, "La búsqueda es demasiado larga."),
    // Spotify Web API Feb 2026: límite máximo de búsqueda reducido a 10
    limit: z.coerce.number().int().min(1).max(10).default(10),
    offset: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const spotifyPlaylistQuerySchema = z
  .object({
    event: spotifyEventSchema,
    limit: z.coerce.number().int().min(1).max(50).default(50),
    offset: z.coerce.number().int().min(0).max(1000).default(0),
  })
  .strict();

export const spotifyAddTrackBodySchema = z
  .object({
    event: spotifyEventSchema,
    songId: spotifySongIdSchema,
  })
  .strict();

export const upstreamTokenResponseSchema = z
  .object({
    accessToken: z.string().min(1).optional(),
    access_token: z.string().min(1).optional(),
    expiresIn: z.number().positive().optional(),
    expires_in: z.number().positive().optional(),
  })
  .refine(
    (data) => Boolean(data.accessToken || data.access_token),
    "Respuesta de token inválida."
  );

const upstreamTrackSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1),
  type: z.string().optional(),
  artists: z
    .array(
      z.object({
        name: z.string(),
      })
    )
    .default([]),
  album: z
    .object({
      images: z
        .array(
          z.object({
            url: z.string().url(),
          })
        )
        .default([]),
    })
    .optional(),
});

export function normalizeSpotifyTrack(raw: unknown): SpotifySongs | null {
  const parsed = upstreamTrackSchema.safeParse(raw);
  if (!parsed.success) return null;

  const track = parsed.data;
  if (track.type && track.type !== "track") {
    return null;
  }

  return {
    id: track.id,
    name: track.name,
    artists: track.artists.map((artist) => ({ name: artist.name })),
    album: {
      images: (track.album?.images ?? []).map((img) => ({ url: img.url })),
    },
  };
}

export const upstreamSearchResponseSchema = z.object({
  tracks: z
    .object({
      items: z.array(z.unknown()).default([]),
    })
    .optional(),
});

// Spotify Web API Feb 2026: /playlists/{id}/items devuelve { items: [{ item | track }] }
export const upstreamPlaylistItemsResponseSchema = z.object({
  items: z.array(z.unknown()).default([]),
  next: z.string().nullable().optional(),
});

export const upstreamAddItemsResponseSchema = z.object({
  snapshot_id: z.string().min(1).optional(),
});
