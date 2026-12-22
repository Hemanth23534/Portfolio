import { useSyncExternalStore } from 'react';

const listeners = new Set();

let telemetry = {
  fps: 60,
  lowQuality: false,
  sonarSeq: 0,
  sonarNdcX: 0,
  sonarNdcY: 0,
  sonarScreenX: 0,
  sonarScreenY: 0,
};

function emit() {
  listeners.forEach((fn) => fn());
}

export const abyssStore = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  getSnapshot() {
    return telemetry;
  },

  reportFps(fps) {
    const rounded = Math.max(1, Math.min(240, Math.round(fps)));
    // Auto-halve instanced fish/particles if FPS dips below ~42 on a sustained average
    const nextLow = telemetry.lowQuality ? rounded < 48 : rounded < 42;
    if (rounded !== telemetry.fps || nextLow !== telemetry.lowQuality) {
      telemetry = { ...telemetry, fps: rounded, lowQuality: nextLow };
      emit();
    }
  },

  triggerSonar(clientX, clientY) {
    const w = typeof window !== 'undefined' ? window.innerWidth || 1 : 1;
    const h = typeof window !== 'undefined' ? window.innerHeight || 1 : 1;
    telemetry = {
      ...telemetry,
      sonarSeq: telemetry.sonarSeq + 1,
      sonarScreenX: clientX,
      sonarScreenY: clientY,
      sonarNdcX: (clientX / w) * 2 - 1,
      sonarNdcY: -(clientY / h) * 2 + 1,
    };
    emit();
  },
};

export function useAbyssTelemetry() {
  return useSyncExternalStore(
    abyssStore.subscribe,
    abyssStore.getSnapshot,
    abyssStore.getSnapshot
  );
}
