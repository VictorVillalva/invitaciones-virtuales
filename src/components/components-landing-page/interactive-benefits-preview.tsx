"use client";
import { useEffect, useRef, useState } from "react";
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Copy,
  Link2,
  Music2,
  Palette,
  RotateCcw,
  Send,
  Sparkles,
  Users,
  Volume2,
  VolumeOff,
} from "lucide-react";
import { CELEBRATION_FIXTURES } from "@/data/demo-fixtures/celebrations";
import { LANDING_SECTION_IDS } from "@/data/landing";
import SelectConfirmationInvitation from "@/components/components-invitations/Confirmacion/SelectConfirmation-Invitation";

const STYLE_PRESETS = [
  {
    id: "botanico",
    label: "Botánico",
    fontClass: "font-[var(--font-libreCaslonText)]",
    bg: "linear-gradient(140deg, #dcebe9 0%, #f5f8f8 100%)",
    text: "#131f20",
    accent: "#335251",
    sampleTitle: "Sofía & Familia",
    sampleNote: "Tipografía editorial y tonos salvia",
  },
  {
    id: "nocturno",
    label: "Gala",
    fontClass: "font-[var(--font-ephesis)]",
    bg: "linear-gradient(140deg, #131f20 0%, #2c4343 100%)",
    text: "#f5f8f8",
    accent: "#bad5d1",
    sampleTitle: "Noche de Gala",
    sampleNote: "Contraste profundo y trazos caligráficos",
  },
  {
    id: "moderno",
    label: "Moderno",
    fontClass: "font-[var(--font-lexend)]",
    bg: "linear-gradient(140deg, #283939 0%, #4d7f7b 100%)",
    text: "#f5f8f8",
    accent: "#dcebe9",
    sampleTitle: "Generación 2027",
    sampleNote: "Geometría limpia y estilo contemporáneo",
  },
] as const;

const AUDIO_EVENT = "rabe-landing-audio-play";
const BENEFITS_PLAYER_ID = "benefits-music-player";

