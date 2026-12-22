import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Cloud, Cpu, Mic, Smartphone, Square, Workflow } from 'lucide-react';
import { useVoiceNarrator, voiceNarrator } from '../utils/voiceNarrator';
import { assetUrl } from '../utils/assetUrl';
import { WaveformBars } from './WaveformBars';

const BADGE_META = [
  {
    label: 'SAP Joule AI',
    icon: Cpu,
    accent: 'cyan',
    className: '-left-3 top-6 sm:-left-11 sm:top-9',
    floatY: [-7, 7, -7],
    duration: 5.2,
    delay: 0,
  },
  {
    label: 'AWS Cloud',
    icon: Cloud,
    accent: 'violet',
    className: '-right-3 top-12 sm:-right-11 sm:top-16',
    floatY: [8, -6, 8],
    duration: 5.8,
    delay: 0.4,
  },
  {
    label: 'ServiceNow',
    icon: Workflow,
    accent: 'violet',
    className: '-left-3 bottom-20 sm:-left-12 sm:bottom-24',
    floatY: [6, -8, 6],
    duration: 6.1,
    delay: 0.8,
  },
  {
    label: 'Flutter',
    icon: Smartphone,
    accent: 'cyan',
    className: '-right-3 bottom-20 sm:-right-10 sm:bottom-24',
    floatY: [-6, 8, -6],
    duration: 5.4,
    delay: 1.1,
  },
];

