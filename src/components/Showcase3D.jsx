import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import * as THREE from 'three';
import {
  CheckCircle2,
  Compass,
  Download,
  ExternalLink,
  Gem,
  Mail,
  Mic,
  Navigation,
  Play,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { PROFILE, PROJECTS } from '../data/portfolioData';
import { GitHubIcon } from './BrandIcons';
import { ProjectPresenterModal } from './ProjectPresenterModal';
import { hydrophoneAudio, useHydrophone } from '../utils/hydrophoneAudio';

const ARENA_RADIUS = 11.4;
const MAX_DRONE_RADIUS = 10.2;
const BEACON_RING_RADIUS = 7.4;
const BEACON_DISCOVER_RADIUS = 2.15;
const CRYSTAL_COLLECT_RADIUS = 1.25;
const TRAIL_COUNT = 8;
const PARTICLE_POOL_SIZE = 128;

const BEACONS = [
  {
    id: 'identity',
    shortLabel: 'Identity',
    title: 'IDENTITY & EDUCATION',
    subtitle: 'Profile & Academics',
    description:
      "Addagada Hemanth | B.Tech CSE at KITS Guntur (2027, 8.6 CGPA) | Oxford VIT (95%) | St. Mary's (99%).",
    highlights: ['KITS Guntur · 8.6 CGPA', 'Oxford VIT · 95%', "St. Mary's · 99%"],
    color: '#8B5CF6',
    angle: -Math.PI / 2,
  },
  {
    id: 'internship',
    shortLabel: 'Internship',
    title: 'INTERNSHIP',
    subtitle: 'Tek Lyy Solutions',
    description:
      'Collaborate with the team to build responsive Android and iOS screens using Flutter and Dart; connect apps to REST APIs, process JSON responses, and optimize network requests.',
    highlights: ['Flutter & Dart', 'REST APIs & JSON', 'Network Optimization'],
    color: '#FF6B00',
    angle: -Math.PI / 2 + Math.PI / 3,
  },
  {
    id: 'certs',
    shortLabel: 'Certifications',
    title: 'GLOBAL CERTIFICATIONS',
    subtitle: '5 Enterprise Credentials',
    description:
      'SAP ABAP Cloud, SAP Joule Studio Developer, AWS Cloud Practitioner, ServiceNow CSA & CAD.',
    highlights: ['SAP ABAP & Joule AI', 'AWS CLF-C02', 'ServiceNow CSA & CAD'],
    color: '#A855F7',
    angle: -Math.PI / 2 + (2 * Math.PI) / 3,
  },
  {
    id: 'trustvault',
    shortLabel: 'TrustVault',
    title: 'PROJECT: TRUSTVAULT',
    subtitle: 'Secure Document Sharing',
    description:
      'Document-sharing app with expiring links, immediate access revocation, and access/share audit log, deployed on Render with MySQL.',
    highlights: ['Expiring Links', 'Instant Revocation', 'Audit Log & MySQL'],
    color: '#22D3EE',
    angle: -Math.PI / 2 + Math.PI,
    projectId: 'trustvault',
    liveUrl: 'https://trustvault-app-1i2l.onrender.com/',
    repoUrl: 'https://github.com/Hemanth23534/trustvault',
  },
  {
    id: 'transpo',
    shortLabel: 'Transpo',
    title: 'PROJECT: TRANSPO',
    subtitle: 'Vehicle & Equipment Rentals',
    description:
      'Responsive HTML5, CSS3, JS rental site with capacity, price & availability filtering, plus a validated booking form calculating costs, deposits, and multi-day discounts.',
    highlights: ['Capacity/Price Filter', 'Validated Booking', 'Multi-Day Discounts'],
    color: '#F97316',
    angle: -Math.PI / 2 + (4 * Math.PI) / 3,
    projectId: 'transpo',
    liveUrl: 'https://hemanth23534.github.io/Transpo/',
    repoUrl: 'https://github.com/Hemanth23534/Transpo',
  },
  {
    id: 'servicenow',
    shortLabel: 'ServiceNow',
    title: 'PROJECT: SERVICENOW ITSM',
    subtitle: 'Network Request Management',
    description:
      'Dynamic Service Catalog forms, automated Flow Designer approval routing & email updates, SLA tracking, and role/department-based access control.',
    highlights: ['Service Catalog', 'Flow Designer & SLA', 'Role/Dept ACLs'],
    color: '#C4B5FD',
    angle: -Math.PI / 2 + (5 * Math.PI) / 3,
    projectId: 'servicenow-network',
    repoUrl: 'https://github.com/Hemanth23534/Automated-Network-Request-Management-in-ServiceNow',
  },
].map((beacon) => ({
  ...beacon,
  position: [
    Math.cos(beacon.angle) * BEACON_RING_RADIUS,
    0,
    Math.sin(beacon.angle) * BEACON_RING_RADIUS,
  ],
}));

const SKILL_CRYSTAL_NAMES = [
  'Flutter',
  'SAP',
  'AWS',
  'ServiceNow',
  'MySQL',
  'Node.js',
  'JavaScript',
  'AI',
];

const CRYSTAL_COLORS = [
  '#22D3EE',
  '#8B5CF6',
  '#FF6B00',
  '#A855F7',
  '#38BDF8',
  '#F97316',
  '#FACC15',
  '#C4B5FD',
];

const CRYSTALS = SKILL_CRYSTAL_NAMES.map((label, idx) => {
  const angle = -Math.PI / 2 + Math.PI / 6 + (idx * Math.PI * 2) / SKILL_CRYSTAL_NAMES.length;
  const radius = idx % 2 === 0 ? 4.3 : 5.3;
  return {
    id: label.toLowerCase().replace(/[^a-z0-9]/g, ''),
    label,
    color: CRYSTAL_COLORS[idx % CRYSTAL_COLORS.length],
    position: [Math.cos(angle) * radius, 0.9, Math.sin(angle) * radius],
  };
});

function createArenaGridTexture() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const cx = size / 2;
  const cy = size / 2;

  ctx.fillStyle = '#090812';
  ctx.fillRect(0, 0, size, size);

  const radial = ctx.createRadialGradient(cx, cy, 12, cx, cy, size * 0.5);
  radial.addColorStop(0, 'rgba(139, 92, 246, 0.24)');
  radial.addColorStop(0.55, 'rgba(46, 16, 101, 0.14)');
  radial.addColorStop(1, 'rgba(10, 9, 18, 0.96)');
  ctx.fillStyle = radial;
  ctx.fillRect(0, 0, size, size);

  // Subtle square grid
  ctx.strokeStyle = 'rgba(139, 92, 246, 0.2)';
  ctx.lineWidth = 1;
  const step = 32;
  for (let i = 0; i <= size; i += step) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, size);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(size, i);
    ctx.stroke();
  }

  // Concentric neon rings
  [64, 122, 180, 232, 248].forEach((r, idx) => {
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.strokeStyle =
      idx === 4
        ? 'rgba(255, 107, 0, 0.72)'
        : idx === 2
          ? 'rgba(168, 85, 247, 0.48)'
          : 'rgba(139, 92, 246, 0.34)';
    ctx.lineWidth = idx === 4 ? 3 : 1.5;
    ctx.stroke();
  });

  // Radial spokes toward the 6 beacons
  BEACONS.forEach((b) => {
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(cx + Math.cos(b.angle) * 246, cy + Math.sin(b.angle) * 246);
    ctx.strokeStyle = 'rgba(196, 181, 253, 0.2)';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
}

function CosmicStars({ isMobile }) {
  const pointsRef = useRef(null);
  const count = isMobile ? 190 : 380;

  const { positions, colors } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    const palette = [
      new THREE.Color('#ffffff'),
      new THREE.Color('#c4b5fd'),
      new THREE.Color('#8b5cf6'),
      new THREE.Color('#ff6b00'),
    ];
    for (let i = 0; i < count; i++) {
      const r = 16 + Math.random() * 28;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.cos(phi) * 0.65 + 2;
      pos[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta);

      const c = palette[i % palette.length];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    return { positions: pos, colors: col };
  }, [count]);

  useFrame((_, delta) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += delta * 0.015;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.14}
        vertexColors
        transparent
        opacity={0.85}
        depthWrite={false}
        sizeAttenuation
      />
    </points>
  );
}

