import React, { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SHARDS = [
  { pos: [-5.2, 2.3, -4.4], scale: 0.42, rot: [0.4, 0.2, 0.7], color: '#00F0FF', speed: 0.32 },
  { pos: [-4.4, -2.1, -3.5], scale: 0.34, rot: [0.9, 0.4, 0.1], color: '#7C3AED', speed: 0.26 },
  { pos: [5.4, -2.3, -4.8], scale: 0.46, rot: [0.2, 0.7, 0.5], color: '#00F0FF', speed: 0.24 },
  { pos: [0.4, 3.3, -5.2], scale: 0.28, rot: [0.6, 0.9, 0.3], color: '#7C3AED', speed: 0.3 },
  { pos: [-1.8, -2.9, -4.9], scale: 0.26, rot: [0.1, 0.5, 0.8], color: '#00F0FF', speed: 0.22 },
  { pos: [4.8, 2.9, -6.0], scale: 0.38, rot: [0.7, 0.3, 0.2], color: '#7C3AED', speed: 0.2 },
];

export function FloatingShards({ opacity = 0.4, reducedMotion = false }) {
  const groupRef = useRef(null);

  const { geometry, edgeGeometry } = useMemo(() => {
    const geo = new THREE.OctahedronGeometry(1, 0);
    const edges = new THREE.EdgesGeometry(geo);
    return { geometry: geo, edgeGeometry: edges };
  }, []);

  useEffect(() => {
    return () => {
      geometry.dispose();
      edgeGeometry.dispose();
    };
  }, [geometry, edgeGeometry]);

  useFrame((state, delta) => {
    if (!groupRef.current || reducedMotion) return;
    const t = state.clock.elapsedTime;
    const d = Math.min(delta, 0.05);

    groupRef.current.children.forEach((child, idx) => {
      const cfg = SHARDS[idx];
      child.rotation.x += d * cfg.speed * 0.45;
      child.rotation.y += d * cfg.speed * 0.65;
      child.position.y = cfg.pos[1] + Math.sin(t * 0.65 + idx * 1.4) * 0.22;
    });
  });

  return (
    <group ref={groupRef}>
      {SHARDS.map((shard, index) => (
        <group
          key={index}
          position={shard.pos}
          rotation={shard.rot}
          scale={[shard.scale * 0.72, shard.scale * 1.35, shard.scale * 0.72]}
        >
          <mesh geometry={geometry}>
            <meshPhysicalMaterial
              color="#0B1020"
              metalness={0.85}
              roughness={0.18}
              clearcoat={1}
              transparent
              opacity={opacity * 0.9}
              envMapIntensity={1.2}
            />
          </mesh>
          <lineSegments geometry={edgeGeometry}>
            <lineBasicMaterial
              color={shard.color}
              transparent
              opacity={Math.min(1, opacity * 0.95)}
            />
          </lineSegments>
        </group>
      ))}
    </group>
  );
}
