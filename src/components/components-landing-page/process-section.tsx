import { LANDING_SECTION_IDS } from "@/data/landing";
import { ProcessInteractiveTimeline } from "@/components/components-landing-page/process-interactive-timeline";

export function ProcessSection() {
  return (
    <section
      id={LANDING_SECTION_IDS.proceso}
      aria-labelledby="proceso-heading"
      className="scroll-mt-20 py-16 sm:py-24 bg-white border-b border-[#bad5d1]/55"
    >
      <div className="rabe-stage-container flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col gap-2.5 max-w-[62ch]">
          <p className="text-sm font-semibold text-[#3c6563]">Proceso</p>
          <h2
            id="proceso-heading"
            className="rabe-display text-balance text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight text-[#131f20]"
          >
            Crea tu invitación digital en cuatro pasos
          </h2>
          <p className="text-base text-[#335251] leading-relaxed">
            Desde elegir el estilo hasta compartirla con tus invitados, te
            acompañamos en un recorrido claro, ágil y sin complicaciones.
          </p>
        </div>

        <ProcessInteractiveTimeline />
      </div>
    </section>
  );
}
