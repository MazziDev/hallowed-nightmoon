"use client";

import { Suspense, useMemo, useRef } from "react";
import { Canvas, useFrame, useLoader } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars } from "@react-three/drei";
import * as THREE from "three";
import { getEquirectangularUrl } from "@/lib/cloudinary";
import SceneLoader from "@/components/Loader/SceneLoader";

const DEFAULT_EQUIRECT_URL = "https://images-assets.nasa.gov/image/PIA26252/PIA26252~orig.jpg";

function HeroMoon() {
  const textureUrl = useMemo(() => getEquirectangularUrl(2048) || DEFAULT_EQUIRECT_URL, []);
  const texture = useLoader(THREE.TextureLoader, textureUrl);
  // eslint-disable-next-line react-hooks/immutability -- Configure texture color profile once after load.
  texture.colorSpace = THREE.SRGBColorSpace;
  // eslint-disable-next-line react-hooks/immutability -- Increase anisotropy for sharper highlights.
  texture.anisotropy = 8;
  const ref = useRef<THREE.Mesh>(null);

  useFrame((_, delta) => {
    if (!ref.current) return;
    ref.current.rotation.y += delta * 0.03;
  });

  return (
    <group>
      <mesh ref={ref} scale={2.2}>
        <sphereGeometry args={[1, 128, 128]} />
        <meshPhysicalMaterial
          map={texture}
          roughness={0.68}
          metalness={0.04}
          clearcoat={0.12}
          clearcoatRoughness={0.45}
          toneMapped
        />
      </mesh>
      <ambientLight intensity={0.3} />
      <spotLight
        position={[3, 3, 3]}
        intensity={2.5}
        angle={0.6}
        penumbra={0.4}
        color={new THREE.Color("#9aa6ff")}
      />
      <spotLight position={[-3, -2, -3]} intensity={0.9} color={new THREE.Color("#1d274a")} />
    </group>
  );
}

function NebulaParticles() {
  const count = 1800;
  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = THREE.MathUtils.randFloat(6, 12);
      const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
      const phi = THREE.MathUtils.randFloat(0, Math.PI);
      arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = radius * Math.cos(phi);
    }
    return arr;
  }, [count]);

  return (
    <points>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        size={0.06}
        color={new THREE.Color("#9aa6ff")}
        transparent
        opacity={0.45}
        depthWrite={false}
      />
    </points>
  );
}

export default function MoonHero() {
  return (
    <div className="relative h-[70vh] min-h-[560px] w-full overflow-hidden rounded-[42px] border border-night-veil/40 bg-night-ink/90 shadow-[0_40px_140px_rgba(0,0,0,0.6)]">
      <Canvas>
        <Suspense fallback={<SceneLoader />}>
          <PerspectiveCamera makeDefault position={[0, 0, 6]} fov={45} />
          <HeroMoon />
          <Stars radius={70} depth={60} count={5000} factor={2.6} fade speed={0.6} />
          <NebulaParticles />
          <OrbitControls enableZoom={false} enablePan={false} autoRotate autoRotateSpeed={0.15} />
        </Suspense>
      </Canvas>
      <div
        className="pointer-events-none absolute inset-0 opacity-50"
        style={{
          background: "radial-gradient(circle at 50% 50%, rgba(117, 99, 255, 0.25), transparent 60%)",
        }}
      />
      <div className="pointer-events-none absolute left-0 top-0 h-full w-full animate-[slow-pan_18s_ease-in-out_infinite] opacity-20"
        style={{
          background: "radial-gradient(ellipse at top, rgba(108, 168, 255, 0.25), transparent 60%)",
        }}
      />
    </div>
  );
}
