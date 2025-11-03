"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import dynamic from "next/dynamic";
import { NIGHTMOON_AMBIENT_START, NIGHTMOON_AMBIENT_STOP } from "@/utils/events";

const ChatDrawer = dynamic(() => import("@/components/ChatUI/ChatDrawer"), {
  ssr: false,
});

// We register ScrollTrigger lazily in the browser so GSAP stays tree-shakeable.
export default function Providers({
  children,
}: {
  children: React.ReactNode;
}) {
  const [isHydrated, setIsHydrated] = useState(false);
  const [overlayDismissed, setOverlayDismissed] = useState(false);
  const backgroundAudioRef = useRef<HTMLAudioElement | null>(null);
  const fadeAnimRef = useRef<number | null>(null);
  const unlockedRef = useRef(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    gsap.registerPlugin(ScrollTrigger);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- We intentionally flip hydration flag after mounting on the client.
    setIsHydrated(true);
  }, []);

  useEffect(() => {
    if (!isHydrated) return;
    const audio = new Audio("/nightmoon-theme.mp3");
    audio.loop = true;
    audio.volume = 0;
    audio.preload = "auto";
    audio.crossOrigin = "anonymous";
    backgroundAudioRef.current = audio;

    return () => {
      if (fadeAnimRef.current) {
        cancelAnimationFrame(fadeAnimRef.current);
      }
      audio.pause();
      backgroundAudioRef.current = null;
    };
  }, [isHydrated]);

  const fadeAudio = useCallback(
    (targetVolume: number, durationSeconds = 1.5, pauseAtZero = false) => {
      const audio = backgroundAudioRef.current;
      if (!audio) return;

      const clampedTarget = Math.max(0, Math.min(1, targetVolume));
      if (fadeAnimRef.current) {
        cancelAnimationFrame(fadeAnimRef.current);
        fadeAnimRef.current = null;
      }

      const startVolume = audio.volume;
      if (durationSeconds <= 0) {
        audio.volume = clampedTarget;
        if (pauseAtZero && clampedTarget === 0) {
          audio.pause();
        }
        return;
      }

      const startTime = performance.now();
      const step = (now: number) => {
        const progress = Math.min((now - startTime) / (durationSeconds * 1000), 1);
        const nextVolume = startVolume + (clampedTarget - startVolume) * progress;
        audio.volume = Math.max(0, Math.min(1, nextVolume));

        if (progress < 1) {
          fadeAnimRef.current = requestAnimationFrame(step);
        } else {
          fadeAnimRef.current = null;
          if (pauseAtZero && clampedTarget === 0) {
            audio.pause();
          }
        }
      };

      fadeAnimRef.current = requestAnimationFrame(step);
    },
    []
  );

  const handleAmbientStart = useCallback(() => {
    if (!unlockedRef.current) return;
    fadeAudio(0, 1.2, true);
  }, [fadeAudio]);

  const handleAmbientStop = useCallback(() => {
    if (!unlockedRef.current) return;
    const audio = backgroundAudioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void audio.play().catch((err) => {
        console.warn("Nightmoon trilha principal não pôde retomar", err);
      });
    }
    fadeAudio(0.18, 2.4, false);
  }, [fadeAudio]);

  useEffect(() => {
    if (!isHydrated) return;
    window.addEventListener(NIGHTMOON_AMBIENT_START, handleAmbientStart);
    window.addEventListener(NIGHTMOON_AMBIENT_STOP, handleAmbientStop);
    return () => {
      window.removeEventListener(NIGHTMOON_AMBIENT_START, handleAmbientStart);
      window.removeEventListener(NIGHTMOON_AMBIENT_STOP, handleAmbientStop);
    };
  }, [handleAmbientStart, handleAmbientStop, isHydrated]);

  const beginExperience = useCallback(async () => {
    unlockedRef.current = true;
    setOverlayDismissed(true);

    const audio = backgroundAudioRef.current;
    if (!audio) return;
    audio.currentTime = 0;
    try {
      await audio.play();
      fadeAudio(0.18, 2.4);
    } catch (error) {
      console.warn("Nightmoon trilha principal não pôde iniciar", error);
    }
  }, [fadeAudio]);

  // Delay rendering until hydration completes to avoid mismatches with motion libs.
  if (!isHydrated) {
    return <div className="flex min-h-screen items-center justify-center bg-night-void text-lunar-100">Carregando...</div>;
  }

  return (
    <>
      <div
        className={`transition-all duration-700 ease-out ${
          overlayDismissed ? "scale-100 opacity-100" : "pointer-events-none scale-[0.97] opacity-0"
        }`}
      >
        {children}
        <ChatDrawer />
      </div>

      <div
        className={`fixed inset-0 z-50 flex items-center justify-center bg-night-void/95 backdrop-blur-md transition-opacity duration-700 ${
          overlayDismissed ? "pointer-events-none opacity-0" : "opacity-100"
        }`}
      >
        <div className="relative flex max-w-lg flex-col items-center gap-6 rounded-3xl border border-night-veil/60 bg-night-ink/60 px-10 py-12 text-center text-lunar-100 shadow-[0_40px_140px_rgba(10,8,30,0.65)]">
          <div className="absolute inset-0 -z-10 rounded-3xl bg-gradient-to-br from-night-ink/40 via-night-void/50 to-night-void/30" aria-hidden />
          <p className="text-xs uppercase tracking-[0.5em] text-lunar-300">Nightmoon convida</p>
          <h1 className="text-3xl font-semibold text-glow">Clique para imergir nessa experiência lunar</h1>
          <p className="text-sm leading-relaxed text-lunar-200">
            Sons e luzes aguardam seu toque. Ative a jornada para ouvir a trilha preferida de Nightmoon e explorar cada mar de prata.
          </p>
          <button
            type="button"
            onClick={beginExperience}
            className="rounded-full border border-lunar-400/70 px-10 py-3 text-xs font-semibold uppercase tracking-[0.4em] text-lunar-100 transition-transform duration-300 hover:-translate-y-0.5 hover:shadow-[0_0_45px_rgba(148,163,255,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lunar-400"
          >
            Iniciar vigília
          </button>
          <p className="text-xs text-lunar-400/80">Ao continuar você permite o som ambiente e a trilha temática.</p>
        </div>
      </div>
    </>
  );
}
