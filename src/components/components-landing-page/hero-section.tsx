import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import Header from "@/components/components-landing-page/header";
import { HeroInteractiveShowcase } from "@/components/components-landing-page/hero-interactive-showcase";
import { LANDING_CONTACT, LANDING_SECTION_IDS } from "@/data/landing";

export function HeroSection() {
  return (
    <>
      <Header />

      <section
        aria-labelledby="hero-heading"
        className="rabe-hero-bg relative overflow-hidden pt-10 pb-16 sm:pt-14 sm:pb-20 lg:pt-16 lg:pb-24 text-[#f5f8f8]"
      >
        {/* Anillos orbitales decorativos en escala Rabe */}
        <svg
          aria-hidden="true"
          viewBox="0 0 800 800"
          className="rabe-ring-spin pointer-events-none absolute left-1/2 top-1/2 h-[760px] w-[760px] -translate-x-1/2 -translate-y-1/2 opacity-20"
          fill="none"
        >
          <circle
            cx="400"
            cy="400"
            r="340"
            stroke="#8fb9b4"
            strokeWidth="1"
            strokeDasharray="6 10"
          />
          <circle cx="400" cy="400" r="245" stroke="#4d7f7b" strokeWidth="1" />
        </svg>

        <div className="rabe-stage-container relative z-10 flex flex-col gap-10 lg:gap-12">
          {/* Bloque superior de propuesta de valor y CTAs */}
          <div className="mx-auto flex max-w-3xl flex-col items-center text-center gap-5">
            <h1
              id="hero-heading"
              className="rabe-display rabe-enter text-balance text-[2.2rem] sm:text-5xl lg:text-[3.75rem] font-bold leading-[1.06] tracking-[-0.03em] text-[#f5f8f8]"
            >
              Invitaciones digitales que cobran vida.
            </h1>

            <p className="rabe-enter rabe-delay-1 max-w-[56ch] text-sm sm:text-base lg:text-lg leading-relaxed text-[#dcebe9]">
              Experimenta en vivo cómo se sienten nuestras invitaciones: elige
              una celebración, abre el sobre, prueba la cuenta regresiva y
              confirma asistencia en un clic.
            </p>

            <div className="rabe-enter rabe-delay-2 flex flex-wrap items-center justify-center gap-3 pt-1 w-full sm:w-auto">
              <Link
                href={LANDING_CONTACT.whatsappHeroUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rabe-focus-dark rabe-cta-light inline-flex min-h-12 flex-1 sm:flex-initial items-center justify-center gap-2 rounded-full px-7 text-sm sm:text-base font-semibold"
              >
                <span>Pedir información</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
              <Link
                href={`#${LANDING_SECTION_IDS.beneficios}`}
                className="rabe-focus-dark rabe-cta-ghost inline-flex min-h-12 flex-1 sm:flex-initial items-center justify-center rounded-full px-6 text-sm sm:text-base font-medium"
              >
                Explorar experiencia
              </Link>
            </div>
          </div>

          {/* Escenario interactivo con componentes reutilizados */}
          <HeroInteractiveShowcase />
        </div>
      </section>
    </>
  );
}
