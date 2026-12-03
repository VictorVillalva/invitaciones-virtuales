import type { StaticImageData } from "next/image";
import paquete1 from "@/assets/images/landing/image-paquetes-1.png";
import paquete2 from "@/assets/images/landing/image-paquetes-2.png";
import paquete3 from "@/assets/images/landing/image-paquetes-3.png";
import beneficio1 from "@/assets/images/landing/image-beneficios-1.png";
import beneficio2 from "@/assets/images/landing/image-beneficios-2.png";
import beneficio3 from "@/assets/images/landing/image-beneficios-3.png";
import beneficio4 from "@/assets/images/landing/image-beneficios-4.png";

export const LANDING_SECTION_IDS = {
  beneficios: "beneficios-landing-page",
  proceso: "proceso-landing-page",
  paquetes: "paquetes-landing-page",
  cto: "CTO-Section-landing-page",
} as const;

const WHATSAPP_BASE_URL = "https://wa.me/5219613744444";

export const LANDING_CONTACT = {
  phoneLabel: "Teléfono de contacto",
  phoneDisplay: "+52 1 961 374 4444",
  scheduleLabel: "Horarios de atención",
  timezoneLabel: "(México Centro)",
  scheduleHours: "Lunes a Viernes 9:00 - 18:00 Hrs.",
  whatsappBaseUrl: WHATSAPP_BASE_URL,
  whatsappHeroUrl: `${WHATSAPP_BASE_URL}?text=Hola%2C%20quisiera%20pedir%20informaci%C3%B3n%20sobre%20las%20invitaciones%20virtuales`,
  whatsappCtaUrl: `${WHATSAPP_BASE_URL}?text=Hola%2C%20quiero%20dise%C3%B1ar%20mi%20invitaci%C3%B3n%20virtual`,
} as const;

export interface LandingNavLink {
  readonly label: string;
  readonly href: string;
}

export const LANDING_NAV_LINKS: readonly LandingNavLink[] = [
  { label: "Beneficios", href: `#${LANDING_SECTION_IDS.beneficios}` },
  { label: "Proceso", href: `#${LANDING_SECTION_IDS.proceso}` },
  { label: "Paquetes", href: `#${LANDING_SECTION_IDS.paquetes}` },
];

export interface LandingBenefit {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly image: StaticImageData;
  readonly imageAlt: string;
  readonly span: "wide" | "tall" | "standard";
}

export const LANDING_BENEFITS: readonly LandingBenefit[] = [
  {
    id: "disenos-unicos",
    name: "Diseños únicos que hablan por ti",
    description:
      "Cada invitación se crea a tu medida para reflejar el estilo y la esencia de tu celebración.",
    image: beneficio1,
    imageAlt: "Ejemplo de invitación digital personalizada en pantalla móvil",
    span: "standard",
  },
  {
    id: "multimedia",
    name: "Música, fotos y animaciones",
    description:
      "Dale vida a tu invitación con tu canción favorita, galería de fotografías y animaciones que acompañan el recorrido.",
    image: beneficio3,
    imageAlt: "Vista de invitación digital con galería fotográfica y música",
    span: "wide",
  },
  {
    id: "comparte-segundos",
    name: "Comparte en segundos",
    description:
      "Envíala por WhatsApp, correo o redes sociales sin límites y sin complicaciones.",
    image: beneficio2,
    imageAlt: "Vista móvil de invitación lista para compartir por mensajería",
    span: "standard",
  },
  {
    id: "confirmacion-online",
    name: "Confirmación de asistencia en línea",
    description:
      "Tus invitados confirman con un solo clic y tú consultas la lista en tiempo real.",
    image: beneficio4,
    imageAlt: "Pantalla de confirmación de asistencia digital en tiempo real",
    span: "tall",
  },
];

export interface LandingProcessStep {
  readonly number: string;
  readonly title: string;
  readonly description: string;
}