function ArenaPlatform() {
  const gridTexture = useMemo(() => createArenaGridTexture(), []);
  const pillarsRef = useRef(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pillarCount = 8;

  useEffect(() => {
    return () => {
      gridTexture.dispose();
    };
  }, [gridTexture]);

  useEffect(() => {
    if (!pillarsRef.current) return;
    for (let i = 0; i < pillarCount; i++) {
      const a = (i / pillarCount) * Math.PI * 2 + Math.PI / 8;
      dummy.position.set(Math.cos(a) * (ARENA_RADIUS - 0.25), 0.72, Math.sin(a) * (ARENA_RADIUS - 0.25));
      dummy.rotation.set(0, -a, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      pillarsRef.current.setMatrixAt(i, dummy.matrix);
    }
    pillarsRef.current.instanceMatrix.needsUpdate = true;
  }, [dummy]);

  return (
    <group>
      {/* Main circular floating deck */}
      <mesh position={[0, -0.22, 0]} receiveShadow>
        <cylinderGeometry args={[ARENA_RADIUS, ARENA_RADIUS * 0.94, 0.44, 64]} />
        <meshStandardMaterial
          map={gridTexture}
          metalness={0.55}
          roughness={0.35}
          emissive="#1e0a3c"
          emissiveIntensity={0.45}
        />
      </mesh>

      {/* Outer glowing orange rim ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.015, 0]}>
        <ringGeometry args={[ARENA_RADIUS - 0.2, ARENA_RADIUS, 72]} />
        <meshBasicMaterial color="#FF6B00" transparent opacity={0.78} side={THREE.DoubleSide} />
      </mesh>

      {/* Inner violet halo ring */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.02, 0]}>
        <ringGeometry args={[BEACON_RING_RADIUS - 0.08, BEACON_RING_RADIUS + 0.08, 72]} />
        <meshBasicMaterial color="#8B5CF6" transparent opacity={0.5} side={THREE.DoubleSide} />
      </mesh>

      {/* Center spawn emblem */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.025, 0]}>
        <ringGeometry args={[0.9, 1.05, 36]} />
        <meshBasicMaterial color="#D8B4FE" transparent opacity={0.65} side={THREE.DoubleSide} />
      </mesh>

      {/* Instanced perimeter glowing edge pillars */}
      <instancedMesh ref={pillarsRef} args={[null, null, pillarCount]}>
        <boxGeometry args={[0.26, 1.5, 0.26]} />
        <meshStandardMaterial
          color="#C4B5FD"
          emissive="#8B5CF6"
          emissiveIntensity={1.2}
          metalness={0.6}
          roughness={0.25}
        />
      </instancedMesh>
    </group>
  );
}

