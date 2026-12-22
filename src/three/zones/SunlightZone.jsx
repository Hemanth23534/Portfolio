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

const dummy = new THREE.Object3D();

export function SunlightZone({ sharedUniforms, weightRef, isMobile, lowQuality, reducedMotion }) {
  const groupRef = useRef(null);
  const bubbleMeshRef = useRef(null);
  const rayMatsRef = useRef([]);
  const glitterMatRef = useRef(null);
  const planktonMatRef = useRef(null);

  const bubbleCount = lowQuality || isMobile ? 28 : 58;
  const planktonCount = lowQuality || isMobile ? 160 : 340;

  const { rayGeo, rayMaterialBase, glitterGeo, glitterMat, planktonGeo, bubbleGeo, bubbleMat, bubbleData } =
    useMemo(() => {
      // Volumetric caustic light rays streaming diagonally from top surface
      const rGeo = new THREE.PlaneGeometry(2.6, 13.5, 1, 1);
      const rMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          ...sharedUniforms,
          uOpacity: { value: 0 },
          uPhase: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            vUv = uv;
            vec4 wp = modelMatrix * vec4(position, 1.0);
            vWorldPos = wp.xyz;
            gl_Position = projectionMatrix * viewMatrix * wp;
          }
        `,
        fragmentShader: /* glsl */ `
          ${ABYSS_ENV_GLSL}
          uniform float uOpacity;
          uniform float uPhase;
          varying vec2 vUv;
          varying vec3 vWorldPos;
          void main() {
            float edge = sin(vUv.x * 3.14159265);
            float caustic = 0.65 + 0.35 * sin(vUv.x * 16.0 + uTime * 0.9 + uPhase);
            caustic *= 0.72 + 0.28 * cos(vUv.y * 8.0 - uTime * 0.65 + uPhase * 1.3);
            float verticalFade = smoothstep(0.0, 0.75, vUv.y) * smoothstep(1.0, 0.88, vUv.y);
            float alpha = pow(edge, 2.2) * caustic * verticalFade * uOpacity * 0.22;
            vec3 col = mix(uThemePrimary, uThemeSecondary, vUv.y);
            gl_FragColor = vec4(col, alpha);
          }
        `,
      });

      // Shimmering sun glitter water ceiling above hero
      const gGeo = new THREE.PlaneGeometry(24, 14, 1, 1);
      const gMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
        uniforms: {
          ...sharedUniforms,
          uOpacity: { value: 0 },
        },
        vertexShader: /* glsl */ `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform float uTime;
          uniform vec3 uThemePrimary;
          uniform vec3 uThemeSecondary;
          uniform float uOpacity;
          varying vec2 vUv;
          float wavePattern(vec2 p, float t) {
            float a = sin(p.x * 14.0 + t * 1.1) * cos(p.y * 12.0 - t * 0.8);
            float b = sin((p.x + p.y) * 18.0 - t * 1.45) * 0.6;
            return pow(clamp(0.5 + 0.5 * (a + b), 0.0, 1.0), 4.0);
          }
          void main() {
            float sparkle = wavePattern(vUv * 1.6, uTime);
            float fade = smoothstep(0.0, 0.55, vUv.y) * smoothstep(1.0, 0.0, abs(vUv.x - 0.5) * 2.0);
            vec3 col = mix(uThemePrimary, uThemeSecondary, sparkle);
            gl_FragColor = vec4(col, sparkle * fade * uOpacity * 0.34);
          }
        `,
      });

      // Drifting sunlit plankton specks
      const rand = seededRandom(10101);
      const pPos = new Float32Array(planktonCount * 3);
      const pCol = new Float32Array(planktonCount * 3);
      const tmp = new THREE.Color();
      for (let i = 0; i < planktonCount; i++) {
        const i3 = i * 3;
        pPos[i3] = (rand() - 0.5) * 22;
        pPos[i3 + 1] = (rand() - 0.5) * 13;
        pPos[i3 + 2] = -1.5 - rand() * 10;
        tmp.setScalar(0.68 + rand() * 0.32);
        pCol[i3] = tmp.r;
        pCol[i3 + 1] = tmp.g;
        pCol[i3 + 2] = tmp.b;
      }
      const pGeo = new THREE.BufferGeometry();
      pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
      pGeo.setAttribute('color', new THREE.BufferAttribute(pCol, 3));

      // Rising specular bubbles
      const bGeo = new THREE.SphereGeometry(0.085, 12, 12);
      const bMat = new THREE.MeshPhysicalMaterial({
        color: sharedUniforms.uThemeSecondary.value,
        metalness: 0.05,
        roughness: 0.06,
        clearcoat: 1,
        transparent: true,
        opacity: 0.42,
        depthWrite: false,
      });

      const bData = [];
      for (let i = 0; i < bubbleCount; i++) {
        bData.push({
          x: (rand() - 0.5) * 16,
          y: -6.5 + rand() * 13,
          z: -1.5 - rand() * 7,
          speed: 0.45 + rand() * 0.72,
          scale: 0.38 + rand() * 1.15,
          phase: rand() * Math.PI * 2,
          swayAmp: 0.14 + rand() * 0.25,
        });
      }

      return {
        rayGeo: rGeo,
        rayMaterialBase: rMat,
        glitterGeo: gGeo,
        glitterMat: gMat,
        planktonGeo: pGeo,
        bubbleGeo: bGeo,
        bubbleMat: bMat,
        bubbleData: bData,
      };
    }, [sharedUniforms, bubbleCount, planktonCount]);

  const rayConfigs = useMemo(
    () => [
      { x: -5.4, z: -4.2, rotZ: -0.26, phase: 0.4, scaleX: 1.0 },
      { x: -2.2, z: -5.0, rotZ: -0.22, phase: 1.9, scaleX: 1.25 },
      { x: 1.4, z: -4.6, rotZ: -0.18, phase: 3.1, scaleX: 0.95 },
      { x: 4.5, z: -5.4, rotZ: -0.24, phase: 4.5, scaleX: 1.3 },
      { x: 6.4, z: -3.8, rotZ: -0.2, phase: 5.6, scaleX: 0.85 },
    ],
    []
  );

  const rayMaterials = useMemo(
    () =>
      rayConfigs.map((cfg) => {
        const m = rayMaterialBase.clone();
        m.uniforms.uTime = sharedUniforms.uTime;
        m.uniforms.uFogColor = sharedUniforms.uFogColor;
        m.uniforms.uFogDensity = sharedUniforms.uFogDensity;
        m.uniforms.uThemeCanvas = sharedUniforms.uThemeCanvas;
        m.uniforms.uThemePrimary = sharedUniforms.uThemePrimary;
        m.uniforms.uThemeSecondary = sharedUniforms.uThemeSecondary;
        m.uniforms.uTorchPos = sharedUniforms.uTorchPos;
        m.uniforms.uTorchStrength = sharedUniforms.uTorchStrength;
        m.uniforms.uSonarOrigin = sharedUniforms.uSonarOrigin;
        m.uniforms.uSonarAge = sharedUniforms.uSonarAge;
        m.uniforms.uSonarActive = sharedUniforms.uSonarActive;
        m.uniforms.uPhase = { value: cfg.phase };
        return m;
      }),
    [rayConfigs, rayMaterialBase, sharedUniforms]
  );

  useEffect(() => {
    rayMatsRef.current = rayMaterials;
    return () => {
      rayGeo.dispose();
      rayMaterialBase.dispose();
      rayMaterials.forEach((m) => m.dispose());
      glitterGeo.dispose();
      glitterMat.dispose();
      planktonGeo.dispose();
      bubbleGeo.dispose();
      bubbleMat.dispose();
    };
  }, [rayGeo, rayMaterialBase, rayMaterials, glitterGeo, glitterMat, planktonGeo, bubbleGeo, bubbleMat]);

  useFrame((state, delta) => {
    const w = weightRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = w > 0.01;
    if (w <= 0.01) return;

    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    rayMatsRef.current.forEach((m) => {
      m.uniforms.uOpacity.value = w;
    });

    if (glitterMatRef.current) {
      glitterMatRef.current.uniforms.uOpacity.value = w;
    }

    if (planktonMatRef.current) {
      planktonMatRef.current.opacity = w * 0.72;
      planktonMatRef.current.color.copy(sharedUniforms.uThemePrimary.value);
    }

    bubbleMat.opacity = w * 0.36;
    bubbleMat.color.copy(sharedUniforms.uThemeSecondary.value);

    if (bubbleMeshRef.current && !reducedMotion) {
      for (let i = 0; i < bubbleData.length; i++) {
        const b = bubbleData[i];
        b.y += b.speed * d;
        if (b.y > 7.2) {
          b.y = -6.8;
        }
        const bx = b.x + Math.sin(t * 1.1 + b.phase) * b.swayAmp;
        dummy.position.set(bx, b.y, b.z);
        dummy.scale.setScalar(b.scale);
        dummy.updateMatrix();
        bubbleMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      bubbleMeshRef.current.instanceMatrix.needsUpdate = true;
    }
  });

  return (
    <group ref={groupRef}>
      {/* Surface sun glitter canopy */}
      <mesh
        geometry={glitterGeo}
        position={[0, 4.9, -4.5]}
        rotation={[Math.PI * 0.43, 0, 0]}
      >
        <primitive object={glitterMat} ref={glitterMatRef} attach="material" />
      </mesh>

      {/* Volumetric caustic god rays */}
      {rayConfigs.map((cfg, idx) => (
        <mesh
          key={idx}
          geometry={rayGeo}
          material={rayMaterials[idx]}
          position={[cfg.x, 1.4, cfg.z]}
          rotation={[0, 0, cfg.rotZ]}
          scale={[cfg.scaleX, 1, 1]}
        />
      ))}

      {/* Drifting sunlit plankton */}
      <points geometry={planktonGeo}>
        <pointsMaterial
          ref={planktonMatRef}
          size={0.055}
          vertexColors
          transparent
          opacity={0.72}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>

      {/* Rising bubbles */}
      <instancedMesh
        ref={bubbleMeshRef}
        args={[bubbleGeo, bubbleMat, bubbleData.length]}
      />
    </group>
  );
}
