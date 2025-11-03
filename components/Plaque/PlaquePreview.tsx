"use client";

import Image from "next/image";
import { useState } from "react";
import { motion } from "framer-motion";

interface PlaquePreviewProps {
  displayName: string;
  blessing: string;
}

export default function PlaquePreview({ displayName, blessing }: PlaquePreviewProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [plaqueUrl, setPlaqueUrl] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generate = async () => {
    setIsGenerating(true);
    setError(null);
    try {
      const res = await fetch("/api/generatePlaque", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ displayName, blessing }),
      });

      if (!res.ok) {
        throw new Error("Não foi possível gerar a placa celestial.");
      }

      const data = await res.json();
      setPlaqueUrl(data.url);
    } catch (err) {
      console.error(err);
      setError(err instanceof Error ? err.message : "Erro inesperado.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <motion.section
      initial={{ opacity: 0, y: 40 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="glass-panel mx-auto flex max-w-2xl flex-col items-center gap-6 rounded-3xl border border-night-veil p-8 text-center text-lunar-100"
    >
      <header>
        <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">Exaltação concluída</p>
        <h2 className="mt-2 text-3xl font-semibold text-glow">Placa lunar personalizada</h2>
        <p className="mt-3 text-sm text-lunar-200">
          Cloudinary cria uma peça para compartilhar com o mundo. Clique em “Gerar” para receber o link com a arte e texto final.
        </p>
      </header>

      {plaqueUrl ? (
        <div className="w-full">
          <div className="relative mx-auto h-64 w-64 overflow-hidden rounded-full border border-lunar-400/30 shadow-xl">
            <Image src={plaqueUrl} alt="Placa gerada pela lua" fill className="object-cover" />
          </div>
          <a
            href={plaqueUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 inline-flex rounded-full border border-lunar-400 px-6 py-3 text-sm uppercase tracking-[0.3em] text-lunar-100 hover:bg-lunar-400/20"
          >
            Abrir em nova aba
          </a>
        </div>
      ) : (
        <button
          onClick={generate}
          disabled={isGenerating}
          className="nightmoon-gradient rounded-full px-6 py-3 text-sm font-semibold uppercase tracking-[0.3em] text-lunar-100 transition hover:opacity-95 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isGenerating ? "Invocando" : "Gerar placa"}
        </button>
      )}

      {error ? <p className="text-sm text-red-200">{error}</p> : null}
    </motion.section>
  );
}
