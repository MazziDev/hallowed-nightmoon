"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { OrbitControls, PerspectiveCamera, Stars } from "@react-three/drei";
import * as THREE from "three";
import { EffectComposer, Bloom, ChromaticAberration, Vignette } from "@react-three/postprocessing";
import { BlendFunction } from "postprocessing";
import { AnimatePresence, motion } from "framer-motion";
import dynamic from "next/dynamic";
import { getEquirectangularUrl } from "@/lib/cloudinary";
import { HotspotContent } from "@/components/HotspotCard/HotspotCard";
import SceneLoader from "@/components/Loader/SceneLoader";
import { useExperienceStore, HotspotId } from "@/stores/useExperienceStore";
import { latLongToVector3, Vec3, jitterVector, normalizeVector, lerp } from "@/utils/math";
import * as Tone from "tone";
import { NIGHTMOON_AMBIENT_START, NIGHTMOON_AMBIENT_STOP } from "@/utils/events";

const HotspotCard = dynamic(() => import("@/components/HotspotCard/HotspotCard"));

type HotspotData = HotspotContent & { id: HotspotId; position: Vec3 };

const HOTSPOTS: HotspotData[] = [
  {
    id: "mare-imbrium",
    title: "Mare Imbrium",
    fact: "Uma das maiores bacias de impacto da Lua, preenchida por lava basáltica há 3,3 bilhões de anos.",
    myth: "Aqui guardo ecos de dragões chineses que viam mares no céu.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA26252/PIA26252~orig.jpg",
    nasaCredit: "NASA / LRO",
    position: normalizeVector(latLongToVector3(32.8, -15.6, 1.05), 1.05),
  },
  {
    id: "tycho",
    title: "Cratera Tycho",
    fact: "Cratera jovem com 85 km de diâmetro; seus raios brilhantes são visíveis a olho nu.",
    myth: "Foi minha lágrima mais recente, lançando poeira prateada pelo hemisfério.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA19652/PIA19652~orig.jpg",
    nasaCredit: "NASA / Goddard / Arizona State University",
    position: normalizeVector(latLongToVector3(-43.3, -11.1, 1.06), 1.06),
  },
  {
    id: "oceanus-procellarum",
    title: "Oceanus Procellarum",
    fact: "Maior planície lava da Lua, com 2.500 km de largura, palco das missões Luna e Chang'e.",
    myth: "O mar das tempestades guarda músicas elétricas que componho com relâmpagos.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA26244/PIA26244~orig.jpg",
    nasaCredit: "NASA / Lunar Reconnaissance Orbiter",
    position: normalizeVector(latLongToVector3(18.4, -57.0, 1.04), 1.04),
  },
  {
    id: "apollo-11",
    title: "Tranquility Base",
    fact: "Local do pouso da Apollo 11 em 1969, onde humanos pisaram na Lua pela primeira vez.",
    myth: "Ainda sinto passos leves, como promessas que nunca esqueci.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA04921/PIA04921~orig.jpg",
    nasaCredit: "NASA / Apollo 11",
    position: normalizeVector(latLongToVector3(0.67, 23.47, 1.05), 1.05),
  },
  {
    id: "south-pole-aitken",
    title: "Bacia Polo Sul-Aitken",
    fact: "Uma das maiores crateras conhecidas do Sistema Solar, rica em materiais do manto lunar.",
    myth: "No extremo escuro, canto canções geladas para as sondas que se aventuram ali.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA13518/PIA13518~orig.jpg",
    nasaCredit: "NASA / LRO",
    position: normalizeVector(latLongToVector3(-53.0, -168.0, 1.03), 1.03),
  },
  {
    id: "arthur",
    title: "Montes Apenninus",
    fact: "Cadeia montanhosa de 600 km criada pelo impacto que formou Mare Imbrium.",
    myth: "Esculpidos em coluna, lembram-me as escadas por onde os sonhos sobem.",
    nasaImage: "https://images-assets.nasa.gov/image/PIA26260/PIA26260~orig.jpg",
    nasaCredit: "NASA / LRO",
    position: normalizeVector(latLongToVector3(18.9, -3.7, 1.05), 1.05),
  },
];

