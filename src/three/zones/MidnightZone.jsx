import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ABYSS_ENV_GLSL } from '../shaders/abyssEnv.glsl';

const JELLIES = [
  { x: -6.1, y: 1.85, z: -2.8, scale: 0.72, speed: 1.45, phase: 0.0 },
  { x: 6.0, y: 2.35, z: -3.2, scale: 0.86, speed: 1.2, phase: 1.8 },
  { x: -5.4, y: -2.35, z: -3.9, scale: 0.62, speed: 1.6, phase: 3.1 },
  { x: 5.5, y: -2.05, z: -3.1, scale: 0.7, speed: 1.32, phase: 4.4 },
  { x: 2.4, y: 3.2, z: -5.8, scale: 0.74, speed: 1.15, phase: 5.2 },
];

export function MidnightZone({
  sharedUniforms,
  weightRef,
  pointerWorldRef,
  isMobile,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const jellyRefs = useRef([]);
  const torchConeRef = useRef(null);
  const torchMatRef = useRef(null);
  const sonarShellRef = useRef(null);
  const sonarMatRef = useRef(null);

  const { bellGeo, tentacleGeo, sonarGeo, torchGeo, bellMaterials } = useMemo(() => {
    const bGeo = new THREE.SphereGeometry(0.68, isMobile ? 16 : 26, isMobile ? 12 : 18, 0, Math.PI * 2, 0, Math.PI * 0.56);
    const tGeo = new THREE.CylinderGeometry(0.015, 0.004, 1.85, 5, 10);
    tGeo.translate(0, -0.92, 0);

    const sGeo = new THREE.SphereGeometry(1, 24, 18);
    const cGeo = new THREE.ConeGeometry(2.7, 8.5, 24, 1, true);
    cGeo.rotateX(Math.PI / 2);

    const bMats = JELLIES.map(
      (j) =>
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            ...sharedUniforms,
            uColorA: { value: sharedUniforms.uThemePrimary.value },
            uColorB: { value: sharedUniforms.uThemeSecondary.value },
            uPhase: { value: j.phase },
            uOpacity: { value: 0 },
          },
          vertexShader: /* glsl */ `
            ${ABYSS_ENV_GLSL}
            uniform float uPhase;
            varying vec3 vNormalW;
            varying vec3 vWorldPos;
            varying float vViewDist;
            varying float vY;
            void main() {
              vec3 pos = position;
              float pulse = sin(uTime * 1.9 + uPhase) * 0.14;
              float rimFactor = 1.0 - clamp(pos.y / 0.68, 0.0, 1.0);
              pos.xz *= 1.0 + pulse * rimFactor;
              pos.y *= 1.0 - pulse * 0.45;
              vY = pos.y;
              vNormalW = normalize(mat3(modelMatrix) * normal);
              vec4 wp = modelMatrix * vec4(pos, 1.0);
              vWorldPos = wp.xyz;
              vec4 mv = viewMatrix * wp;
              vViewDist = -mv.z;
              gl_Position = projectionMatrix * mv;
            }
          `,
          fragmentShader: /* glsl */ `
            ${ABYSS_ENV_GLSL}
            uniform vec3 uColorA;
            uniform vec3 uColorB;
            uniform float uOpacity;
            varying vec3 vNormalW;
            varying vec3 vWorldPos;
            varying float vViewDist;
            varying float vY;
            void main() {
              vec3 viewDir = normalize(cameraPosition - vWorldPos);
              float fresnel = pow(1.0 - abs(dot(vNormalW, viewDir)), 2.2);
              float torch = abyssTorchFactor(vWorldPos);
              float sonar = abyssSonarWave(vWorldPos);
              vec3 col = mix(uColorA, uColorB, clamp(1.0 - vY * 1.2, 0.0, 1.0));
              col *= 0.25 + fresnel * 1.2 + torch * 1.15 + sonar * 1.4;
              float alpha = clamp((0.18 + fresnel * 0.62 + torch * 0.35 + sonar * 0.45) * uOpacity, 0.0, 0.92);
              gl_FragColor = vec4(col, alpha);
            }
          `,
        })
    );

    return { bellGeo: bGeo, tentacleGeo: tGeo, sonarGeo: sGeo, torchGeo: cGeo, bellMaterials: bMats };
  }, [sharedUniforms, isMobile]);

  useEffect(() => {
    return () => {
      bellGeo.dispose();
      tentacleGeo.dispose();
      sonarGeo.dispose();
      torchGeo.dispose();
      bellMaterials.forEach((m) => m.dispose());
    };
  }, [bellGeo, tentacleGeo, sonarGeo, torchGeo, bellMaterials]);

  useFrame((state, delta) => {
    const w = weightRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = w > 0.01;
    if (w <= 0.01) return;

    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    bellMaterials.forEach((m) => {
      m.uniforms.uOpacity.value = w;
    });
    jellyRefs.current.forEach((jelly, idx) => {
      jelly?.traverse((child) => {
        if (child.isMesh && child.material?.color) {
          child.material.color.copy(idx % 2 === 0 ? sharedUniforms.uThemePrimary.value : sharedUniforms.uThemeSecondary.value);
        }
      });
    });

    // Volumetric cursor torch cone
    if (torchConeRef.current && torchMatRef.current) {
      const target = pointerWorldRef.current;
      torchConeRef.current.position.x = THREE.MathUtils.lerp(
        torchConeRef.current.position.x,
        target.x,
        Math.min(1, d * 6)
      );
      torchConeRef.current.position.y = THREE.MathUtils.lerp(
        torchConeRef.current.position.y,
        target.y,
        Math.min(1, d * 6)
      );
      torchMatRef.current.opacity = w * 0.085;
      torchMatRef.current.color.copy(sharedUniforms.uThemePrimary.value);
    }

    // Animate pulsing jellyfish + swaying trailing tentacles
    if (!reducedMotion) {
      jellyRefs.current.forEach((el, idx) => {
        if (!el) return;
        const j = JELLIES[idx];
        el.position.y = j.y + Math.sin(t * 0.8 + j.phase) * 0.42;
        el.position.x = j.x + Math.cos(t * 0.45 + j.phase) * 0.25;
        el.rotation.z = Math.sin(t * 0.6 + j.phase) * 0.14;
      });
    }

    // Expanding 3D sonar ping shell
    if (sonarShellRef.current && sonarMatRef.current) {
      const active = sharedUniforms.uSonarActive.value;
      const age = sharedUniforms.uSonarAge.value;
      if (active > 0.01 && age >= 0 && age < 2.6) {
        sonarShellRef.current.visible = true;
        sonarShellRef.current.position.copy(sharedUniforms.uSonarOrigin.value);
        const radius = 0.25 + age * 7.2;
        sonarShellRef.current.scale.setScalar(radius);
        sonarMatRef.current.opacity = (1 - age / 2.6) * 0.36 * w;
        sonarMatRef.current.color.copy(sharedUniforms.uThemeSecondary.value);
      } else {
        sonarShellRef.current.visible = false;
      }
    }
  });

  const tentacleOffsets = [
    [-0.36, 0, -0.1],
    [-0.14, 0, 0.22],
    [0.08, 0, -0.18],
    [0.28, 0, 0.15],
  ];

  return (
    <group ref={groupRef}>
      {/* Volumetric cursor torch light cone */}
      <mesh ref={torchConeRef} geometry={torchGeo} position={[0, 0, -2.5]}>
        <meshBasicMaterial
          ref={torchMatRef}
          color={sharedUniforms.uThemePrimary.value}
          transparent
          opacity={0.085}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Bioluminescent pulsing jellyfish */}
      {JELLIES.map((j, idx) => (
        <group
          key={idx}
          ref={(el) => {
            jellyRefs.current[idx] = el;
          }}
          position={[j.x, j.y, j.z]}
          scale={j.scale}
        >
          <mesh geometry={bellGeo} material={bellMaterials[idx]} />
          {/* Inner bioluminescent core glow */}
          <mesh position={[0, 0.2, 0]}>
            <sphereGeometry args={[0.2, 10, 10]} />
            <meshBasicMaterial
              color={sharedUniforms.uThemePrimary.value}
              transparent
              opacity={0.42}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
          {/* Trailing tentacles */}
          {tentacleOffsets.map((off, tIdx) => (
            <mesh
              key={tIdx}
              geometry={tentacleGeo}
              position={[off[0], 0.08, off[2]]}
              rotation={[0, 0, (tIdx - 1.5) * 0.08]}
            >
              <meshBasicMaterial
                color={tIdx % 2 === 0 ? sharedUniforms.uThemePrimary.value : sharedUniforms.uThemeSecondary.value}
                transparent
                opacity={0.42}
                blending={THREE.AdditiveBlending}
                depthWrite={false}
              />
            </mesh>
          ))}
        </group>
      ))}

      {/* Expanding 3D sonar ping shell */}
      <mesh ref={sonarShellRef} geometry={sonarGeo} visible={false}>
        <meshBasicMaterial
          ref={sonarMatRef}
          color={sharedUniforms.uThemePrimary.value}
          wireframe
          transparent
          opacity={0.35}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </mesh>
    </group>
  );
}
