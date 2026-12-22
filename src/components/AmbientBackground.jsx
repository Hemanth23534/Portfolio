import React from 'react';

/**
 * Ambient obsidian backdrop with theme-aware radial glows, grid texture, and vignette.
 */
export function AmbientBackground() {
  return (
    <div
      aria-hidden="true"
      className="theme-bg-canvas pointer-events-none fixed inset-0 z-0 overflow-hidden"
    >
      {/* Top-left primary accent haze */}
      <div
        className="absolute -left-[16%] -top-[14%] h-[680px] w-[680px] rounded-full opacity-35 blur-[125px]"
        style={{
          background: 'var(--ambient-glow-left)',
        }}
      />

      {/* Mid-right secondary accent haze */}
      <div
        className="absolute -right-[12%] top-[14%] h-[720px] w-[720px] rounded-full opacity-35 blur-[135px]"
        style={{
          background: 'var(--ambient-glow-right)',
        }}
      />

      {/* Bottom ambient cyan-violet wash */}
      <div
        className="absolute -bottom-[24%] left-[24%] h-[560px] w-[780px] rounded-full opacity-28 blur-[135px]"
        style={{
          background: 'var(--ambient-glow-bottom)',
        }}
      />

      {/* Subtle architectural dot/line grid */}
      <div className="obsidian-grid absolute inset-0 opacity-[0.26]" />

      {/* Top edge accent */}
      <div className="theme-accent-rule absolute inset-x-0 top-0 h-px opacity-35" />

      {/* Edge vignette for depth & crisp text readability */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 42%, transparent 32%, var(--theme-vignette) 100%)',
        }}
      />
    </div>
  );
}
