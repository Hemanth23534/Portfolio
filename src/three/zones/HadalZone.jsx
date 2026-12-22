import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ABYSS_ENV_GLSL } from '../shaders/abyssEnv.glsl';

export function HadalZone({
  sharedUniforms,
  weightRef,
  pointerWorldRef,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const eyeGroupRef = useRef(null);
  const eyeMatRef = useRef(null);
  const upperLidRef = useRef(null);
  const lowerLidRef = useRef(null);
  const photophoreRefs = useRef([]);

  const openAmountRef = useRef(0);
  const blinkTimerRef = useRef(4.0);
  const blinkStateRef = useRef(0);

  const { eyeGeo, eyeMat, lidGeo, photophoreGeo, photophoreRows } = useMemo(() => {
    const eGeo = new THREE.SphereGeometry(2.35, 42, 42);
    const eMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        ...sharedUniforms,
        uOpacity: { value: 0 },
        uPupilWidth: { value: 0.24 },
      },
      vertexShader: /* glsl */ `
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;
        void main() {
          vUv = uv;
          vNormal = normalize(mat3(modelMatrix) * normal);
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }
      `,
      fragmentShader: /* glsl */ `
        ${ABYSS_ENV_GLSL}
        uniform float uOpacity;
        uniform float uPupilWidth;
        varying vec2 vUv;
        varying vec3 vNormal;
        varying vec3 vWorldPos;

        void main() {
          // Focus iris directly on front (+Z) hemisphere
          vec2 p = vNormal.xy * 1.15;
          float r = length(p);
          float angle = atan(p.y, p.x);

          // Organic amber iris with fibrous striations
          float fibers = 0.5 + 0.5 * sin(angle * 32.0 + sin(r * 16.0 + uTime * 0.5) * 1.8);
          float outerIris = smoothstep(0.95, 0.52, r);
          vec3 darkSclera = uThemeCanvas * 0.025;
          vec3 irisDeep = uThemePrimary;
          vec3 irisGold = uThemeSecondary;
          vec3 irisColor = mix(irisDeep, irisGold, fibers * 0.72 + (1.0 - r) * 0.28);

          // Glowing inner ring around pupil
          float innerGlow = exp(-pow(r - 0.34, 2.0) * 60.0);
          irisColor += uThemePrimary * innerGlow * 0.55;

          // Vertical slit pupil that narrows when cursor torch shines on the eye
          float slitX = abs(p.x) / max(0.055, uPupilWidth * (1.0 - pow(p.y / 0.56, 2.0) * 0.78));
          float slitY = smoothstep(0.58, 0.44, abs(p.y));
          float pupil = (1.0 - smoothstep(0.75, 1.0, slitX)) * slitY;

          vec3 eyeCol = mix(darkSclera, irisColor, outerIris);
          eyeCol = mix(eyeCol, uThemeCanvas * 0.005, pupil);

          // Soft specular glint
          float glint = exp(-pow(length(p - vec2(-0.22, 0.28)), 2.0) * 48.0);
          eyeCol += uThemePrimary * glint * 0.5;

          float alpha = smoothstep(1.08, 0.55, r) * smoothstep(-0.88, -0.35, p.y) * smoothstep(0.95, 0.42, p.y) * uOpacity * 0.82;
          gl_FragColor = vec4(eyeCol, alpha);
        }
      `,
    });

    const lGeo = new THREE.PlaneGeometry(6.8, 3.2);
    const phGeo = new THREE.SphereGeometry(0.068, 8, 8);

    // Rows of matrix-green photophores flanking left and right
    const rows = [];
    for (let r = 0; r < 3; r++) {
      for (let i = 0; i < 6; i++) {
        rows.push({
          x: -5.8 + i * 0.55,
          y: -1.6 + r * 1.65 + Math.sin(i * 0.8) * 0.22,
          z: -3.2 - r * 0.6,
          delay: i * 0.4 + r * 0.65,
        });
        rows.push({
          x: 3.1 + i * 0.55,
          y: -1.5 + r * 1.65 + Math.cos(i * 0.8) * 0.22,
          z: -3.2 - r * 0.6,
          delay: i * 0.35 + r * 0.8 + 1.0,
        });
      }
    }

    return {
      eyeGeo: eGeo,
      eyeMat: eMat,
      lidGeo: lGeo,
      photophoreGeo: phGeo,
      photophoreRows: rows,
    };
  }, [sharedUniforms]);

  useEffect(() => {
    eyeMatRef.current = eyeMat;
    return () => {
      eyeGeo.dispose();
      eyeMat.dispose();
      lidGeo.dispose();
      photophoreGeo.dispose();
    };
  }, [eyeGeo, eyeMat, lidGeo, photophoreGeo]);

  useFrame((state, delta) => {
    const w = weightRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = w > 0.01;

    if (w <= 0.01) {
      // Reset slowly so eye opens dramatically when entering /contact
      openAmountRef.current = Math.max(0, openAmountRef.current - delta * 1.2);
      return;
    }

    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    // Smoothly open eye as zone fades in
    openAmountRef.current = THREE.MathUtils.lerp(
      openAmountRef.current,
      1.0,
      Math.min(1, d * 1.15)
    );

    // Periodic organic blink
    let blinkFactor = 0;
    if (!reducedMotion) {
      blinkTimerRef.current -= d;
      if (blinkTimerRef.current <= 0) {
        blinkStateRef.current = 1;
        blinkTimerRef.current = 4.6 + Math.sin(t) * 1.4;
      }
      if (blinkStateRef.current > 0) {
        blinkStateRef.current = Math.max(0, blinkStateRef.current - d * 3.8);
        blinkFactor = Math.sin(blinkStateRef.current * Math.PI);
      }
    }

    const lidOpen = Math.max(0, openAmountRef.current * (1 - blinkFactor));
    if (upperLidRef.current && lowerLidRef.current) {
      upperLidRef.current.position.y = 1.6 + lidOpen * 2.8;
      lowerLidRef.current.position.y = -1.6 - lidOpen * 2.8;
    }

    // Track cursor & narrow slit pupil when cursor torch shines near eye
    if (upperLidRef.current?.material?.color) {
      upperLidRef.current.material.color.copy(sharedUniforms.uThemeCanvas.value);
      lowerLidRef.current.material.color.copy(sharedUniforms.uThemeCanvas.value);
    }

    const cursor = pointerWorldRef.current;
    if (eyeGroupRef.current && !reducedMotion) {
      eyeGroupRef.current.rotation.y = THREE.MathUtils.lerp(
        eyeGroupRef.current.rotation.y,
        THREE.MathUtils.clamp(cursor.x * 0.14, -0.45, 0.45),
        Math.min(1, d * 3.2)
      );
      eyeGroupRef.current.rotation.x = THREE.MathUtils.lerp(
        eyeGroupRef.current.rotation.x,
        THREE.MathUtils.clamp(-cursor.y * 0.12, -0.32, 0.32),
        Math.min(1, d * 3.2)
      );
    }

    if (eyeMatRef.current) {
      eyeMatRef.current.uniforms.uOpacity.value = w * openAmountRef.current;
      const distToEye = Math.hypot(cursor.x - 0.8, cursor.y - 0.4);
      const torchNarrow = THREE.MathUtils.clamp(distToEye / 4.2, 0.0, 1.0);
      const targetPupil = THREE.MathUtils.lerp(0.065, 0.25, torchNarrow);
      eyeMatRef.current.uniforms.uPupilWidth.value = THREE.MathUtils.lerp(
        eyeMatRef.current.uniforms.uPupilWidth.value,
        targetPupil,
        Math.min(1, d * 4.5)
      );
    }

    // Green photophore rows waking up in waves
    photophoreRefs.current.forEach((el, idx) => {
      if (!el) return;
      const ph = photophoreRows[idx];
      const wave = 0.35 + 0.65 * Math.pow(0.5 + 0.5 * Math.sin(t * 1.6 - ph.delay), 2);
      el.material.opacity = w * wave * 0.78;
      el.material.color.copy(sharedUniforms.uThemePrimary.value);
      el.scale.setScalar(0.75 + wave * 0.55);
    });
  });

  return (
    <group ref={groupRef}>
      {/* Giant stylized abyssal creature eye framing upper-right sky without blocking form text */}
      <group ref={eyeGroupRef} position={[4.15, 2.2, -6.4]} scale={0.72}>
        <mesh geometry={eyeGeo} material={eyeMat} />

        {/* Dark curved eyelids sliding open smoothly */}
        <mesh ref={upperLidRef} geometry={lidGeo} position={[0, 1.6, 2.45]}>
          <meshBasicMaterial color={sharedUniforms.uThemeCanvas.value} transparent opacity={0.96} />
        </mesh>
        <mesh ref={lowerLidRef} geometry={lidGeo} position={[0, -1.6, 2.45]}>
          <meshBasicMaterial color={sharedUniforms.uThemeCanvas.value} transparent opacity={0.96} />
        </mesh>
      </group>

      {/* Rows of awakening cyan photophores */}
      {photophoreRows.map((ph, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            photophoreRefs.current[idx] = el;
          }}
          geometry={photophoreGeo}
          position={[ph.x, ph.y, ph.z]}
        >
          <meshBasicMaterial
            color={sharedUniforms.uThemePrimary.value}
            transparent
            opacity={0.65}
            blending={THREE.AdditiveBlending}
            depthWrite={false}
          />
        </mesh>
      ))}
    </group>
  );
}
