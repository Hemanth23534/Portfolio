import React, { useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment, Lightformer } from '@react-three/drei';
import { useLocation } from 'react-router-dom';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';
import { ObsidianPrismMesh } from './ObsidianPrismMesh';
import { ParticleField } from './ParticleField';
import { FloatingShards } from './FloatingShards';
import { getSceneConfig } from './sceneConfig';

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

export function ObsidianCanvas() {
  const { pathname } = useLocation();
  const config = getSceneConfig(pathname);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);

  useEffect(() => {
    setWebglReady(detectWebGL());

    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onChange = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onChange);

    const onPointerMove = (e) => {
      pointerRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerRef.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onChange);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  if (!webglReady) {
    return <WebGLFallback compact={pathname !== '/'} />;
  }

  return (
    <CanvasErrorBoundary fallback={<WebGLFallback compact={pathname !== '/'} />}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] touch-pan-y"
      >
        <Canvas
          dpr={[1, 1.35]}
          camera={{ position: [0, 0, 7.4], fov: 42, near: 0.1, far: 45 }}
          style={{ touchAction: 'pan-y', pointerEvents: 'none' }}
          gl={{
            antialias: true,
            alpha: true,
            powerPreference: 'high-performance',
          }}
          onCreated={({ gl }) => {
            const canvas = gl.domElement;
            const handleContextLost = (e) => {
              e.preventDefault();
              setWebglReady(false);
            };
            canvas.addEventListener('webglcontextlost', handleContextLost, false);
          }}
        >
          <fog attach="fog" args={['#07090F', 10, 26]} />

          {/* Studio lighting rig without external network HDR dependencies */}
          <ambientLight intensity={0.35} />
          <directionalLight position={[6, 6, 5]} intensity={1.8} color="#E2F8FF" />
          <directionalLight position={[-6, -3, 3]} intensity={1.2} color="#8B5CF6" />
          <pointLight position={[3, 2, 4]} intensity={5.5} color="#00F0FF" distance={14} decay={2} />
          <pointLight position={[-4, -2, -2]} intensity={4.5} color="#7C3AED" distance={14} decay={2} />

          <Environment resolution={256} frames={1}>
            <Lightformer
              form="rect"
              intensity={3.4}
              color="#00F0FF"
              position={[6, 3, 2]}
              rotation={[0, -Math.PI / 2.2, 0]}
              scale={[8, 4, 1]}
            />
            <Lightformer
              form="rect"
              intensity={3.2}
              color="#7C3AED"
              position={[-6, -2, 3]}
              rotation={[0, Math.PI / 2.2, 0]}
              scale={[8, 5, 1]}
            />
            <Lightformer
              form="ring"
              intensity={2.1}
              color="#F8FAFC"
              position={[0, 7, 0]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={10}
            />
          </Environment>

          <ObsidianPrismMesh
            config={config}
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
          />
          <FloatingShards
            opacity={config.shardOpacity}
            reducedMotion={reducedMotion}
          />
          <ParticleField count={380} reducedMotion={reducedMotion} />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
