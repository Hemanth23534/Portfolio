import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';

const CRYSTALS = [
  {
    position: [-6.65, 2.75, -3.2],
    scale: 0.68,
    rotation: [0.35, 0.7, 0.2],
    speed: [0.22, 0.34, 0.14],
    floatAmp: 0.34,
    floatFreq: 0.65,
    color: '#9EF8FF',
    edgeColor: '#00F0FF',
    attenuation: '#00F0FF',
    phase: 0.0,
  },
  {
    position: [6.45, 2.55, -3.3],
    scale: 0.86,
    rotation: [0.9, 0.2, 0.5],
    speed: [0.18, -0.26, 0.2],
    floatAmp: 0.42,
    floatFreq: 0.54,
    color: '#C7B0FF',
    edgeColor: '#7C3AED',
    attenuation: '#7C3AED',
    phase: 1.3,
  },
  {
    position: [-6.2, -3.15, -2.9],
    scale: 0.6,
    rotation: [0.5, 1.1, 0.4],
    speed: [-0.25, 0.2, 0.18],
    floatAmp: 0.28,
    floatFreq: 0.72,
    color: '#B5A1FF',
    edgeColor: '#7C3AED',
    attenuation: '#7C3AED',
    phase: 2.5,
  },
  {
    position: [5.95, -2.9, -2.85],
    scale: 0.76,
    rotation: [0.2, 0.55, 0.85],
    speed: [0.24, 0.28, -0.15],
    floatAmp: 0.32,
    floatFreq: 0.6,
    color: '#A5FAFF',
    edgeColor: '#00F0FF',
    attenuation: '#00F0FF',
    phase: 3.7,
  },
  {
    position: [-0.35, 3.55, -5.0],
    scale: 0.92,
    rotation: [0.65, 0.4, 0.15],
    speed: [-0.14, 0.22, 0.12],
    floatAmp: 0.38,
    floatFreq: 0.48,
    color: '#D5C9FF',
    edgeColor: '#00F0FF',
    attenuation: '#7C3AED',
    phase: 4.8,
  },
  {
    position: [0.45, -3.45, -4.6],
    scale: 0.78,
    rotation: [1.05, 0.3, 0.6],
    speed: [0.16, -0.2, 0.16],
    floatAmp: 0.3,
    floatFreq: 0.58,
    color: '#9EF8FF',
    edgeColor: '#7C3AED',
    attenuation: '#00F0FF',
    phase: 5.5,
  },
];

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function detectWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return !!(
      window.WebGLRenderingContext &&
      (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

function CrystalIcosahedrons({ pointerRef, reducedMotion }) {
  const groupRef = useRef(null);

  const { geometry, edgeGeometry } = useMemo(() => {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    const edges = new THREE.EdgesGeometry(geo);
    return { geometry: geo, edgeGeometry: edges };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      edgeGeometry.dispose();
    };
  }, [geometry, edgeGeometry]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (!reducedMotion) {
      // Smooth global mouse parallax drift
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        pointerRef.current.x * 0.55,
        Math.min(1, d * 2.4)
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -pointerRef.current.y * 0.38,
        Math.min(1, d * 2.4)
      );
    }

    groupRef.current.children.forEach((crystalGroup, idx) => {
      const cfg = CRYSTALS[idx];
      if (!cfg || reducedMotion) return;

      crystalGroup.rotation.x += d * cfg.speed[0];
      crystalGroup.rotation.y += d * cfg.speed[1];
      crystalGroup.rotation.z += d * cfg.speed[2];
      crystalGroup.position.y =
        cfg.position[1] + Math.sin(t * cfg.floatFreq + cfg.phase) * cfg.floatAmp;
    });
  });

  return (
    <group ref={groupRef}>
      {CRYSTALS.map((cfg, index) => (
        <group
          key={index}
          position={cfg.position}
          rotation={cfg.rotation}
          scale={cfg.scale}
        >
          {/* Translucent iridescent glass crystal */}
          <mesh geometry={geometry}>
            <meshPhysicalMaterial
              color={cfg.color}
              metalness={0.18}
              roughness={0.09}
              transparent
              opacity={0.26}
              clearcoat={1}
              clearcoatRoughness={0.06}
              iridescence={1}
              iridescenceIOR={1.55}
              iridescenceThicknessRange={[180, 580]}
              reflectivity={0.95}
              ior={1.45}
              envMapIntensity={2.2}
              emissive={cfg.attenuation}
              emissiveIntensity={0.2}
            />
          </mesh>

          {/* Inner glowing faceted core spark */}
          <mesh geometry={geometry} scale={0.42}>
            <meshStandardMaterial
              color="#FFFFFF"
              emissive={cfg.edgeColor}
              emissiveIntensity={1.6}
              roughness={0.2}
              transparent
              opacity={0.48}
            />
          </mesh>

          {/* Razor-crisp iridescent edge highlights */}
          <lineSegments geometry={edgeGeometry}>
            <lineBasicMaterial
              color={cfg.edgeColor}
              transparent
              opacity={0.62}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}

function CyanVioletStarfield({ count = 650, pointerRef, reducedMotion }) {
  const pointsRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(90817263);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#7C3AED');
    const softViolet = new THREE.Color('#A78BFA');
    const starWhite = new THREE.Color('#E2F8FF');
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const spreadX = 24;
      const spreadY = 15;
      positions[i3] = (rand() - 0.5) * spreadX;
      positions[i3 + 1] = (rand() - 0.5) * spreadY;
      positions[i3 + 2] = -1.5 - rand() * 14;

      const pick = rand();
      if (pick < 0.36) {
        temp.copy(cyan);
      } else if (pick < 0.66) {
        temp.copy(violet);
      } else if (pick < 0.84) {
        temp.copy(softViolet);
      } else {
        temp.copy(starWhite);
      }

      const intensity = 0.5 + rand() * 0.5;
      colors[i3] = temp.r * intensity;
      colors[i3 + 1] = temp.g * intensity;
      colors[i3 + 2] = temp.b * intensity;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.065,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.88,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const d = Math.min(delta, 0.05);

    // Subtle continuous drift
    pointsRef.current.rotation.y += d * 0.016;
    pointsRef.current.rotation.z += d * 0.005;

    // Smooth parallax shift reacting to mouse
    pointsRef.current.position.x = THREE.MathUtils.lerp(
      pointsRef.current.position.x,
      -pointerRef.current.x * 0.85,
      Math.min(1, d * 2.0)
    );
    pointsRef.current.position.y = THREE.MathUtils.lerp(
      pointsRef.current.position.y,
      pointerRef.current.y * 0.55,
      Math.min(1, d * 2.0)
    );
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}

export function HeroCanvas() {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  );

  useEffect(() => {
    setWebglReady(detectWebGL());

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMqChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMqChange);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onMqChange);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  if (!webglReady) {
    return <WebGLFallback />;
  }

  return (
    <CanvasErrorBoundary fallback={<WebGLFallback />}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] touch-pan-y"
      >
        <Canvas
          dpr={isMobile ? [1, 1.2] : [1, 1.5]}
          camera={{ position: [0, 0, 8.2], fov: 44, near: 0.1, far: 40 }}
          style={{ touchAction: 'pan-y', pointerEvents: 'none' }}
          gl={{
            antialias: !isMobile,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            const onContextLost = (e) => {
              e.preventDefault();
              setWebglReady(false);
            };
            gl.domElement.addEventListener('webglcontextlost', onContextLost, false);
          }}
        >
          <fog attach="fog" args={['#07090F', 10, 26]} />

          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 6, 6]} intensity={2.1} color="#E6FAFF" />
          <directionalLight position={[-6, -4, 4]} intensity={1.5} color="#A78BFA" />
          <pointLight position={[-4, 3, 4]} intensity={6.5} color="#00F0FF" distance={18} decay={2} />
          <pointLight position={[5, -2, 3]} intensity={6.5} color="#7C3AED" distance={18} decay={2} />

          {/* Procedural Lightformer reflections for iridescent glass look */}
          <Environment resolution={isMobile ? 128 : 256} frames={1}>
            <Lightformer
              form="rect"
              intensity={4.0}
              color="#00F0FF"
              position={[-6, 3, 3]}
              rotation={[0, Math.PI / 2.5, 0]}
              scale={[10, 5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3.8}
              color="#7C3AED"
              position={[6, -2, 3]}
              rotation={[0, -Math.PI / 2.5, 0]}
              scale={[10, 6, 1]}
            />
            <Lightformer
              form="ring"
              intensity={2.6}
              color="#F8FAFC"
              position={[0, 8, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={12}
            />
          </Environment>

          <CyanVioletStarfield
            count={isMobile ? 240 : 650}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
          <CrystalIcosahedrons
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