const CONSTELLATION_NODES: Array<{ id: string; position: Vec3; hint: string }> = [
  {
    id: "selene",
    position: normalizeVector(jitterVector([0.3, 0.2, 1.2], 0.1), 1.3),
    hint: "Procure o brilho azul acima do Mare Imbrium",
  },
  {
    id: "artemis",
    position: normalizeVector(jitterVector([-0.6, -0.1, 1.1], 0.1), 1.25),
    hint: "Próximo ao equador, oculta-se em névoa violeta",
  },
  {
    id: "lunaris",
    position: normalizeVector(jitterVector([0.2, 0.6, -1.4], 0.1), 1.28),
    hint: "Atrás da lua, um sopro de turquesa",
  },
  {
    id: "umbra",
    position: normalizeVector(jitterVector([-0.1, -0.8, -1.0], 0.1), 1.2),
    hint: "Onde a sombra quase toca Tycho",
  },
  {
    id: "mare-silente",
    position: normalizeVector(jitterVector([-1.2, 0.1, 0.4], 0.1), 1.33),
    hint: "No limiar do mar das tempestades",
  },
  {
    id: "corona",
    position: normalizeVector(jitterVector([1.0, 0.3, -0.2], 0.1), 1.32),
    hint: "Reflexo prateado perto da coroa iluminada",
  },
];

const MOON_RADIUS = 3.4;
const DEFAULT_EQUIRECT_URL = "https://images-assets.nasa.gov/image/PIA26252/PIA26252~orig.jpg";

function configureEquirectTexture(texture: THREE.Texture) {
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.mapping = THREE.EquirectangularReflectionMapping;
  texture.flipY = false;
  texture.wrapS = THREE.ClampToEdgeWrapping;
  texture.wrapT = THREE.ClampToEdgeWrapping;
  texture.generateMipmaps = true;
  texture.minFilter = THREE.LinearMipmapLinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.needsUpdate = true;
  return texture;
}

async function loadTextureFromUrl(url: string): Promise<THREE.Texture> {
  const loader = new THREE.TextureLoader();
  if (typeof loader.setCrossOrigin === "function") {
    loader.setCrossOrigin("anonymous");
  }
  const loaderWithCredentials = loader as THREE.TextureLoader & { setWithCredentials?: (value: boolean) => void };
  if (typeof loaderWithCredentials.setWithCredentials === "function") {
    loaderWithCredentials.setWithCredentials(false);
  }

  return new Promise<THREE.Texture>((resolve, reject) => {
    loader.load(
      url,
      (texture) => resolve(configureEquirectTexture(texture)),
      undefined,
      (event) => {
        const reason = event instanceof ErrorEvent ? event.message : "Falha ao carregar textura";
        reject(new Error(`${reason} (${url})`));
      }
    );
  });
}

function buildTextureSources(performanceMode: boolean) {
  const candidates: string[] = [];
  const unique = new Set<string>();

  const widths = performanceMode ? [2048, 1536] : [4096, 3072, 2560, 2048];
  widths.forEach((width) => {
    const url = getEquirectangularUrl(width);
    if (url && !unique.has(url)) {
      unique.add(url);
      candidates.push(url);
    }
  });

  const base = getEquirectangularUrl();
  if (base && !unique.has(base)) {
    unique.add(base);
    candidates.push(base);
  }

  if (!unique.has(DEFAULT_EQUIRECT_URL)) {
    candidates.push(DEFAULT_EQUIRECT_URL);
  }

  return candidates;
}

interface MoonMaterialUniforms {
  uTime: { value: number };
  uExalted: { value: number };
}

