import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Gauge, Square, Volume2, VolumeX } from 'lucide-react';
import { useVoiceNarrator, voiceNarrator } from '../utils/voiceNarrator';
import { WaveformBars } from './WaveformBars';

/**
 * Floating bottom-right mini controller rendered whenever narration is active.
 * Offers Mute, Voice Speed (1x / 1.25x), Stop, and live script preview caption.
 */
export function VoiceControlBar() {
  const { isPlaying, activeLabel, activeScript, isMuted, rate, source } = useVoiceNarrator();

  const statusLabel = isMuted
    ? 'Muted'
    : source === 'audio'
      ? 'HD Audio'
      : source === 'visual'
        ? 'Caption Mode'
        : 'Voice Synth';

  return (
    <AnimatePresence>
      {isPlaying && (
        <motion.aside
          role="region"
          aria-label="Voice Guide controls"
          initial={{ opacity: 0, y: 20, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 16, scale: 0.95 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed bottom-5 right-5 z-40 flex max-w-[calc(100vw-2.5rem)] flex-col gap-2 sm:max-w-sm"
        >
          {/* Compact caption strip when browser TTS falls back to visual script mode (bottom-left on desktop to stay clear of hero CTA pills) */}
          {source === 'visual' && activeScript && (
            <div className="rounded-2xl border border-[#00F0FF]/25 bg-[#080C17]/92 px-4 py-2.5 text-[11px] leading-relaxed text-slate-200 shadow-[0_14px_38px_-14px_rgba(0,0,0,0.85)] backdrop-blur-2xl lg:fixed lg:bottom-5 lg:left-5 lg:max-w-lg">
              {activeScript}
            </div>
          )}

          <div className="ml-auto flex items-center gap-2 rounded-2xl border border-[#00F0FF]/45 bg-[#080C17]/90 px-3.5 py-2.5 shadow-[0_18px_48px_-14px_rgba(0,0,0,0.9),0_0_28px_rgba(0,240,255,0.24)] backdrop-blur-2xl">
            <div className="flex items-center gap-2.5 border-r border-white/10 pr-2.5">
              <WaveformBars compact />
              <div className="max-w-[140px]">
                <p className="truncate font-heading text-xs font-semibold leading-tight text-white">
                  {activeLabel || 'Voice Guide'}
                </p>
                <p className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#7CF7FF]">
                  {statusLabel}
                </p>
              </div>
            </div>

            {/* Mute toggle */}
            <button
              type="button"
              onClick={() => voiceNarrator.toggleMute()}
              aria-label={isMuted ? 'Unmute narration' : 'Mute narration'}
              aria-pressed={isMuted}
              title={isMuted ? 'Unmute' : 'Mute'}
              className={`flex h-8 w-8 items-center justify-center rounded-xl border transition-all ${
                isMuted
                  ? 'border-rose-400/50 bg-rose-500/15 text-rose-300'
                  : 'border-white/10 bg-white/[0.06] text-slate-200 hover:border-[#00F0FF]/50 hover:text-[#00F0FF]'
              }`}
            >
              {isMuted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>

            {/* Voice speed toggle (1x / 1.25x) */}
            <button
              type="button"
              onClick={() => voiceNarrator.toggleRate()}
              aria-label={`Switch narration speed. Current speed ${rate}x`}
              title="Toggle speed (1x / 1.25x)"
              className="inline-flex h-8 items-center gap-1 rounded-xl border border-white/10 bg-white/[0.06] px-2.5 font-mono text-[11px] font-semibold text-[#8CF7FF] transition-all hover:border-[#7C3AED]/60 hover:bg-[#7C3AED]/20 hover:text-white"
            >
              <Gauge className="h-3 w-3 text-[#C4A6FF]" />
              <span>{rate}x</span>
            </button>

            {/* Stop button */}
            <button
              type="button"
              onClick={() => voiceNarrator.stop()}
              aria-label="Stop narration"
              title="Stop"
              className="flex h-8 w-8 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-slate-200 transition-all hover:border-[#00F0FF]/55 hover:bg-[#00F0FF]/15 hover:text-[#00F0FF]"
            >
              <Square className="h-3 w-3 fill-current" />
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
