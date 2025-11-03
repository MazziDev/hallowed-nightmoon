"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import IntroCopy from "@/components/landing/IntroCopy";
import FeatureGrid from "@/components/landing/FeatureGrid";

const MoonHero = dynamic(() => import("@/components/landing/MoonHero"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[70vh] min-h-[420px] items-center justify-center rounded-[42px] border border-night-veil/40 bg-night-ink/70 text-lunar-200">
      Tecendo luz lunar...
    </div>
  ),
});

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-night-void px-6 pb-32 pt-24 text-lunar-100 sm:px-10">
      <div className="pointer-events-none absolute inset-0 opacity-30" aria-hidden />
      <div className="mx-auto flex max-w-6xl flex-col items-center gap-16">
        <Suspense fallback={null}>
          <IntroCopy />
        </Suspense>
        <Suspense fallback={null}>
          <MoonHero />
        </Suspense>
        <FeatureGrid />
        <section className="mt-24 grid gap-10 sm:grid-cols-2">
          <div className="glass-panel rounded-3xl border border-night-veil p-8">
            <h3 className="text-xl font-semibold text-glow">Cinemática imersiva</h3>
            <p className="mt-3 text-sm leading-relaxed text-lunar-200">
              O cenário de entrada usa partículas procedurais, sombra volumétrica e pós-processamento leve para
              insinuar a viagem ao estúdio principal. Ajuste Performance Mode caso esteja em hardware modesto.
            </p>
          </div>
          <div className="glass-panel rounded-3xl border border-night-veil p-8">
            <h3 className="text-xl font-semibold text-glow">Exaltação colecionável</h3>
            <p className="mt-3 text-sm leading-relaxed text-lunar-200">
              Descubra as seis constelações para invocar &quot;Exalted Mode&quot; — efeitos de bloom, coroa de partículas,
              trilha em Tone.js e uma placa Cloudinary com sua dedicatória para download.
            </p>
          </div>
        </section>
      </div>
    </main>
  );
}
