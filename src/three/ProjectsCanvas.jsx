import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import * as THREE from 'three';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';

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

/**
 * Generates a razor-sharp holographic front/back face texture for each monolith
 * directly on an offscreen canvas so text stays true-3D with zero external downloads.
 */
function createMonolithTexture(project) {
  const width = 512;
  const height = 768;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  const isViolet = project.accent === 'violet';
  const primary = isViolet ? '#A78BFA' : '#00F0FF';
  const secondary = isViolet ? '#00F0FF' : '#7C3AED';
  const bgTop = isViolet ? 'rgba(26, 14, 58, 0.90)' : 'rgba(6, 28, 42, 0.90)';
  const bgBottom = 'rgba(7, 9, 15, 0.94)';

  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, bgTop);
  grad.addColorStop(1, bgBottom);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Subtle holographic scanlines
  ctx.fillStyle = isViolet ? 'rgba(167, 139, 250, 0.05)' : 'rgba(0, 240, 255, 0.05)';
  for (let y = 0; y < height; y += 10) {
    ctx.fillRect(0, y, width, 2);
  }

  // Soft internal corner glow
  const glow = ctx.createRadialGradient(width * 0.5, height * 0.38, 12, width * 0.5, height * 0.38, 250);
  glow.addColorStop(0, isViolet ? 'rgba(124, 58, 237, 0.42)' : 'rgba(0, 240, 255, 0.34)');
  glow.addColorStop(1, 'rgba(7, 9, 15, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, width, height);

  // Crisp glowing outer frame
  ctx.strokeStyle = primary;
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 20, width - 40, height - 40);

  // Inner corner ticks
  ctx.strokeStyle = secondary;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, width - 72, height - 72);

  // Index number
  ctx.fillStyle = primary;
  ctx.font = '700 108px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(project.indexLabel, width / 2, 205);

  // Divider bar
  const barGrad = ctx.createLinearGradient(110, 0, width - 110, 0);
  barGrad.addColorStop(0, 'rgba(0,240,255,0)');
  barGrad.addColorStop(0.5, primary);
  barGrad.addColorStop(1, 'rgba(124,58,237,0)');
  ctx.fillStyle = barGrad;
  ctx.fillRect(110, 245, width - 220, 4);

  // Holographic prism diamond emblem
  ctx.save();
  ctx.translate(width / 2, 360);
  ctx.rotate(Math.PI / 4);
  ctx.strokeStyle = primary;
  ctx.lineWidth = 4;
  ctx.strokeRect(-42, -42, 84, 84);
  ctx.fillStyle = isViolet ? 'rgba(124, 58, 237, 0.25)' : 'rgba(0, 240, 255, 0.22)';
  ctx.fillRect(-42, -42, 84, 84);
  ctx.restore();

  // Project Short Title
  ctx.fillStyle = '#F8FAFC';
  ctx.font = '700 44px "Space Grotesk", "Inter", system-ui, sans-serif';
  ctx.fillText(project.shortTitle, width / 2, 520);

  // Category tag
  ctx.fillStyle = primary;
  ctx.font = '500 22px "JetBrains Mono", monospace';
  ctx.fillText(project.category.toUpperCase(), width / 2, 578);

  // Action hint
  ctx.fillStyle = 'rgba(226, 232, 240, 0.72)';
  ctx.font = '500 18px "JetBrains Mono", monospace';
  ctx.fillText('CLICK TO INSPECT ↓', width / 2, 680);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

