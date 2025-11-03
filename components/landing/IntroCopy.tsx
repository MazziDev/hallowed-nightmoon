"use client";

import { motion } from "framer-motion";
import Link from "next/link";

export default function IntroCopy() {
  return (
    <div className="relative z-10 mx-auto max-w-4xl text-center text-lunar-100">
      <motion.h1
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-5xl font-semibold leading-tight text-glow sm:text-6xl"
      >
        Hallowed Nightmoon
      </motion.h1>
      <motion.p
        initial={{ opacity: 0, y: 40 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: "easeOut", delay: 0.2 }}
        className="mt-6 text-lg leading-relaxed text-lunar-200"
      >
        Uma experiência lunar sensorial onde ciência e poesia orbitam juntas. Misture a textura que você ama, gire
        crateras com os dedos e deixe Nightmoon sussurrar os segredos mareciais que observou durante eras.
      </motion.p>
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, delay: 0.35 }}
        className="mt-10 flex flex-wrap items-center justify-center gap-4"
      >
        <Link
          href="/explore"
          className="nightmoon-gradient rounded-full px-9 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-lunar-100 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_0_30px_rgba(148,163,255,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lunar-400"
        >
          Entrar na lua
        </Link>
        <Link
          href="/encyclopedia"
          className="rounded-full border border-night-veil px-9 py-3 text-sm font-semibold uppercase tracking-[0.4em] text-lunar-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/70 hover:text-lunar-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lunar-400"
        >
          Pergaminhos
        </Link>
      </motion.div>
    </div>
  );
}
