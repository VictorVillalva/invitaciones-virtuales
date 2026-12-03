"use client";
import { useEffect, useRef, useState } from "react";
import { Music2, Volume2, VolumeOff } from "lucide-react";

const AUDIO_EVENT = "rabe-landing-audio-play";
const PLAYER_ID = "hero-music-adapter";

interface HeroMusicAdapterProps {
  readonly trackTitle: string;
  readonly trackArtist: string;
  readonly audioSrc: string;
}

export function HeroMusicAdapter({
  trackTitle,
  trackArtist,
  audioSrc,
}: HeroMusicAdapterProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const loadedSrcRef = useRef<string | null>(null);

  useEffect(() => {
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
    }
    loadedSrcRef.current = null;
  }, [audioSrc]);

  useEffect(() => {
    const handleOtherPlay = (event: Event) => {
      const sourceId = (event as CustomEvent<string>).detail;
      if (sourceId !== PLAYER_ID && audioRef.current && !audioRef.current.paused) {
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

  const handleTogglePlay = async () => {
    let audio = audioRef.current;
    if (!audio) {
      audio = new Audio();
      audio.preload = "none";
      audio.addEventListener("play", () => setIsPlaying(true));
      audio.addEventListener("pause", () => setIsPlaying(false));
      audio.addEventListener("ended", () => {
        setIsPlaying(false);
        if (audio) audio.currentTime = 0;
      });
      audio.addEventListener("error", () => setIsPlaying(false));
      audioRef.current = audio;
    }

    if (!audio.paused) {
      audio.pause();
      return;
    }

    window.dispatchEvent(new CustomEvent(AUDIO_EVENT, { detail: PLAYER_ID }));

    if (loadedSrcRef.current !== audioSrc) {
      audio.src = audioSrc;
      loadedSrcRef.current = audioSrc;
    }

    try {
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.then === "function") {
        await playPromise;
      }
      setIsPlaying(!audio.paused);
    } catch {
      setIsPlaying(false);
    }
  };

  return (
    <div className="rabe-glass rounded-2xl p-4 text-[#f5f8f8] w-full max-w-72.5">
      <div className="flex items-center justify-between gap-2 mb-2.5">
        <div className="flex items-center gap-1.5 text-xs font-medium text-[#bad5d1]">
          <Music2 className="h-3.5 w-3.5 text-[#8fb9b4]" aria-hidden="true" />
          <span>Música de fondo</span>
        </div>
        <span className="text-[11px] text-[#8fb9b4]">
          {isPlaying ? "Reproduciendo" : "Listo para reproducir"}
        </span>
      </div>

      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-[#f5f8f8]">
            {trackTitle}
          </p>
          <p className="truncate text-xs text-[#bad5d1]/85">{trackArtist}</p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <div
            className="flex items-end gap-0.5 h-5 w-5"
            aria-hidden="true"
          >
            <span
              className={`w-1 rounded-full bg-[#8fb9b4] ${
                isPlaying ? "h-full rabe-eq-bar" : "h-1.5 opacity-45"
              }`}
            />
            <span
              className={`w-1 rounded-full bg-[#bad5d1] ${
                isPlaying ? "h-full rabe-eq-bar rabe-eq-bar-2" : "h-2.5 opacity-45"
              }`}
            />
            <span
              className={`w-1 rounded-full bg-[#8fb9b4] ${
                isPlaying ? "h-full rabe-eq-bar rabe-eq-bar-3" : "h-1.5 opacity-45"
              }`}
            />
            <span
              className={`w-1 rounded-full bg-[#dcebe9] ${
                isPlaying ? "h-full rabe-eq-bar rabe-eq-bar-4" : "h-2 opacity-45"
              }`}
            />
          </div>

          <button
            type="button"
            onClick={handleTogglePlay}
            aria-pressed={isPlaying}
            aria-label={isPlaying ? "Pausar música de fondo" : "Reproducir música de fondo"}
            className="rabe-focus-dark inline-flex h-10 w-10 items-center justify-center rounded-full bg-[#4d7f7b] text-[#f5f8f8] hover:bg-[#3c6563] active:scale-95 transition-transform"
          >
            {isPlaying ? (
              <VolumeOff className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
