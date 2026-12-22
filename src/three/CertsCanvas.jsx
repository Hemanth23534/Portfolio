import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';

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

function WireframeGlobe({ pointerRef, isMobile, reducedMotion }) {
  const globeGroupRef = useRef(null);
  const ring1Ref = useRef(null);
  const ring2Ref = useRef(null);
  const ring3Ref = useRef(null);

  const {
    outerWireGeo,
    innerCoreGeo,
    ring1Geo,
    ring2Geo,
    ring3Geo,
    nodePointsGeo,
    nodePointsMat,
  } = useMemo(() => {
    const sphereBase = new THREE.IcosahedronGeometry(2.15, isMobile ? 2 : 3);
    const wire = new THREE.WireframeGeometry(sphereBase);
    sphereBase.dispose();

    const core = new THREE.SphereGeometry(1.78, isMobile ? 18 : 32, isMobile ? 18 : 32);

    const ringSegs = isMobile ? 72 : 140;
    const r1 = new THREE.TorusGeometry(2.85, 0.018, 10, ringSegs);
    const r2 = new THREE.TorusGeometry(3.22, 0.013, 10, ringSegs);
    const r3 = new THREE.TorusGeometry(3.55, 0.009, 10, ringSegs);

    // Glowing global enterprise cloud nodes distributed around the globe surface
    const rand = seededRandom(55443322);
    const nodeCount = isMobile ? 36 : 72;
    const pos = new Float32Array(nodeCount * 3);
    const col = new Float32Array(nodeCount * 3);
    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#A78BFA');
    const tmp = new THREE.Color();

    for (let i = 0; i < nodeCount; i++) {
      const i3 = i * 3;
      const phi = Math.acos(2 * rand() - 1);
      const theta = rand() * Math.PI * 2;
      const radius = 2.18;
      pos[i3] = radius * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = radius * Math.cos(phi);
      pos[i3 + 2] = radius * Math.sin(phi) * Math.sin(theta);

      tmp.copy(i % 2 === 0 ? cyan : violet);
      col[i3] = tmp.r;
      col[i3 + 1] = tmp.g;
      col[i3 + 2] = tmp.b;
    }

    const ptsGeo = new THREE.BufferGeometry();
    ptsGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    ptsGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const ptsMat = new THREE.PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0.92,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      outerWireGeo: wire,
      innerCoreGeo: core,
      ring1Geo: r1,
      ring2Geo: r2,
      ring3Geo: r3,
      nodePointsGeo: ptsGeo,
      nodePointsMat: ptsMat,
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      outerWireGeo.dispose();
      innerCoreGeo.dispose();
      ring1Geo.dispose();
      ring2Geo.dispose();
      ring3Geo.dispose();
      nodePointsGeo.dispose();
      nodePointsMat.dispose();
    };
  }, [
    outerWireGeo,
    innerCoreGeo,
    ring1Geo,
    ring2Geo,
    ring3Geo,
    nodePointsGeo,
    nodePointsMat,
  ]);

  useFrame((_, delta) => {
    if (!globeGroupRef.current) return;
    const d = Math.min(delta, 0.05);

    if (!reducedMotion) {
      globeGroupRef.current.rotation.y += d * 0.14;
      globeGroupRef.current.position.x = THREE.MathUtils.lerp(
        globeGroupRef.current.position.x,
        2.1 + pointerRef.current.x * 0.35,
        Math.min(1, d * 2.2)
      );
      globeGroupRef.current.position.y = THREE.MathUtils.lerp(
        globeGroupRef.current.position.y,
        0.1 - pointerRef.current.y * 0.25,
        Math.min(1, d * 2.2)
      );

      if (ring1Ref.current) ring1Ref.current.rotation.z += d * 0.24;
      if (ring2Ref.current) ring2Ref.current.rotation.z -= d * 0.19;
      if (ring3Ref.current) ring3Ref.current.rotation.z += d * 0.12;
    }
  });

  return (
    <group ref={globeGroupRef} position={[2.1, 0.1, -1.6]} rotation={[0.25, 0, 0.12]}>
      {/* Deep translucent obsidian core for clean wireframe contrast */}
      <mesh geometry={innerCoreGeo}>
        <meshBasicMaterial color="#070B18" transparent opacity={0.62} />
      </mesh>

      {/* Geodesic wireframe globe */}
      <lineSegments geometry={outerWireGeo}>
        <lineBasicMaterial color="#00F0FF" transparent opacity={0.28} />
      </lineSegments>

      {/* Global cloud infrastructure nodes */}
      <points geometry={nodePointsGeo} material={nodePointsMat} />

      {/* Glowing Cyan Orbital Ring */}
      <group ref={ring1Ref} rotation={[1.18, 0.25, 0]}>
        <mesh geometry={ring1Geo}>
          <meshBasicMaterial color="#00F0FF" transparent opacity={0.68} />
        </mesh>
        <mesh position={[2.85, 0, 0]}>
          <octahedronGeometry args={[0.095, 0]} />
          <meshBasicMaterial color="#A5FAFF" />
        </mesh>
      </group>

      {/* Glowing Neon Violet Orbital Ring */}
      <group ref={ring2Ref} rotation={[-0.85, 0.62, 0.3]}>
        <mesh geometry={ring2Geo}>
          <meshBasicMaterial color="#7C3AED" transparent opacity={0.64} />
        </mesh>
        <mesh position={[-3.22, 0, 0]}>
          <octahedronGeometry args={[0.085, 0]} />
          <meshBasicMaterial color="#C4A6FF" />
        </mesh>
      </group>

      {/* Distant Equatorial Soft Ring */}
      <group ref={ring3Ref} rotation={[1.48, -0.3, 0.2]}>
        <mesh geometry={ring3Geo}>
          <meshBasicMaterial color="#38F6FF" transparent opacity={0.26} />
        </mesh>
      </group>
    </group>
  );
}

function AmbientStars({ count = 260, reducedMotion }) {
  const ref = useRef(null);
  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(77889911);
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#7C3AED');
    const white = new THREE.Color('#CBD5E1');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      pos[i3] = (rand() - 0.5) * 22;
      pos[i3 + 1] = (rand() - 0.5) * 14;
      pos[i3 + 2] = -3.5 - rand() * 12;
      const r = rand();
      tmp.copy(r < 0.4 ? cyan : r < 0.78 ? violet : white);
      col[i3] = tmp.r * 0.75;
      col[i3 + 1] = tmp.g * 0.75;
      col[i3 + 2] = tmp.b * 0.75;
    }

    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const m = new THREE.PointsMaterial({
      size: 0.055,
      vertexColors: true,
      transparent: true,
      opacity: 0.72,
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
    ref.current.rotation.y += Math.min(delta, 0.05) * 0.01;
  });

  return <points ref={ref} geometry={geometry} material={material} />;
}

export function CertsCanvas() {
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
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[1] touch-pan-y">
        <Canvas
          dpr={isMobile ? [1, 1.2] : [1, 1.5]}
          camera={{ position: [0, 0, 8.2], fov: 44, near: 0.1, far: 40 }}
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
          <fog attach="fog" args={['#07090F', 10, 26]} />
          <AmbientStars count={isMobile ? 110 : 260} reducedMotion={reducedMotion} />
          <WireframeGlobe
            pointerRef={pointerRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
