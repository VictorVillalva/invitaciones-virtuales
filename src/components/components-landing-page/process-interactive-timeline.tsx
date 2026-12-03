"use client";
import { useState } from "react";
import {
  ArrowRight,
  CheckCircle2,
  Eye,
  Palette,
  Send,
  Smartphone,
} from "lucide-react";
import { LANDING_PROCESS_STEPS } from "@/data/landing";

const STEP_VISUALS = [
  {
    icon: Palette,
    badge: "Personalización",
    previewTitle: "Selección de estilo, colores y detalles",
    previewDetail:
      "Adaptamos tipografía, paleta y secciones (itinerario, mesa de regalos, código de vestimenta) a la identidad de tu celebración.",
  },
  {
    icon: Eye,
    badge: "Vista previa",
    previewTitle: "Revisión detallada antes de entregar",
    previewDetail:
      "Recibes una vista previa navegable para revisar textos, fotografías y detalles, solicitando ajustes hasta aprobar el resultado.",
  },
  {
    icon: Smartphone,
    badge: "Entrega multidispositivo",
    previewTitle: "Lista para celular, tableta y computadora",
    previewDetail:
      "Tu invitación queda optimizada para cargar rápido y verse nítida en cualquier pantalla sin requerir aplicaciones adicionales.",
  },
  {
    icon: Send,
    badge: "Confirmaciones",
    previewTitle: "Difusión sencilla y seguimiento",
    previewDetail:
      "Compártela por WhatsApp, correo o redes sociales para que tus invitados confirmen asistencia de forma práctica.",
  },
] as const;

export function ProcessInteractiveTimeline() {
  const [activeIndex, setActiveIndex] = useState(0);
  const currentStep = LANDING_PROCESS_STEPS[activeIndex];
  const currentVisual = STEP_VISUALS[activeIndex];
  const Icon = currentVisual.icon;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
      {/* Lista ordenada completa: siempre visible y accesible por teclado */}
      <ol className="lg:col-span-7 flex flex-col gap-3">
        {LANDING_PROCESS_STEPS.map((step, idx) => {
          const isActive = idx === activeIndex;
          return (
            <li key={step.number}>
              <button
                type="button"
                aria-pressed={isActive}
                onClick={() => setActiveIndex(idx)}
                className={`lp-focus w-full text-left rounded-2xl border p-5 active:scale-[0.99] transition-[background-color,border-color,color,transform] duration-200 flex items-start gap-4 ${
                  isActive
                    ? "bg-[#131f20] border-[#4d7f7b] text-[#f5f8f8] shadow-md"
                    : "bg-white border-[#bad5d1]/75 text-[#131f20] hover:border-[#4d7f7b]"
                }`}
              >
                <span
                  className={`rabe-display inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                    isActive
                      ? "bg-[#4d7f7b] text-[#f5f8f8]"
                      : "bg-[#dcebe9] text-[#283939]"
                  }`}
                >
                  {step.number}
                </span>
                <div className="flex flex-col gap-1 min-w-0">
                  <h3 className="rabe-display text-base sm:text-lg font-bold leading-snug">
                    {step.title}
                  </h3>
                  <p
                    className={`text-sm leading-relaxed ${
                      isActive ? "text-[#dcebe9]" : "text-[#335251]"
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </button>
            </li>
          );
        })}
      </ol>

      {/* Panel visual interactivo sincronizado con el paso activo */}
      <div className="lg:col-span-5 lg:sticky lg:top-24">
        <div className="rabe-hero-bg rounded-3xl border border-[#4d7f7b]/40 p-6 sm:p-8 text-[#f5f8f8] flex flex-col gap-6 shadow-lg">
          <div className="flex items-center justify-between gap-2">
            <span
              role="status"
              aria-live="polite"
              className="rounded-full bg-[#4d7f7b]/30 border border-[#8fb9b4]/30 px-3 py-1 text-xs font-medium text-[#dcebe9]"
            >
              Paso {currentStep.number} de 04 · {currentVisual.badge}
            </span>
            <span className="text-xs text-[#bad5d1] tabular-nums">
              {Math.round(((activeIndex + 1) / LANDING_PROCESS_STEPS.length) * 100)}%
            </span>
          </div>

          {/* Barra de progreso */}
          <div
            className="h-1.5 w-full rounded-full bg-[#283939] overflow-hidden"
            aria-hidden="true"
          >
            <div
              className="h-full rounded-full bg-[#8fb9b4] transition-transform duration-300 origin-left"
              style={{
                transform: `scaleX(${(activeIndex + 1) / LANDING_PROCESS_STEPS.length})`,
              }}
            />
          </div>

          <div
            key={currentStep.number}
            className="rabe-scene-swap flex flex-col gap-4 rounded-2xl rabe-glass-subtle p-5"
          >
            <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#335251] text-[#dcebe9]">
              <Icon className="h-6 w-6" aria-hidden="true" />
            </div>
            <h3 className="rabe-display text-xl font-bold text-[#f5f8f8]">
              {currentVisual.previewTitle}
            </h3>
            <p className="text-sm leading-relaxed text-[#dcebe9]">
              {currentVisual.previewDetail}
            </p>
            <div className="flex items-center gap-2 text-xs text-[#bad5d1] pt-1">
              <CheckCircle2 className="h-4 w-4 text-[#8fb9b4]" aria-hidden="true" />
              <span>Acompañamiento directo por WhatsApp</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setActiveIndex((prev) => (prev + 1) % LANDING_PROCESS_STEPS.length)
            }
            className="rabe-focus-dark rabe-cta-ghost inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-medium"
          >
            <span>
              {activeIndex === LANDING_PROCESS_STEPS.length - 1
                ? "Volver al paso 01"
                : "Ver siguiente paso"}
            </span>
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
