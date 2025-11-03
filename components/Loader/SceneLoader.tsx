"use client";

import { Html, useProgress } from "@react-three/drei";
import { motion } from "framer-motion";

// Displays loading progress inside the R3F canvas with small lunar facts.
const LUNAR_FACTS = [
  "A poeira lunar cheira a pólvora queimada.",
  "Mares lunares são planícies antigas de lava basáltica.",
  "Tycho lançou pedregulhos a milhares de quilômetros.",
  "A lua recua 3,8 cm por ano do nosso abraço.",
];

export default function SceneLoader() {
  const { progress } = useProgress();
  const fact = LUNAR_FACTS[Math.floor((progress / 100) * LUNAR_FACTS.length)] ?? LUNAR_FACTS[0];

  return (
    <Html fullscreen>
      <div className="flex h-full items-center justify-center bg-night-void/80 backdrop-blur">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="glass-panel max-w-md rounded-3xl border border-night-veil p-8 text-center text-lunar-100"
        >
          <p className="text-sm uppercase tracking-[0.4em] text-lunar-400">Nightmoon prepara o cenário</p>
          <p className="mt-4 text-4xl font-semibold text-glow">{progress.toFixed(0)}%</p>
          <p className="mt-6 text-sm text-lunar-200">{fact}</p>
        </motion.div>
      </div>
    </Html>
  );
}
