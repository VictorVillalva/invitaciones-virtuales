import Image from "next/image";
import { LANDING_BENEFITS } from "@/data/landing";

export function BentoBeneficios() {
  return (
    <div className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-5 lg:gap-6">
      {LANDING_BENEFITS.map((benefit) => {
        const spanClasses =
          benefit.span === "wide"
            ? "lg:col-span-7"
            : benefit.span === "tall"
              ? "lg:col-span-7"
              : "lg:col-span-5";

        return (
          <article
            key={benefit.id}
            className={`group lp-card-hover flex flex-col justify-between overflow-hidden rounded-3xl border p-6 sm:p-8 min-w-0 ${spanClasses}`}
            style={{
              backgroundColor: "var(--lp-surface)",
              borderColor: "var(--lp-border)",
            }}
          >
            <div className="flex flex-col gap-2.5 max-w-[46ch]">
              <h3
                className="lp-display text-xl sm:text-2xl font-bold leading-snug"
                style={{ color: "var(--lp-ink)" }}
              >
                {benefit.name}
              </h3>
              <p
                className="text-sm sm:text-base leading-relaxed"
                style={{ color: "var(--lp-ink-muted)" }}
              >
                {benefit.description}
              </p>
            </div>

            <div
              className="mt-6 flex items-end justify-center overflow-hidden rounded-2xl px-4 pt-6"
              style={{ backgroundColor: "var(--lp-surface-tint)" }}
            >
              <Image
                src={benefit.image}
                alt={benefit.imageAlt}
                sizes="(max-width: 768px) 85vw, (max-width: 1280px) 42vw, 380px"
                className="lp-img-zoom h-auto max-h-[240px] w-auto object-contain"
              />
            </div>
          </article>
        );
      })}
    </div>
  );
}