export function TiltAvatarCard({ imageSrc = assetUrl('assets/avatar-3d.png'), alt = 'Addagada Hemanth 3D Avatar' }) {
  const containerRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const voice = useVoiceNarrator();
  const isIntroPlaying = voice.isPlaying && voice.activeId === 'intro';

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 190, damping: 22 });
  const smoothY = useSpring(mouseY, { stiffness: 190, damping: 22 });

  const rotateX = useTransform(smoothY, [0, 1], [11, -11]);
  const rotateY = useTransform(smoothX, [0, 1], [-11, 11]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const glareBackground = useMotionTemplate`radial-gradient(320px circle at ${glareX} ${glareY}, color-mix(in srgb, var(--accent-primary) 18%, transparent), color-mix(in srgb, var(--accent-secondary) 8%, transparent) 42%, transparent 72%)`;

  const handlePointerMove = (e) => {
    if (prefersReduced || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  return (
    <motion.div
      ref={containerRef}
      initial={{ opacity: 0, scale: 0.92, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ duration: 0.65, delay: 0.18, ease: [0.22, 1, 0.36, 1] }}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
      className="relative mx-auto flex w-full max-w-[390px] flex-col items-center justify-center py-6 sm:max-w-[430px]"
      style={{ perspective: 1200 }}
    >
      {/* Glowing Cyan / Violet radial aura behind the card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-8 top-4 h-64 w-64 rounded-full opacity-55 blur-[90px] animate-pulse-glow"
        style={{
          background: 'var(--ambient-glow-left)',
        }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-8 bottom-4 h-64 w-64 rounded-full opacity-60 blur-[95px] animate-pulse-glow"
        style={{
          background: 'var(--ambient-glow-right)',
          animationDelay: '1.6s',
        }}
      />

      {/* Interactive 3D tilting glass showcase card */}
      <motion.div
        style={
          prefersReduced
            ? { transformStyle: 'preserve-3d' }
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className={`relative w-full rounded-[2rem] border bg-white/[0.05] p-3 backdrop-blur-2xl transition-all duration-300 ${
          isIntroPlaying
            ? 'animate-narrating-glow border-[#00F0FF]'
            : 'border-white/15 shadow-[0_32px_90px_-24px_rgba(0,0,0,0.88),0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.28)]'
        }`}
      >
        {/* Top specular bevel hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-8 top-0 h-px bg-gradient-to-r from-transparent via-[#00F0FF]/70 to-transparent"
        />

        {/* Dynamic cursor glare overlay */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 rounded-[2rem]"
            style={{ background: glareBackground }}
          />
        )}

        {/* Avatar Viewport — rich obsidian gradient backing for transparent PNG 3D avatar */}
        <div className="relative overflow-hidden rounded-[1.45rem] border border-white/10 bg-gradient-to-b from-[#0C1728] via-[#080B14] to-[#160D2E]">
          {/* Internal cyan/violet studio rim backdrop behind cutout avatar */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background:
                'radial-gradient(circle at 26% 32%, color-mix(in srgb, var(--accent-primary) 16%, transparent), transparent 52%), radial-gradient(circle at 76% 42%, color-mix(in srgb, var(--accent-secondary) 18%, transparent), transparent 56%)',
            }}
          />

          {!imgFailed ? (
            <img
              src={imageSrc}
              alt={alt}
              onError={() => setImgFailed(true)}
              className="relative z-10 aspect-[4/5] w-full object-contain object-bottom px-2 pt-3 transition-transform duration-500 drop-shadow-[0_18px_36px_rgba(0,0,0,0.65)]"
              draggable={false}
            />
          ) : (
            <div className="flex aspect-[4/5] w-full flex-col items-center justify-center bg-gradient-to-br from-[#0B1020] via-[#07090F] to-[#1A1038] p-6 text-center">
              <div className="flex h-24 w-24 items-center justify-center rounded-3xl border border-[#00F0FF]/40 bg-[#00F0FF]/10 font-heading text-3xl font-bold text-white shadow-[0_0_40px_rgba(0,240,255,0.25)]">
                AH
              </div>
              <p className="mt-4 font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                Add /assets/avatar-3d.png
              </p>
            </div>
          )}

          {/* Subtle bottom obsidian gradient vignette */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-28 bg-gradient-to-t from-[#07090F]/92 via-[#07090F]/40 to-transparent"
          />

          {/* Compact identity footer bar inside glass viewport */}
          <div className="absolute inset-x-3.5 bottom-3.5 z-20 flex items-center justify-between rounded-xl border border-white/12 bg-[#07090F]/78 px-3.5 py-2.5 backdrop-blur-xl">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]" />
              <div>
                <p className="font-heading text-xs font-semibold leading-tight text-white">
                  Addagada Hemanth
                </p>
                <p className="font-mono text-[10px] text-slate-400">
                  5× Enterprise Certified
                </p>
              </div>
            </div>
            <span className="rounded-md border border-[#7C3AED]/45 bg-[#7C3AED]/20 px-2 py-0.5 font-mono text-[10px] font-medium text-[#D6C3FF]">
              3D
            </span>
          </div>
        </div>

        {/* 4 Floating Animated Tech Pills positioned around edges in 3D Z-space */}
        {BADGE_META.map((badge) => {
          const Icon = badge.icon;
          const isViolet = badge.accent === 'violet';

          return (
            <motion.div
              key={badge.label}
              animate={prefersReduced ? undefined : { y: badge.floatY }}
              transition={
                prefersReduced
                  ? undefined
                  : {
                      duration: badge.duration,
                      repeat: Infinity,
                      repeatType: 'mirror',
                      ease: 'easeInOut',
                      delay: badge.delay,
                    }
              }
              style={{ transform: 'translateZ(42px)' }}
              className={`absolute z-30 flex items-center gap-2 whitespace-nowrap rounded-full border px-3 py-1.5 backdrop-blur-xl shadow-[0_14px_34px_-10px_rgba(0,0,0,0.85)] sm:px-3.5 sm:py-2 ${
                isViolet
                  ? 'border-[#7C3AED]/55 bg-[#120B26]/82 text-[#E0D2FF] shadow-[0_0_24px_rgba(124,58,237,0.32)]'
                  : 'border-[#00F0FF]/50 bg-[#071520]/82 text-[#A7F9FF] shadow-[0_0_24px_rgba(0,240,255,0.28)]'
              } ${badge.className}`}
            >
              <Icon
                className={`h-3.5 w-3.5 shrink-0 ${
                  isViolet ? 'text-[#C4A6FF]' : 'text-[#00F0FF]'
                }`}
              />
              <span className="font-mono text-[11px] font-semibold tracking-wide">
                {badge.label}
              </span>
            </motion.div>
          );
        })}
      </motion.div>

      {/* Floating Glass Pill: Hear My 20-Second Intro */}
      <motion.button
        type="button"
        onClick={() => voiceNarrator.toggle('intro')}
        aria-pressed={isIntroPlaying}
        whileHover={prefersReduced ? undefined : { scale: 1.03, y: -2 }}
        whileTap={prefersReduced ? undefined : { scale: 0.98 }}
        className={`relative z-30 mt-5 inline-flex items-center gap-2.5 rounded-full border px-5 py-2.5 font-mono text-xs font-semibold tracking-wide backdrop-blur-2xl transition-all duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70 ${
          isIntroPlaying
            ? 'animate-narrating-glow border-[#00F0FF] bg-[#06202C]/90 text-white'
            : 'border-[#00F0FF]/45 bg-[#08121E]/82 text-[#9EF8FF] shadow-[0_14px_34px_-12px_rgba(0,0,0,0.85),0_0_24px_rgba(0,240,255,0.22)] hover:border-[#00F0FF] hover:bg-[#0B2233]/90 hover:text-white'
        }`}
      >
        {isIntroPlaying ? (
          <>
            <Square className="h-3.5 w-3.5 shrink-0 fill-[#00F0FF] text-[#00F0FF]" />
            <span>Stop Intro</span>
            <WaveformBars compact />
          </>
        ) : (
          <>
            <Mic className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" />
            <span>Hear My 20-Second Intro</span>
          </>
        )}
      </motion.button>
    </motion.div>
  );
}
