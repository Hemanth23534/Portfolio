import React, { useEffect, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/examples/jsm/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';

const AbyssLensShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uDepth: { value: 0 },
    uReducedMotion: { value: 0 },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform float uDepth;
    uniform float uReducedMotion;
    varying vec2 vUv;

    float hash(vec2 p) {
      return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
    }

    void main() {
      vec2 uv = vUv;
      vec2 centered = uv - 0.5;
      float r = length(centered);

      // Gentle underwater refraction wobble (suppressed when reduced motion is enabled)
      float wobbleAmp = mix(0.0014 + uDepth * 0.0008, 0.0, uReducedMotion);
      uv.x += sin(uv.y * 14.0 + uTime * 0.9) * wobbleAmp;
      uv.y += cos(uv.x * 12.0 + uTime * 0.72) * wobbleAmp * 0.75;

      // Subtle edge-only chromatic aberration so center text stays crystal crisp
      float ca = r * r * 0.0018;
      vec2 dir = normalize(centered + vec2(0.0001));
      float red = texture2D(tDiffuse, uv + dir * ca).r;
      float green = texture2D(tDiffuse, uv - dir * ca * 0.2).g;
      float blue = texture2D(tDiffuse, uv - dir * ca * 1.15).b;
      vec3 color = vec3(red, green, blue);

      // Subtle organic film grain
      float grain = (hash(uv * 540.0 + fract(uTime * 1.37)) - 0.5) * 0.022;
      color += grain;

      // Smooth deep-abyss vignette
      float vig = smoothstep(0.95, 0.28, r);
      color *= mix(0.62, 1.0, vig);

      gl_FragColor = vec4(color, 1.0);
    }
  `,
};

/**
 * Half-resolution UnrealBloomPass + custom underwater refraction/aberration/grain/vignette
 * lens pass. Threshold is carefully balanced so cards and text never blow out.
 */
export function AbyssPostProcessing({ depthRef, reducedMotion = false, isLightTheme = false }) {
  const { gl, scene, camera, size } = useThree();

  const { composer, bloomPass, lensPass } = useMemo(() => {
    const comp = new EffectComposer(gl);
    const renderPass = new RenderPass(scene, camera);

    const halfW = Math.max(1, Math.ceil(size.width / 2));
    const halfH = Math.max(1, Math.ceil(size.height / 2));
    const bloom = new UnrealBloomPass(
      new THREE.Vector2(halfW, halfH),
      0.22, // restrained glow keeps scene detail crisp
      0.38, // smooth glow radius
      0.84  // high threshold protects luminous scene detail
    );

    const lens = new ShaderPass(AbyssLensShader);
    const output = new OutputPass();

    comp.addPass(renderPass);
    comp.addPass(bloom);
    comp.addPass(lens);
    comp.addPass(output);

    return { composer: comp, bloomPass: bloom, lensPass: lens };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, scene, camera]);

  useEffect(() => {
    bloomPass.strength = isLightTheme ? 0.035 : 0.12;
    composer.setSize(size.width, size.height);
    bloomPass.resolution.set(
      Math.max(1, Math.ceil(size.width / 2)),
      Math.max(1, Math.ceil(size.height / 2))
    );
  }, [composer, bloomPass, size.width, size.height, isLightTheme]);

  useEffect(() => {
    return () => {
      composer.dispose();
    };
  }, [composer]);

  useFrame((state) => {
    lensPass.uniforms.uTime.value = state.clock.elapsedTime;
    lensPass.uniforms.uDepth.value = depthRef.current;
    lensPass.uniforms.uReducedMotion.value = reducedMotion ? 1 : 0;
    composer.render();
  }, 1);

  return null;
}
