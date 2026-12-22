import React, { useCallback, useState } from 'react';
import { motion } from 'framer-motion';

/**
 * Theme-token glass card with a cursor-reactive accent rim.
 */
export function GlassCard({
  children,
  accent = 'cyan',
  className = '',
  interactive = true,
  as = 'div',
  ...props
}) {
  const [spotlight, setSpotlight] = useState({ x: 50, y: 50, active: false });

  const handleMouseMove = useCallback(
    (e) => {
      if (!interactive) return;
      const rect = e.currentTarget.getBoundingClientRect();
      setSpotlight({
        x: ((e.clientX - rect.left) / rect.width) * 100,
        y: ((e.clientY - rect.top) / rect.height) * 100,
        active: true,
      });
    },
    [interactive]
  );

  const handleMouseLeave = useCallback(() => {
    setSpotlight((prev) => ({ ...prev, active: false }));
  }, []);

  const glowColor =
    accent === 'violet'
      ? 'color-mix(in srgb, var(--accent-secondary) 18%, transparent)'
      : 'color-mix(in srgb, var(--accent-primary) 16%, transparent)';

  const hoverClass = interactive
    ? accent === 'violet'
      ? 'glass-prism-card-violet hover:-translate-y-0.5'
      : 'glass-prism-card-cyan hover:-translate-y-0.5'
    : '';

  const Component = as === 'motion.article' ? motion.article : motion.div;

  return (
    <Component
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className={`glass-prism-card overflow-hidden rounded-2xl bg-white/5 backdrop-blur-xl border border-white/10 ${hoverClass} ${className}`}
      {...props}
    >
      {/* Top crisp glass bevel hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/25 to-transparent"
      />

      {/* Pointer-reactive subtle radial specular glow */}
      {interactive && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 transition-opacity duration-300"
          style={{
            opacity: spotlight.active ? 1 : 0,
            background: `radial-gradient(360px circle at ${spotlight.x}% ${spotlight.y}%, ${glowColor}, transparent 68%)`,
          }}
        />
      )}

      <div className="relative z-10 h-full">{children}</div>
    </Component>
  );
}
