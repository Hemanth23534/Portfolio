import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useLocation } from 'react-router-dom';
import * as THREE from 'three';
import { getZoneByPath } from '../data/abyssZones';
import { abyssStore, useAbyssTelemetry } from './abyssStore';
import { hydrophoneAudio } from '../utils/hydrophoneAudio';
import { AbyssPostProcessing } from './AbyssPostProcessing';
import { CanvasErrorBoundary } from './CanvasErrorBoundary';
import { WebGLFallback } from './WebGLFallback';
import { SunlightZone } from './zones/SunlightZone';
import { TwilightZone } from './zones/TwilightZone';
import { MidnightZone } from './zones/MidnightZone';
import { AbyssalZone } from './zones/AbyssalZone';
import { HadalZone } from './zones/HadalZone';
import { useTheme } from '../context/ThemeContext';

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

const _bgColor = new THREE.Color();
const _targetBg = new THREE.Color();
const _targetFog = new THREE.Color();
const _raycaster = new THREE.Raycaster();
const _plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 2.8);
const _hit = new THREE.Vector3();

function AbyssSceneController({ pathname, pointerNdcRef, isMobile, reducedMotion, tokens, isLightTheme }) {
  const { scene, camera, gl } = useThree();
  const { lowQuality } = useAbyssTelemetry();
  const zone = getZoneByPath(pathname);
  const sceneCanvas = tokens.sceneCanvas || tokens.bgCanvas;

  const depthRef = useRef(zone.depthNormalized);
  const ambientRef = useRef(null);
  const pointerWorldRef = useRef(new THREE.Vector3(0, 0, -2.8));
  const sonarSeqSeenRef = useRef(abyssStore.getSnapshot().sonarSeq);
  const fpsAccRef = useRef({ frames: 0, time: 0 });

  // Per-zone smooth opacity weights
  const wSunlight = useRef(zone.id === 'sunlight' ? 1 : 0);
  const wTwilight = useRef(zone.id === 'twilight' ? 1 : 0);
  const wMidnight = useRef(zone.id === 'midnight' ? 1 : 0);
  const wAbyssal = useRef(zone.id === 'abyssal' ? 1 : 0);
  const wHadal = useRef(zone.id === 'hadal' ? 1 : 0);

  // Unified GLSL uniforms shared by all 5 zones (zero duplicate updates!)
  const sharedUniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFogColor: { value: new THREE.Color(sceneCanvas) },
      uFogDensity: { value: zone.fogDensity },
      uThemeCanvas: { value: new THREE.Color(sceneCanvas) },
      uThemePrimary: { value: new THREE.Color(tokens.accentPrimary) },
      uThemeSecondary: { value: new THREE.Color(tokens.accentSecondary) },
      uTorchPos: { value: new THREE.Vector3(0, 0, -2.8) },
      uTorchStrength: { value: zone.torchStrength },
      uSonarOrigin: { value: new THREE.Vector3(0, 0, -2.8) },
      uSonarAge: { value: 10 },
      uSonarActive: { value: 0 },
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    []
  );

  // Keep the 3D scene palette aligned with the active interface theme.
  useEffect(() => {
    _bgColor.set(sceneCanvas);
    scene.background = _bgColor.clone();
    scene.fog = new THREE.FogExp2(sceneCanvas, zone.fogDensity);
    sharedUniforms.uThemeCanvas.value.set(sceneCanvas);
    sharedUniforms.uThemePrimary.value.set(tokens.accentPrimary);
    sharedUniforms.uThemeSecondary.value.set(tokens.accentSecondary);
    sharedUniforms.uFogColor.value.set(sceneCanvas);
  }, [scene, sharedUniforms, sceneCanvas, tokens.accentPrimary, tokens.accentSecondary, zone.fogDensity]);

  useEffect(() => {
    gl.toneMappingExposure = isLightTheme ? 0.86 : 1;
  }, [gl, isLightTheme]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const lerpAmt = reducedMotion ? 1 : Math.min(1, d * 2.2);

    // Track rolling FPS & notify external store ~3x/second
    fpsAccRef.current.frames += 1;
    fpsAccRef.current.time += delta;
    if (fpsAccRef.current.time >= 0.35) {
      abyssStore.reportFps(fpsAccRef.current.frames / fpsAccRef.current.time);
      fpsAccRef.current.frames = 0;
      fpsAccRef.current.time = 0;
    }

    // Smoothly transition water color, fog density, depth, lighting & torch strength
    _targetBg.set(sceneCanvas);
    _targetFog.set(sceneCanvas);
    if (scene.background?.isColor) {
      scene.background.lerp(_targetBg, lerpAmt);
    }
    if (scene.fog) {
      scene.fog.color.lerp(_targetFog, lerpAmt);
      scene.fog.density = THREE.MathUtils.lerp(scene.fog.density, zone.fogDensity, lerpAmt);
    }
    if (ambientRef.current) {
      ambientRef.current.intensity = THREE.MathUtils.lerp(
        ambientRef.current.intensity,
        zone.ambientIntensity,
        lerpAmt
      );
    }

    depthRef.current = THREE.MathUtils.lerp(depthRef.current, zone.depthNormalized, lerpAmt);

    // Project mouse cursor onto world plane z = -2.8
    _raycaster.setFromCamera(pointerNdcRef.current, camera);
    if (_raycaster.ray.intersectPlane(_plane, _hit)) {
      pointerWorldRef.current.lerp(_hit, Math.min(1, d * 7.5));
    }

    // Update shared GLSL uniforms
    sharedUniforms.uTime.value = state.clock.elapsedTime;
    sharedUniforms.uFogColor.value.lerp(_targetFog, lerpAmt);
    sharedUniforms.uFogDensity.value = THREE.MathUtils.lerp(
      sharedUniforms.uFogDensity.value,
      zone.fogDensity,
      lerpAmt
    );
    sharedUniforms.uTorchPos.value.copy(pointerWorldRef.current);
    sharedUniforms.uTorchStrength.value = THREE.MathUtils.lerp(
      sharedUniforms.uTorchStrength.value,
      zone.torchStrength,
      lerpAmt
    );

    // Trigger expanding 3D sonar wave if a click happened on /projects
    const snap = abyssStore.getSnapshot();
    if (snap.sonarSeq !== sonarSeqSeenRef.current) {
      sonarSeqSeenRef.current = snap.sonarSeq;
      _raycaster.setFromCamera({ x: snap.sonarNdcX, y: snap.sonarNdcY }, camera);
      if (_raycaster.ray.intersectPlane(_plane, _hit)) {
        sharedUniforms.uSonarOrigin.value.copy(_hit);
      } else {
        sharedUniforms.uSonarOrigin.value.copy(pointerWorldRef.current);
      }
      sharedUniforms.uSonarAge.value = 0;
      sharedUniforms.uSonarActive.value = 1;
    }

    if (sharedUniforms.uSonarActive.value > 0) {
      sharedUniforms.uSonarAge.value += d;
      if (sharedUniforms.uSonarAge.value > 2.8) {
        sharedUniforms.uSonarActive.value = 0;
      }
    }

    // Cross-fade the 5 ocean zone weights smoothly
    const fade = reducedMotion ? 1 : Math.min(1, d * 2.4);
    wSunlight.current = THREE.MathUtils.lerp(wSunlight.current, zone.id === 'sunlight' ? 1 : 0, fade);
    wTwilight.current = THREE.MathUtils.lerp(wTwilight.current, zone.id === 'twilight' ? 1 : 0, fade);
    wMidnight.current = THREE.MathUtils.lerp(wMidnight.current, zone.id === 'midnight' ? 1 : 0, fade);
    wAbyssal.current = THREE.MathUtils.lerp(wAbyssal.current, zone.id === 'abyssal' ? 1 : 0, fade);
    wHadal.current = THREE.MathUtils.lerp(wHadal.current, zone.id === 'hadal' ? 1 : 0, fade);
  });

  return (
    <>
      <ambientLight ref={ambientRef} intensity={0.85} color={tokens.accentSecondary} />
      <directionalLight position={[4, 7, 5]} intensity={isLightTheme ? 0.75 : 1.05} color={tokens.accentPrimary} />
      <directionalLight position={[-5, -2, 3]} intensity={isLightTheme ? 0.28 : 0.45} color={tokens.accentSecondary} />

      <SunlightZone
        sharedUniforms={sharedUniforms}
        weightRef={wSunlight}
        isMobile={isMobile}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
      />
      <TwilightZone
        sharedUniforms={sharedUniforms}
        weightRef={wTwilight}
        pointerWorldRef={pointerWorldRef}
        isMobile={isMobile}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
      />
      <MidnightZone
        sharedUniforms={sharedUniforms}
        weightRef={wMidnight}
        pointerWorldRef={pointerWorldRef}
        isMobile={isMobile}
        reducedMotion={reducedMotion}
      />
      <AbyssalZone
        sharedUniforms={sharedUniforms}
        weightRef={wAbyssal}
        isMobile={isMobile}
        lowQuality={lowQuality}
        reducedMotion={reducedMotion}
      />
      <HadalZone
        sharedUniforms={sharedUniforms}
        weightRef={wHadal}
        pointerWorldRef={pointerWorldRef}
        reducedMotion={reducedMotion}
      />

      <AbyssPostProcessing depthRef={depthRef} reducedMotion={reducedMotion} isLightTheme={isLightTheme} />
    </>
  );
}

