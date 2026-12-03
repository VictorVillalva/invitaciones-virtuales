import Link from "next/link";
import { BentoBeneficios } from "@/components/components-landing-page/bento-beneficios";
import { LANDING_SECTION_IDS } from "@/data/landing";

export function BenefitsSection() {
  return (
    <section
      id={LANDING_SECTION_IDS.beneficios}
      aria-labelledby="beneficios-heading"
      className="py-16 sm:py-24"
      style={{ backgroundColor: "var(--lp-surface)" }}
    >
      <div className="lp-container flex flex-col gap-10 sm:gap-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="flex flex-col gap-3 max-w-[60ch] min-w-0">
            <p
              className="text-sm font-medium"
              style={{ color: "var(--lp-accent)" }}
            >
              Beneficios
            </p>
            <h2
              id="beneficios-heading"
              className="lp-display text-3xl sm:text-4xl font-bold leading-tight"
              style={{ color: "var(--lp-ink)" }}
            >
              Porque tu evento merece lo mejor desde la invitación
            </h2>
            <p
              className="text-base leading-relaxed"
              style={{ color: "var(--lp-ink-muted)" }}
            >
              Es la primera impresión que recibirán tus invitados. Cada detalle
              combina diseño personalizado, entrega ágil y funciones interactivas.
            </p>
          </div>

          <Link
            href={`#${LANDING_SECTION_IDS.paquetes}`}
            className="lp-focus inline-flex min-h-11 items-center self-start lg:self-end text-sm font-semibold underline underline-offset-4"
            style={{ color: "var(--lp-brand)" }}
          >
            Conocer más en paquetes
          </Link>
        </div>

        <BentoBeneficios />
      </div>
    </section>
  );
}
