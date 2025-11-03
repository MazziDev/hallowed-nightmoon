"use client";

import { motion } from "framer-motion";

export default function ChatPage() {
  const openChat = () => {
    window.dispatchEvent(new CustomEvent("nightmoon-open"));
  };

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-night-void px-6 pb-24 pt-20 text-lunar-100">
      <motion.section
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="glass-panel max-w-3xl rounded-3xl border border-night-veil p-10 text-center"
      >
        <h1 className="text-4xl font-semibold text-glow">Converse com Nightmoon</h1>
        <p className="mt-4 text-sm leading-relaxed text-lunar-200">
          Nightmoon fala em português sereno, mistura ciência e poesia, e respeita os limites estabelecidos pelo
          sistema. Use comandos como <code className="rounded bg-night-veil px-2">/phase 2026-03-27</code> para obter
          fases lunares precisas ou <code className="rounded bg-night-veil px-2">/wiki maria</code> para resumos de
          dados oficiais.
        </p>
        <button
          onClick={openChat}
          className="mt-8 rounded-full border border-lunar-400 px-8 py-3 text-sm font-semibold uppercase tracking-[0.35em] text-lunar-100 hover:bg-lunar-400/20"
        >
          Abrir Nightmoon agora
        </button>
        <p className="mt-6 text-xs text-lunar-400">
          Suas mensagens são enviadas para o backend serverless que aplica o prompt sistêmico antes de chegar à API da
          Groq (LLama 3.1).
        </p>
      </motion.section>
    </main>
  );
}
