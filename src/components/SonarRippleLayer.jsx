import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAbyssTelemetry } from '../three/abyssStore';

/**
 * Matching DOM sonar ping rings emitted alongside the 3D expanding sonar shell
 * when visitors click open water on /projects.
 */
export function SonarRippleLayer() {
  const { sonarSeq, sonarScreenX, sonarScreenY } = useAbyssTelemetry();
  const [pings, setPings] = useState([]);

  useEffect(() => {
    if (!sonarSeq) return;
    const id = sonarSeq;
    setPings((prev) => [...prev.slice(-3), { id, x: sonarScreenX, y: sonarScreenY }]);
    const timer = window.setTimeout(() => {
      setPings((prev) => prev.filter((p) => p.id !== id));
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [sonarSeq, sonarScreenX, sonarScreenY]);

  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[2] overflow-hidden">
      <AnimatePresence>
        {pings.map((p) => (
          <motion.span
            key={p.id}
            initial={{ scale: 0.15, opacity: 0.85 }}
            animate={{ scale: 4.5, opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 1.35, ease: [0.22, 1, 0.36, 1] }}
            style={{ left: p.x, top: p.y }}
            className="theme-sonar-ring theme-sonar-ripple absolute h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          />
        ))}
      </AnimatePresence>
    </div>
  );
}
