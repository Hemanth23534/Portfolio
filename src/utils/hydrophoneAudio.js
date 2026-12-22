import { useSyncExternalStore } from 'react';
import { getZoneByPath } from '../data/abyssZones';
import { voiceNarrator } from './voiceNarrator';

/**
 * Pure Web Audio API generative underwater "Hydrophone" soundscape.
 * - Zero external audio files required.
 * - Filtered brown-noise ambience closing lower as you descend from "/" to "/contact".
 * - Deep dual-oscillator drone dropping in pitch per zone.
 * - Occasional distant whale call sweeps on "/experience".
 * - Sonar ping chime on open-canvas click in "/projects".
 * - Slow deep heartbeat pulse on "/contact".
 * - Automatically ducks master gain to 15% while Voice Narrator or ProjectPresenterModal speaks.
 */
const listeners = new Set();

let enabled = false;
let currentZoneId = 'sunlight';
let presenterSpeaking = false;
let introPlaying = false;

let ctx = null;
let masterGain = null;
let duckGain = null;
let noiseFilter = null;
let noiseGain = null;
let droneOscA = null;
let droneOscB = null;
let droneGain = null;
let whaleTimer = null;
let heartbeatTimer = null;
let duckUnsub = null;

function emit() {
  listeners.forEach((fn) => fn());
}

function createBrownNoiseBuffer(audioCtx) {
  const sampleRate = audioCtx.sampleRate;
  const length = sampleRate * 4;
  const buffer = audioCtx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);
  let lastOut = 0.0;
  for (let i = 0; i < length; i++) {
    const white = Math.random() * 2 - 1;
    data[i] = (lastOut + 0.02 * white) / 1.02;
    lastOut = data[i];
    data[i] *= 3.2;
  }
  return buffer;
}

function syncDuckLevel() {
  if (!ctx || !duckGain) return;
  const narratorPlaying = voiceNarrator.getSnapshot().isPlaying;
  const shouldDuck = narratorPlaying || presenterSpeaking || introPlaying;
  const target = shouldDuck ? 0.15 : 1.0;
  duckGain.gain.cancelScheduledValues(ctx.currentTime);
  duckGain.gain.setTargetAtTime(target, ctx.currentTime, 0.22);
}

function clearZoneLoops() {
  if (whaleTimer) {
    window.clearInterval(whaleTimer);
    whaleTimer = null;
  }
  if (heartbeatTimer) {
    window.clearInterval(heartbeatTimer);
    heartbeatTimer = null;
  }
}

function playWhaleCall() {
  if (!enabled || !ctx || !masterGain || currentZoneId !== 'twilight') return;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = 'sine';
  osc.frequency.setValueAtTime(195, now);
  osc.frequency.exponentialRampToValueAtTime(340, now + 0.9);
  osc.frequency.exponentialRampToValueAtTime(155, now + 2.9);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.055, now + 0.55);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);

  osc.connect(gain);
  gain.connect(masterGain);
  osc.start(now);
  osc.stop(now + 3.4);
}

function playHeartbeat() {
  if (!enabled || !ctx || !masterGain || currentZoneId !== 'hadal') return;
  const pulse = (offset, freq, peak) => {
    const now = ctx.currentTime + offset;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    osc.frequency.exponentialRampToValueAtTime(24, now + 0.24);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(peak, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);

    osc.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc.stop(now + 0.36);
  };

  pulse(0, 58, 0.2);
  pulse(0.26, 48, 0.13);
}

function syncZoneLoops() {
  clearZoneLoops();
  if (!enabled || !ctx) return;

  if (currentZoneId === 'twilight') {
    window.setTimeout(playWhaleCall, 900);
    whaleTimer = window.setInterval(playWhaleCall, 10500);
  } else if (currentZoneId === 'hadal') {
    playHeartbeat();
    heartbeatTimer = window.setInterval(playHeartbeat, 1450);
  }
}

function initGraph() {
  if (ctx) return;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return;

  ctx = new AudioCtx();
  duckGain = ctx.createGain();
  duckGain.gain.value = 1.0;

  masterGain = ctx.createGain();
  masterGain.gain.value = 0.0001;

  masterGain.connect(duckGain);
  duckGain.connect(ctx.destination);

  // Filtered brown noise underwater ambience
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = createBrownNoiseBuffer(ctx);
  noiseSource.loop = true;

  noiseFilter = ctx.createBiquadFilter();
  noiseFilter.type = 'lowpass';
  noiseFilter.Q.value = 0.7;
  noiseFilter.frequency.value = 2200;

  noiseGain = ctx.createGain();
  noiseGain.gain.value = 0.16;

  noiseSource.connect(noiseFilter);
  noiseFilter.connect(noiseGain);
  noiseGain.connect(masterGain);
  noiseSource.start();

  // Deep ambient dual-oscillator drone
  droneOscA = ctx.createOscillator();
  droneOscB = ctx.createOscillator();
  droneOscA.type = 'sine';
  droneOscB.type = 'triangle';
  droneOscA.frequency.value = 65.4;
  droneOscB.frequency.value = 65.9;

  const droneFilter = ctx.createBiquadFilter();
  droneFilter.type = 'lowpass';
  droneFilter.frequency.value = 180;

  droneGain = ctx.createGain();
  droneGain.gain.value = 0.11;

  droneOscA.connect(droneFilter);
  droneOscB.connect(droneFilter);
  droneFilter.connect(droneGain);
  droneGain.connect(masterGain);
  droneOscA.start();
  droneOscB.start();

  duckUnsub = voiceNarrator.subscribe(syncDuckLevel);
}