function ParticleBurstSystem({ burstRef }) {
  const pointsRef = useRef(null);
  const { positions, colors, pool } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_POOL_SIZE * 3);
    const col = new Float32Array(PARTICLE_POOL_SIZE * 3);
    const data = Array.from({ length: PARTICLE_POOL_SIZE }, () => ({
      active: false,
      age: 0,
      life: 1,
      vx: 0,
      vy: 0,
      vz: 0,
    }));
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      pos[i * 3 + 1] = -999;
    }
    return { positions: pos, colors: col, pool: data };
  }, []);

  const cursorRef = useRef(0);
  const tempColor = useMemo(() => new THREE.Color(), []);

  useEffect(() => {
    burstRef.current = (x, y, z, colorHex, count = 18, speed = 4.2) => {
      tempColor.set(colorHex);
      const posAttr = pointsRef.current?.geometry.attributes.position;
      const colAttr = pointsRef.current?.geometry.attributes.color;
      if (!posAttr || !colAttr) return;

      for (let i = 0; i < count; i++) {
        const idx = cursorRef.current % PARTICLE_POOL_SIZE;
        cursorRef.current += 1;
        const p = pool[idx];
        p.active = true;
        p.age = 0;
        p.life = 0.55 + Math.random() * 0.55;
        const a = Math.random() * Math.PI * 2;
        const elev = (Math.random() - 0.15) * Math.PI * 0.7;
        const spd = speed * (0.45 + Math.random() * 0.75);
        p.vx = Math.cos(a) * Math.cos(elev) * spd;
        p.vy = Math.abs(Math.sin(elev) * spd) + 1.1;
        p.vz = Math.sin(a) * Math.cos(elev) * spd;

        positions[idx * 3] = x;
        positions[idx * 3 + 1] = y;
        positions[idx * 3 + 2] = z;
        colors[idx * 3] = tempColor.r;
        colors[idx * 3 + 1] = tempColor.g;
        colors[idx * 3 + 2] = tempColor.b;
      }
      posAttr.needsUpdate = true;
      colAttr.needsUpdate = true;
    };
  }, [burstRef, colors, pool, positions, tempColor]);

  useFrame((_, delta) => {
    const posAttr = pointsRef.current?.geometry.attributes.position;
    if (!posAttr) return;
    let dirty = false;
    for (let i = 0; i < PARTICLE_POOL_SIZE; i++) {
      const p = pool[i];
      if (!p.active) continue;
      dirty = true;
      p.age += delta;
      if (p.age >= p.life) {
        p.active = false;
        positions[i * 3 + 1] = -999;
      } else {
        p.vy -= 4.8 * delta;
        positions[i * 3] += p.vx * delta;
        positions[i * 3 + 1] += p.vy * delta;
        positions[i * 3 + 2] += p.vz * delta;
      }
    }
    if (dirty) posAttr.needsUpdate = true;
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={0.22}
        vertexColors
        transparent
        opacity={0.95}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </points>
  );
}

function BeaconPillar({ beacon, discovered, active, onSelect }) {
  const gemRef = useRef(null);
  const ringRef = useRef(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (gemRef.current) {
      gemRef.current.rotation.y = t * (active ? 2.1 : 1.1) + beacon.angle;
      gemRef.current.position.y = 2.65 + Math.sin(t * 2.2 + beacon.angle) * 0.14;
    }
    if (ringRef.current) {
      const pulse = active ? 1.18 + Math.sin(t * 5) * 0.08 : 1 + Math.sin(t * 2 + beacon.angle) * 0.05;
      ringRef.current.scale.set(pulse, pulse, 1);
    }
  });

  const baseEmissive = active ? 1.9 : discovered ? 1.25 : 0.65;

  return (
    <group
      position={beacon.position}
      onClick={(e) => {
        e.stopPropagation();
        onSelect(beacon.id);
      }}
    >
      {/* Octagonal pedestal */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.78, 0.94, 0.32, 8]} />
        <meshStandardMaterial
          color="#1e1b2e"
          metalness={0.72}
          roughness={0.28}
          emissive={beacon.color}
          emissiveIntensity={active ? 0.5 : 0.18}
        />
      </mesh>

      {/* Proximity ground halo ring */}
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.04, 0]}>
        <ringGeometry args={[1.18, 1.38, 36]} />
        <meshBasicMaterial
          color={discovered ? beacon.color : '#8B5CF6'}
          transparent
          opacity={active ? 0.92 : discovered ? 0.68 : 0.38}
          side={THREE.DoubleSide}
        />
      </mesh>

      {/* Translucent holographic light beam column */}
      <mesh position={[0, 1.38, 0]}>
        <cylinderGeometry args={[0.24, 0.42, 2.25, 16, 1, true]} />
        <meshBasicMaterial
          color={beacon.color}
          transparent
          opacity={active ? 0.42 : discovered ? 0.28 : 0.16}
          side={THREE.DoubleSide}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>

      {/* Floating rotating beacon core */}
      <mesh ref={gemRef} position={[0, 2.65, 0]}>
        <octahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          color={beacon.color}
          emissive={beacon.color}
          emissiveIntensity={baseEmissive}
          metalness={0.45}
          roughness={0.18}
        />
      </mesh>

      {/* Floating 3D label (zIndexRange keeps it beneath Navbar and modals) */}
      <Html position={[0, 3.45, 0]} center zIndexRange={[10, 0]}>
        <button
          type="button"
          onClick={() => onSelect(beacon.id)}
          className={`explorer-beacon-label ${active ? 'is-active' : ''} ${
            discovered ? 'is-discovered' : ''
          }`}
        >
          <span
            aria-hidden="true"
            className="inline-block h-1.5 w-1.5 rounded-full"
            style={{ backgroundColor: beacon.color }}
          />
          <span>{beacon.shortLabel}</span>
          {discovered && <span aria-hidden="true">✓</span>}
        </button>
      </Html>
    </group>
  );
}

function SkillCrystal({ crystal, collected }) {
  const meshRef = useRef(null);

  useFrame((state) => {
    if (!meshRef.current || collected) return;
    const t = state.clock.elapsedTime;
    meshRef.current.rotation.y = t * 1.9 + crystal.position[0];
    meshRef.current.rotation.x = Math.sin(t * 1.4 + crystal.position[2]) * 0.28;
    meshRef.current.position.y = crystal.position[1] + Math.sin(t * 2.6 + crystal.position[0]) * 0.16;
  });

  if (collected) return null;

  return (
    <group position={[crystal.position[0], 0, crystal.position[2]]}>
      <mesh ref={meshRef} position={[0, crystal.position[1], 0]}>
        <octahedronGeometry args={[0.28, 0]} />
        <meshStandardMaterial
          color={crystal.color}
          emissive={crystal.color}
          emissiveIntensity={1.25}
          metalness={0.35}
          roughness={0.15}
        />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.05, 0]}>
        <ringGeometry args={[0.26, 0.36, 20]} />
        <meshBasicMaterial color={crystal.color} transparent opacity={0.4} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