function MoonEnvironment({ texture }: { texture: THREE.Texture }) {
  const { gl, scene } = useThree();
  const pmremGenerator = useMemo(() => new THREE.PMREMGenerator(gl), [gl]);
  useEffect(() => {
    const envMap = pmremGenerator.fromEquirectangular(texture).texture;
    // eslint-disable-next-line react-hooks/immutability -- Assign lighting environment at runtime.
    scene.environment = envMap;
    (scene as THREE.Scene & { environmentIntensity?: number }).environmentIntensity = 1.2;

    return () => {
      envMap.dispose();
      scene.environment = null;
    };
  }, [pmremGenerator, scene, texture]);

  useEffect(() => {
    return () => {
      pmremGenerator.dispose();
    };
  }, [pmremGenerator]);

  return null;
}

function MoonMesh({
  performanceMode,
  exalted,
  texture,
}: {
  performanceMode: boolean;
  exalted: boolean;
  texture: THREE.Texture;
}) {
  const segments = performanceMode ? 128 : 256;
  const gl = useThree((state) => state.gl);
  const meshRef = useRef<THREE.Mesh>(null);
  const materialRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const uniforms = useRef<MoonMaterialUniforms>({
    uTime: { value: 0 },
    uExalted: { value: 0 },
  });

  useLayoutEffect(() => {
    const material = materialRef.current;
    if (!material) return;

    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = uniforms.current.uTime;
      shader.uniforms.uExalted = uniforms.current.uExalted;
      shader.fragmentShader = shader.fragmentShader.replace(
        "void main() {",
        "uniform float uExalted;\nvoid main() {"
      );
      shader.fragmentShader = shader.fragmentShader.replace(
        "#include <dithering_fragment>",
        `float rim = pow(1.0 - saturate(dot(normalize(vNormal), normalize(vViewPosition))), 2.6);
         vec3 rimColor = mix(vec3(0.45, 0.5, 0.8), vec3(0.78, 0.72, 1.0), uExalted);
         gl_FragColor.rgb += rimColor * rim * 0.25;
         gl_FragColor = vec4(mix(gl_FragColor.rgb, vec3(0.94, 0.97, 1.0), uExalted * 0.08), gl_FragColor.a);
         #include <dithering_fragment>`
      );
    };
    material.needsUpdate = true;
  }, []);

  useFrame((_, delta) => {
    uniforms.current.uTime.value += delta;
    uniforms.current.uExalted.value = lerp(uniforms.current.uExalted.value, exalted ? 1 : 0, 0.05);
    if (meshRef.current) {
      meshRef.current.rotation.y += delta * 0.04;
    }
  });

  /* eslint-disable react-hooks/immutability -- Configure texture sampling once after loading. */
  useEffect(() => {
    const maxAnisotropy =
      typeof gl?.capabilities?.getMaxAnisotropy === "function" ? gl.capabilities.getMaxAnisotropy() : 1;
    texture.anisotropy = Math.min(8, maxAnisotropy || 1);
    texture.needsUpdate = true;
  }, [gl, texture]);
  /* eslint-enable react-hooks/immutability */

  return (
    // Disable self-shadowing to avoid hard, stepped shadow-map edges across the lunar terminator.
    // Planetary day/night should come from lighting, not shadow maps.
    <mesh ref={meshRef} scale={MOON_RADIUS}>
      <sphereGeometry args={[1, segments, segments]} />
      <meshPhysicalMaterial
        ref={materialRef}
        map={texture}
        roughness={performanceMode ? 0.68 : 0.6}
        metalness={0.08}
        clearcoat={0.18}
        clearcoatRoughness={0.6}
        envMapIntensity={performanceMode ? 0.8 : 1.05}
      />
    </mesh>
  );
}

