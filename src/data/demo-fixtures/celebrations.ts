export type CelebrationId = "xv-anos" | "boda" | "bautizo" | "graduacion";

export interface CelebrationGallerySlide {
  readonly id: string;
  readonly caption: string;
  readonly moodLabel: string;
  readonly gradient: string;
  readonly accent: string;
}

export interface CelebrationFixture {
  readonly id: CelebrationId;
  readonly tabLabel: string;
  readonly eventTag: string;
  readonly headline: string;
  readonly honoree: string;
  readonly dateLabel: string;
  readonly targetDateIso: string;
  readonly venue: string;
  readonly dressCode: string;
  readonly trackTitle: string;
  readonly trackArtist: string;
  readonly audioSrc: string;
  readonly guestSampleName: string;
  readonly maxPasses: number;
  readonly fontClass: string;
  readonly cardBg: string;
  readonly cardSurface: string;
  readonly cardText: string;
  readonly cardMuted: string;
  readonly cardAccent: string;
  readonly envelopeTop: string;
  readonly envelopeSide: string;
  readonly envelopeBottom: string;
  readonly ambientGlow: string;
  readonly slides: readonly CelebrationGallerySlide[];
}

export const CELEBRATION_FIXTURES: readonly CelebrationFixture[] = [
  {
    id: "xv-anos",
    tabLabel: "XV Años",
    eventTag: "Mis XV Años",
    headline: "Una noche para recordar",
    honoree: "Sofía Valdés",
    dateLabel: "19 de Junio · 19:00 hrs",
    targetDateIso: "2027-06-19T19:00:00",
    venue: "Jardín Botánico del Valle",
    dressCode: "Formal de noche",
    trackTitle: "Vals de Estrellas (Demo)",
    trackArtist: "Orquesta de Cámara · Ejemplo",
    audioSrc: "/audio/landing-page/cumple.mp3",
    guestSampleName: "Familia Mendoza",
    maxPasses: 4,
    fontClass: "font-[var(--font-ephesis)]",
    cardBg: "linear-gradient(160deg, #2d1822 0%, #4b2435 55%, #1f1118 100%)",
    cardSurface: "rgba(255, 245, 248, 0.1)",
    cardText: "#fff5f7",
    cardMuted: "#f2cbd6",
    cardAccent: "#f5c2cf",
    envelopeTop: "#6d344c",
    envelopeSide: "#54273b",
    envelopeBottom: "#3d1b2b",
    ambientGlow: "rgba(245, 194, 207, 0.18)",
    slides: [
      {
        id: "xv-1",
        caption: "Portada interactiva y sobre digital",
        moodLabel: "Bienvenida",
        gradient: "linear-gradient(135deg, #5c2a40 0%, #2a141e 100%)",
        accent: "#f5c2cf",
      },
      {
        id: "xv-2",
        caption: "Itinerario de ceremonia, vals y brindis",
        moodLabel: "Itinerario",
        gradient: "linear-gradient(135deg, #432232 0%, #6d3b50 100%)",
        accent: "#fbdde5",
      },
      {
        id: "xv-3",
        caption: "Galería de sesión fotográfica",
        moodLabel: "Galería",
        gradient: "linear-gradient(135deg, #26131c 0%, #52293c 100%)",
        accent: "#f5c2cf",
      },
    ],
  },
  {
    id: "boda",
    tabLabel: "Boda",
    eventTag: "Nuestra Boda",
    headline: "Nos casamos",
    honoree: "Camila & Diego",
    dateLabel: "11 de Septiembre · 17:30 hrs",
    targetDateIso: "2027-09-11T17:30:00",
    venue: "Hacienda San Rafael",
    dressCode: "Etiqueta rigurosa",
    trackTitle: "Acorde de Otoño (Demo)",
    trackArtist: "Cuarteto Acústico · Ejemplo",
    audioSrc: "/audio/landing-page/boda.mp3",
    guestSampleName: "Invitado de ejemplo",
    maxPasses: 2,
    fontClass: "font-[var(--font-libreCaslonText)]",
    cardBg: "linear-gradient(160deg, #f7f4ee 0%, #ebe4d7 58%, #dfd5c3 100%)",
    cardSurface: "rgba(44, 67, 67, 0.08)",
    cardText: "#1f2e2d",
    cardMuted: "#4b5f5c",
    cardAccent: "#8a662e",
    envelopeTop: "#c8bca6",
    envelopeSide: "#b5a78e",
    envelopeBottom: "#9e9078",
    ambientGlow: "rgba(218, 198, 162, 0.22)",
    slides: [
      {
        id: "boda-1",
        caption: "Save the date y bienvenida editorial",
        moodLabel: "Save the Date",
        gradient: "linear-gradient(135deg, #e7dfd0 0%, #d5c8b1 100%)",
        accent: "#8a662e",
      },
      {
        id: "boda-2",
        caption: "Ubicación, hospedaje y mesa de regalos",
        moodLabel: "Detalles",
        gradient: "linear-gradient(135deg, #dce6e3 0%, #c6d6d2 100%)",
        accent: "#2c4343",
      },
      {
        id: "boda-3",
        caption: "Confirmación de pases y dedicatorias",
        moodLabel: "RSVP",
        gradient: "linear-gradient(135deg, #efe8dc 0%, #dfd2bc 100%)",
        accent: "#8a662e",
      },
    ],
  },
  {
    id: "bautizo",
    tabLabel: "Bautizo",
    eventTag: "Mi Bautizo",
    headline: "Acompáñanos a celebrar",
    honoree: "Mateo Ríos",
    dateLabel: "08 de Mayo · 12:00 hrs",
    targetDateIso: "2027-05-08T12:00:00",
    venue: "Capilla Santa Clara",
    dressCode: "Semiformal tonos claros",
    trackTitle: "Brisa de Mañana (Demo)",
    trackArtist: "Piano Instrumental · Ejemplo",
    audioSrc: "/audio/landing-page/bautizo.mp3",
    guestSampleName: "Padrinos de ejemplo",
    maxPasses: 3,
    fontClass: "font-[var(--font-lobster)]",
    cardBg: "linear-gradient(160deg, #eef5f7 0%, #dbe9ee 58%, #c9dde4 100%)",
    cardSurface: "rgba(39, 73, 86, 0.08)",
    cardText: "#1b3540",
    cardMuted: "#476573",
    cardAccent: "#3b7080",
    envelopeTop: "#a4c4d0",
    envelopeSide: "#8fb3c1",
    envelopeBottom: "#779ead",
    ambientGlow: "rgba(186, 213, 209, 0.24)",
    slides: [
      {
        id: "bau-1",
        caption: "Papás, padrinos y mensaje especial",
        moodLabel: "Familia",
        gradient: "linear-gradient(135deg, #dcecf1 0%, #c3dce4 100%)",
        accent: "#2c5b69",
      },
      {
        id: "bau-2",
        caption: "Ceremonia religiosa y recepción",
        moodLabel: "Ubicación",
        gradient: "linear-gradient(135deg, #e7f1f4 0%, #d2e4ea 100%)",
        accent: "#3b7080",
      },
      {
        id: "bau-3",
        caption: "Confirmación directa por WhatsApp",
        moodLabel: "Asistencia",
        gradient: "linear-gradient(135deg, #d2e6ec 0%, #b7d4de 100%)",
        accent: "#1b3540",
      },
    ],
  },
  {
    id: "graduacion",
    tabLabel: "Graduación",
    eventTag: "Gala de Graduación",
    headline: "Generación 2027",
    honoree: "Elena & Promoción",
    dateLabel: "24 de Julio · 20:00 hrs",
    targetDateIso: "2027-07-24T20:00:00",
    venue: "Salón Mirador Central",
    dressCode: "Gala / Cocktail",
    trackTitle: "Horizonte Nocturno (Demo)",
    trackArtist: "Synth Lounge · Ejemplo",
    audioSrc: "/audio/landing-page/evento.mp3",
    guestSampleName: "Mesa de invitados",
    maxPasses: 4,
    fontClass: "font-[var(--font-lexend)]",
    cardBg: "linear-gradient(160deg, #101b1c 0%, #1c3333 56%, #0c1516 100%)",
    cardSurface: "rgba(186, 213, 209, 0.1)",
    cardText: "#f5f8f8",
    cardMuted: "#bad5d1",
    cardAccent: "#8fb9b4",
    envelopeTop: "#335251",
    envelopeSide: "#283939",
    envelopeBottom: "#1b292a",
    ambientGlow: "rgba(77, 127, 123, 0.32)",
    slides: [
      {
        id: "grad-1",
        caption: "Acceso digital y conteo regresivo",
        moodLabel: "Gala",
        gradient: "linear-gradient(135deg, #243c3c 0%, #131f20 100%)",
        accent: "#8fb9b4",
      },
      {
        id: "grad-2",
        caption: "Playlist colaborativa para la fiesta",
        moodLabel: "Música",
        gradient: "linear-gradient(135deg, #2c4c4a 0%, #182a2a 100%)",
        accent: "#dcebe9",
      },
      {
        id: "grad-3",
        caption: "Control dinámico de confirmaciones",
        moodLabel: "Invitados",
        gradient: "linear-gradient(135deg, #1b3131 0%, #101b1c 100%)",
        accent: "#bad5d1",
      },
    ],
  },
];
