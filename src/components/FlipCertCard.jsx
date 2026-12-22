import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BadgeCheck, RotateCw, ShieldCheck } from 'lucide-react';
import { TechBadge } from './TechBadge';

/**
 * Interactive 3D-flipping metallic glass certification card.
 * Supports both hover (desktop pointers) and click/Enter/Space toggle (touch & keyboard).
 */
export function FlipCertCard({ cert, index = 0 }) {
  const [clickedFlipped, setClickedFlipped] = useState(false);
  const [hovered, setHovered] = useState(false);

  const isFlipped = clickedFlipped !== hovered; // click toggles even while hovered
  const isViolet = cert.accent === 'violet';

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      setClickedFlipped((prev) => !prev);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.42, delay: index * 0.06, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1300 }}
      className="h-[310px] w-full"
    >
      <div
        role="button"
        tabIndex={0}
        aria-pressed={isFlipped}
        aria-label={`${cert.title} by ${cert.issuer}. Activate to flip for focus areas and skills.`}
        onClick={() => setClickedFlipped((prev) => !prev)}
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onKeyDown={handleKeyDown}
        className="group relative h-full w-full cursor-pointer rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/70"
      >
        <motion.div
          animate={{ rotateY: isFlipped ? 180 : 0 }}
          transition={{ duration: 0.62, ease: [0.22, 1, 0.36, 1] }}
          className="preserve-3d relative h-full w-full"
        >
          {/* FRONT FACE — Metallic Obsidian Glass */}
          <div
            className={`backface-hidden metallic-glass-surface absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border p-6 transition-shadow duration-300 ${
              isViolet
                ? 'border-[#7C3AED]/35 shadow-[0_20px_50px_-24px_rgba(124,58,237,0.45),inset_0_1px_0_rgba(255,255,255,0.22)] group-hover:border-[#A78BFA]/70'
                : 'border-[#00F0FF]/30 shadow-[0_20px_50px_-24px_rgba(0,240,255,0.38),inset_0_1px_0_rgba(255,255,255,0.22)] group-hover:border-[#00F0FF]/70'
            }`}
          >
            {/* Metallic diagonal sheen */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-12 -top-12 h-40 w-40 rounded-full opacity-35 blur-3xl"
              style={{
                background: isViolet ? 'var(--accent-secondary)' : 'var(--accent-primary)',
              }}
            />
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent ${
                isViolet ? 'via-[#C4A6FF]/75' : 'via-[#00F0FF]/75'
              } to-transparent`}
            />

            <div className="relative z-10 flex items-start justify-between gap-3">
              <div
                className={`flex h-12 w-12 items-center justify-center rounded-2xl border ${
                  isViolet
                    ? 'border-[#7C3AED]/50 bg-[#7C3AED]/18 text-[#D6C3FF] shadow-[0_0_24px_rgba(124,58,237,0.28)]'
                    : 'border-[#00F0FF]/45 bg-[#00F0FF]/14 text-[#89F8FF] shadow-[0_0_24px_rgba(0,240,255,0.25)]'
                }`}
              >
                <BadgeCheck className="h-6 w-6" />
              </div>
              <span
                className={`rounded-full border px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${
                  isViolet
                    ? 'border-[#7C3AED]/45 bg-[#7C3AED]/15 text-[#D6C3FF]'
                    : 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#7CF7FF]'
                }`}
              >
                {cert.shortCode}
              </span>
            </div>

            <div className="relative z-10 my-auto pt-4">
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                {cert.issuer}
              </p>
              <h2 className="mt-2 font-heading text-xl font-semibold leading-snug text-white">
                {cert.title}
              </h2>
            </div>

            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 font-mono text-[11px]">
              <span className="text-slate-300">{cert.date}</span>
              <span
                className={`inline-flex items-center gap-1.5 ${
                  isViolet ? 'text-[#C4A6FF]' : 'text-[#6DF6FF]'
                }`}
              >
                <span>Flip for skills</span>
                <RotateCw className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>

          {/* BACK FACE — Focus Areas & Skills */}
          <div
            style={{ transform: 'rotateY(180deg)' }}
            className={`backface-hidden absolute inset-0 flex flex-col justify-between overflow-hidden rounded-2xl border p-6 backdrop-blur-2xl ${
              isViolet
                ? 'border-[#A78BFA]/65 bg-gradient-to-br from-[#160D31]/95 via-[#0B0F1E]/96 to-[#07090F]/98 shadow-[0_24px_60px_-20px_rgba(124,58,237,0.5)]'
                : 'border-[#00F0FF]/60 bg-gradient-to-br from-[#062230]/95 via-[#0B0F1E]/96 to-[#07090F]/98 shadow-[0_24px_60px_-20px_rgba(0,240,255,0.42)]'
            }`}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-300">
                <ShieldCheck
                  className={`h-4 w-4 ${isViolet ? 'text-[#C4A6FF]' : 'text-[#00F0FF]'}`}
                />
                <span>Focus Areas</span>
              </div>
              <span className="font-mono text-[10px] uppercase tracking-wider text-slate-400">
                {cert.issuer}
              </span>
            </div>

            <div className="mt-3 flex-1">
              <p className="font-heading text-base font-semibold leading-snug text-white">
                {cert.focus}
              </p>

              <p className="mt-4 font-mono text-[10px] uppercase tracking-[0.2em] text-slate-400">
                Core Competencies
              </p>
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {cert.skills.map((skill) => (
                  <TechBadge key={skill} tone={cert.accent}>
                    {skill}
                  </TechBadge>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-white/10 pt-3.5 font-mono text-[11px]">
              <span className="text-slate-400">{cert.shortCode}</span>
              <span
                className={`inline-flex items-center gap-1.5 ${
                  isViolet ? 'text-[#C4A6FF]' : 'text-[#6DF6FF]'
                }`}
              >
                <span>Flip back</span>
                <RotateCw className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
}
