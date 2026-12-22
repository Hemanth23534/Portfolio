import React from 'react';
import { motion } from 'framer-motion';
import { KineticTitle } from './KineticTitle';

export function SectionHeader({
  eyebrow,
  title,
  highlight,
  description,
  accent = 'cyan',
  className = '',
}) {
  const accentColor = accent === 'violet' ? 'text-[#A78BFA]' : 'text-[#00F0FF]';
  const dotBg =
    accent === 'violet'
      ? 'bg-[#7C3AED] shadow-[0_0_12px_rgba(124,58,237,0.9)]'
      : 'bg-[#00F0FF] shadow-[0_0_12px_rgba(0,240,255,0.9)]';

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      className={`max-w-3xl ${className}`}
    >
      {eyebrow && (
        <div className="mb-4 inline-flex items-center gap-2.5 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-1.5 backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full ${dotBg}`} />
          <span className={`font-mono text-[11px] uppercase tracking-[0.2em] ${accentColor}`}>
            {eyebrow}
          </span>
        </div>
      )}
      <KineticTitle
        text={title}
        gradientText={highlight}
        className="text-4xl font-semibold tracking-tight text-white sm:text-5xl lg:text-[3.7rem] lg:leading-[1.06]"
      />
      {description && (
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-300/90 sm:text-lg">
          {description}
        </p>
      )}
    </motion.div>
  );
}
