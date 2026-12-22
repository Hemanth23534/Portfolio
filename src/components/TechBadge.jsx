import React from 'react';

const TONE_MAP = {
  neutral:
    'border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25 hover:text-white',
  cyan:
    'border-[#00F0FF]/25 bg-[#00F0FF]/[0.07] text-[#6DF6FF] hover:border-[#00F0FF]/50 hover:shadow-[0_0_18px_rgba(0,240,255,0.18)]',
  violet:
    'border-[#7C3AED]/30 bg-[#7C3AED]/[0.1] text-[#C4A6FF] hover:border-[#7C3AED]/55 hover:shadow-[0_0_18px_rgba(124,58,237,0.22)]',
};

export function TechBadge({ children, tone = 'neutral', className = '' }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2.5 py-1 font-mono text-[11px] font-medium tracking-wide transition-all duration-200 ${TONE_MAP[tone] ?? TONE_MAP.neutral} ${className}`}
    >
      {children}
    </span>
  );
}
