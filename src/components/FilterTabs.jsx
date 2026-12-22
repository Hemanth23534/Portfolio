import React from 'react';
import { motion } from 'framer-motion';

export function FilterTabs({ items, active, onChange, layoutId = 'filter-pill' }) {
  return (
    <div
      role="tablist"
      aria-label="Filter items"
      className="inline-flex flex-wrap items-center gap-1.5 rounded-2xl border border-white/10 bg-white/[0.04] p-1.5 backdrop-blur-xl"
    >
      {items.map((item) => {
        const isActive = active === item;
        return (
          <button
            key={item}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onChange(item)}
            className={`relative isolate rounded-xl px-4 py-2 font-mono text-xs font-medium tracking-wide transition-colors duration-200 ${
              isActive ? 'text-white' : 'text-slate-400 hover:text-slate-100'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 z-0 rounded-xl border border-[#00F0FF]/35 bg-gradient-to-r from-[#00F0FF]/18 to-[#7C3AED]/22 shadow-[0_0_20px_rgba(0,240,255,0.2)]"
              />
            )}
            <span className="relative z-10">{item}</span>
          </button>
        );
      })}
    </div>
  );
}
