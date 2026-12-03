import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { LANDING_CONTACT, LANDING_SECTION_IDS } from "@/data/landing";

export function CtaSection() {
  return (
    <section
      id={LANDING_SECTION_IDS.cto}
      aria-labelledby="cta-heading"
      className="scroll-mt-20 rabe-hero-bg relative overflow-hidden py-20 sm:py-24 text-[#f5f8f8] border-t border-[#4d7f7b]/30"
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 800 320"
        className="pointer-events-none absolute inset-0 h-full w-full opacity-20"
        fill="none"
        preserveAspectRatio="none"
      >
        <circle cx="700" cy="40" r="220" stroke="#8fb9b4" strokeWidth="1" />
        <circle cx="110" cy="280" r="190" stroke="#4d7f7b" strokeWidth="1" strokeDasharray="5 8" />
      </svg>

      <div className="rabe-stage-container relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8">
        <div className="flex flex-col gap-3 max-w-[58ch] min-w-0">
          <h2
            id="cta-heading"
            className="rabe-display text-balance text-3xl sm:text-4xl lg:text-[2.75rem] font-bold leading-tight text-[#f5f8f8]"
          >
            Haz que tu evento sea inolvidable desde la invitación.
          </h2>
          <p className="text-base sm:text-lg leading-relaxed text-[#dcebe9]">
            Escríbenos por WhatsApp para recibir orientación sobre nuestros
            paquetes y comenzar el diseño de tu invitación digital.
          </p>
        </div>

        <Link
          href={LANDING_CONTACT.whatsappCtaUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="rabe-focus-dark rabe-cta-light inline-flex min-h-12 shrink-0 items-center justify-center gap-2 rounded-full px-8 text-sm sm:text-base font-semibold"
        >
          <span>Diseñar mi invitación</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}
