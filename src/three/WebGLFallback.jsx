import React from 'react';

/**
 * Pure CSS crystalline obsidian prism fallback shown when WebGL is unavailable,
 * loses context, or encounters a runtime error.
 */
export function WebGLFallback({ compact = false }) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      <div
        className={`absolute rounded-full blur-[120px] transition-all duration-700 ${
          compact
            ? 'right-[8%] top-[12%] h-[300px] w-[300px] bg-[#00F0FF]/12'
            : 'right-[12%] top-[18%] h-[420px] w-[420px] bg-[#00F0FF]/16'
        }`}
      />
      <div
        className={`absolute rounded-full blur-[130px] transition-all duration-700 ${
          compact
            ? 'bottom-[10%] left-[6%] h-[280px] w-[280px] bg-[#7C3AED]/14'
            : 'bottom-[12%] left-[8%] h-[380px] w-[380px] bg-[#7C3AED]/18'
        }`}
      />
      {!compact && (
        <div className="absolute right-[16%] top-1/2 hidden -translate-y-1/2 lg:flex items-center justify-center">
          <div className="relative h-72 w-72 animate-float-slow">
            <div className="absolute inset-6 rotate-45 rounded-3xl border border-[#00F0FF]/30 bg-gradient-to-br from-white/10 via-[#07090F]/80 to-[#7C3AED]/25 shadow-[0_0_80px_rgba(0,240,255,0.18)] backdrop-blur-xl" />
            <div className="absolute inset-12 rotate-12 rounded-2xl border border-[#7C3AED]/40 bg-gradient-to-tr from-[#7C3AED]/20 via-transparent to-[#00F0FF]/20" />
            <div className="absolute inset-0 rounded-full border border-white/10" />
          </div>
        </div>
      )}
    </div>
  );
}