function MonolithItem({
  project,
  index,
  total,
  radius,
  isHovered,
  isActive,
  onHoverChange,
  onSelect,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const angle = (index / total) * Math.PI * 2;
  const x = Math.sin(angle) * radius;
  const z = Math.cos(angle) * radius;

  const isViolet = project.accent === 'violet';
  const accentColor = isViolet ? '#A78BFA' : '#00F0FF';

  const { slabGeo, slabEdges, planeGeo, texture } = useMemo(() => {
    const sGeo = new THREE.BoxGeometry(1.52, 2.28, 0.16);
    const sEdges = new THREE.EdgesGeometry(sGeo);
    const pGeo = new THREE.PlaneGeometry(1.4, 2.12);
    const tex = createMonolithTexture(project);
    return { slabGeo: sGeo, slabEdges: sEdges, planeGeo: pGeo, texture: tex };
  }, [project]);

  useEffect(() => {
    return () => {
      slabGeo.dispose();
      slabEdges.dispose();
      planeGeo.dispose();
      texture.dispose();
    };
  }, [slabGeo, slabEdges, planeGeo, texture]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const targetScale = isHovered ? 1.13 : isActive ? 1.09 : 1.0;
    const hoverY = isHovered || isActive ? 0.24 : 0;
    const bob = reducedMotion ? 0 : Math.sin(t * 1.15 + index * 1.55) * 0.11;

    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      hoverY + bob,
      Math.min(1, d * 6)
    );
    const currentScale = groupRef.current.scale.x;
    const nextScale = THREE.MathUtils.lerp(currentScale, targetScale, Math.min(1, d * 7));
    groupRef.current.scale.setScalar(nextScale);
  });

  return (
    <group
      ref={groupRef}
      position={[x, 0, z]}
      rotation={[0, angle, 0]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHoverChange(project.id);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        onHoverChange(null);
      }}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(project.id);
      }}
    >
      {/* Translucent holographic glass slab */}
      <mesh geometry={slabGeo}>
        <meshPhysicalMaterial
          color={isViolet ? '#2A1658' : '#082E3B'}
          metalness={0.28}
          roughness={0.12}
          clearcoat={1}
          clearcoatRoughness={0.08}
          iridescence={0.95}
          iridescenceIOR={1.5}
          transparent
          opacity={isHovered || isActive ? 0.78 : 0.56}
          emissive={accentColor}
          emissiveIntensity={isHovered || isActive ? 0.45 : 0.16}
          envMapIntensity={2.0}
        />
      </mesh>

      {/* Glowing wireframe edge border */}
      <lineSegments geometry={slabEdges}>
        <lineBasicMaterial
          color={accentColor}
          transparent
          opacity={isHovered || isActive ? 1.0 : 0.78}
        />
      </lineSegments>

      {/* Front holographic project readout */}
      <mesh geometry={planeGeo} position={[0, 0, 0.084]}>
        <meshBasicMaterial map={texture} transparent opacity={0.96} />
      </mesh>

      {/* Back holographic project readout so orbiting monoliths always read cleanly */}
      <mesh geometry={planeGeo} position={[0, 0, -0.084]} rotation={[0, Math.PI, 0]}>
        <meshBasicMaterial map={texture} transparent opacity={0.88} />
      </mesh>

      {/* Subtle base glow bar under each monolith */}
      <mesh position={[0, -1.28, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <ringGeometry args={[0.35, 0.52, 32]} />
        <meshBasicMaterial
          color={accentColor}
          transparent
          opacity={isHovered || isActive ? 0.75 : 0.25}
          side={THREE.DoubleSide}
        />
      </mesh>
    </group>
  );
}

