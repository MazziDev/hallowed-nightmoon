"use client";

import dynamic from "next/dynamic";
import { Suspense } from "react";
import Link from "next/link";

const MoonScene = dynamic(() => import("./MoonScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[60vh] items-center justify-center rounded-3xl border border-night-veil bg-night-ink/80 text-lunar-200">
      Construindo o nightmoon...
    </div>
  ),
});

export default function ExplorePage() {
  return (
    <main className="min-h-screen bg-night-void px-4 pb-24 pt-20 text-lunar-100">
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <nav className="flex flex-col gap-3 text-xs uppercase tracking-[0.35em] text-lunar-300 sm:flex-row sm:items-center sm:justify-between">
          <Link
            href="/"
            className="inline-flex rounded-full border border-night-veil px-6 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
          >
            ← Voltar ao início
          </Link>
          <Link
            href="/encyclopedia"
            className="inline-flex rounded-full border border-night-veil px-6 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
          >
            Ver enciclopédia
          </Link>
        </nav>
        <header className="mt-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">Observatório</p>
            <h1 className="mt-3 text-4xl font-semibold text-glow">Nightmoon em órbita</h1>
            <p className="mt-5 max-w-2xl text-sm leading-relaxed text-lunar-200">
              Observe a Lua em 3D com textura equiretangular em 4K, iluminação suave e rotação contínua. Movimente a
              cena com gestos ou mouse e sinta o brilho imersivo do espaço profundo.
            </p>
          </div>
        </header>

        <Suspense fallback={null}>
          <MoonScene />
        </Suspense>
      </div>
    </main>
  );
}
