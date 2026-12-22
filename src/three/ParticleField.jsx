import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

function seededRandom(seed) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export function ParticleField({ count = 420, reducedMotion = false }) {
  const pointsRef = useRef(null);

  const { geometry, material } = useMemo(() => {
    const rand = seededRandom(20261221);
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const cyan = new THREE.Color('#00F0FF');
    const violet = new THREE.Color('#7C3AED');
    const frost = new THREE.Color('#CBD5E1');
    const temp = new THREE.Color();

    for (let i = 0; i < count; i++) {
      const i3 = i * 3;
      const radius = 3.8 + rand() * 14.5;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      positions[i3] = radius * Math.sin(phi) * Math.cos(theta) * 1.35;
      positions[i3 + 1] = radius * Math.cos(phi) * 0.82;
      positions[i3 + 2] = -2.2 + (rand() - 0.5) * 16;

      const mix = rand();
      if (mix < 0.42) {
        temp.copy(cyan);
      } else if (mix < 0.78) {
        temp.copy(violet);
      } else {
        temp.copy(frost);
      }
      const brightness = 0.45 + rand() * 0.55;
      colors[i3] = temp.r * brightness;
      colors[i3 + 1] = temp.g * brightness;
      colors[i3 + 2] = temp.b * brightness;
    }

    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));

    const mat = new THREE.PointsMaterial({
      size: 0.055,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.72,
      vertexColors: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });

    return { geometry: geo, material: mat };
  }, [count]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  useFrame((_, delta) => {
    if (!pointsRef.current || reducedMotion) return;
    const d = Math.min(delta, 0.05);
    pointsRef.current.rotation.y += d * 0.022;
    pointsRef.current.rotation.x += d * 0.008;
  });

  return <points ref={pointsRef} geometry={geometry} material={material} />;
}