function HotspotMarker({
  hotspot,
  onSelect,
}: {
  hotspot: HotspotData;
  onSelect: (hotspot: HotspotData) => void;
}) {
  const [hovered, setHovered] = useState(false);
  const position = useMemo<THREE.Vector3Tuple>(
    () => [hotspot.position[0] * MOON_RADIUS, hotspot.position[1] * MOON_RADIUS, hotspot.position[2] * MOON_RADIUS],
    [hotspot.position]
  );

  return (
    <group position={position}>
      <mesh
        onPointerEnter={(event) => {
          event.stopPropagation();
          setHovered(true);
        }}
        onPointerLeave={(event) => {
          event.stopPropagation();
          setHovered(false);
        }}
        onClick={(event) => {
          event.stopPropagation();
          onSelect(hotspot);
        }}
      >
        <sphereGeometry args={[0.11, 20, 20]} />
        <meshBasicMaterial
          transparent
          opacity={hovered ? 0.95 : 0.75}
          color={hovered ? "#c4c8ff" : "#7d5bff"}
        />
      </mesh>
      <mesh scale={hovered ? 1.7 : 1.3}>
        <ringGeometry args={[0.15, 0.22, 32]} />
        <meshBasicMaterial
          color="#9aa6ff"
          transparent
          opacity={hovered ? 0.85 : 0.55}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        position={[0, 0, 0]}
        intensity={hovered ? 2.4 : 1.6}
        distance={MOON_RADIUS * 0.9}
        color={hovered ? new THREE.Color("#f0f4ff") : new THREE.Color("#8b94ff")}
      />
    </group>
  );
}

function ConstellationPoint({ id, position, onCollect }: { id: string; position: Vec3; onCollect: (id: string) => void }) {
  const materialRef = useRef<THREE.MeshBasicMaterial>(null);
  const initialPhase = useMemo(() => {
    let hash = 0;
    for (let index = 0; index < id.length; index += 1) {
      hash = (hash << 5) - hash + id.charCodeAt(index);
      hash |= 0;
    }
    const normalized = Math.abs(hash % 360);
    return (normalized / 360) * Math.PI * 2;
  }, [id]);
  const phase = useRef(initialPhase);

  useFrame((_, delta) => {
    phase.current += delta * 0.6;
    const mat = materialRef.current;
    if (mat) {
      mat.opacity = 0.4 + Math.sin(phase.current) * 0.3;
    }
  });
  const scaledPosition = useMemo<THREE.Vector3Tuple>(
    () => [position[0] * MOON_RADIUS, position[1] * MOON_RADIUS, position[2] * MOON_RADIUS],
    [position]
  );

  return (
    <mesh
      position={scaledPosition}
      onClick={(event) => {
        event.stopPropagation();
        onCollect(id);
      }}
    >
      <sphereGeometry args={[0.04, 12, 12]} />
      <meshBasicMaterial ref={materialRef} color="#9aa6ff" transparent opacity={0.6} />
    </mesh>
  );
}

