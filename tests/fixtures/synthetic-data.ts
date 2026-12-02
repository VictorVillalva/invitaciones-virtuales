import type { Guest, SpotifySongs } from "@/types";
import type { UserData } from "@/context/UserContext";

export const syntheticUser: UserData = {
  token: "synthetic.jwt.token",
  uuid: "00000000-0000-0000-0000-000000000001",
  username: "usuario.prueba",
  honereeName: "Quinceañera Demo",
  eventType: "XV",
  eventDate: "2026-12-27T18:00:00.000Z",
  eventDeadLine: "2026-12-15T23:59:59.000Z",
};

export const syntheticGuestWithKids: Guest = {
  hasKids: true,
  invitationQty: 4,
  name: "Familia Pérez Demo",
  invitationId: "INV-SYNTH-001",
  uuid: "00000000-0000-0000-0000-000000000010",
  hasConfirmed: false,
  adultsNo: null as unknown as number,
  kidsNo: null as unknown as number,
};

export const syntheticGuestAdultsOnly: Guest = {
  hasKids: false,
  invitationQty: 2,
  name: "Invitado Demo",
  invitationId: "INV-SYNTH-002",
  uuid: "00000000-0000-0000-0000-000000000020",
  hasConfirmed: false,
  adultsNo: null as unknown as number,
  kidsNo: null as unknown as number,
};

// Datos worst-case realistas basados en break-ui para pruebas de resiliencia UI
export const worstCaseGuest: Guest = {
  hasKids: true,
  invitationQty: 12,
  name: "Aleksandra Wiśniewska-Kowalczyk & Bartholomew Fitzgerald-Montgomery III 🎉",
  invitationId: "INV-WORST-001",
  uuid: "00000000-0000-0000-0000-000000000099",
  hasConfirmed: false,
  adultsNo: null as unknown as number,
  kidsNo: null as unknown as number,
};

export const syntheticAdminGuestList = [
  {
    id: "g-1",
    name: "Familia Pérez Demo",
    hasConfirmed: true,
    invitationQty: 4,
    adultsNo: 2,
    kidsNo: 1,
    phoneNumber: "5550000001",
    message: "Nos vemos pronto",
  },
  {
    id: "g-2",
    name: "Aleksandra Wiśniewska-Kowalczyk",
    hasConfirmed: true,
    invitationQty: 2,
    adultsNo: 2,
    kidsNo: 0,
    phoneNumber: "5550000002",
    message: "Muchas felicidades en este día especial",
  },
  {
    id: "g-3",
    name: "Jo",
    hasConfirmed: false,
    invitationQty: 1,
    adultsNo: 0,
    kidsNo: 0,
    phoneNumber: "5550000003",
    message: "",
  },
];

export const syntheticSpotifyTracks: SpotifySongs[] = [
  {
    id: "track-synth-01",
    name: "Canción Sintética Uno",
    artists: [{ name: "Artista Demo" }],
    album: { images: [{ url: "https://i.scdn.co/image/synthetic-cover-1" }] },
  },
  {
    id: "track-synth-02",
    name: "Canción Sintética Dos (Edición Especial)",
    artists: [{ name: "Artista A" }, { name: "Artista B" }],
    album: { images: [{ url: "https://i.scdn.co/image/synthetic-cover-2" }] },
  },
];
