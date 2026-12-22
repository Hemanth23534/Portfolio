import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';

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

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

function IridescentTorusKnot({ pointerRef, isMobile, reducedMotion }) {
  const knotGroupRef = useRef(null);
  const ringRef = useRef(null);

  const { knotGeo, knotEdges, ringGeo } = useMemo(() => {
    const tubularSegs = isMobile ? 96 : 192;
    const radialSegs = isMobile ? 16 : 30;
    const kGeo = new THREE.TorusKnotGeometry(1.38, 0.36, tubularSegs, radialSegs, 2, 3);
    const kEdges = new THREE.EdgesGeometry(kGeo, 28);
    const rGeo = new THREE.TorusGeometry(2.55, 0.012, 12, isMobile ? 64 : 128);
    return { knotGeo: kGeo, knotEdges: kEdges, ringGeo: rGeo };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      knotGeo.dispose();
      knotEdges.dispose();
      ringGeo.dispose();
    };
  }, [knotGeo, knotEdges, ringGeo]);

  useFrame((_, delta) => {
    if (!knotGroupRef.current) return;
    const d = Math.min(delta, 0.05);

    if (!reducedMotion) {
      // Smoothly tilt and orient toward the user's cursor with subtle continuous drift
      const targetRotY = pointerRef.current.x * 0.95;
      const targetRotX = pointerRef.current.y * 0.65;

      knotGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        knotGroupRef.current.rotation.y,
        targetRotY,
        Math.min(1, d * 3.0)
      );
      knotGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        knotGroupRef.current.rotation.x,
        targetRotX,
        Math.min(1, d * 3.0)
      );
      knotGroupRef.current.rotation.z += d * 0.16;

      if (ringRef.current) {
        ringRef.current.rotation.z -= d * 0.2;
      }
    }
  });

  const posX = isMobile ? 0 : 3.55;
  const posY = isMobile ? 1.35 : 1.6;
  const scale = isMobile ? 0.56 : 0.72;

  return (
    <group ref={knotGroupRef} position={[posX, posY, -1.35]} scale={scale}>
      {/* Glossy iridescent obsidian torus knot */}
      <mesh geometry={knotGeo}>
        <meshPhysicalMaterial
          color="#131932"
          metalness={0.82}
          roughness={0.14}
          clearcoat={1}
          clearcoatRoughness={0.08}
          iridescence={1}
          iridescenceIOR={1.65}
          iridescenceThicknessRange={[180, 620]}
          envMapIntensity={2.35}
          emissive="#4C1D95"
          emissiveIntensity={0.28}
        />
      </mesh>

      {/* Delicate electric cyan edge sheen */}
      <lineSegments geometry={knotEdges}>
        <lineBasicMaterial color="#00F0FF" transparent opacity={0.22} />
      </lineSegments>

      {/* Subtle violet halo ring */}
      <group ref={ringRef} rotation={[1.18, 0.3, 0]}>
        <mesh geometry={ringGeo}>
          <meshBasicMaterial color="#A78BFA" transparent opacity={0.42} />
        </mesh>
        <mesh position={[2.55, 0, 0]}>
          <octahedronGeometry args={[0.08, 0]} />
          <meshBasicMaterial color="#00F0FF" />
        </mesh>
      </group>
    </group>
  );
}

function ContactDust({ count, reducedMotion }) {
  const ref = useRef(null);
  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(12131415);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#7C3AED');
    const white = new THREE.Color('#E2E8F0');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (rand() - 0.5) * 20;
      pos[i3 + 1] = (rand() - 0.5) * 14;
      pos[i3 + 2] = -2.5 - rand() * 12;
      const r = rand();
      tmp.copy(r < 0.44 ? cyan : r < 0.8 ? violet : white);
      col[i3] = tmp.r * 0.72;
      col[i3 + 1] = tmp.g * 0.72;
      col[i3 + 2] = tmp.b * 0.72;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.68,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    return { geometry: g, material: m };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!ref.current || reducedMotion) return;
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.012;
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

export function ContactCanvas() {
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
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  if (!webglReady) return <WebGLFallback compact />;

  return (
    <CanvasErrorBoundary fallback={<WebGLFallback compact />}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] touch-pan-y"
      >
        <Canvas
          dpr={isMobile ? [1, 1.2] : [1, 1.5]}
          camera={{ position: [0, 0, 7.6], fov: 44, near: 0.1, far: 35 }}
          style={{ touchAction: 'pan-y', pointerEvents: 'none' }}
          gl={{ antialias: !isMobile, alpha: true, powerPreference: 'high-performance' }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              'webglcontextlost',
              (e) => {
                e.preventDefault();
                setWebglReady(false);
              },
              false
            );
          }}
        >
          <fog attach="fog" args={['#07090F', 9, 24]} />
          <ambientLight intensity={0.45} />
          <directionalLight position={[6, 6, 5]} intensity={2.1} color="#E6FAFF" />
          <directionalLight position={[-6, -3, 4]} intensity={1.5} color="#A78BFA" />
          <pointLight position={[3, 2, 4]} intensity={6} color="#00F0FF" distance={16} decay={2} />
          <pointLight position={[-3, -2, 3]} intensity={5.5} color="#7C3AED" distance={16} decay={2} />

          <Environment resolution={isMobile ? 128 : 256} frames={1}>
            <Lightformer
              form="rect"
              intensity={4.2}
              color="#00F0FF"
              position={[6, 3, 2]}
              rotation={[0, -Math.PI / 2.2, 0]}
              scale={[9, 5, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3.9}
              color="#7C3AED"
              position={[-6, -2, 3]}
              rotation={[0, Math.PI / 2.2, 0]}
              scale={[9, 5, 1]}
            />
            <Lightformer
              form="ring"
              intensity={2.4}
              color="#F8FAFC"
              position={[0, 7, 1]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={10}
            />
          </Environment>

          <ContactDust count={isMobile ? 95 : 240} reducedMotion={reducedMotion} />
          <IridescentTorusKnot
            pointerRef={pointerRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
