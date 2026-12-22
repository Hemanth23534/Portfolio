import React from 'react';

/**
 * Animated neon cyan/violet equalizer waveform indicator for active narration.
 */
export function WaveformBars({ className = '', compact = false }) {
  const heights = compact ? ['h-2.5', 'h-3.5', 'h-2.5', 'h-3.5'] : ['h-3', 'h-4', 'h-3.5', 'h-4', 'h-3'];
  const delays = ['0ms', '140ms', '280ms', '90ms', '210ms'];

  return (
    <span
      aria-hidden="true"
      className={`inline-flex items-end gap-[2.5px] ${compact ? 'h-3.5' : 'h-4'} ${className}`}
    >
      {heights.map((h, i) => (
        <span
          key={i}
          style={{ animationDelay: delays[i] }}
          className={`voice-wave-bar w-[2.5px] rounded-full bg-gradient-to-t from-[#7C3AED] via-[#00F0FF] to-[#E0FCFF] shadow-[0_0_8px_rgba(0,240,255,0.7)] ${h}`}
        />
      ))}
    </span>
  );
}
