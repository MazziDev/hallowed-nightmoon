"use client";

import { motion } from "framer-motion";

const FEATURES = [
  {
    title: "Lua em 3D",
    description: "Textura equiretangular em alta definição, PMREM e shader de brilho rególito para uma presença táctil.",
  },
  {
    title: "Enciclopédia viva",
    description: "Scroll cinematográfico com fases, mitos, missões e impacto cultural orquestrado por GSAP + Framer Motion.",
  },
  {
    title: "Nightmoon fala",
    description: "Chat com persona poética, voice-over opcional e comandos especiais /phase e /wiki ao alcance.",
  },
];

export default function FeatureGrid() {
  return (
    <div className="mt-16 grid gap-6 sm:grid-cols-3">
      {FEATURES.map((feature, index) => (
        <motion.div
          key={feature.title}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: index * 0.1 }}
          className="glass-panel h-full rounded-3xl border border-night-veil p-5 text-left"
        >
          <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">{String(index + 1).padStart(2, "0")}</p>
          <h3 className="mt-3 text-xl font-semibold text-glow">{feature.title}</h3>
          <p className="mt-3 text-sm leading-relaxed text-lunar-200">{feature.description}</p>
        </motion.div>
      ))}
    </div>
  );
}