function MonolithRing({
  projects,
  hoveredId,
  activeId,
  onHoverChange,
  onSelect,
  isMobile,
  reducedMotion,
}) {
  const ringRef = useRef(null);
  const segs = isMobile ? 64 : 128;
  const trackGeo = useMemo(() => new THREE.TorusGeometry(2.78, 0.014, 10, segs), [segs]);
  const outerTrackGeo = useMemo(() => new THREE.TorusGeometry(3.25, 0.008, 10, segs), [segs]);

  useEffect(() => {
    return () => {
      trackGeo.dispose();
      outerTrackGeo.dispose();
    };
  }, [trackGeo, outerTrackGeo]);

  useFrame((_, delta) => {
    if (!ringRef.current || reducedMotion) return;
    const d = Math.min(delta, 0.05);
    // Slow down gently on hover so clicking a monolith feels effortless
    const speed = hoveredId ? 0.05 : 0.22;
    ringRef.current.rotation.y += d * speed;
  });

  return (
    <group rotation={[0.14, 0, 0]}>
      {/* Orbital base energy tracks */}
      <mesh geometry={trackGeo} position={[0, -1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#00F0FF" transparent opacity={0.34} />
      </mesh>
      <mesh geometry={outerTrackGeo} position={[0, -1.3, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <meshBasicMaterial color="#7C3AED" transparent opacity={0.28} />
      </mesh>

      {/* Slowly orbiting 4-monolith ring */}
      <group ref={ringRef}>
        {projects.map((project, idx) => (
          <MonolithItem
            key={project.id}
            project={project}
            index={idx}
            total={projects.length}
            radius={2.78}
            isHovered={hoveredId === project.id}
            isActive={activeId === project.id}
            onHoverChange={onHoverChange}
            onSelect={onSelect}
            reducedMotion={reducedMotion}
          />
        ))}
      </group>
    </group>
  );
}

export function ProjectsCanvas({ projects, activeId, onSelectProject }) {
  const [hoveredId, setHoveredId] = useState(null);
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  );

  useEffect(() => {
    setWebglReady(detectWebGL());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);
    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener?.('change', onChange);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  useEffect(() => {
    document.body.style.cursor = hoveredId ? 'pointer' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hoveredId]);

  const activeLabel = useMemo(() => {
    const target = projects.find((p) => p.id === (hoveredId ?? activeId));
    return target ? `${target.indexLabel} · ${target.shortName}` : 'Click any orbiting monolith to jump to its card';
  }, [projects, hoveredId, activeId]);

  return (
    <div className="relative overflow-hidden rounded-3xl border border-white/10 bg-[#07090F]/65 shadow-[0_24px_80px_-24px_rgba(0,0,0,0.88)] backdrop-blur-xl">
      {/* Ambient top hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-12 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#00F0FF]/60 to-transparent"
      />

      {/* Interactive 3D Ring Viewport */}
      <div className="relative h-[300px] w-full touch-pan-y sm:h-[360px]">
        {webglReady ? (
          <CanvasErrorBoundary
            fallback={
              <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#00F0FF]/10 via-[#07090F] to-[#7C3AED]/15 text-sm text-slate-300">
                Interactive 3D showcase unavailable — select a project below.
              </div>
            }
          >
            <Canvas
              dpr={isMobile ? [1, 1.2] : [1, 1.5]}
              camera={{ position: [0, 0.72, 6.75], fov: 44, near: 0.1, far: 30 }}
              style={{ touchAction: 'pan-y' }}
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
              <ambientLight intensity={0.55} />
              <directionalLight position={[5, 6, 5]} intensity={1.8} color="#E6FAFF" />
              <pointLight position={[-4, 2, 4]} intensity={5} color="#00F0FF" distance={16} decay={2} />
              <pointLight position={[4, -1, 3]} intensity={5} color="#7C3AED" distance={16} decay={2} />

              <Environment resolution={isMobile ? 128 : 256} frames={1}>
                <Lightformer
                  form="rect"
                  intensity={3.4}
                  color="#00F0FF"
                  position={[-6, 3, 2]}
                  rotation={[0, Math.PI / 2, 0]}
                  scale={[8, 4, 1]}
                />
                <Lightformer
                  form="rect"
                  intensity={3.2}
                  color="#7C3AED"
                  position={[6, -2, 2]}
                  rotation={[0, -Math.PI / 2, 0]}
                  scale={[8, 4, 1]}
                />
              </Environment>

              <MonolithRing
                projects={projects}
                hoveredId={hoveredId}
                activeId={activeId}
                onHoverChange={setHoveredId}
                onSelect={onSelectProject}
                isMobile={isMobile}
                reducedMotion={reducedMotion}
              />
            </Canvas>
          </CanvasErrorBoundary>
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-[#00F0FF]/10 via-[#07090F] to-[#7C3AED]/15 font-mono text-xs text-slate-300">
            Select a project monolith below to jump straight to its card
          </div>
        )}

        {/* Top-left subtle HUD indicator */}
        <div className="pointer-events-none absolute left-4 top-4 inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#07090F]/72 px-3 py-1 backdrop-blur-md">
          <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF] shadow-[0_0_8px_#00F0FF]" />
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-slate-300">
            Interactive 3D Monolith Ring
          </span>
        </div>

        {/* Dynamic hover/selection readout pill */}
        <div className="pointer-events-none absolute bottom-3.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full border border-white/10 bg-[#07090F]/78 px-4 py-1 font-mono text-[11px] text-slate-200 backdrop-blur-md">
          {activeLabel}
        </div>
      </div>

      {/* Accessible direct-jump selector strip synced with the 3D monoliths */}
      <div className="grid grid-cols-2 border-t border-white/10 bg-white/[0.02] sm:grid-cols-4">
        {projects.map((project) => {
          const isSelected = activeId === project.id || hoveredId === project.id;
          const isViolet = project.accent === 'violet';

          return (
            <button
              key={project.id}
              type="button"
              onMouseEnter={() => setHoveredId(project.id)}
              onMouseLeave={() => setHoveredId(null)}
              onClick={() => onSelectProject(project.id)}
              className={`group flex items-center justify-center gap-2.5 border-r border-white/[0.06] px-3 py-3 text-left font-mono text-[11px] transition-all last:border-r-0 ${
                isSelected
                  ? isViolet
                    ? 'bg-[#7C3AED]/18 text-white'
                    : 'bg-[#00F0FF]/14 text-white'
                  : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-100'
              }`}
            >
              <span
                className={`font-semibold ${
                  isViolet ? 'text-[#C4A6FF]' : 'text-[#00F0FF]'
                }`}
              >
                {project.indexLabel}
              </span>
              <span className="truncate">{project.shortName}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
