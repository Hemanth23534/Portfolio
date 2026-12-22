import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getZoneByPath } from '../data/abyssZones';
import { useAbyssTelemetry } from '../three/abyssStore';

/**
 * Fixed telemetry HUD synced to the active engineering layer.
 * Displays depth gauge (0 m -> 10,935 m), zone + Latin name, pressure, temp, daylight %, and FPS.
 */
export function AbyssHud() {
  const { pathname } = useLocation();
  const zone = getZoneByPath(pathname);
  const { fps } = useAbyssTelemetry();
  const layerLabel = zone.name;

  const [displayDepth, setDisplayDepth] = useState(zone.depthMeters);
  const currentDepthRef = useRef(zone.depthMeters);

  useEffect(() => {
    const startVal = currentDepthRef.current;
    const endVal = zone.depthMeters;
    const start = performance.now();
    const duration = 680;
    let rafId;

    const tick = (now) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const val = Math.round(startVal + (endVal - startVal) * eased);
      currentDepthRef.current = val;
      setDisplayDepth(val);
      if (t < 1) rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [zone.depthMeters]);

  const gaugePct = Math.max(2, Math.min(100, (displayDepth / 10935) * 100));

  return (
    <>
      {/* Minimal vertical depth rail on wide desktop screens */}
      <aside
        aria-label="Engineering depth gauge"
        className="pointer-events-none fixed left-4 top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 2xl:flex"
      >
        <span className="theme-text-muted font-mono text-[9px] uppercase tracking-[0.2em]">
          0m
        </span>
        <div className="theme-border-subtle relative h-44 w-[2px] rounded-full border">
          <div
            className="theme-depth-fill absolute bottom-0 w-full rounded-full transition-all duration-700"
            style={{ height: `${gaugePct}%` }}
          />
          <span
            className="theme-depth-marker absolute left-1/2 h-2.5 w-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border transition-all duration-700"
            style={{
              top: `${gaugePct}%`,
            }}
          />
        </div>
        <span className="theme-text-muted font-mono text-[9px] uppercase tracking-[0.2em]">
          10.9k
        </span>
      </aside>

      {/* Bottom-left minimal telemetry readout */}
      <aside
        aria-label="Engineering layer telemetry"
        className="theme-hud-panel pointer-events-none fixed bottom-4 left-4 z-30 hidden items-center gap-3 rounded-2xl border px-3.5 py-2 font-mono text-[10px] shadow-[0_12px_36px_-14px_rgba(0,0,0,0.18)] backdrop-blur-xl md:inline-flex"
      >
        <span className="theme-status-dot h-2 w-2 rounded-full" />

        <div className="theme-divider flex items-center gap-1.5 border-r pr-3">
          <span className="font-semibold tracking-[0.14em] text-[var(--text-primary)]">
            {layerLabel}
          </span>
        </div>

        <div className="flex items-center gap-3 tabular-nums">
          <span>
            <span className="text-[var(--text-muted)]">DEPTH: </span>
            <span className="text-[var(--accent-primary)]">{displayDepth.toLocaleString()}m</span>
          </span>
          <span>
            <span className="text-[var(--text-muted)]">PRS </span>
            <span className="text-[var(--text-primary)]">{zone.pressureAtm} atm</span>
          </span>
          <span>
            <span className="text-[var(--text-muted)]">TMP </span>
            <span className="text-[var(--text-primary)]">{zone.tempC}°C</span>
          </span>
          <span>
            <span className="text-[var(--text-muted)]">LGT </span>
            <span className="text-[var(--text-primary)]">{zone.daylightPct}%</span>
          </span>
          <span className="theme-divider border-l pl-3">
            <span className="text-[var(--text-muted)]">SYS: </span>
            <span className="text-[var(--accent-primary)]">{fps} FPS</span>
          </span>
          <span className="theme-divider border-l pl-3 text-[var(--text-muted)]">ENCRYPTION: AES-256</span>
          <span className="theme-divider border-l pl-3 text-[var(--accent-primary)]">STATUS: ONLINE</span>
        </div>
      </aside>
    </>
  );
}
