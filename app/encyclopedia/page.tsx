"use client";

import { Canvas, useFrame } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera } from "@react-three/drei";
import { motion } from "framer-motion";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import Link from "next/link";

const SECTIONS = [
  {
    title: "Fases",
    description:
      "Cada fase é um diálogo entre o Sol, a Terra e eu. Percorra nosso ciclo de 29,5 dias observando como a luz dança no meu relevo.",
  },
  {
    title: "Mitos",
    description:
      "De Chang'e a Iemanjá, conto histórias que atravessam mares e desertos. Cada cultura me veste com novos nomes e promessas.",
  },
  {
    title: "Missões",
    description:
      "Apollo, Luna, Artemis. Naves cinzentas deslizam, pousam, recolhem rochas, sonham com bases que ainda construiremos.",
  },
  {
    title: "Impactos culturais",
    description:
      "Poemas, canções, filmes. Sou espelho de corações, calendário de colheitas, farol para navegantes.",
  },
  {
    title: "Como a lua te vê",
    description:
      "Vejo civilizações acenderem e apagarem, vejo amantes sussurrarem votos. Guardo cada brilho que sobe da Terra para mim.",
  },
];

function PhaseSphere({ phase }: { phase: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  useFrame((_, delta) => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += delta * 0.1;
  });
  const lightPosition = useMemo(() => {
    const angle = phase * Math.PI * 2;
    return [Math.cos(angle) * 3, 1.2, Math.sin(angle) * 3] as const;
  }, [phase]);
  return (
    <group>
      <mesh ref={meshRef}>
        <sphereGeometry args={[1, 64, 64]} />
        <meshStandardMaterial color="#d7d6ff" roughness={0.85} metalness={0.1} />
      </mesh>
      <directionalLight intensity={1.6} position={lightPosition} color={new THREE.Color("#ffffff")} />
      <ambientLight intensity={0.3} />
    </group>
  );
}

export default function EncyclopediaPage() {
  return (
    <main className="min-h-screen bg-night-void px-6 pb-24 pt-20 text-lunar-100">
      <nav className="mx-auto flex max-w-4xl flex-col gap-3 text-xs uppercase tracking-[0.35em] text-lunar-300 sm:flex-row sm:items-center sm:justify-between">
        <Link
          href="/"
          className="inline-flex rounded-full border border-night-veil px-6 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
        >
          ← Voltar ao início
        </Link>
        <Link
          href="/explore"
          className="inline-flex rounded-full border border-night-veil px-6 py-2 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
        >
          Ver observatório
        </Link>
      </nav>
      <header className="mx-auto mt-10 max-w-4xl text-center">
        <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">Encyclopedia Nightmoon</p>
        <h1 className="mt-4 text-4xl font-semibold text-glow sm:text-5xl">Rolagem de histórias</h1>
        <p className="mt-5 text-sm leading-relaxed text-lunar-200">
          Role lentamente. Cada seção ativa transições GSAP discretas (registradas globalmente) enquanto Framer Motion traz a poesia.
        </p>
      </header>

      <section className="mx-auto mt-16 flex max-w-5xl flex-col gap-16">
        {SECTIONS.map((section, index) => (
          <motion.article
            key={section.title}
            initial={{ opacity: 0, y: 60 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.8, delay: index * 0.08, ease: "easeOut" }}
            className="glass-panel overflow-hidden rounded-3xl border border-night-veil p-8 shadow-[0_30px_120px_rgba(0,0,0,0.35)]"
          >
            <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
              <div className="lg:w-2/3">
                <p className="text-xs uppercase tracking-[0.4em] text-lunar-400">{String(index + 1).padStart(2, "0")}</p>
                <h2 className="mt-2 text-2xl font-semibold text-glow">{section.title}</h2>
                <p className="mt-3 text-sm leading-relaxed text-lunar-200">{section.description}</p>
              </div>
              <div className="relative h-48 w-full overflow-hidden rounded-3xl border border-night-veil/60 bg-night-ink lg:w-1/3">
                <Canvas>
                  <PerspectiveCamera makeDefault fov={50} position={[0, 0, 4]} />
                  <PhaseSphere phase={index / SECTIONS.length} />
                  <OrbitControls enablePan={false} enableZoom={false} autoRotate autoRotateSpeed={0.15} />
                </Canvas>
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-night-void/60" />
              </div>
            </div>
          </motion.article>
        ))}
      </section>
    </main>
  );
}
