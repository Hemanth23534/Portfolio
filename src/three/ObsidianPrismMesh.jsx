import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Float } from '@react-three/drei';
import * as THREE from 'three';

const _targetPos = new THREE.Vector3();
const _targetScale = new THREE.Vector3();
const _targetColor = new THREE.Color();

export function ObsidianPrismMesh({ config, pointerRef, reducedMotion = false }) {
  const rootRef = useRef(null);
  const outerCrystalRef = useRef(null);
  const innerCoreRef = useRef(null);
  const ringARef = useRef(null);
  const ringBRef = useRef(null);
  const coreLightRef = useRef(null);
  const edgeMatRef = useRef(null);
  const ringAMatRef = useRef(null);
  const ringBMatRef = useRef(null);
  const { size, camera } = useThree();

  const isCompact = size.width < 1024;

  const { outerGeo, outerEdges, innerGeo, innerEdges, ringAGeo, ringBGeo } = useMemo(() => {
    // Elongated diamond-like obsidian prism silhouette
    const oGeo = new THREE.OctahedronGeometry(1.42, 0);
    oGeo.scale(0.92, 1.32, 0.92);
    const oEdges = new THREE.EdgesGeometry(oGeo);

    const iGeo = new THREE.OctahedronGeometry(0.68, 0);
    iGeo.scale(0.95, 1.28, 0.95);
    const iEdges = new THREE.EdgesGeometry(iGeo);

    const rA = new THREE.TorusGeometry(2.15, 0.016, 16, 128);
    const rB = new THREE.TorusGeometry(2.58, 0.011, 16, 128);

    return {
      outerGeo: oGeo,
      outerEdges: oEdges,
      innerGeo: iGeo,
      innerEdges: iEdges,
      ringAGeo: rA,
      ringBGeo: rB,
    };
  }, []);

  useEffect(() => {
    return () => {
      outerGeo.dispose();
      outerEdges.dispose();
      innerGeo.dispose();
      innerEdges.dispose();
      ringAGeo.dispose();
      ringBGeo.dispose();
    };
  }, [outerGeo, outerEdges, innerGeo, innerEdges, ringAGeo, ringBGeo]);

  useFrame((state, delta) => {
    const d = Math.min(delta, 0.05);
    const lerpSpeed = reducedMotion ? 1 : Math.min(1, d * 3.6);

    const pos = isCompact ? config.mobilePosition : config.position;
    const scaleVal = isCompact ? config.mobileScale : config.scale;

    _targetPos.set(pos[0], pos[1], pos[2]);
    _targetScale.set(scaleVal, scaleVal, scaleVal);
    _targetColor.set(config.coreColor);

    if (rootRef.current) {
      rootRef.current.position.lerp(_targetPos, lerpSpeed);
      rootRef.current.scale.lerp(_targetScale, lerpSpeed);

      if (!reducedMotion) {
        const px = pointerRef.current.x;
        const py = pointerRef.current.y;
        rootRef.current.rotation.y = THREE.MathUtils.lerp(
          rootRef.current.rotation.y,
          px * 0.42,
          Math.min(1, d * 2.8)
        );
        rootRef.current.rotation.x = THREE.MathUtils.lerp(
          rootRef.current.rotation.x,
          -py * 0.28,
          Math.min(1, d * 2.8)
        );
      }
    }

    camera.position.z = THREE.MathUtils.lerp(
      camera.position.z,
      isCompact ? config.cameraZ + 0.9 : config.cameraZ,
      lerpSpeed * 0.7
    );

    if (coreLightRef.current) {
      coreLightRef.current.color.lerp(_targetColor, lerpSpeed);
      if (!reducedMotion) {
        coreLightRef.current.intensity =
          4.2 + Math.sin(state.clock.elapsedTime * 2.2) * 0.9;
      }
    }

    if (edgeMatRef.current) {
      edgeMatRef.current.opacity = THREE.MathUtils.lerp(
        edgeMatRef.current.opacity,
        config.ringOpacity * 1.15,
        lerpSpeed
      );
    }

    if (ringAMatRef.current) {
      ringAMatRef.current.opacity = THREE.MathUtils.lerp(
        ringAMatRef.current.opacity,
        config.ringOpacity,
        lerpSpeed
      );
    }

    if (ringBMatRef.current) {
      ringBMatRef.current.opacity = THREE.MathUtils.lerp(
        ringBMatRef.current.opacity,
        config.ringOpacity * 0.85,
        lerpSpeed
      );
    }

    if (!reducedMotion) {
      if (outerCrystalRef.current) {
        outerCrystalRef.current.rotation.y += d * config.spinSpeed;
        outerCrystalRef.current.rotation.z += d * config.spinSpeed * 0.18;
      }
      if (innerCoreRef.current) {
        innerCoreRef.current.rotation.y -= d * (config.spinSpeed * 1.8);
        innerCoreRef.current.rotation.x += d * (config.spinSpeed * 0.9);
      }
      if (ringARef.current) {
        ringARef.current.rotation.z += d * 0.26;
      }
      if (ringBRef.current) {
        ringBRef.current.rotation.z -= d * 0.19;
      }
    }
  });

  return (
    <group ref={rootRef} position={config.position}>
      <Float
        speed={reducedMotion ? 0 : 1.7}
        rotationIntensity={reducedMotion ? 0 : 0.16}
        floatIntensity={reducedMotion ? 0 : 0.35}
      >
        {/* Outer glossy obsidian faceted crystal */}
        <group ref={outerCrystalRef}>
          <mesh geometry={outerGeo}>
            <meshPhysicalMaterial
              color="#0A0F1D"
              metalness={0.86}
              roughness={0.12}
              clearcoat={1}
              clearcoatRoughness={0.08}
              iridescence={0.92}
              iridescenceIOR={1.6}
              iridescenceThicknessRange={[180, 560]}
              transparent
              opacity={0.78}
              envMapIntensity={1.8}
            />
          </mesh>
          <lineSegments geometry={outerEdges}>
            <lineBasicMaterial
              ref={edgeMatRef}
              color="#38F6FF"
              transparent
              opacity={0.92}
            />
          </lineSegments>
        </group>

        {/* Counter-rotating glowing neon violet inner prism */}
        <group ref={innerCoreRef}>
          <mesh geometry={innerGeo}>
            <meshStandardMaterial
              color="#321870"
              emissive="#8B5CF6"
              emissiveIntensity={2.4}
              roughness={0.18}
              metalness={0.35}
              transparent
              opacity={0.88}
            />
          </mesh>
          <lineSegments geometry={innerEdges}>
            <lineBasicMaterial color="#7CF7FF" transparent opacity={1} />
          </lineSegments>
        </group>

        {/* Inner spark light */}
        <pointLight
          ref={coreLightRef}
          color={config.coreColor}
          intensity={4.5}
          distance={7}
          decay={2}
        />

        {/* Orbital Ring A — Electric Cyan */}
        <group ref={ringARef} rotation={[1.18, 0.32, 0.1]}>
          <mesh geometry={ringAGeo}>
            <meshBasicMaterial
              ref={ringAMatRef}
              color="#00F0FF"
              transparent
              opacity={0.62}
            />
          </mesh>
          <mesh position={[2.15, 0, 0]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshBasicMaterial color="#00F0FF" />
          </mesh>
          <mesh position={[-2.15, 0, 0]}>
            <octahedronGeometry args={[0.055, 0]} />
            <meshBasicMaterial color="#E0FCFF" />
          </mesh>
        </group>

        {/* Orbital Ring B — Neon Violet */}
        <group ref={ringBRef} rotation={[-0.92, 0.68, 0.45]}>
          <mesh geometry={ringBGeo}>
            <meshBasicMaterial
              ref={ringBMatRef}
              color="#7C3AED"
              transparent
              opacity={0.56}
            />
          </mesh>
          <mesh position={[0, 2.58, 0]}>
            <octahedronGeometry args={[0.075, 0]} />
            <meshBasicMaterial color="#A78BFA" />
          </mesh>
        </group>
      </Float>
    </group>
  );
}
