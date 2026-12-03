"use client";
import { useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Mail,
  MailOpen,
  MapPin,
  Shirt,
} from "lucide-react";
import type { CelebrationFixture } from "@/data/demo-fixtures/celebrations";

interface HeroEnvelopePreviewProps {
  readonly celebration: CelebrationFixture;
}

export function HeroEnvelopePreview({ celebration }: HeroEnvelopePreviewProps) {
  const [envelopeOpen, setEnvelopeOpen] = useState(true);
  const [slideIndex, setSlideIndex] = useState(0);

  const activeSlide = celebration.slides[slideIndex % celebration.slides.length];

  const handlePrev = () => {
    setSlideIndex((prev) =>
      prev === 0 ? celebration.slides.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setSlideIndex((prev) => (prev + 1) % celebration.slides.length);
  };

  return (
    <div className="relative mx-auto w-full max-w-[330px] rounded-[2.6rem] border-[6px] border-[#2c4343] bg-[#0f191a] p-2.5 shadow-[0_28px_70px_-18px_rgba(0,0,0,0.75)]">
      <div
        className="mx-auto mb-2 h-1.5 w-20 rounded-full bg-[#2c4343]"
        aria-hidden="true"
      />

      <div
        key={celebration.id}
        className="rabe-scene-swap relative overflow-hidden rounded-[2rem] min-h-[470px] flex flex-col justify-between p-5"
        style={{ background: celebration.cardBg, color: celebration.cardText }}
      >
        {/* Capa interactiva del sobre digital (patrón visual reutilizado de SobreAnimation-Invitation) */}
        <div
          aria-hidden={envelopeOpen}
          className={`absolute inset-0 z-20 overflow-hidden transition-opacity duration-500 ${
            envelopeOpen ? "pointer-events-none opacity-0" : "opacity-100"
          }`}
        >
          <div
            className={`absolute top-0 left-0 w-full h-1/2 origin-bottom transition-transform duration-700 ${
              envelopeOpen ? "-translate-y-full" : "translate-y-0"
            }`}
            style={{
              backgroundColor: celebration.envelopeTop,
              clipPath: "polygon(0 0, 100% 0, 50% 100%)",
              zIndex: 30,
            }}
          />
          <div
            className={`absolute top-0 left-0 w-1/2 h-full origin-right transition-transform duration-700 ${
              envelopeOpen ? "-translate-x-full" : "translate-x-0"
            }`}
            style={{ backgroundColor: celebration.envelopeSide, zIndex: 20 }}
          />
          <div
            className={`absolute top-0 right-0 w-1/2 h-full origin-left transition-transform duration-700 ${
              envelopeOpen ? "translate-x-full" : "translate-x-0"
            }`}
            style={{ backgroundColor: celebration.envelopeSide, zIndex: 20 }}
          />
          <div
            className={`absolute bottom-0 left-0 w-full h-1/2 origin-top transition-transform duration-700 ${
              envelopeOpen ? "translate-y-full" : "translate-y-0"
            }`}
            style={{
              backgroundColor: celebration.envelopeBottom,
              clipPath: "polygon(0 100%, 50% 0, 100% 100%)",
              zIndex: 25,
            }}
          />
          <div className="relative z-40 flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
            <span className="rounded-full bg-[#131f20]/70 px-3 py-1 text-xs font-medium text-[#f5f8f8]">
              {celebration.eventTag}
            </span>
            <p className="text-lg font-semibold text-white drop-shadow">
              {celebration.honoree}
            </p>
            <button
              type="button"
              onClick={() => setEnvelopeOpen(true)}
              className="rabe-focus-dark inline-flex min-h-11 items-center gap-2 rounded-full bg-[#f5f8f8] px-5 text-xs font-semibold text-[#131f20] shadow-lg active:scale-95 transition-transform"
            >
              <MailOpen className="h-4 w-4" aria-hidden="true" />
              <span>Abrir sobre</span>
            </button>
          </div>
        </div>

        {/* Contenido interior de la invitación protagonista */}
        <div className="relative z-10 flex items-center justify-between gap-2">
          <span
            className="rounded-full px-2.5 py-1 text-[11px] font-medium"
            style={{
              backgroundColor: celebration.cardSurface,
              color: celebration.cardAccent,
            }}
          >
            {celebration.eventTag}
          </span>
          <button
            type="button"
            onClick={() => setEnvelopeOpen(false)}
            className="rabe-focus-dark inline-flex min-h-8 items-center gap-1 rounded-full px-2.5 text-[11px] font-medium transition-opacity hover:opacity-85"
            style={{
              backgroundColor: celebration.cardSurface,
              color: celebration.cardText,
            }}
          >
            <Mail className="h-3 w-3" aria-hidden="true" />
            <span>Cerrar sobre</span>
          </button>
        </div>

        <div className="relative z-10 my-4 text-center flex flex-col items-center gap-1.5">
          <p
            className="text-xs font-medium"
            style={{ color: celebration.cardMuted }}
          >
            {celebration.headline}
          </p>
          <h2
            className={`${celebration.fontClass} text-3xl sm:text-4xl font-bold leading-tight`}
            style={{ color: celebration.cardText }}
          >
            {celebration.honoree}
          </h2>
          <p
            className="text-xs font-medium mt-1"
            style={{ color: celebration.cardAccent }}
          >
            {celebration.dateLabel}
          </p>
        </div>

        {/* Mini galería conceptual navegable */}
        <div
          className="relative z-10 rounded-2xl p-3.5 flex flex-col gap-2.5 border"
          style={{
            background: activeSlide.gradient,
            borderColor: "rgba(255,255,255,0.16)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="text-[11px] font-semibold"
              style={{ color: activeSlide.accent }}
            >
              {activeSlide.moodLabel}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handlePrev}
                aria-label="Diapositiva anterior"
                className="rabe-focus-dark inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 active:scale-95 transition-transform duration-150"
              >
                <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleNext}
                aria-label="Siguiente diapositiva"
                className="rabe-focus-dark inline-flex h-8 w-8 items-center justify-center rounded-full bg-black/25 text-white hover:bg-black/40 active:scale-95 transition-transform duration-150"
              >
                <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
          <p className="text-xs font-medium leading-snug text-white">
            {activeSlide.caption}
          </p>
          <div className="flex items-center gap-1.5" aria-hidden="true">
            {celebration.slides.map((s, i) => (
              <span
                key={s.id}
                className={`h-1 rounded-full transition-all duration-300 ${
                  i === slideIndex ? "w-5 bg-white" : "w-1.5 bg-white/35"
                }`}
              />
            ))}
          </div>
        </div>

        {/* Detalles ficticios del evento */}
        <div
          className="relative z-10 mt-3 grid grid-cols-2 gap-2 rounded-xl p-2.5 text-[11px]"
          style={{ backgroundColor: celebration.cardSurface }}
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <MapPin
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
              style={{ color: celebration.cardAccent }}
            />
            <span className="truncate">{celebration.venue}</span>
          </div>
          <div className="flex items-center gap-1.5 min-w-0">
            <Shirt
              className="h-3.5 w-3.5 shrink-0"
              aria-hidden="true"
              style={{ color: celebration.cardAccent }}
            />
            <span className="truncate">{celebration.dressCode}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
