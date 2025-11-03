"use client";

import Image from "next/image";
import { motion } from "framer-motion";

export interface HotspotContent {
  id: string;
  title: string;
  fact: string;
  myth: string;
  nasaImage?: string;
  nasaCredit?: string;
}

interface HotspotCardProps {
  hotspot: HotspotContent;
  onClose: () => void;
  onWhisper: (hotspot: HotspotContent) => void;
}

export default function HotspotCard({ hotspot, onClose, onWhisper }: HotspotCardProps) {
  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: 24 }}
      transition={{ duration: 0.3, ease: "easeOut" }}
      className="glass-panel pointer-events-auto max-w-md rounded-3xl border border-night-veil p-6 text-lunar-100 shadow-2xl"
    >
      <header className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.35em] text-lunar-400">Ponto de Luminescência</p>
          <h2 className="mt-1 text-2xl font-semibold text-glow">{hotspot.title}</h2>
        </div>
        <button
          aria-label="Fechar card"
          onClick={onClose}
          className="rounded-full border border-night-veil/40 px-3 py-1 text-sm text-lunar-400 transition-all duration-200 hover:-translate-y-0.5 hover:bg-night-veil/30 hover:text-lunar-100"
        >
          fechar
        </button>
      </header>

      <p className="mt-4 text-sm leading-relaxed text-lunar-200">{hotspot.fact}</p>
      <p className="mt-3 text-sm italic text-lunar-400">“{hotspot.myth}”</p>

      {hotspot.nasaImage ? (
        <figure className="mt-4 overflow-hidden rounded-2xl border border-night-veil/40">
          <Image
            src={hotspot.nasaImage}
            alt={`Imagem da NASA para ${hotspot.title}`}
            width={512}
            height={320}
            className="h-48 w-full object-cover"
          />
          {hotspot.nasaCredit ? (
            <figcaption className="px-4 py-2 text-xs uppercase tracking-[0.2em] text-lunar-400">
              {hotspot.nasaCredit}
            </figcaption>
          ) : null}
        </figure>
      ) : null}

      <div className="mt-6 flex flex-col gap-2 sm:flex-row">
        <button
          onClick={() => onWhisper(hotspot)}
          className="nightmoon-gradient flex-1 rounded-full px-5 py-3 text-sm font-medium uppercase tracking-[0.3em] text-lunar-100 transition-all duration-200 hover:-translate-y-0.5 hover:opacity-95"
        >
          Whisper to Nightmoon
        </button>
        <button
          onClick={onClose}
          className="flex-1 rounded-full border border-night-veil px-5 py-3 text-sm font-medium uppercase tracking-[0.3em] text-lunar-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
        >
          Continuar viagem
        </button>
      </div>
    </motion.article>
  );
}
