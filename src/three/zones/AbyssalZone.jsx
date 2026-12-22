import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ABYSS_ENV_GLSL } from '../shaders/abyssEnv.glsl';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function AbyssalZone({ sharedUniforms, weightRef, isMobile, lowQuality, reducedMotion }) {
  const groupRef = useRef(null);
  const plumeRef = useRef(null);
  const wormRefs = useRef([]);
  const wormTipMatRefs = useRef([]);
  const wormStemMatRefs = useRef([]);

  const plumeCount = lowQuality || isMobile ? 55 : 120;

  const { trenchGeo, trenchMat, plumeGeo, plumeMat, wormGeo, wormTipGeo, wormSpecs } = useMemo(() => {
    // Procedural dark seafloor trench with ridges and glowing hydrothermal fissures
    const segs = isMobile ? 36 : 64;
    const tGeo = new THREE.PlaneGeometry(24, 14, segs, Math.round(segs * 0.65));
    tGeo.rotateX(-Math.PI / 2.15);
    const posAttr = tGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      const valley = Math.pow(Math.abs(x) * 0.12, 1.8) * 1.15;
      const ridge =
        Math.sin(x * 0.65) * Math.cos(z * 0.8) * 0.48 +
        Math.sin(x * 1.9 + z * 1.4) * 0.18;
      posAttr.setY(i, valley + ridge);
    }
    tGeo.computeVertexNormals();

    const tMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: true,
      uniforms: {
        ...sharedUniforms,
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        ${ABYSS_ENV_GLSL}
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying float vElev;
        void main() {
          vec4 wp = modelMatrix * vec4(position, 1.0);
          vWorldPos = wp.xyz;
          vElev = position.y;
          vec4 mv = viewMatrix * wp;
          vViewDist = -mv.z;
          gl_Position = projectionMatrix * mv;
        }
      `,
      fragmentShader: /* glsl */ `
        ${ABYSS_ENV_GLSL}
        uniform float uOpacity;
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying float vElev;
        void main() {
          // Glowing hydrothermal vent cracks along low trench floor
          float crack = sin(vWorldPos.x * 2.2 + sin(vWorldPos.z * 1.8) * 1.6);
          float fissure = smoothstep(0.84, 0.99, abs(crack)) * smoothstep(1.2, -0.2, vElev);
          float pulse = 0.72 + 0.28 * sin(uTime * 2.4 + vWorldPos.x * 1.5);
          vec3 rock = uThemeCanvas * 0.16 + uThemeCanvas * 0.12 * smoothstep(-0.5, 1.5, vElev);
          vec3 ventColor = mix(uThemeSecondary, uThemePrimary, 0.5 + 0.5 * sin(uTime * 1.1 + vWorldPos.z));
          vec3 col = rock + ventColor * fissure * pulse * 1.15;
          vec3 env = abyssApplyEnv(col, vWorldPos, vViewDist);
          gl_FragColor = vec4(env, uOpacity * 0.94);
        }
      `,
    });

    // Rising heat-shimmer plume particles above vents
    const rand = seededRandom(40404);
    const pPos = new Float32Array(plumeCount * 3);
    const pCol = new Float32Array(plumeCount * 3);
    const tmp = new THREE.Color();
    const ventXs = [-3.6, 0.2, 3.8];

    for (let i = 0; i < plumeCount; i++) {
      const i3 = i * 3;
      const vx = ventXs[i % ventXs.length];
      pPos[i3] = vx + (rand() - 0.5) * 1.5;
      pPos[i3 + 1] = -3.4 + rand() * 6.4;
      pPos[i3 + 2] = -3.8 + (rand() - 0.5) * 1.8;
      tmp.setScalar(0.68 + rand() * 0.32);
      pCol[i3] = tmp.r;
      pCol[i3 + 1] = tmp.g;
      pCol[i3 + 2] = tmp.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));
    const pMat = new THREE.PointsMaterial({
      size: 0.095,
      vertexColors: true,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    // Swaying bioluminescent tube worms
    const wGeo = new THREE.CylinderGeometry(0.032, 0.048, 1.35, 6);
    wGeo.translate(0, 0.675, 0);
    const wtGeo = new THREE.ConeGeometry(0.068, 0.26, 7);
    wtGeo.translate(0, 1.4, 0);

    const wSpecs = [
      { x: -5.0, z: -2.8, h: 1.0, phase: 0.1 },
      { x: -4.5, z: -3.2, h: 0.85, phase: 1.2 },
      { x: -4.1, z: -2.6, h: 1.12, phase: 2.3 },
      { x: 4.1, z: -2.9, h: 0.92, phase: 0.7 },
      { x: 4.55, z: -3.1, h: 1.15, phase: 1.8 },
      { x: 5.1, z: -2.7, h: 0.88, phase: 2.9 },
    ];

    return {
      trenchGeo: tGeo,
      trenchMat: tMat,
      plumeGeo: pGeo,
      plumeMat: pMat,
      wormGeo: wGeo,
      wormTipGeo: wtGeo,
      wormSpecs: wSpecs,
    };
  }, [sharedUniforms, isMobile, plumeCount]);

  useEffect(() => {
    return () => {
      trenchGeo.dispose();
      trenchMat.dispose();
      plumeGeo.dispose();
      plumeMat.dispose();
      wormGeo.dispose();
      wormTipGeo.dispose();
    };
  }, [trenchGeo, trenchMat, plumeGeo, plumeMat, wormGeo, wormTipGeo]);

  useFrame((state, delta) => {
    const w = weightRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = w > 0.01;
    if (w <= 0.01) return;

    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    trenchMat.uniforms.uOpacity.value = w;
    plumeMat.opacity = w * 0.45;
    plumeMat.color.copy(sharedUniforms.uThemeSecondary.value);

    if (!reducedMotion) {
      // Rising heat-shimmer plumes
      const arr = plumeGeo.attributes.position.array;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 1] += d * (0.48 + ((i / 3) % 4) * 0.14);
        arr[i] += Math.sin(t * 2.2 + i) * d * 0.14;
        if (arr[i + 1] > 3.2) {
          arr[i + 1] = -3.4;
        }
      }
      plumeGeo.attributes.position.needsUpdate = true;

      // Swaying tube worms
      wormRefs.current.forEach((el, idx) => {
        if (!el) return;
        const spec = wormSpecs[idx];
        el.rotation.z = Math.sin(t * 1.15 + spec.phase) * 0.18;
      });
    }

    wormTipMatRefs.current.forEach((mat, idx) => {
      if (mat) mat.color.copy(idx % 2 === 0 ? sharedUniforms.uThemePrimary.value : sharedUniforms.uThemeSecondary.value);
    });
    wormStemMatRefs.current.forEach((mat) => {
      if (mat) mat.color.copy(sharedUniforms.uThemeCanvas.value);
    });
  });

  return (
    <group ref={groupRef}>
      {/* Procedural hydrothermal seafloor trench */}
      <mesh geometry={trenchGeo} material={trenchMat} position={[0, -3.5, -4.4]} />

      {/* Heat-shimmer vent plumes */}
      <points ref={plumeRef} geometry={plumeGeo} material={plumeMat} />

      {/* Swaying bioluminescent tube worms */}
      {wormSpecs.map((spec, idx) => (
        <group
          key={idx}
          ref={(el) => {
            wormRefs.current[idx] = el;
          }}
          position={[spec.x, -3.45, spec.z]}
          scale={[1, spec.h, 1]}
        >
          <mesh geometry={wormGeo}>
            <meshBasicMaterial
              ref={(material) => {
                wormStemMatRefs.current[idx] = material;
              }}
              color={sharedUniforms.uThemeCanvas.value}
              transparent
              opacity={0.85}
            />
          </mesh>
          <mesh geometry={wormTipGeo}>
            <meshBasicMaterial
              ref={(material) => {
                wormTipMatRefs.current[idx] = material;
              }}
              color={idx % 2 === 0 ? sharedUniforms.uThemePrimary.value : sharedUniforms.uThemeSecondary.value}
              transparent
              opacity={0.78}
              blending={THREE.AdditiveBlending}
              depthWrite={false}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