export const LANDING_PROCESS_STEPS: readonly LandingProcessStep[] = [
  {
    number: "01",
    title: "Elige tu estilo y personaliza",
    description:
      "Explora nuestra colección de diseños y selecciona el que mejor represente tu evento. Personalízalo con tus colores, textos, fotos y detalles especiales.",
  },
  {
    number: "02",
    title: "Revisa y aprueba el diseño",
    description:
      "Te enviamos una vista previa para que revises cada detalle. Podrás solicitar ajustes hasta que quede tal como lo imaginaste.",
  },
  {
    number: "03",
    title: "Recibe tu invitación digital",
    description:
      "Obtendrás tu invitación lista para compartir, optimizada para verse con claridad en teléfonos, tabletas y computadoras.",
  },
  {
    number: "04",
    title: "Envía y recibe confirmaciones",
    description:
      "Comparte tu invitación por WhatsApp, redes sociales o correo. Tus invitados confirman su asistencia con un clic y tú llevas el control.",
  },
];

export interface LandingPackage {
  readonly id: "core" | "rise" | "nova";
  readonly tierLabel: string;
  readonly name: string;
  readonly subtitle: string;
  readonly image: StaticImageData;
  readonly imageAlt: string;
  readonly features: readonly string[];
  readonly ctaLabel: string;
  readonly demoStatus: "coming_soon";
  readonly badgeLabel: string;
  readonly surfaceVariant: "light" | "tinted" | "deep";
}

export const LANDING_PACKAGES: readonly LandingPackage[] = [
  {
    id: "core",
    tierLabel: "Esencial",
    name: "Invitación Core",
    subtitle: "Ideal para eventos informales de entre 10 y 50 personas",
    image: paquete1,
    imageAlt: "Vista conceptual del paquete Invitación Core en teléfono móvil",
    features: [
      "Personalización del diseño de invitación",
      "Sección de información general (Tipo de evento, Fecha, Festejado)",
      "Secciones sobre el evento, 2 a escoger (Papás, Padrinos, Mesa de regalos, Itinerario o Código de vestimenta)",
      "Conteo regresivo del evento, canción de fondo y galería de hasta 3 fotos",
      "Confirmación mediante WhatsApp directo",
      "Visibilidad de la invitación por 1 mes",
    ],
    ctaLabel: "Ver Invitación",
    demoStatus: "coming_soon",
    badgeLabel: "Próximamente",
    surfaceVariant: "light",
  },
  {
    id: "rise",
    tierLabel: "Intermedio",
    name: "Invitación Rise",
    subtitle: "Ideal para eventos semi-formales de entre 50 y 100 personas",
    image: paquete2,
    imageAlt: "Vista conceptual del paquete Invitación Rise en teléfono móvil",
    features: [
      "Personalización del diseño de invitación",
      "Sección de información general (Papás, Padrinos, Itinerario, Código de vestimenta, Dedicatorias)",
      "Fecha y ubicación del evento",
      "Sección sobre el evento (Mesa de regalos, Código de vestimenta, Contador, Canción de fondo y galería de hasta 6 fotos)",
      "Confirmación mediante WhatsApp directo",
      "Visibilidad de la invitación por 2 meses",
    ],
    ctaLabel: "Ver Invitación",
    demoStatus: "coming_soon",
    badgeLabel: "Próximamente",
    surfaceVariant: "tinted",
  },
  {
    id: "nova",
    tierLabel: "Integral",
    name: "Invitación Nova",
    subtitle: "Ideal para eventos formales para hasta 150 personas",
    image: paquete3,
    imageAlt: "Vista conceptual del paquete Invitación Nova en teléfono móvil",
    features: [
      "Incluye todo lo de los paquetes anteriores",
      "Pre-invitación (save the date)",
      "Playlist de Spotify",
      "Envío masivo automatizado de invitaciones y pre-invitaciones",
      "Confirmación directa desde la invitación con fecha límite",
      "Tablero dinámico para administrar confirmaciones y datos de invitados",
      "Visibilidad de la invitación por 3 meses",
    ],
    ctaLabel: "Ver Invitación",
    demoStatus: "coming_soon",
    badgeLabel: "Próximamente",
    surfaceVariant: "deep",
  },
];