function ExplorerScene({
  isPlaying,
  keysRef,
  droneStateRef,
  targetBeaconIdRef,
  tourActiveRef,
  discoveredSet,
  collectedSet,
  activeBeaconId,
  onSelectBeacon,
  onDiscoverBeacon,
  onCollectCrystal,
  onCancelAutoPilot,
  isMobile,
  reducedMotion,
  burstRef,
  resetSignal,
}) {
  const { camera } = useThree();
  const droneRef = useRef(null);
  const wingRingRef = useRef(null);
  const thrusterLRef = useRef(null);
  const thrusterRRef = useRef(null);
  const trailRefs = useRef([]);
  const trailPositions = useRef(
    Array.from({ length: TRAIL_COUNT }, () => new THREE.Vector3(0, 0.9, 0))
  );
  const tourPauseTimerRef = useRef(0);
  const camTargetRef = useRef(new THREE.Vector3(0, 1.0, 0));
  const camGoalPosRef = useRef(new THREE.Vector3(0, 7.6, 13.5));

  // Reset drone transform cleanly on resetSignal
  useEffect(() => {
    droneStateRef.current.x = 0;
    droneStateRef.current.z = 0;
    droneStateRef.current.vx = 0;
    droneStateRef.current.vz = 0;
    droneStateRef.current.heading = 0;
    tourPauseTimerRef.current = 0;
    trailPositions.current.forEach((p) => p.set(0, 0.9, 0));
    if (droneRef.current) {
      droneRef.current.position.set(0, 0.9, 0);
      droneRef.current.rotation.set(0, 0, 0);
    }
  }, [droneStateRef, resetSignal]);

  const discoveredRef = useRef(discoveredSet);
  const collectedRef = useRef(collectedSet);
  useEffect(() => {
    discoveredRef.current = discoveredSet;
  }, [discoveredSet]);
  useEffect(() => {
    collectedRef.current = collectedSet;
  }, [collectedSet]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const d = droneStateRef.current;
    const keys = keysRef.current;

    // 1. Read manual keyboard input
    let ix = 0;
    let iz = 0;
    if (isPlaying) {
      if (keys.KeyW || keys.ArrowUp) iz -= 1;
      if (keys.KeyS || keys.ArrowDown) iz += 1;
      if (keys.KeyA || keys.ArrowLeft) ix -= 1;
      if (keys.KeyD || keys.ArrowRight) ix += 1;
    }

    const hasManualInput = ix !== 0 || iz !== 0;
    if (hasManualInput && (targetBeaconIdRef.current || tourActiveRef.current)) {
      targetBeaconIdRef.current = null;
      tourActiveRef.current = false;
      tourPauseTimerRef.current = 0;
      onCancelAutoPilot();
    }

    const boost = Boolean(keys.ShiftLeft || keys.ShiftRight);
    const maxSpeed = boost ? 11.2 : 6.8;

    let movingSpeed = 0;
    let turnTilt = 0;

    if (hasManualInput) {
      const len = Math.hypot(ix, iz) || 1;
      const nx = ix / len;
      const nz = iz / len;
      d.vx += (nx * maxSpeed - d.vx) * Math.min(1, delta * 7.2);
      d.vz += (nz * maxSpeed - d.vz) * Math.min(1, delta * 7.2);
      turnTilt = -nx * (boost ? 0.36 : 0.25);
    } else if (targetBeaconIdRef.current) {
      const targetBeacon = BEACONS.find((b) => b.id === targetBeaconIdRef.current);
      if (targetBeacon) {
        // Park slightly toward center so drone frames the beacon nicely
        const stopDist = 1.65;
        const bx = targetBeacon.position[0];
        const bz = targetBeacon.position[2];
        const bLen = Math.hypot(bx, bz) || 1;
        const goalX = bx - (bx / bLen) * stopDist;
        const goalZ = bz - (bz / bLen) * stopDist;
        const dx = goalX - d.x;
        const dz = goalZ - d.z;
        const dist = Math.hypot(dx, dz);

        if (dist > 0.22) {
          const speed = Math.min(7.8, Math.max(2.6, dist * 2.2));
          d.vx += ((dx / dist) * speed - d.vx) * Math.min(1, delta * 6.0);
          d.vz += ((dz / dist) * speed - d.vz) * Math.min(1, delta * 6.0);
        } else {
          d.vx *= Math.pow(0.05, delta);
          d.vz *= Math.pow(0.05, delta);
          if (tourActiveRef.current) {
            tourPauseTimerRef.current += delta;
            if (tourPauseTimerRef.current >= 2.8) {
              tourPauseTimerRef.current = 0;
              const nextUndiscovered = BEACONS.find(
                (b) => !discoveredRef.current.has(b.id)
              );
              if (nextUndiscovered) {
                targetBeaconIdRef.current = nextUndiscovered.id;
              } else {
                tourActiveRef.current = false;
                targetBeaconIdRef.current = null;
                onCancelAutoPilot();
              }
            }
          } else {
            targetBeaconIdRef.current = null;
          }
        }
      }
    } else {
      d.vx *= Math.pow(0.015, delta);
      d.vz *= Math.pow(0.015, delta);
    }

    // Move & clamp smoothly inside circular arena
    d.x += d.vx * delta;
    d.z += d.vz * delta;
    const rad = Math.hypot(d.x, d.z);
    if (rad > MAX_DRONE_RADIUS) {
      d.x = (d.x / rad) * MAX_DRONE_RADIUS;
      d.z = (d.z / rad) * MAX_DRONE_RADIUS;
      d.vx *= 0.25;
      d.vz *= 0.25;
    }

    movingSpeed = Math.hypot(d.vx, d.vz);
    if (movingSpeed > 0.25) {
      const targetHeading = Math.atan2(d.vx, d.vz);
      let diff = targetHeading - d.heading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      d.heading += diff * Math.min(1, delta * 8.5);
      if (!hasManualInput) turnTilt = THREE.MathUtils.clamp(-diff * 0.45, -0.28, 0.28);
    }

    // 2. Update Hover-Drone visual transform & thruster flames
    const hoverY = 0.92 + (reducedMotion ? 0 : Math.sin(t * 3.1) * 0.12);
    if (droneRef.current) {
      droneRef.current.position.set(d.x, hoverY, d.z);
      droneRef.current.rotation.y = d.heading;
      droneRef.current.rotation.z = THREE.MathUtils.lerp(
        droneRef.current.rotation.z,
        turnTilt,
        Math.min(1, delta * 8)
      );
      droneRef.current.rotation.x = THREE.MathUtils.lerp(
        droneRef.current.rotation.x,
        Math.min(0.28, movingSpeed * 0.025),
        Math.min(1, delta * 8)
      );
    }
    if (wingRingRef.current) {
      wingRingRef.current.rotation.z += delta * (boost ? 4.2 : 1.6);
    }
    const flameScale = 0.55 + Math.min(1.6, movingSpeed * 0.16) + (boost ? 0.55 : 0);
    if (thrusterLRef.current) thrusterLRef.current.scale.set(1, flameScale, 1);
    if (thrusterRRef.current) thrusterRRef.current.scale.set(1, flameScale, 1);

    // 3. Thruster trail orbs (zero React churn)
    trailPositions.current[0].set(
      d.x - Math.sin(d.heading) * 0.62,
      hoverY - 0.02,
      d.z - Math.cos(d.heading) * 0.62
    );
    for (let i = TRAIL_COUNT - 1; i > 0; i--) {
      trailPositions.current[i].lerp(trailPositions.current[i - 1], Math.min(1, delta * 18));
    }
    for (let i = 0; i < TRAIL_COUNT; i++) {
      const orb = trailRefs.current[i];
      if (!orb) continue;
      orb.position.copy(trailPositions.current[i]);
      const fade = 1 - i / TRAIL_COUNT;
      const sc = fade * (0.2 + Math.min(0.18, movingSpeed * 0.018));
      orb.scale.setScalar(Math.max(0.01, sc));
    }

    // 4. Beacon proximity discovery
    for (const beacon of BEACONS) {
      const dist = Math.hypot(d.x - beacon.position[0], d.z - beacon.position[2]);
      if (dist < BEACON_DISCOVER_RADIUS && !discoveredRef.current.has(beacon.id)) {
        discoveredRef.current = new Set(discoveredRef.current).add(beacon.id);
        burstRef.current?.(beacon.position[0], 1.5, beacon.position[2], beacon.color, 26, 4.8);
        onDiscoverBeacon(beacon.id);
      }
    }

    // 5. Skill crystal collection
    for (const crystal of CRYSTALS) {
      if (collectedRef.current.has(crystal.id)) continue;
      const dist = Math.hypot(d.x - crystal.position[0], d.z - crystal.position[2]);
      if (dist < CRYSTAL_COLLECT_RADIUS) {
        collectedRef.current = new Set(collectedRef.current).add(crystal.id);
        burstRef.current?.(crystal.position[0], 1.0, crystal.position[2], crystal.color, 18, 4.2);
        onCollectCrystal(crystal.id);
      }
    }

    // 6. Smooth chase / arena overview camera (no scroll hijack)
    if (isPlaying || targetBeaconIdRef.current || movingSpeed > 0.2) {
      const followBack = isMobile ? 8.8 : 7.8;
      const camX = d.x * 0.55 - Math.sin(d.heading) * (followBack * 0.32);
      const camZ = d.z * 0.55 + followBack + 2.4;
      camGoalPosRef.current.set(camX, isMobile ? 7.9 : 6.6, camZ);
      camTargetRef.current.set(d.x * 0.65, 0.9, d.z * 0.65);
    } else {
      const orbitX = Math.sin(t * 0.14) * 2.2;
      camGoalPosRef.current.set(orbitX, isMobile ? 9.4 : 8.2, isMobile ? 16.5 : 14.5);
      camTargetRef.current.set(0, 0.9, -0.5);
    }
    camera.position.lerp(camGoalPosRef.current, Math.min(1, delta * 3.0));
    camera.lookAt(camTargetRef.current);
  });

  return (
    <>
      <color attach="background" args={['#0A0912']} />
      <fog attach="fog" args={['#0A0912', 18, 44]} />

      <ambientLight intensity={0.72} color="#c4b5fd" />
      <directionalLight position={[8, 14, 10]} intensity={1.85} color="#ffffff" />
      <pointLight position={[-8, 6, -6]} intensity={55} color="#8B5CF6" distance={26} />
      <pointLight position={[8, 5, 6]} intensity={42} color="#FF6B00" distance={22} />

      <CosmicStars isMobile={isMobile} />
      <ArenaPlatform />

      {/* 6 Interactive Beacons */}
      {BEACONS.map((beacon) => (
        <BeaconPillar
          key={beacon.id}
          beacon={beacon}
          discovered={discoveredSet.has(beacon.id)}
          active={activeBeaconId === beacon.id}
          onSelect={onSelectBeacon}
        />
      ))}

      {/* 8 Spinning Skill Crystals */}
      {CRYSTALS.map((crystal) => (
        <SkillCrystal
          key={crystal.id}
          crystal={crystal}
          collected={collectedSet.has(crystal.id)}
        />
      ))}

      {/* Thruster orange trail orbs */}
      {Array.from({ length: TRAIL_COUNT }).map((_, i) => (
        <mesh
          key={`trail-${i}`}
          ref={(el) => {
            trailRefs.current[i] = el;
          }}
          position={[0, 0.9, 0]}
        >
          <sphereGeometry args={[0.42, 10, 10]} />
          <meshBasicMaterial
            color={i % 2 === 0 ? '#FF6B00' : '#FDBA74'}
            transparent
            opacity={0.7 - i * 0.08}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
          />
        </mesh>
      ))}

      {/* Stylized Hover-Drone Player Vehicle */}
      <group ref={droneRef} position={[0, 0.9, 0]}>
        {/* Fuselage core */}
        <mesh scale={[0.92, 0.42, 1.4]}>
          <octahedronGeometry args={[0.48, 0]} />
          <meshStandardMaterial
            color="#f8fafc"
            metalness={0.72}
            roughness={0.22}
            emissive="#4c1d95"
            emissiveIntensity={0.45}
          />
        </mesh>

        {/* Glowing visor */}
        <mesh position={[0, 0.14, 0.24]} scale={[0.62, 0.3, 0.65]}>
          <sphereGeometry args={[0.32, 16, 12]} />
          <meshStandardMaterial
            color="#22D3EE"
            emissive="#22D3EE"
            emissiveIntensity={1.1}
            metalness={0.3}
            roughness={0.1}
          />
        </mesh>

        {/* Swept wing fins */}
        <mesh position={[-0.56, 0, -0.06]} rotation={[0, 0.25, -0.15]}>
          <boxGeometry args={[0.56, 0.06, 0.32]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.85}
            metalness={0.55}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0.56, 0, -0.06]} rotation={[0, -0.25, 0.15]}>
          <boxGeometry args={[0.56, 0.06, 0.32]} />
          <meshStandardMaterial
            color="#8B5CF6"
            emissive="#8B5CF6"
            emissiveIntensity={0.85}
            metalness={0.55}
            roughness={0.25}
          />
        </mesh>

        {/* Under-hull rotating ring */}
        <mesh ref={wingRingRef} position={[0, -0.22, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.56, 0.025, 8, 28]} />
          <meshBasicMaterial color="#D8B4FE" transparent opacity={0.75} />
        </mesh>

        {/* Dual glowing #FF6B00 thrusters */}
        <mesh
          ref={thrusterLRef}
          position={[-0.22, -0.02, -0.68]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <coneGeometry args={[0.12, 0.52, 10]} />
          <meshBasicMaterial color="#FF6B00" transparent opacity={0.92} />
        </mesh>
        <mesh
          ref={thrusterRRef}
          position={[0.22, -0.02, -0.68]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <coneGeometry args={[0.12, 0.52, 10]} />
          <meshBasicMaterial color="#FF6B00" transparent opacity={0.92} />
        </mesh>
      </group>

      <ParticleBurstSystem burstRef={burstRef} />
    </>
  );
}