export function AbyssCanvas() {
  const { pathname } = useLocation();
  const { tokens, isLightTheme } = useTheme();
  const pointerNdcRef = useRef({ x: 0, y: 0 });
  const [webglReady, setWebglReady] = useState(true);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [isMobile, setIsMobile] = useState(
    () => (typeof window !== 'undefined' ? window.innerWidth < 768 : false)
  );

  // Sync generative Hydrophone ambience cutoff/drone on every route transition
  useEffect(() => {
    hydrophoneAudio.setZone(pathname);
  }, [pathname]);

  useEffect(() => {
    setWebglReady(detectWebGL());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const onMq = (e) => setReducedMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize, { passive: true });

    const onPointerMove = (e) => {
      pointerNdcRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointerNdcRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  // Clicking open canvas space on /projects fires the 3D sonar shell + DOM ring + sonar ping chime
  useEffect(() => {
    if (!pathname.startsWith('/projects')) return;
    const onClick = (e) => {
      const target = e.target;
      if (
        target?.closest?.(
          'a, button, input, textarea, select, [role="dialog"], [role="button"], nav, aside'
        )
      ) {
        return;
      }
      abyssStore.triggerSonar(e.clientX, e.clientY);
      hydrophoneAudio.playSonarPing();
    };
    window.addEventListener('click', onClick);
    return () => window.removeEventListener('click', onClick);
  }, [pathname]);

  if (!webglReady) {
    return <WebGLFallback compact={pathname !== '/'} />;
  }

  const maxDpr = typeof window !== 'undefined' ? Math.min(window.devicePixelRatio || 1, 2) : 1.5;

  return (
    <CanvasErrorBoundary fallback={<WebGLFallback compact={pathname !== '/'} />}>
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] touch-pan-y"
      >
        <Canvas
          dpr={isMobile ? [1, Math.min(maxDpr, 1.35)] : [1, maxDpr]}
          camera={{ position: [0, 0, 7.6], fov: 46, near: 0.1, far: 45 }}
          style={{ touchAction: 'pan-y', pointerEvents: 'none' }}
          gl={{
            antialias: !isMobile,
            alpha: false,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.0,
          }}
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
          <AbyssSceneController
            pathname={pathname}
            pointerNdcRef={pointerNdcRef}
            isMobile={isMobile}
            reducedMotion={reducedMotion}
            tokens={tokens}
            isLightTheme={isLightTheme}
          />
        </Canvas>
      </div>
    </CanvasErrorBoundary>
  );
}
