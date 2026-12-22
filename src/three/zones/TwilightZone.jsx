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
const lookTarget = new THREE.Vector3();

function buildFishGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0.26, 0);
  shape.quadraticCurveTo(0.08, 0.085, -0.1, 0.035);
  shape.lineTo(-0.26, 0.11);
  shape.lineTo(-0.21, 0);
  shape.lineTo(-0.26, -0.11);
  shape.lineTo(-0.1, -0.035);
  shape.quadraticCurveTo(0.08, -0.085, 0.26, 0);
  const geo = new THREE.ShapeGeometry(shape, 5);
  geo.center();
  return geo;
}

export function TwilightZone({
  sharedUniforms,
  weightRef,
  pointerWorldRef,
  isMobile,
  lowQuality,
  reducedMotion,
}) {
  const groupRef = useRef(null);
  const fishMeshRef = useRef(null);
  const whaleRef = useRef(null);
  const whaleTailRef = useRef(null);
  const whaleMatRef = useRef(null);

  const fishCount = lowQuality || isMobile ? 75 : 160;

  const { fishGeo, fishMat, fishAgents, whaleBodyGeo, whaleTailGeo, whaleFinGeo } = useMemo(() => {
    const fGeo = buildFishGeometry();

    // Custom GLSL tail-wiggle shader injected with shared ABYSS environment chunk
    const fMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      uniforms: {
        ...sharedUniforms,
        uOpacity: { value: 0 },
      },
      vertexShader: /* glsl */ `
        ${ABYSS_ENV_GLSL}
        varying vec3 vWorldPos;
        varying float vViewDist;
        varying float vHeadFactor;
        void main() {
          vec3 pos = position;
          // Tail sits near negative X; wiggle increases smoothly toward tail tip
          float tailFactor = clamp((0.12 - pos.x) * 2.6, 0.0, 1.0);
          float phase = instanceMatrix[3].x * 1.1 + instanceMatrix[3].y * 0.9;
          pos.z += sin(uTime * 11.5 + phase) * 0.075 * tailFactor;
          vHeadFactor = 1.0 - tailFactor;

          vec4 wp = modelMatrix * instanceMatrix * vec4(pos, 1.0);
          vWorldPos = wp.xyz;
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
        varying float vHeadFactor;
        void main() {
          vec3 body = mix(uThemePrimary, uThemeSecondary, vHeadFactor);
          float dataStream = smoothstep(0.94, 1.0, fract(vWorldPos.x * 1.8 + uTime * 0.12));
          body += uThemePrimary * dataStream * 0.16;
          vec3 lit = abyssApplyEnv(body, vWorldPos, vViewDist);
          float alpha = mix(0.45, 0.88, vHeadFactor) * uOpacity;
          gl_FragColor = vec4(lit, alpha);
        }
      `,
    });

    const rand = seededRandom(20202);
    const agents = [];
    for (let i = 0; i < fishCount; i++) {
      const cluster = i % 2 === 0 ? -1 : 1;
      const angle = rand() * Math.PI * 2;
      const r = 1.1 + rand() * 2.1;
      agents.push({
        angle,
        radius: r,
        heightOffset: (rand() - 0.5) * 2.8,
        speed: 0.42 + rand() * 0.36,
        clusterCenterX: cluster * 5.3,
        clusterCenterY: cluster * 0.75 + 0.5,
        z: -2.4 - rand() * 4.5,
        scale: 0.72 + rand() * 0.65,
        pos: new THREE.Vector3(Math.cos(angle) * r + cluster * 3.4, Math.sin(angle) * r, -3.5),
        flee: new THREE.Vector3(),
      });
    }

    // Stylized distant whale silhouette
    const wb = new THREE.SphereGeometry(1, 20, 16);
    wb.scale(2.8, 0.62, 0.72);
    const wt = new THREE.ConeGeometry(0.65, 1.7, 12);
    wt.rotateZ(Math.PI / 2);
    const wf = new THREE.ConeGeometry(0.32, 1.25, 8);

    return {
      fishGeo: fGeo,
      fishMat: fMat,
      fishAgents: agents,
      whaleBodyGeo: wb,
      whaleTailGeo: wt,
      whaleFinGeo: wf,
    };
  }, [sharedUniforms, fishCount]);

  useEffect(() => {
    return () => {
      fishGeo.dispose();
      fishMat.dispose();
      whaleBodyGeo.dispose();
      whaleTailGeo.dispose();
      whaleFinGeo.dispose();
    };
  }, [fishGeo, fishMat, whaleBodyGeo, whaleTailGeo, whaleFinGeo]);

  useFrame((state, delta) => {
    const w = weightRef.current;
    if (!groupRef.current) return;
    groupRef.current.visible = w > 0.01;
    if (w <= 0.01) return;

    const d = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    fishMat.uniforms.uOpacity.value = w;

    if (whaleMatRef.current) {
      whaleMatRef.current.opacity = w * 0.16;
      whaleMatRef.current.color.copy(sharedUniforms.uThemeSecondary.value);
    }
    whaleRef.current?.traverse((child) => {
      if (child.isMesh && child.material?.color) {
        child.material.color.copy(child.material === whaleMatRef.current ? sharedUniforms.uThemeSecondary.value : sharedUniforms.uThemePrimary.value);
      }
    });

    // Animate swirling bait-ball fish fleeing cursor ray
    if (fishMeshRef.current && !reducedMotion) {
      const cursor = pointerWorldRef.current;
      for (let i = 0; i < fishAgents.length; i++) {
        const a = fishAgents[i];
        a.angle += a.speed * d;

        const targetX = a.clusterCenterX + Math.cos(a.angle) * a.radius;
        const targetY =
          a.clusterCenterY +
          Math.sin(a.angle * 1.15) * (a.radius * 0.52) +
          Math.sin(t * 0.6 + i) * 0.15;

        // Cursor repulsion (flee response)
        const dx = a.pos.x - cursor.x;
        const dy = a.pos.y - cursor.y;
        const distSq = dx * dx + dy * dy;
        if (distSq < 7.5 && distSq > 0.001) {
          const dist = Math.sqrt(distSq);
          const force = (1 - dist / 2.75) * 4.5;
          a.flee.x += (dx / dist) * force * d * 4.0;
          a.flee.y += (dy / dist) * force * d * 4.0;
        }
        a.flee.multiplyScalar(0.9);

        const nextX = THREE.MathUtils.lerp(a.pos.x, targetX + a.flee.x, Math.min(1, d * 3.4));
        const nextY = THREE.MathUtils.lerp(a.pos.y, targetY + a.flee.y, Math.min(1, d * 3.4));

        lookTarget.set(nextX - a.pos.x, nextY - a.pos.y, 0);
        const heading = Math.atan2(lookTarget.y, lookTarget.x);

        a.pos.x = nextX;
        a.pos.y = nextY;

        dummy.position.set(a.pos.x, a.pos.y, a.z);
        dummy.rotation.set(0, 0, heading);
        dummy.scale.setScalar(a.scale);
        dummy.updateMatrix();
        fishMeshRef.current.setMatrixAt(i, dummy.matrix);
      }
      fishMeshRef.current.instanceMatrix.needsUpdate = true;
    }

    // Slow distant translucent whale glide across horizon
    if (whaleRef.current && !reducedMotion) {
      const cycle = ((t * 0.42) % 30) - 15;
      whaleRef.current.position.x = cycle;
      whaleRef.current.position.y = 1.65 + Math.sin(t * 0.35) * 0.45;
      if (whaleTailRef.current) {
        whaleTailRef.current.rotation.z = Math.sin(t * 1.4) * 0.22;
      }
    }
  });

  return (
    <group ref={groupRef}>
      {/* Swirling instanced fish school with GLSL tail wiggle */}
      <instancedMesh ref={fishMeshRef} args={[fishGeo, fishMat, fishAgents.length]} />

      {/* Distant translucent whale silhouette */}
      <group ref={whaleRef} position={[-6, 1.65, -9.5]} scale={1.15}>
        <mesh geometry={whaleBodyGeo}>
          <meshBasicMaterial
            ref={whaleMatRef}
            color={sharedUniforms.uThemeSecondary.value}
            transparent
            opacity={0.16}
            depthWrite={false}
          />
        </mesh>
        <group ref={whaleTailRef} position={[-2.9, 0.05, 0]}>
          <mesh geometry={whaleTailGeo}>
            <meshBasicMaterial color={sharedUniforms.uThemePrimary.value} transparent opacity={0.14} depthWrite={false} />
          </mesh>
          <mesh position={[-0.8, 0.45, 0]} rotation={[0, 0, 0.65]} geometry={whaleFinGeo} scale={[0.55, 0.72, 1.2]}>
            <meshBasicMaterial color={sharedUniforms.uThemeSecondary.value} transparent opacity={0.14} depthWrite={false} />
          </mesh>
          <mesh position={[-0.8, -0.45, 0]} rotation={[0, 0, -0.65]} geometry={whaleFinGeo} scale={[0.55, 0.72, 1.2]}>
            <meshBasicMaterial color={sharedUniforms.uThemePrimary.value} transparent opacity={0.14} depthWrite={false} />
          </mesh>
        </group>
        {/* Pectoral fin */}
        <mesh position={[0.45, -0.58, 0.55]} rotation={[0.4, 0, 0.95]} geometry={whaleFinGeo} scale={[0.7, 0.95, 0.25]}>
          <meshBasicMaterial color={sharedUniforms.uThemeSecondary.value} transparent opacity={0.14} depthWrite={false} />
        </mesh>
      </group>
    </group>
  );
}