function HologramCard({ beacon, onClose, onVoicePresent }) {
  if (!beacon) return null;

  return (
    <motion.div
      key={beacon.id}
      initial={{ opacity: 0, y: 12, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.97 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
      className="explorer-hologram-card rounded-2xl p-4 sm:p-5"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full"
              style={{ backgroundColor: beacon.color }}
            />
            <span className="explorer-accent-violet">Discovered</span>
          </div>
          <h3 className="mt-1.5 font-heading text-base font-semibold leading-snug sm:text-lg">
            {beacon.title}
          </h3>
          <p className="explorer-accent-violet mt-0.5 font-mono text-[10px] uppercase tracking-[0.14em]">
            {beacon.subtitle}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Dismiss beacon hologram card"
          className="explorer-ctrl-btn flex h-7 w-7 shrink-0 items-center justify-center rounded-lg"
        >
          <X className="h-3.5 w-3.5" aria-hidden="true" />
        </button>
      </div>

      <p className="mt-3 text-xs leading-relaxed text-slate-200 sm:text-[13px]">
        {beacon.description}
      </p>

      <div className="mt-3 flex flex-wrap gap-1.5">
        {beacon.highlights.map((chip) => (
          <span
            key={chip}
            className="explorer-chip rounded-full border px-2.5 py-0.5 font-mono text-[10px]"
          >
            {chip}
          </span>
        ))}
      </div>

      {(beacon.liveUrl || beacon.repoUrl || beacon.projectId) && (
        <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
          {beacon.projectId && (
            <button
              type="button"
              onClick={() => onVoicePresent(beacon.projectId)}
              className="explorer-orange-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold"
            >
              <Mic className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Voice Present</span>
            </button>
          )}
          {beacon.liveUrl && (
            <a
              href={beacon.liveUrl}
              target="_blank"
              rel="noreferrer"
              className="explorer-ctrl-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px]"
            >
              <ExternalLink className="h-3 w-3" aria-hidden="true" />
              <span>Live Demo</span>
            </a>
          )}
          {beacon.repoUrl && (
            <a
              href={beacon.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="explorer-ctrl-btn inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px]"
            >
              <GitHubIcon className="h-3 w-3" aria-hidden="true" />
              <span>GitHub</span>
            </a>
          )}
        </div>
      )}
    </motion.div>
  );
}

export function Showcase3D() {
  const { hash } = useLocation();
  const prefersReduced = useReducedMotion();
  const audioOn = useHydrophone();
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 640 : false
  );

  const [isPlaying, setIsPlaying] = useState(false);
  const [tourActive, setTourActive] = useState(false);
  const [discoveredIds, setDiscoveredIds] = useState(() => new Set());
  const [collectedIds, setCollectedIds] = useState(() => new Set());
  const [activeBeaconId, setActiveBeaconId] = useState(null);
  const [allCompleted, setAllCompleted] = useState(false);
  const [presenterProject, setPresenterProject] = useState(null);
  const [resetSignal, setResetSignal] = useState(0);

  const keysRef = useRef({});
  const droneStateRef = useRef({ x: 0, z: 0, vx: 0, vz: 0, heading: 0 });
  const targetBeaconIdRef = useRef(null);
  const tourActiveRef = useRef(false);
  const burstRef = useRef(null);
  const gameSectionRef = useRef(null);

  useEffect(() => {
    const onResize = () => setIsMobile(window.innerWidth < 640);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Cross-route smooth scroll when navigating to /#showcase
  useEffect(() => {
    if (hash !== '#showcase') return undefined;
    let attempts = 0;
    const scrollToSection = () => {
      const section = document.getElementById('showcase');
      if (!section) return false;
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return true;
    };
    const timer = window.setInterval(() => {
      attempts += 1;
      if (scrollToSection() || attempts >= 10) window.clearInterval(timer);
    }, 90);
    scrollToSection();
    return () => window.clearInterval(timer);
  }, [hash]);

  // Capture keyboard steering only when actively playing and no modal/input is active
  useEffect(() => {
    const movementCodes = new Set([
      'KeyW',
      'KeyA',
      'KeyS',
      'KeyD',
      'ArrowUp',
      'ArrowDown',
      'ArrowLeft',
      'ArrowRight',
      'ShiftLeft',
      'ShiftRight',
    ]);

    const onKeyDown = (e) => {
      if (!isPlaying || presenterProject) return;
      const tag = e.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (!movementCodes.has(e.code)) return;
      if (e.code.startsWith('Arrow')) e.preventDefault();
      keysRef.current[e.code] = true;
    };

    const onKeyUp = (e) => {
      if (movementCodes.has(e.code)) {
        keysRef.current[e.code] = false;
      }
    };

    const onBlur = () => {
      keysRef.current = {};
    };

    window.addEventListener('keydown', onKeyDown, { passive: false });
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [isPlaying, presenterProject]);

  const handleClosePresenter = useCallback(() => {
    setPresenterProject(null);
  }, []);

  const handleVoicePresent = useCallback((projectId) => {
    const project = PROJECTS.find((p) => p.id === projectId);
    if (!project) return;
    keysRef.current = {};
    tourActiveRef.current = false;
    setTourActive(false);
    setPresenterProject(project);
  }, []);

  const handleSelectBeacon = useCallback((beaconId) => {
    setIsPlaying(true);
    tourActiveRef.current = false;
    setTourActive(false);
    targetBeaconIdRef.current = beaconId;
    setActiveBeaconId(beaconId);
  }, []);

  const handleDiscoverBeacon = useCallback((beaconId) => {
    hydrophoneAudio.playBeaconChime();
    setActiveBeaconId(beaconId);
    setDiscoveredIds((prev) => {
      if (prev.has(beaconId)) return prev;
      const next = new Set(prev);
      next.add(beaconId);
      if (next.size === BEACONS.length) {
        setAllCompleted(true);
        hydrophoneAudio.playCelebrationChord();
        burstRef.current?.(0, 1.4, 0, '#FF6B00', 26, 6.2);
        burstRef.current?.(0, 1.8, 0, '#8B5CF6', 26, 6.8);
        burstRef.current?.(0, 2.1, 0, '#22D3EE', 18, 5.6);
      }
      return next;
    });
  }, []);

  const handleCollectCrystal = useCallback((crystalId) => {
    setCollectedIds((prev) => {
      if (prev.has(crystalId)) return prev;
      const next = new Set(prev);
      next.add(crystalId);
      hydrophoneAudio.playCrystalChime(next.size - 1);
      return next;
    });
  }, []);

  const handleCancelAutoPilot = useCallback(() => {
    setTourActive(false);
  }, []);

  const handleToggleTour = useCallback(() => {
    setIsPlaying(true);
    if (tourActiveRef.current) {
      tourActiveRef.current = false;
      targetBeaconIdRef.current = null;
      setTourActive(false);
      return;
    }
    const nextUndiscovered = BEACONS.find((b) => !discoveredIds.has(b.id)) || BEACONS[0];
    tourActiveRef.current = true;
    targetBeaconIdRef.current = nextUndiscovered.id;
    setTourActive(true);
  }, [discoveredIds]);

  const handleReset = useCallback(() => {
    keysRef.current = {};
    tourActiveRef.current = false;
    targetBeaconIdRef.current = null;
    setTourActive(false);
    setDiscoveredIds(new Set());
    setCollectedIds(new Set());
    setActiveBeaconId(null);
    setAllCompleted(false);
    setResetSignal((n) => n + 1);
  }, []);

  const activeBeacon = useMemo(
    () => BEACONS.find((b) => b.id === activeBeaconId) ?? null,
    [activeBeaconId]
  );

  return (
    <section
      id="showcase"
      ref={gameSectionRef}
      aria-labelledby="explorer-heading"
      className="cosmic-showcase-section relative z-10 mt-24 scroll-mt-28 overflow-hidden rounded-[2rem] border p-5 sm:p-8 lg:p-10"
    >
      <div className="mx-auto max-w-7xl">
        {/* Section Heading */}
        <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.22em] theme-accent-primary">
              <Compass className="h-3.5 w-3.5" aria-hidden="true" />
              Playable 3D Mini-Game
            </p>
            <h2
              id="explorer-heading"
              className="mt-2 font-heading text-3xl font-semibold tracking-tight theme-text-primary sm:text-4xl"
            >
              Portfolio Explorer
            </h2>
            <p className="mt-2 text-sm leading-relaxed theme-text-muted sm:text-base">
              Pilot the hover-drone with <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px]">WASD</kbd> / Arrow keys (+ <kbd className="rounded border border-white/15 bg-white/5 px-1.5 py-0.5 font-mono text-[11px]">Shift</kbd> boost), tap any beacon for Auto-Pilot, or start the Auto-Pilot Tour.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleToggleTour}
              aria-pressed={tourActive}
              className={`explorer-ctrl-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-semibold ${
                tourActive ? 'is-active' : ''
              }`}
            >
              <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{tourActive ? 'Stop Auto-Pilot' : 'Auto-Pilot Tour'}</span>
            </button>
            <button
              type="button"
              onClick={handleReset}
              className="explorer-ctrl-btn inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-xs"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset</span>
            </button>
            <button
              type="button"
              onClick={() => hydrophoneAudio.toggle()}
              aria-pressed={audioOn}
              aria-label={audioOn ? 'Mute Explorer chimes and soundscape' : 'Enable Explorer chimes and soundscape'}
              className={`explorer-ctrl-btn inline-flex items-center gap-1.5 rounded-xl px-3 py-2 font-mono text-xs ${
                audioOn ? 'is-active' : ''
              }`}
            >
              {audioOn ? (
                <Volume2 className="h-3.5 w-3.5" aria-hidden="true" />
              ) : (
                <VolumeX className="h-3.5 w-3.5" aria-hidden="true" />
              )}
              <span className="hidden sm:inline">{audioOn ? 'SFX On' : 'Muted'}</span>
            </button>
          </div>
        </div>

        {/* 3D Arena Stage */}
        <div
          onClick={() => {
            if (!isPlaying) setIsPlaying(true);
          }}
          className="explorer-shell relative h-[430px] w-full overflow-hidden rounded-3xl sm:h-[540px]"
        >
          <Canvas
            camera={{ position: [0, 8.2, 14.5], fov: 44, near: 0.1, far: 90 }}
            dpr={[1, 1.5]}
            gl={{ antialias: true, alpha: false, powerPreference: 'high-performance' }}
          >
            <ExplorerScene
              isPlaying={isPlaying}
              keysRef={keysRef}
              droneStateRef={droneStateRef}
              targetBeaconIdRef={targetBeaconIdRef}
              tourActiveRef={tourActiveRef}
              discoveredSet={discoveredIds}
              collectedSet={collectedIds}
              activeBeaconId={activeBeaconId}
              onSelectBeacon={handleSelectBeacon}
              onDiscoverBeacon={handleDiscoverBeacon}
              onCollectCrystal={handleCollectCrystal}
              onCancelAutoPilot={handleCancelAutoPilot}
              isMobile={isMobile}
              reducedMotion={prefersReduced}
              burstRef={burstRef}
              resetSignal={resetSignal}
            />
          </Canvas>

          {/* Top-Left Live Tracker HUD */}
          <div className="pointer-events-none absolute left-3 top-3 z-20 flex flex-col gap-2 sm:left-4 sm:top-4">
            <div className="explorer-hud-pill inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold">
              <CheckCircle2 className="explorer-accent-violet h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Beacons Discovered: <span className="explorer-accent-orange">{discoveredIds.size}</span> / {BEACONS.length}
              </span>
            </div>
            <div className="explorer-hud-pill inline-flex items-center gap-2 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold">
              <Gem className="explorer-accent-cyan h-3.5 w-3.5" aria-hidden="true" />
              <span>
                Skill Crystals: <span className="explorer-accent-violet">{collectedIds.size}</span> / {CRYSTALS.length}
              </span>
            </div>
          </div>

          {/* Right-Side Cosmic Glass Hologram Card (Desktop overlay; rendered cleanly below arena on mobile) */}
          <div className="absolute right-4 top-4 z-20 hidden w-[320px] max-w-[42%] sm:block">
            <AnimatePresence mode="wait">
              {activeBeacon && (
                <HologramCard
                  beacon={activeBeacon}
                  onClose={() => setActiveBeaconId(null)}
                  onVoicePresent={handleVoicePresent}
                />
              )}
            </AnimatePresence>
          </div>

          {/* Play / Focus Pill (keeps page scroll smooth until actively engaged) */}
          <AnimatePresence>
            {!isPlaying && !tourActive && (
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 8 }}
                className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4"
              >
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsPlaying(true);
                  }}
                  className="explorer-orange-btn pointer-events-auto inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-mono text-xs font-bold uppercase tracking-wider"
                >
                  <Play className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
                  <span>Play 3D Explorer</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Subtle keyboard hint while active */}
          {isPlaying && !allCompleted && (
            <div className="explorer-hud-pill pointer-events-none absolute bottom-3 left-3 z-20 hidden rounded-lg px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.12em] sm:block">
              WASD / Arrows · Shift Boost · Click any beacon
            </div>
          )}
        </div>

        {/* Mobile Hologram Card (non-blocking below arena so drone stays fully visible) */}
        <div className="mt-4 sm:hidden">
          <AnimatePresence mode="wait">
            {activeBeacon && (
              <HologramCard
                beacon={activeBeacon}
                onClose={() => setActiveBeaconId(null)}
                onVoicePresent={handleVoicePresent}
              />
            )}
          </AnimatePresence>
        </div>

        {/* Completion Reward Banner */}
        <AnimatePresence>
          {allCompleted && (
            <motion.div
              initial={{ opacity: 0, y: 12, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8 }}
              className="explorer-completion-banner mt-5 flex flex-col items-start justify-between gap-4 rounded-2xl p-5 sm:flex-row sm:items-center sm:p-6"
            >
              <div className="flex items-start gap-3">
                <span className="explorer-accent-orange flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#FF6B00]/40 bg-[#FF6B00]/15">
                  <Sparkles className="h-5 w-5" aria-hidden="true" />
                </span>
                <div>
                  <p className="explorer-accent-violet font-mono text-[10px] uppercase tracking-[0.2em]">
                    Mission Complete · 6/6 Beacons · {collectedIds.size}/{CRYSTALS.length} Crystals
                  </p>
                  <h3 className="mt-1 font-heading text-xl font-semibold">
                    All Systems Explored! Ready to collaborate?
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <a
                  href={PROFILE.resumePath}
                  download="Addagada_Hemanth_Resume.pdf"
                  className="explorer-orange-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download Resume</span>
                </a>
                <Link
                  to="/contact"
                  className="explorer-ctrl-btn inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold"
                >
                  <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Contact Me</span>
                </Link>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Quick-Jump Beacon Bar (Touch / 1-click Auto-Pilot to any beacon) */}
        <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {BEACONS.map((beacon) => {
            const discovered = discoveredIds.has(beacon.id);
            const active = activeBeaconId === beacon.id;
            return (
              <button
                key={beacon.id}
                type="button"
                onClick={() => handleSelectBeacon(beacon.id)}
                className={`explorer-jump-btn flex items-center justify-between gap-2 rounded-xl px-3 py-2.5 text-left font-mono text-[11px] font-medium ${
                  active ? 'is-active' : ''
                } ${discovered ? 'is-discovered' : ''}`}
              >
                <span className="inline-flex min-w-0 items-center gap-2">
                  <span
                    aria-hidden="true"
                    className="h-2 w-2 shrink-0 rounded-full"
                    style={{ backgroundColor: beacon.color }}
                  />
                  <span className="truncate">{beacon.shortLabel}</span>
                </span>
                {discovered && (
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[#D8B4FE]" aria-hidden="true" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* Handoff directly to the interactive voice-narrated ProjectPresenterModal */}
      <ProjectPresenterModal
        project={presenterProject}
        onClose={handleClosePresenter}
      />
    </section>
  );
}
