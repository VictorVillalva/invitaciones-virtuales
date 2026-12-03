"use client";
import { useState } from "react";
import { Check, Pause, Play } from "lucide-react";
import {
  CELEBRATION_FIXTURES,
  type CelebrationId,
} from "@/data/demo-fixtures/celebrations";
import { HeroCountdownAdapter } from "@/components/components-landing-page/demo-adapters/hero-countdown-adapter";
import { HeroEnvelopePreview } from "@/components/components-landing-page/demo-adapters/hero-envelope-preview";
import { HeroMusicAdapter } from "@/components/components-landing-page/demo-adapters/hero-music-adapter";
import { HeroRsvpAdapter } from "@/components/components-landing-page/demo-adapters/hero-rsvp-adapter";

export function HeroInteractiveShowcase() {
  const [selectedId, setSelectedId] = useState<CelebrationId>("xv-anos");
  const [motionPaused, setMotionPaused] = useState(false);

  const activeCelebration =
    CELEBRATION_FIXTURES.find((c) => c.id === selectedId) ??
    CELEBRATION_FIXTURES[0];

  return (
    <div
      data-motion-paused={motionPaused ? "true" : "false"}
      className={`relative flex flex-col gap-6 ${
        motionPaused ? "rabe-motion-paused" : ""
      }`}
    >
      {/* Barra de selector de celebraciones + control de pausa de movimiento */}
      <div className="rabe-enter rabe-delay-2 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div
          role="tablist"
          aria-label="Selecciona una celebración de ejemplo"
          className="flex flex-wrap items-center gap-2"
        >
          {CELEBRATION_FIXTURES.map((item) => {
            const isActive = item.id === activeCelebration.id;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedId(item.id)}
                className={`rabe-focus-dark inline-flex min-h-11 items-center rounded-full px-4 text-xs sm:text-sm font-medium active:scale-[0.97] transition-[background-color,color,transform] duration-150 ${
                  isActive
                    ? "bg-[#f5f8f8] text-[#131f20] shadow-md"
                    : "bg-[#283939]/75 text-[#dcebe9] border border-[#bad5d1]/20 hover:bg-[#335251]"
                }`}
              >
                {item.tabLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-full bg-[#283939]/80 border border-[#8fb9b4]/25 px-3 py-1.5 text-xs text-[#bad5d1]">
            <Check className="h-3.5 w-3.5 shrink-0 text-[#8fb9b4]" aria-hidden="true" />
            <span>Vista interactiva de ejemplo</span>
          </span>
          <button
            type="button"
            onClick={() => setMotionPaused((prev) => !prev)}
            aria-pressed={motionPaused}
            aria-label={
              motionPaused
                ? "Reanudar animaciones ambientales"
                : "Pausar animaciones ambientales"
            }
            className="rabe-focus-dark inline-flex min-h-9 items-center gap-1.5 whitespace-nowrap rounded-full bg-[#283939]/75 border border-[#8fb9b4]/25 px-3 text-xs font-medium text-[#dcebe9] hover:bg-[#335251] active:scale-[0.97] transition-[background-color,transform] duration-150"
          >
            {motionPaused ? (
              <Play className="h-3 w-3 shrink-0" aria-hidden="true" />
            ) : (
              <Pause className="h-3 w-3 shrink-0" aria-hidden="true" />
            )}
            <span>{motionPaused ? "Reanudar" : "Pausar"}</span>
          </button>
        </div>
      </div>

      {/* Escenario inmersivo adaptable (móvil apilado, desktop/ultrawide 3 columnas con satélites) */}
      <div className="relative grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-6 xl:gap-10 pt-2">
        {/* Luz ambiental dinámica por celebración */}
        <div
          aria-hidden="true"
          className="rabe-glow-breathe pointer-events-none absolute left-1/2 top-1/2 z-0 h-90 w-90 sm:h-115 sm:w-115 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl transition-colors duration-500"
          style={{ backgroundColor: activeCelebration.ambientGlow }}
        />

        {/* Columna izquierda de satélites (Countdown + Música) */}
        <div className="relative z-10 order-2 lg:order-1 flex flex-col sm:flex-row lg:flex-col items-center lg:items-end justify-center gap-4 xl:gap-6">
          <div className="rabe-enter rabe-delay-3 rabe-float-sat-a w-full max-w-72.5">
            <HeroCountdownAdapter
              targetDateIso={activeCelebration.targetDateIso}
              eventTag={activeCelebration.eventTag}
            />
          </div>
          <div className="rabe-enter rabe-delay-4 rabe-float-sat-b w-full max-w-72.5">
            <HeroMusicAdapter
              key={activeCelebration.id}
              trackTitle={activeCelebration.trackTitle}
              trackArtist={activeCelebration.trackArtist}
              audioSrc={activeCelebration.audioSrc}
            />
          </div>
        </div>

        {/* Teléfono protagonista interactivo con sobre y galería */}
        <div className="relative z-10 order-1 lg:order-2 flex justify-center">
          <div className="rabe-enter rabe-delay-2 rabe-float-main w-full max-w-82.5">
            <HeroEnvelopePreview celebration={activeCelebration} />
          </div>
        </div>

        {/* Columna derecha de satélites (Confirmación RSVP interactiva) */}
        <div className="relative z-10 order-3 flex flex-col items-center lg:items-start justify-center gap-4">
          <div className="rabe-enter rabe-delay-4 rabe-float-sat-c w-full max-w-75">
            <HeroRsvpAdapter
              key={activeCelebration.id}
              guestSampleName={activeCelebration.guestSampleName}
              maxPasses={activeCelebration.maxPasses}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
