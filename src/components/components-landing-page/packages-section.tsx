import Image from "next/image";
import { ArrowUpRight, Check } from "lucide-react";
import {
  LANDING_PACKAGES,
  LANDING_SECTION_IDS,
  type LandingPackage,
} from "@/data/landing";

interface PackageCardProps {
  readonly pkg: LandingPackage;
}

function PackageCard({ pkg }: PackageCardProps) {
  const isComingSoon = pkg.demoStatus === "coming_soon";
  const isDeep = pkg.surfaceVariant === "deep";
  const isTinted = pkg.surfaceVariant === "tinted";

  return (
    <article
      className={`lp-card-hover relative flex flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-7 min-w-0 ${
        isDeep
          ? "bg-[#131f20] border-[#4d7f7b]/55 text-[#f5f8f8] shadow-xl"
          : isTinted
            ? "bg-[#eaf2f0] border-[#8fb9b4] text-[#131f20] shadow-sm"
            : "bg-white border-[#bad5d1] text-[#131f20] shadow-sm"
      }`}
    >
      <div className="flex flex-col gap-5">
        {/* Vista visual diferenciada del paquete */}
        <div
          className={`overflow-hidden rounded-2xl border ${
            isDeep
              ? "border-[#4d7f7b]/40 bg-[#283939]"
              : "border-[#bad5d1]/65 bg-[#f5f8f8]"
          }`}
        >
          <Image
            src={pkg.image}
            alt={pkg.imageAlt}
            sizes="(max-width: 1024px) 90vw, 420px"
            className="h-auto w-full aspect-[4/3] object-cover"
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <span
            className={`text-xs font-semibold ${
              isDeep ? "text-[#8fb9b4]" : "text-[#3c6563]"
            }`}
          >
            Nivel {pkg.tierLabel}
          </span>
          <h3 className="rabe-display text-2xl font-bold leading-tight">
            {pkg.name}
          </h3>
          <p
            className={`text-sm leading-relaxed ${
              isDeep ? "text-[#dcebe9]" : "text-[#335251]"
            }`}
          >
            {pkg.subtitle}
          </p>
        </div>

        <ul className="flex flex-col gap-2.5 pt-1">
          {pkg.features.map((feature) => (
            <li
              key={feature}
              className={`flex items-start gap-2.5 text-sm leading-relaxed ${
                isDeep ? "text-[#dcebe9]" : "text-[#283939]"
              }`}
            >
              <Check
                className={`mt-1 h-4 w-4 shrink-0 ${
                  isDeep ? "text-[#8fb9b4]" : "text-[#335251]"
                }`}
                aria-hidden="true"
              />
              <span>{feature}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Estado comercial: botón deshabilitado + Próximamente */}
      <div
        className={`mt-7 pt-5 border-t flex flex-wrap items-center justify-between gap-3 ${
          isDeep ? "border-[#4d7f7b]/35" : "border-[#bad5d1]/65"
        }`}
      >
        <button
          type="button"
          disabled={isComingSoon}
          aria-disabled={isComingSoon}
          title="Demostración disponible próximamente"
          className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-full border px-5 text-sm font-medium cursor-not-allowed ${
            isDeep
              ? "bg-[#283939]/70 border-[#8fb9b4]/35 text-[#bad5d1]"
              : "bg-[#f5f8f8] border-[#8fb9b4] text-[#335251]"
          }`}
        >
          <span>{pkg.ctaLabel}</span>
          <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        </button>

        <span
          className={`inline-flex min-h-8 items-center rounded-full border px-3 text-xs font-medium ${
            isDeep
              ? "border-[#8fb9b4]/40 bg-[#283939]/60 text-[#dcebe9]"
              : "border-[#8fb9b4] bg-white text-[#283939]"
          }`}
        >
          {pkg.badgeLabel}
        </span>
      </div>
    </article>
  );
}

export function PackagesSection() {
  return (
    <section
      id={LANDING_SECTION_IDS.paquetes}
      aria-labelledby="paquetes-heading"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#f5f8f8]"
    >
      <div className="rabe-stage-container flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-2.5 max-w-[62ch]">
          <p className="text-sm font-semibold text-[#3c6563]">Paquetes</p>
          <h2
            id="paquetes-heading"
            className="rabe-display text-balance text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight text-[#131f20]"
          >
            Compara los paquetes diseñados para tu evento
          </h2>
          <p className="text-base text-[#335251] leading-relaxed">
            Desde reuniones íntimas hasta celebraciones formales, elige el
            alcance ideal. Las demostraciones completas de cada paquete estarán
            disponibles próximamente.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 xl:gap-8 items-stretch">
          {LANDING_PACKAGES.map((pkg) => (
            <PackageCard key={pkg.id} pkg={pkg} />
          ))}
        </div>
      </div>
    </section>
  );
}