export const hydrophoneAudio = {
  subscribe(fn) {
    listeners.add(fn);
    return () => listeners.delete(fn);
  },

  getSnapshot() {
    return enabled;
  },

  async toggle() {
    if (!enabled) {
      initGraph();
      if (!ctx) return;
      if (ctx.state === 'suspended') {
        try {
          await ctx.resume();
        } catch {
          return;
        }
      }
      enabled = true;
      masterGain.gain.cancelScheduledValues(ctx.currentTime);
      masterGain.gain.setTargetAtTime(0.75, ctx.currentTime, 0.35);
      syncDuckLevel();
      const hashRoute = window.location.hash.replace(/^#/, '').split('#')[0] || '/';
      this.setZone(hashRoute.startsWith('/') ? hashRoute : window.location.pathname);
      emit();
    } else {
      enabled = false;
      clearZoneLoops();
      if (ctx && masterGain) {
        masterGain.gain.cancelScheduledValues(ctx.currentTime);
        masterGain.gain.setTargetAtTime(0.0001, ctx.currentTime, 0.25);
      }
      emit();
    }
  },

  setZone(pathname) {
    const zone = getZoneByPath(pathname);
    currentZoneId = zone.id;
    if (!ctx || !noiseFilter || !droneOscA || !droneOscB || !noiseGain) return;

    const now = ctx.currentTime;
    noiseFilter.frequency.setTargetAtTime(zone.cutoffHz, now, 0.65);
    noiseGain.gain.setTargetAtTime(zone.noiseGain, now, 0.65);
    droneOscA.frequency.setTargetAtTime(zone.droneHz, now, 0.85);
    droneOscB.frequency.setTargetAtTime(zone.droneHz * 1.008, now, 0.85);

    syncZoneLoops();
  },

  playSonarPing() {
    if (!enabled || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc2.type = 'sine';
    osc.frequency.setValueAtTime(1280, now);
    osc.frequency.exponentialRampToValueAtTime(1180, now + 0.9);
    osc2.frequency.setValueAtTime(2560, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

    osc.connect(gain);
    osc2.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    osc2.start(now);
    osc.stop(now + 1.2);
    osc2.stop(now + 1.2);
  },

  playCrystalChime(index = 0) {
    if (!enabled || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') return;
    const pentatonic = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
    const freq = pentatonic[Math.abs(index) % pentatonic.length];
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    overtone.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);
    overtone.frequency.setValueAtTime(freq * 2, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);

    osc.connect(gain);
    overtone.connect(gain);
    gain.connect(masterGain);
    osc.start(now);
    overtone.start(now);
    osc.stop(now + 0.45);
    overtone.stop(now + 0.45);
  },

  playBeaconChime() {
    if (!enabled || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') return;
    const notes = [440, 659.25];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.55);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.6);
    });
  },

  playCelebrationChord() {
    if (!enabled || !ctx || !masterGain) return;
    if (ctx.state === 'suspended') return;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const now = ctx.currentTime + i * 0.09;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(0.09, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.9);
      osc.connect(gain);
      gain.connect(masterGain);
      osc.start(now);
      osc.stop(now + 0.95);
    });
  },

  setPresenterSpeaking(isSpeaking) {
    presenterSpeaking = Boolean(isSpeaking);
    syncDuckLevel();
  },

  setIntroPlaying(isPlaying) {
    introPlaying = Boolean(isPlaying);
    syncDuckLevel();
  },

  dispose() {
    clearZoneLoops();
    if (duckUnsub) {
      duckUnsub();
      duckUnsub = null;
    }
    if (ctx) {
      try {
        ctx.close();
      } catch {
        // ignore
      }
      ctx = null;
    }
  },
};

export function useHydrophone() {
  return useSyncExternalStore(
    hydrophoneAudio.subscribe,
    hydrophoneAudio.getSnapshot,
    hydrophoneAudio.getSnapshot
  );
}