function NebulaDust({ exalted }: { exalted: boolean }) {
  const pointsRef = useRef<THREE.Points>(null);
  const positions = useMemo(() => {
    const count = 1500;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const radius = THREE.MathUtils.randFloat(6, 13);
      const theta = THREE.MathUtils.randFloat(0, Math.PI * 2);
      const phi = THREE.MathUtils.randFloat(0, Math.PI);
      arr[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      arr[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      arr[i * 3 + 2] = radius * Math.cos(phi);
    }
    return arr;
  }, []);

  useFrame(() => {
    const points = pointsRef.current;
    if (!points) return;
    const mat = points.material as THREE.PointsMaterial;
    mat.opacity = lerp(mat.opacity ?? 0.3, exalted ? 0.6 : 0.35, 0.04);
    mat.size = lerp(mat.size, exalted ? 0.16 : 0.09, 0.05);
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.09}
        color={new THREE.Color("#8bb7ff")}
        transparent
        opacity={0.32}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function GlowEffects({
  performanceMode,
  exalted,
  enabled,
}: {
  performanceMode: boolean;
  exalted: boolean;
  enabled: boolean;
}) {
  const { gl } = useThree();
  const context = gl.getContext?.();
  const attributes = context?.getContextAttributes?.();

  if (!attributes || !enabled) {
    return null;
  }

  return performanceMode ? null : (
    <EffectComposer multisampling={exalted ? 4 : 2}>
      <Bloom intensity={exalted ? 1.6 : 0.65} luminanceThreshold={0.2} luminanceSmoothing={0.4} />
      <ChromaticAberration
        offset={[exalted ? 0.0016 : 0.0006, 0]}
        radialModulation={false}
        modulationOffset={0.4}
      />
      <Vignette eskil={false} offset={0.42} darkness={0.72} blendFunction={BlendFunction.NORMAL} />
    </EffectComposer>
  );
}

function MoonCanvasContents({
  performanceMode,
  exalted,
  onHotspotSelect,
  onConstellationCollect,
  effectsEnabled,
  texture,
}: {
  performanceMode: boolean;
  exalted: boolean;
  onHotspotSelect: (hotspot: HotspotData) => void;
  onConstellationCollect: (id: string) => void;
  effectsEnabled: boolean;
  texture: THREE.Texture | null;
}) {
  if (!texture) {
    return null;
  }

  return (
    <>
      <PerspectiveCamera makeDefault fov={45} position={[0, 0, 12]} />
      <color attach="background" args={["#05040f"]} />
      <MoonEnvironment texture={texture} />
      <Stars radius={120} depth={80} count={6000} factor={3} fade speed={0.6} />
      <group>
        <ambientLight intensity={0.45} />
        <directionalLight
          position={[6, 5, 8]}
          castShadow
          intensity={exalted ? 2.6 : 1.6}
          color={new THREE.Color(exalted ? "#c4c8ff" : "#aab8ff")}
          shadow-mapSize={[2048, 2048] as unknown as number[]}
        />
        <directionalLight position={[-5, -3, -6]} intensity={0.6} color={new THREE.Color("#0b1022")} />
      </group>
      <MoonMesh performanceMode={performanceMode} exalted={exalted} texture={texture} />
      {HOTSPOTS.map((hotspot) => (
        <HotspotMarker key={hotspot.id} hotspot={hotspot} onSelect={onHotspotSelect} />
      ))}
      {CONSTELLATION_NODES.map((node) => (
        <ConstellationPoint key={node.id} id={node.id} position={node.position} onCollect={onConstellationCollect} />
      ))}
      <NebulaDust exalted={exalted} />
      <GlowEffects performanceMode={performanceMode} exalted={exalted} enabled={effectsEnabled} />
      <OrbitControls
        enablePan={false}
        enableZoom={false}
        autoRotate
        autoRotateSpeed={0.12}
        minPolarAngle={Math.PI * 0.2}
        maxPolarAngle={Math.PI * 0.8}
      />
    </>
  );
}
type AmbientContext = {
  pad: Tone.PolySynth<Tone.Synth>;
  reverb: Tone.Reverb;
  noise: Tone.NoiseSynth;
  loop: Tone.Loop;
  noiseLoop: Tone.Loop;
  master: Tone.Gain;
};

export default function MoonScene() {
  const performanceMode = useExperienceStore((state) => state.performanceMode);
  const togglePerformanceMode = useExperienceStore((state) => state.togglePerformanceMode);
  const markHotspotDiscovered = useExperienceStore((state) => state.markHotspotDiscovered);
  const toggleConstellation = useExperienceStore((state) => state.toggleConstellation);
  const exalted = useExperienceStore((state) => state.exalted);
  const [selectedHotspot, setSelectedHotspot] = useState<HotspotData | null>(null);
  const [ambientActive, setAmbientActive] = useState(false);
  const [showExaltedBanner, setShowExaltedBanner] = useState(false);
  const [canvasKey, setCanvasKey] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [texture, setTexture] = useState<THREE.Texture | null>(null);
  const [textureLoading, setTextureLoading] = useState(true);
  const [textureError, setTextureError] = useState<string | null>(null);
  const [textureReloadKey, setTextureReloadKey] = useState(0);
  const textureSources = useMemo(() => buildTextureSources(performanceMode), [performanceMode]);
  const ambientRef = useRef<AmbientContext | null>(null);
  const fadeOutTimeout = useRef<number | null>(null);
  const resettingRef = useRef(false);

  const triggerCanvasReset = useCallback((disableEffects = true) => {
    if (resettingRef.current) {
      return;
    }
    resettingRef.current = true;
    setContextLost(true);
    if (disableEffects) {
      setEffectsEnabled(false);
    }
    setCanvasKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    if (exalted) {
      // eslint-disable-next-line react-hooks/set-state-in-effect -- Banner visibility is driven by store changes plus a timeout.
      setShowExaltedBanner(true);
      const timeout = window.setTimeout(() => setShowExaltedBanner(false), 8000);
      return () => window.clearTimeout(timeout);
    }
  }, [exalted]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect -- Texture streaming requires controlled state resets within this effect. */
    let cancelled = false;
    setTexture(null);
    setTextureLoading(true);
    setTextureError(null);

    let lastError: Error | null = null;

    const loadSequentially = async () => {
      for (const url of textureSources) {
        try {
          const loaded = await loadTextureFromUrl(url);
          if (cancelled) {
            loaded.dispose();
            return;
          }
          setTexture(loaded);
          setTextureLoading(false);
          setTextureError(null);
          return;
        } catch (error) {
          lastError = error instanceof Error ? error : new Error(String(error));
        }
      }

      if (!cancelled) {
        setTexture(null);
        setTextureLoading(false);
        setTextureError(lastError?.message ?? "Não foi possível carregar a textura lunar.");
      }
    };

    void loadSequentially();

    return () => {
      cancelled = true;
    };
    /* eslint-enable react-hooks/set-state-in-effect */
  }, [textureSources, textureReloadKey]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  const toggleAmbient = async () => {
    const context = ambientRef.current;

    if (ambientActive && context) {
      const now = Tone.now();
      context.master.gain.cancelScheduledValues(now);
      context.master.gain.linearRampToValueAtTime(0, now + 2.2);
      context.pad.releaseAll();
      context.noise.triggerRelease?.(now + 2);
      if (fadeOutTimeout.current) {
        window.clearTimeout(fadeOutTimeout.current);
      }
      fadeOutTimeout.current = window.setTimeout(() => {
        context.loop.stop(0);
        context.noiseLoop.stop(0);
        Tone.Transport.stop();
        Tone.Transport.cancel(0);
      }, 2300);
      setAmbientActive(false);
      window.dispatchEvent(new Event(NIGHTMOON_AMBIENT_STOP));
      return;
    }

    await Tone.start();

    if (!ambientRef.current) {
      Tone.Transport.bpm.value = 36;

      const master = new Tone.Gain(0).toDestination();
      const pad = new Tone.PolySynth(Tone.Synth, {
        oscillator: { type: "sine" },
        envelope: { attack: 8, decay: 2.5, sustain: 0.6, release: 12 },
      });
      pad.volume.value = -12;

      const reverb = new Tone.Reverb({ decay: 14, wet: 0.35 }).connect(master);
      pad.connect(reverb);
      pad.connect(master);

      const notes = ["C4", "G4", "Bb4", "D5", "F5"];
      // shorter interval for a gentle, continuous ambient pattern
      const loop = new Tone.Loop((time) => {
        const note = notes[Math.floor(Math.random() * notes.length)];
        pad.triggerAttackRelease(note, "1n", time, 0.18);
      }, "2n");

      const noise = new Tone.NoiseSynth({
        noise: { type: "pink" },
        envelope: { attack: 3, decay: 0.8, sustain: 0.02, release: 3.5 },
        volume: -24,
      });
      noise.connect(reverb);
      noise.connect(master);
      const noiseLoop = new Tone.Loop((time) => {
        noise.triggerAttackRelease("16n", time, 0.06);
      }, "8n");

      ambientRef.current = { pad, reverb, noise, loop, noiseLoop, master };
    }

    const updatedContext = ambientRef.current;
    if (!updatedContext) return;

    if (fadeOutTimeout.current) {
      window.clearTimeout(fadeOutTimeout.current);
      fadeOutTimeout.current = null;
    }

    const now = Tone.now();
    updatedContext.master.gain.cancelScheduledValues(now);
    updatedContext.master.gain.setValueAtTime(0, now);
    updatedContext.master.gain.linearRampToValueAtTime(Tone.dbToGain(-14), now + 3);

  updatedContext.loop.start(0);
  // start noise loop shortly after to avoid synchronous hits
  updatedContext.noiseLoop.start("+0.5n");

    if (Tone.Transport.state !== "started") {
      Tone.Transport.start();
    }

    setAmbientActive(true);
    window.dispatchEvent(new Event(NIGHTMOON_AMBIENT_START));
  };

  useEffect(() => {
    return () => {
      if (fadeOutTimeout.current) {
        window.clearTimeout(fadeOutTimeout.current);
      }
      Tone.Transport.stop();
      Tone.Transport.cancel(0);
      ambientRef.current?.loop.dispose();
      ambientRef.current?.noiseLoop.dispose();
      ambientRef.current?.pad.dispose();
      ambientRef.current?.reverb.dispose();
      ambientRef.current?.noise.dispose();
      ambientRef.current?.master.dispose();
      ambientRef.current = null;
    };
  }, []);

  const onHotspotSelect = (hotspot: HotspotData) => {
    setSelectedHotspot(hotspot);
    markHotspotDiscovered(hotspot.id);
  };

  const onWhisper = (hotspot: HotspotContent) => {
    localStorage.setItem(
      "nightmoon-prefill",
      JSON.stringify({ prompt: `Conte-me mais sobre ${hotspot.title}` })
    );
    window.dispatchEvent(new CustomEvent("nightmoon-whisper"));
  };

  return (
    <div className="relative h-[80vh] min-h-[640px] w-full overflow-hidden rounded-3xl border border-night-veil">
      <Canvas
        key={canvasKey}
        shadows
        dpr={[1, performanceMode ? 1.5 : 2]}
        onCreated={({ gl }) => {
          resettingRef.current = false;
          setContextLost(false);
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          const rendererWithEncoding = gl as THREE.WebGLRenderer & {
            outputEncoding?: unknown;
            outputColorSpace?: THREE.ColorSpace;
          };
          const legacyEncoding = (THREE as typeof THREE & { sRGBEncoding?: unknown }).sRGBEncoding;
          if (legacyEncoding !== undefined) {
            rendererWithEncoding.outputEncoding = legacyEncoding;
          }
          if ("outputColorSpace" in rendererWithEncoding) {
            rendererWithEncoding.outputColorSpace = THREE.SRGBColorSpace;
          }
          gl.setClearColor("#05040f");

          const canvas = gl.domElement;
          const handleContextLost = (event: Event) => {
            event.preventDefault();
            triggerCanvasReset();
          };
          canvas.addEventListener("webglcontextlost", handleContextLost, { passive: false });
        }}
      >
        <MoonCanvasContents
          performanceMode={performanceMode}
          exalted={exalted}
          onHotspotSelect={onHotspotSelect}
          onConstellationCollect={toggleConstellation}
          effectsEnabled={effectsEnabled}
          texture={texture}
        />
        {textureLoading ? <SceneLoader /> : null}
      </Canvas>

      {textureError ? (
        <div className="pointer-events-auto absolute inset-0 z-20 flex items-center justify-center bg-night-void/92 backdrop-blur">
          <div className="max-w-sm rounded-3xl border border-night-veil px-6 py-8 text-center text-lunar-100 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.45em] text-lunar-300">Nightmoon</p>
            <p className="mt-3 text-lg font-semibold">Não foi possível ativar o modo selecionado</p>
            <p className="mt-4 text-sm text-lunar-200">
              Houve um problema ao carregar a textura em alta definição. Tente novamente ou permaneça na versão atual.
            </p>
            <button
              type="button"
              onClick={() => setTextureReloadKey((value) => value + 1)}
              className="mt-6 w-full rounded-full border border-lunar-400 px-5 py-2 text-xs uppercase tracking-[0.35em] text-lunar-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-lunar-400/15"
            >
              Tentar novamente
            </button>
          </div>
        </div>
      ) : null}

      {contextLost ? (
        <div className="pointer-events-auto absolute inset-0 z-10 flex items-center justify-center bg-night-void/92 backdrop-blur">
          <div className="max-w-sm rounded-3xl border border-night-veil px-6 py-8 text-center text-lunar-100 shadow-2xl">
            <p className="text-xs uppercase tracking-[0.45em] text-lunar-300">Nightmoon</p>
            <p className="mt-3 text-lg font-semibold">Reiniciando o observatório</p>
            <p className="mt-4 text-sm text-lunar-200">
              O WebGL reinicializou após uma perda de contexto. A cena será restaurada com efeitos reduzidos para manter a estabilidade.
            </p>
            <button
              type="button"
              onClick={() => {
                resettingRef.current = false;
                triggerCanvasReset();
              }}
              className="mt-6 rounded-full border border-lunar-400 px-5 py-2 text-xs uppercase tracking-[0.35em] text-lunar-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-lunar-400/20"
            >
              Tentar novamente agora
            </button>
            {!effectsEnabled ? (
              <button
                type="button"
                onClick={() => {
                  setEffectsEnabled(true);
                  resettingRef.current = false;
                  triggerCanvasReset(false);
                }}
                className="mt-3 rounded-full border border-night-veil px-5 py-2 text-xs uppercase tracking-[0.35em] text-lunar-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
              >
                Reativar brilho cinematográfico
              </button>
            ) : null}
          </div>
        </div>
      ) : null}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-night-void/90" aria-hidden />

      <div className="absolute left-6 top-6 flex flex-col gap-3">
        <button
          onClick={togglePerformanceMode}
          className="pointer-events-auto rounded-full border border-night-veil bg-night-veil/70 px-4 py-2 text-xs uppercase tracking-[0.3em] text-lunar-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/60 hover:text-lunar-100"
        >
          {performanceMode ? "Performance Mode" : "Cinema Mode"}
        </button>
        <button
          onClick={toggleAmbient}
          className={`pointer-events-auto rounded-full border px-4 py-2 text-xs uppercase tracking-[0.3em] transition-all duration-200 hover:-translate-y-0.5 ${
            ambientActive
              ? "border-lunar-400 bg-night-veil/40 text-lunar-100 hover:bg-night-veil/30"
              : "border-night-veil text-lunar-200 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
          }`}
        >
          {ambientActive ? "Som lunar ativo" : "Ativar paisagem sonora"}
        </button>
        {!effectsEnabled ? (
          <button
            onClick={() => setEffectsEnabled(true)}
            className="pointer-events-auto rounded-full border border-lunar-400/60 px-4 py-2 text-xs uppercase tracking-[0.3em] text-lunar-200 transition-all duration-200 hover:-translate-y-0.5 hover:border-lunar-400 hover:bg-night-veil/40 hover:text-lunar-100"
          >
            Reativar brilho
          </button>
        ) : null}
      </div>

      <AnimatePresence>
        {selectedHotspot ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="pointer-events-none absolute inset-x-0 bottom-10 flex justify-center"
          >
            <div className="pointer-events-auto">
              <HotspotCard hotspot={selectedHotspot} onClose={() => setSelectedHotspot(null)} onWhisper={onWhisper} />
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>

      <AnimatePresence>
        {exalted && showExaltedBanner ? (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 30 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="pointer-events-none absolute left-1/2 top-12 w-full max-w-lg -translate-x-1/2"
          >
            <div className="glass-panel pointer-events-auto rounded-3xl border border-lunar-400/50 p-6 text-center text-lunar-100">
              <h2 className="text-2xl font-semibold text-glow">Modo Exaltado</h2>
              <p className="mt-3 text-sm text-lunar-200">
                As constelações foram reunidas. A luz aumenta, a música cresce. Siga para a seção de placas para eternizar seu nome.
              </p>
              <a
                href="/exalted"
                className="mt-4 inline-flex rounded-full border border-lunar-400 px-6 py-3 text-xs uppercase tracking-[0.3em] text-lunar-100 transition-all duration-200 hover:-translate-y-0.5 hover:bg-lunar-400/20"
              >
                Crie a placa celestial
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </div>
  );
}
