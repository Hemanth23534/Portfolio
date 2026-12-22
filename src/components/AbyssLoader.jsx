import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';

/**
 * Terminal boot sequence with sonar rings, 000–100 counter, and circular iris reveal.
 */
export function AbyssLoader({ onComplete }) {
  const prefersReduced = useReducedMotion();
  const [visible, setVisible] = useState(true);
  const [count, setCount] = useState(0);
  const [revealing, setRevealing] = useState(false);

  useEffect(() => {
    const duration = prefersReduced ? 280 : 1250;
    const start = performance.now();
    let rafId;

    const tick = (now) => {
      const elapsed = now - start;
      const pct = Math.min(1, elapsed / duration);
      // Crisp ease-out progress
      const eased = 1 - Math.pow(1 - pct, 3);
      setCount(Math.round(eased * 100));

      if (pct < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setRevealing(true);
        window.setTimeout(() => {
          setVisible(false);
          onComplete?.();
        }, prefersReduced ? 120 : 620);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [prefersReduced, onComplete]);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          role="status"
          aria-live="polite"
          aria-label="Loading Addagada Hemanth portfolio"
          initial={{ clipPath: 'circle(150% at 50% 50%)', opacity: 1 }}
          animate={
            revealing
              ? { clipPath: 'circle(0% at 50% 50%)', opacity: 0.92 }
              : { clipPath: 'circle(150% at 50% 50%)', opacity: 1 }
          }
          exit={{ opacity: 0 }}
          transition={{ duration: prefersReduced ? 0.15 : 0.62, ease: [0.76, 0, 0.24, 1] }}
          className="theme-bg-canvas fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
        >
          {/* Expanding concentric sonar rings */}
          {!prefersReduced && (
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
              <span className="theme-sonar-ring soundwave-ring h-64 w-64 rounded-full border" />
              <span className="theme-sonar-ring soundwave-ring-delay absolute h-64 w-64 rounded-full border opacity-70" />
              <span className="theme-sonar-ring soundwave-ring-delay-2 absolute h-64 w-64 rounded-full border opacity-45" />
            </div>
          )}

          {/* Subtle radial glow */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute h-80 w-80 rounded-full opacity-35 blur-[95px]"
            style={{
              background:
                'radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 20%, transparent) 0%, color-mix(in srgb, var(--accent-secondary) 12%, transparent) 55%, transparent 78%)',
            }}
          />

          <div className="relative z-10 flex flex-col items-center px-6 text-center">
            <div className="theme-accent-primary space-y-1.5 text-left font-mono text-[10px] uppercase tracking-wide">
              <p>[INIT] LOADING ADDAGADA HEMANTH PORTFOLIO...</p>
              <p>HEMANTH_OS // v2.6</p>
              <p>[OK] LOADING 3D SHADERS...</p>
              <p>[OK] MOUNTING SAP/AWS/SERVICENOW CREDENTIALS...</p>
            </div>

            <div className="mt-7 flex items-center gap-4">
              <div className="theme-progress-track h-px w-20 sm:w-32">
                <div
                  className="theme-progress-fill h-full"
                  style={{ width: `${count}%` }}
                />
              </div>
              <span className="theme-accent-primary w-12 text-right font-mono text-sm font-semibold tabular-nums">
                {String(count).padStart(3, '0')}
              </span>
            </div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