export function InteractiveBenefitsPreview() {
  const [styleIdx, setStyleIdx] = useState(0);
  const [galleryIdx, setGalleryIdx] = useState(0);
  const [musicActive, setMusicActive] = useState(false);
  const [copiedDemo, setCopiedDemo] = useState(false);
  const [selectedPasses, setSelectedPasses] = useState("2");
  const [confirmedCount, setConfirmedCount] = useState(24);
  const [hasSimulated, setHasSimulated] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);

  const activePreset = STYLE_PRESETS[styleIdx % STYLE_PRESETS.length];
  const activeCelebration =
    CELEBRATION_FIXTURES[galleryIdx % CELEBRATION_FIXTURES.length];

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    loadedSrcRef.current = null;
  }, [activeCelebration.audioSrc]);

  useEffect(() => {
    const handleOtherPlay = (event: Event) => {
      const sourceId = (event as CustomEvent<string>).detail;
      if (
        sourceId !== BENEFITS_PLAYER_ID &&
        audioRef.current &&
        !audioRef.current.paused
      ) {
        audioRef.current.pause();
      }
    };

    window.addEventListener(AUDIO_EVENT, handleOtherPlay);
    return () => {
      window.removeEventListener(AUDIO_EVENT, handleOtherPlay);
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.removeAttribute("src");
        audio.load();
        audioRef.current = null;
      }
      loadedSrcRef.current = null;
    };
  }, []);

  const handleToggleMusic = async () => {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = "none";
      audio.addEventListener("play", () => setMusicActive(true));
      audio.addEventListener("pause", () => setMusicActive(false));
      audio.addEventListener("ended", () => {
        setMusicActive(false);
        if (audio) audio.currentTime = 0;
      });
      audio.addEventListener("error", () => setMusicActive(false));
      audioRef.current = audio;
    }

    if (!audio.paused) {
      audio.pause();
      return;
    }

    window.dispatchEvent(
      new CustomEvent(AUDIO_EVENT, { detail: BENEFITS_PLAYER_ID })
    );

    if (loadedSrcRef.current !== activeCelebration.audioSrc) {
      audio.src = activeCelebration.audioSrc;
      loadedSrcRef.current = activeCelebration.audioSrc;
    }

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        await playPromise;
      }
      setMusicActive(!audio.paused);
    } catch {
      setMusicActive(false);
    }
  };

  const handleConfirm = () => {
    const qty = Number(selectedPasses || 0);
    setConfirmedCount((prev) => prev + qty);
    setHasSimulated(true);
  };

  const handleReset = () => {
    setConfirmedCount(24);
    setSelectedPasses("2");
    setHasSimulated(false);
  };

  const handleSimulateCopy = () => {
    setCopiedDemo(true);
    setTimeout(() => setCopiedDemo(false), 2400);
  };

  return (
    <section
      id={LANDING_SECTION_IDS.beneficios}
      aria-labelledby="beneficios-heading"
      className="scroll-mt-20 py-16 sm:py-24 bg-[#f5f8f8] border-b border-[#bad5d1]/55"
    >
      <div className="rabe-stage-container flex flex-col gap-10 lg:gap-12">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div className="flex flex-col gap-2.5 max-w-[62ch]">
            <p className="text-sm font-semibold text-[#3c6563]">Beneficios</p>
            <h2
              id="beneficios-heading"
              className="rabe-display text-balance text-3xl sm:text-4xl lg:text-[2.6rem] font-bold leading-tight text-[#131f20]"
            >
              No solo te lo contamos: experimenta cada detalle
            </h2>
            <p className="text-base text-[#335251] leading-relaxed">
              Cada invitación combina diseño a medida, multimedia, envío ágil y
              confirmación en línea. Prueba estas muestras interactivas sin
              salir de la página.
            </p>
          </div>
          <span className="self-start lg:self-end inline-flex items-center gap-1.5 rounded-full bg-[#dcebe9] px-3.5 py-1.5 text-xs font-medium text-[#283939]">
            <Sparkles className="h-3.5 w-3.5 text-[#335251]" aria-hidden="true" />
            <span>Vista interactiva de ejemplo</span>
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Beneficio 1 — Personalización (5 cols) */}
          <article className="lg:col-span-5 lp-card-hover rounded-3xl border border-[#bad5d1] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-sm min-w-0">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#3c6563]">
                <Palette className="h-4 w-4" aria-hidden="true" />
                <span>Personalización</span>
              </div>
              <h3 className="rabe-display text-xl sm:text-2xl font-bold text-[#131f20]">
                Diseños únicos que hablan por ti
              </h3>
              <p className="text-sm sm:text-base text-[#335251] leading-relaxed">
                Cambia el estilo visual para imaginar cómo adaptamos tipografía
                y atmósfera a tu celebración.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap gap-2" role="group" aria-label="Estilos conceptuales">
                {STYLE_PRESETS.map((preset, idx) => (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={idx === styleIdx}
                    onClick={() => setStyleIdx(idx)}
                    className={`lp-focus inline-flex min-h-10 items-center rounded-full px-3.5 text-xs font-semibold transition-colors ${
                      idx === styleIdx
                        ? "bg-[#335251] text-[#f5f8f8]"
                        : "bg-[#f5f8f8] text-[#283939] border border-[#bad5d1] hover:bg-[#dcebe9]"
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div
                key={activePreset.id}
                className="rabe-scene-swap rounded-2xl p-5 border border-[#bad5d1]/50 flex flex-col gap-1"
                style={{ background: activePreset.bg, color: activePreset.text }}
              >
                <span
                  className="text-xs font-medium"
                  style={{ color: activePreset.accent }}
                >
                  Estilo {activePreset.label}
                </span>
                <p className={`${activePreset.fontClass} text-2xl sm:text-3xl font-bold`}>
                  {activePreset.sampleTitle}
                </p>
                <p className="text-xs opacity-85">{activePreset.sampleNote}</p>
              </div>
            </div>
          </article>

          {/* Beneficio 2 — Música, fotos y animaciones (7 cols, oscuro inmersivo) */}
          <article className="lg:col-span-7 lp-card-hover rounded-3xl border border-[#3c6563] bg-[#131f20] p-6 sm:p-8 text-[#f5f8f8] flex flex-col justify-between gap-6 shadow-md min-w-0">
            <div className="flex flex-col gap-2">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#8fb9b4]">
                  <Music2 className="h-4 w-4" aria-hidden="true" />
                  <span>Multimedia e interactividad</span>
                </div>
                <button
                  type="button"
                  onClick={handleToggleMusic}
                  aria-pressed={musicActive}
                  aria-label={
                    musicActive
                      ? "Pausar música de fondo"
                      : "Reproducir música de fondo"
                  }
                  className="rabe-focus-dark inline-flex min-h-10 items-center gap-2 rounded-full bg-[#283939] border border-[#8fb9b4]/30 px-3.5 text-xs font-medium text-[#dcebe9] hover:bg-[#335251] active:scale-95 transition-[background-color,transform] duration-150"
                >
                  {musicActive ? (
                    <VolumeOff className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span>{musicActive ? "Pausar audio" : "Reproducir audio"}</span>
                </button>
              </div>
              <h3 className="rabe-display text-xl sm:text-2xl font-bold text-[#f5f8f8]">
                Música, fotos y animaciones
              </h3>
              <p className="text-sm sm:text-base text-[#bad5d1] leading-relaxed">
                Recorre estilos conceptuales y reproduce la música de fondo para
                comprobar el dinamismo multimedia.
              </p>
            </div>

            <div
              key={activeCelebration.id}
              className="rabe-scene-swap rounded-2xl p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border border-[#8fb9b4]/25"
              style={{
                background: activeCelebration.cardBg,
                color: activeCelebration.cardText,
              }}
            >
              <div className="flex flex-col gap-1 min-w-0">
                <span
                  className="text-xs font-semibold"
                  style={{ color: activeCelebration.cardAccent }}
                >
                  {activeCelebration.eventTag}
                </span>
                <p className={`${activeCelebration.fontClass} text-2xl sm:text-3xl font-bold`}>
                  {activeCelebration.honoree}
                </p>
                <div className="flex items-center gap-2 text-xs opacity-90 mt-1">
                  <div className="flex items-end gap-0.5 h-3.5 w-4" aria-hidden="true">
                    <span className={`w-0.5 rounded-full bg-current ${musicActive ? "h-full rabe-eq-bar" : "h-1.5 opacity-50"}`} />
                    <span className={`w-0.5 rounded-full bg-current ${musicActive ? "h-full rabe-eq-bar rabe-eq-bar-2" : "h-2.5 opacity-50"}`} />
                    <span className={`w-0.5 rounded-full bg-current ${musicActive ? "h-full rabe-eq-bar rabe-eq-bar-3" : "h-1.5 opacity-50"}`} />
                  </div>
                  <span className="truncate">{activeCelebration.trackTitle}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setGalleryIdx((prev) =>
                      prev === 0 ? CELEBRATION_FIXTURES.length - 1 : prev - 1
                    )
                  }
                  aria-label="Estilo anterior"
                  className="rabe-focus-dark inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/55"
                >
                  <ChevronLeft className="h-4 w-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setGalleryIdx(
                      (prev) => (prev + 1) % CELEBRATION_FIXTURES.length
                    )
                  }
                  aria-label="Estilo siguiente"
                  className="rabe-focus-dark inline-flex h-11 w-11 items-center justify-center rounded-full bg-black/35 text-white hover:bg-black/55"
                >
                  <ChevronRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>
          </article>

          {/* Beneficio 3 — Compartir invitaciones (5 cols) */}
          <article className="lg:col-span-5 lp-card-hover rounded-3xl border border-[#8fb9b4]/70 bg-[#dcebe9] p-6 sm:p-8 flex flex-col justify-between gap-6 min-w-0">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-[#283939]">
                <Send className="h-4 w-4" aria-hidden="true" />
                <span>Difusión inmediata</span>
              </div>
              <h3 className="rabe-display text-xl sm:text-2xl font-bold text-[#131f20]">
                Comparte en segundos
              </h3>
              <p className="text-sm sm:text-base text-[#283939] leading-relaxed">
                Un solo enlace listo para enviar por WhatsApp, correo o redes
                sociales sin límites de invitados ni impresiones.
              </p>
            </div>

            <div className="rounded-2xl bg-white/90 border border-[#bad5d1] p-4 flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 rounded-xl bg-[#f5f8f8] border border-[#dcebe9] px-3 py-2.5 text-xs text-[#283939]">
                <div className="flex items-center gap-2 min-w-0">
                  <Link2 className="h-3.5 w-3.5 shrink-0 text-[#4d7f7b]" aria-hidden="true" />
                  <span className="truncate font-medium">
                    invitacion.ejemplo/tu-celebracion
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleSimulateCopy}
                  className="lp-focus inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-lg bg-[#335251] px-3 text-xs font-semibold text-[#f5f8f8] hover:bg-[#283939] active:scale-95 transition-transform"
                >
                  {copiedDemo ? (
                    <>
                      <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiado (ejemplo)</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Probar copia</span>
                    </>
                  )}
                </button>
              </div>
              <div className="flex flex-wrap gap-2 text-[11px] font-medium text-[#335251]">
                <span className="rounded-full bg-[#dcebe9] px-2.5 py-1">WhatsApp</span>
                <span className="rounded-full bg-[#dcebe9] px-2.5 py-1">Enlace directo</span>
                <span className="rounded-full bg-[#dcebe9] px-2.5 py-1">Sin descargas</span>
              </div>
            </div>
          </article>

          {/* Beneficio 4 — Confirmación de asistencia en línea (7 cols) */}
          <article className="lg:col-span-7 lp-card-hover rounded-3xl border border-[#bad5d1] bg-white p-6 sm:p-8 flex flex-col justify-between gap-6 shadow-sm min-w-0">
            <div className="flex flex-col gap-2">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="rabe-display text-xl sm:text-2xl font-bold text-[#131f20]">
                  Confirmación de asistencia en línea
                </h3>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#dcebe9] px-3 py-1 text-xs font-semibold text-[#283939] tabular-nums">
                  <Users className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{confirmedCount} pases (ejemplo)</span>
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#335251] leading-relaxed">
                Tus invitados confirman con un clic y el estado se actualiza al
                instante. Simula una confirmación local aquí:
              </p>
            </div>

            <div className="rounded-2xl bg-[#f5f8f8] border border-[#dcebe9] p-5 flex flex-col gap-4">
              {hasSimulated ? (
                <div
                  key="benefit-confirmed"
                  className="rabe-scene-swap flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-xl bg-[#dcebe9] p-4"
                >
                  <div className="flex items-center gap-2.5 text-sm font-medium text-[#131f20]">
                    <CheckCircle2
                      className="h-5 w-5 shrink-0 text-[#335251]"
                      aria-hidden="true"
                    />
                    <span>
                      Registro de ejemplo actualizado ({confirmedCount} pases
                      totales)
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="lp-focus inline-flex min-h-10 items-center gap-1.5 rounded-full bg-white px-4 text-xs font-semibold text-[#283939] border border-[#bad5d1] hover:bg-[#f5f8f8]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Reiniciar</span>
                  </button>
                </div>
              ) : (
                <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
                  <div className="flex-1">
                    <SelectConfirmationInvitation
                      label="Simular respuesta de invitado"
                      placeholder="Elige pases"
                      selectedOption={selectedPasses}
                      onSelect={setSelectedPasses}
                      persons={4}
                    />
                  </div>
                  <button
                    type="button"
                    onClick={handleConfirm}
                    className="lp-focus inline-flex min-h-10 items-center justify-center rounded-xl bg-[#335251] px-5 text-sm font-semibold text-[#f5f8f8] hover:bg-[#283939] active:scale-95 transition-transform"
                  >
                    Simular confirmación
                  </button>
                </div>
              )}
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}
