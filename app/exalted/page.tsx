"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import PlaquePreview from "@/components/Plaque/PlaquePreview";

export default function ExaltedPage() {
  const [displayName, setDisplayName] = useState("");
  const [blessing, setBlessing] = useState("Que a luz da tua memória caminhe comigo.");

  return (
    <main className="min-h-screen bg-night-void px-6 pb-24 pt-20 text-lunar-100">
      <section className="mx-auto flex max-w-4xl flex-col gap-12">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="glass-panel rounded-3xl border border-night-veil p-8 text-center"
        >
          <h1 className="text-4xl font-semibold text-glow">Modo Exaltado</h1>
          <p className="mt-4 text-sm leading-relaxed text-lunar-200">
            Ao coletar as seis constelações, Nightmoon oferece um certificado criado on-the-fly via Cloudinary, com seu
            nome e um sussurro personalizado. Ajuste os campos abaixo e gere seu link compartilhável.
          </p>
        </motion.div>

        <motion.form
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: "easeOut", delay: 0.1 }}
          className="glass-panel rounded-3xl border border-night-veil p-8"
        >
          <div className="flex flex-col gap-6">
            <label className="text-left text-sm uppercase tracking-[0.3em] text-lunar-400">
              Nome para exaltação
              <input
                value={displayName}
                onChange={(event) => setDisplayName(event.target.value)}
                placeholder="Seu nome ou apelido"
                className="mt-2 w-full rounded-2xl border border-night-veil/60 bg-night-ink/80 px-4 py-3 text-sm text-lunar-100 focus:border-lunar-400 focus:outline-none"
              />
            </label>
            <label className="text-left text-sm uppercase tracking-[0.3em] text-lunar-400">
              Bênção final
              <textarea
                value={blessing}
                onChange={(event) => setBlessing(event.target.value)}
                rows={3}
                className="mt-2 w-full rounded-2xl border border-night-veil/60 bg-night-ink/80 px-4 py-3 text-sm text-lunar-100 focus:border-lunar-400 focus:outline-none"
              />
            </label>
          </div>
        </motion.form>

        {displayName ? <PlaquePreview displayName={displayName} blessing={blessing} /> : null}
      </section>
    </main>
  );
}
