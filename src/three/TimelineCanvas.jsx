import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';

const BEAM_COLUMNS = [
  { x: -6.3, z: -3.0, color: '#00F0FF', nodes: [-3.1, -0.3, 2.6], radius: 0.28 },
  { x: -4.4, z: -4.8, color: '#7C3AED', nodes: [-2.4, 1.0, 3.2], radius: 0.22 },
  { x: 4.7, z: -4.6, color: '#00F0FF', nodes: [-2.9, 0.2, 2.8], radius: 0.24 },
  { x: 6.4, z: -2.8, color: '#A78BFA', nodes: [-2.1, 0.9, 3.1], radius: 0.3 },
];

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

function NodeBeamNetwork({ pointerRef, isMobile, reducedMotion }) {
  const groupRef = useRef(null);
  const nodesRef = useRef([]);

  const { beamGeo, nodeGeo, nodeEdges, sparkGeo, sparkMat } = useMemo(() => {
    const bGeo = new THREE.CylinderGeometry(0.014, 0.014, 11, 8);
    const nGeo = new THREE.OctahedronGeometry(1, 0);
    const nEdges = new THREE.EdgesGeometry(nGeo);

    // Rising energy sparks drifting vertically along the beam columns
    const rand = seededRandom(33991144);
    const count = isMobile ? 64 : 160;
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#A78BFA');
    const tmp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const beam = BEAM_COLUMNS[i % BEAM_COLUMNS.length];
      pos[i3] = beam.x + (rand() - 0.5) * 0.9;
      pos[i3 + 1] = (rand() - 0.5) * 10;
      pos[i3 + 2] = beam.z + (rand() - 0.5) * 0.9;

      tmp.copy(beam.color === '#00F0FF' ? cyan : violet);
      col[i3] = tmp.r;
      col[i3 + 1] = tmp.g;
      col[i3 + 2] = tmp.b;
    }

    const sGeo = new THREE.BufferGeometry();
    sGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    sGeo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const sMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.8,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return {
      beamGeo: bGeo,
      nodeGeo: nGeo,
      nodeEdges: nEdges,
      sparkGeo: sGeo,
      sparkMat: sMat,
    };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      beamGeo.dispose();
      nodeGeo.dispose();
      nodeEdges.dispose();
      sparkGeo.dispose();
      sparkMat.dispose();
    };
  }, [beamGeo, nodeGeo, nodeEdges, sparkGeo, sparkMat]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (groupRef.current && !reducedMotion) {
      groupRef.current.position.x = THREE.MathUtils.lerp(
        groupRef.current.position.x,
        pointerRef.current.x * 0.42,
        Math.min(1, d * 2.2)
      );
      groupRef.current.position.y = THREE.MathUtils.lerp(
        groupRef.current.position.y,
        -pointerRef.current.y * 0.28,
        Math.min(1, d * 2.2)
      );
    }

    if (!reducedMotion) {
      nodesRef.current.forEach((node, idx) => {
        if (!node) return;
        node.rotation.y += d * (0.45 + (idx % 3) * 0.14);
        node.rotation.x += d * 0.22;
        const baseY = node.userData.baseY;
        node.position.y = baseY + Math.sin(t * 1.05 + idx * 0.9) * 0.16;
      });

      const positions = sparkGeo.attributes.position.array;
      for (let i = 0; i < positions.length; i += 3) {
        positions[i + 1] += d * (0.35 + ((i / 3) % 4) * 0.08);
        if (positions[i + 1] > 5.2) {
          positions[i + 1] = -5.2;
        }
      }
      sparkGeo.attributes.position.needsUpdate = true;
    }
  });

  let nodeCounter = 0;

  return (
    <group ref={groupRef}>
      {BEAM_COLUMNS.map((beam, colIdx) => (
        <group key={colIdx}>
          {/* Glowing vertical light beam */}
          <mesh geometry={beamGeo} position={[beam.x, 0, beam.z]}>
            <meshBasicMaterial
              color={beam.color}
              transparent
              opacity={0.18}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Outer soft halo sheath around vertical beam */}
          <mesh
            geometry={beamGeo}
            position={[beam.x, 0, beam.z]}
            scale={[4.5, 1, 4.5]}
          >
            <meshBasicMaterial
              color={beam.color}
              transparent
              opacity={0.048}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>

          {/* Floating geometric nodes anchored along each vertical beam */}
          {beam.nodes.map((nodeY, rowIdx) => {
            const refIndex = nodeCounter++;
            return (
              <group
                key={rowIdx}
                ref={(el) => {
                  nodesRef.current[refIndex] = el;
                }}
                userData={{ baseY: nodeY }}
                position={[beam.x, nodeY, beam.z]}
                scale={beam.radius}
              >
                <mesh geometry={nodeGeo}>
                  <meshStandardMaterial
                    color="#0B1120"
                    emissive={beam.color}
                    emissiveIntensity={0.85}
                    roughness={0.25}
                    metalness={0.65}
                    transparent
                    opacity={0.68}
                  />
                </mesh>
                <lineSegments geometry={nodeEdges}>
                  <lineBasicMaterial color={beam.color} transparent opacity={0.95} />
                </lineSegments>
              </group>
            );
          })}
        </group>
      ))}

      {/* Rising cyan/violet beam sparks */}
      <points geometry={sparkGeo} material={sparkMat} />
    </group>
  );
}

export function TimelineCanvas() {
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
          camera={{ position: [0, 0, 7.6], fov: 46, near: 0.1, far: 35 }}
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
          <fog attach="fog" args={['#07090F', 8, 22]} />
          <ambientLight intensity={0.45} />
          <pointLight position={[-4, 2, 3]} intensity={4} color="#00F0FF" distance={15} decay={2} />
          <pointLight position={[4, -1, 3]} intensity={4} color="#7C3AED" distance={15} decay={2} />
          <NodeBeamNetwork
            pointerRef={pointerRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
