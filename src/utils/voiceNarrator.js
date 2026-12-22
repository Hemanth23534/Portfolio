import { useSyncExternalStore } from 'react';
import { assetUrl } from './assetUrl';

/**
 * Exact embedded narration scripts and custom MP3 filenames.
 * Drop studio voiceovers into public/assets/audio/ using these exact filenames:
 * intro.mp3, trustvault.mp3, transpo.mp3, servicenow.mp3, oxfordvit.mp3
 */
export const NARRATION_ENTRIES = {
  intro: {
    id: 'intro',
    label: '20-Second Intro',
    audioSrc: assetUrl('assets/audio/intro.mp3'),
    script:
      "Hi, I'm Addagada Hemanth, a Computer Science undergraduate and Software Engineer with five global certifications across SAP ABAP Cloud, SAP Joule Studio, AWS, and ServiceNow. Welcome to my 3D portfolio—feel free to explore my full-stack, mobile, and enterprise projects.",
  },
  trustvault: {
    id: 'trustvault',
    label: 'TrustVault',
    audioSrc: assetUrl('assets/audio/trustvault.mp3'),
    script:
      'TrustVault is a multi-tenant secure document sharing platform I built using AI-assisted full-stack workflows, Node.js, and MySQL. It features personal and team workspaces, expiring share links, instant access revocation, tamper-evident audit logs, an admin portal, and automated Gmail notifications, all deployed live on Render.',
  },
  transpo: {
    id: 'transpo',
    label: 'Transpo',
    audioSrc: assetUrl('assets/audio/transpo.mp3'),
    script:
      'Transpo is an on-demand fleet and heavy machinery rental platform built with HTML5, CSS3, and JavaScript. Users can filter JCBs, cranes, tipper lorries, and commercial vehicles by capacity and rate, while custom date and shift pickers calculate real-time bill estimates, security deposits, and multi-day discounts.',
  },
  'servicenow-network': {
    id: 'servicenow-network',
    label: 'ServiceNow ITSM',
    audioSrc: assetUrl('assets/audio/servicenow.mp3'),
    script:
      'The Automated Network Request Management System is an enterprise ITSM solution built on ServiceNow. Using Flow Designer, Service Catalog, Client Scripts, and granular Access Control Lists, it automates network routing, multi-stage supervisor approvals, conditional notifications, and SLA tracking.',
  },
  'oxford-vit': {
    id: 'oxford-vit',
    label: 'Oxford VIT',
    audioSrc: assetUrl('assets/audio/oxfordvit.mp3'),
    script:
      'For Oxford VIT Junior College, I designed and built a responsive institutional website using mobile-first CSS Grid and Flexbox. It showcases MPC and BIPC academic streams, faculty profiles, campus announcement boards, and a validated admission inquiry form.',
  },
};

const listeners = new Set();
const audioAvailabilityCache = new Map();

let state = {
  activeId: null,
  activeLabel: '',
  activeScript: '',
  isPlaying: false,
  isMuted: false,
  rate: 1,
  source: null, // 'audio' | 'speech' | 'visual' | null
};

let activeAudio = null;
let visualTimer = null;
let playToken = 0;

function emit() {
  listeners.forEach((listener) => listener());
}

function updateState(partial) {
  state = { ...state, ...partial };
  emit();
}

function resetPlaybackState() {
  updateState({
    activeId: null,
    activeLabel: '',
    activeScript: '',
    isPlaying: false,
    source: null,
  });
}

function selectNaturalEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;

  const priorities = [
    (v) => /google us english/i.test(v.name),
    (v) => /microsoft.*natural/i.test(v.name) && /^en/i.test(v.lang),
    (v) => /natural|neural/i.test(v.name) && /^en/i.test(v.lang),
    (v) => /en-in/i.test(v.lang),
    (v) => /en-us/i.test(v.lang),
    (v) => /^en/i.test(v.lang),
  ];

  for (const matcher of priorities) {
    const found = voices.find(matcher);
    if (found) return found;
  }
  return voices[0] ?? null;
}

/**
 * Checks whether a real audio MP3 exists at `src` using a tiny Range GET.
 * Guarding against `text/html` prevents SPA fallback `index.html` responses
 * from being mistakenly treated as valid MP3 files.
 */
async function hasCustomAudio(src) {
  if (audioAvailabilityCache.has(src)) {
    return audioAvailabilityCache.get(src);
  }
  try {
    const res = await fetch(src, {
      method: 'GET',
      headers: { Range: 'bytes=0-1' },
      cache: 'no-store',
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const isAudio =
      res.ok &&
      !contentType.includes('text/html') &&
      (contentType.includes('audio') ||
        contentType.includes('mpeg') ||
        contentType.includes('octet-stream'));
    audioAvailabilityCache.set(src, isAudio);
    return isAudio;
  } catch {
    audioAvailabilityCache.set(src, false);
    return false;
  }
}

function clearTimers() {
  if (visualTimer) {
    window.clearTimeout(visualTimer);
    visualTimer = null;
  }
}

function cancelLowLevel() {
  clearTimers();

  if (activeAudio) {
    activeAudio.onended = null;
    activeAudio.onerror = null;
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {
      // ignore teardown errors
    }
    activeAudio = null;
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // ignore cancel errors
    }
  }
}

/**
 * Graceful caption-mode fallback when a browser/device lacks speech synthesis voices
 * or blocks audio synthesis, ensuring the Voice Guide UI and script stay usable.
 */
function startVisualFallback(entry, token) {
  if (token !== playToken) return;
  clearTimers();

  const words = entry.script.trim().split(/\s+/).length;
  const durationMs = Math.max(6000, Math.round((words / (2.5 * state.rate)) * 1000));

  updateState({
    activeId: entry.id,
    activeLabel: entry.label,
    activeScript: entry.script,
    isPlaying: true,
    source: 'visual',
  });

  visualTimer = window.setTimeout(() => {
    if (token !== playToken) return;
    visualTimer = null;
    resetPlaybackState();
  }, durationMs);
}

function speakFallback(entry, token) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
    startVisualFallback(entry, token);
    return;
  }

  const utterance = new SpeechSynthesisUtterance(entry.script);
  const voice = selectNaturalEnglishVoice();
  if (voice) utterance.voice = voice;
  utterance.lang = voice?.lang || 'en-US';
  utterance.rate = state.rate;
  utterance.pitch = 1.0;
  utterance.volume = state.isMuted ? 0 : 1.0;

  let started = false;
  const startTime = Date.now();

  utterance.onstart = () => {
    started = true;
  };

  utterance.onend = () => {
    if (token !== playToken) return;
    const elapsed = Date.now() - startTime;
    // Guard against browsers/webviews that abort speech instantaneously without audio output
    if (!started || elapsed < 1200) {
      startVisualFallback(entry, token);
      return;
    }
    resetPlaybackState();
  };

  utterance.onerror = (event) => {
    if (token !== playToken) return;
    const err = event?.error;
    if (err === 'canceled' || err === 'interrupted') {
      return;
    }
    startVisualFallback(entry, token);
  };

  updateState({
    activeId: entry.id,
    activeLabel: entry.label,
    activeScript: entry.script,
    isPlaying: true,
    source: 'speech',
  });

  try {
    window.speechSynthesis.speak(utterance);
  } catch {
    startVisualFallback(entry, token);
  }
}

export const voiceNarrator = {
  subscribe(listener) {
    listeners.add(listener);
    return () => listeners.delete(listener);
  },

  getSnapshot() {
    return state;
  },

  stop() {
    playToken += 1;
    cancelLowLevel();
    resetPlaybackState();
  },

  async play(id) {
    const entry = NARRATION_ENTRIES[id];
    if (!entry) return;

    // Immediately cancel any active narration so voices never overlap
    playToken += 1;
    const token = playToken;
    cancelLowLevel();

    updateState({
      activeId: entry.id,
      activeLabel: entry.label,
      activeScript: entry.script,
      isPlaying: true,
      source: 'speech',
    });

    // Priority 1: Check for custom MP3 in /assets/audio/
    const mp3Exists = await hasCustomAudio(entry.audioSrc);
    if (token !== playToken) return;

    if (mp3Exists) {
      const audio = new Audio(entry.audioSrc);
      audio.playbackRate = state.rate;
      audio.muted = state.isMuted;
      audio.preload = 'auto';
      activeAudio = audio;

      audio.onended = () => {
        if (token !== playToken) return;
        activeAudio = null;
        resetPlaybackState();
      };

      audio.onerror = () => {
        if (token !== playToken) return;
        activeAudio = null;
        audioAvailabilityCache.set(entry.audioSrc, false);
        speakFallback(entry, token);
      };

      updateState({ source: 'audio' });

      try {
        await audio.play();
        return;
      } catch {
        if (token !== playToken) return;
        activeAudio = null;
        speakFallback(entry, token);
        return;
      }
    }

    // Priority 2: Instant built-in browser Speech Synthesis (with visual script fallback)
    speakFallback(entry, token);
  },

  toggle(id) {
    if (state.isPlaying && state.activeId === id) {
      this.stop();
    } else {
      this.play(id);
    }
  },

  toggleMute() {
    const nextMuted = !state.isMuted;
    updateState({ isMuted: nextMuted });

    if (activeAudio) {
      activeAudio.muted = nextMuted;
    } else if (state.isPlaying && state.source === 'speech' && state.activeId) {
      this.play(state.activeId);
    }
  },

  toggleRate() {
    const nextRate = state.rate === 1 ? 1.25 : 1;
    updateState({ rate: nextRate });

    if (activeAudio) {
      activeAudio.playbackRate = nextRate;
    } else if (state.isPlaying && state.activeId) {
      // Restart active speech or visual script timer at the new speed
      this.play(state.activeId);
    }
  },
};

export function useVoiceNarrator() {
  return useSyncExternalStore(
    voiceNarrator.subscribe,
    voiceNarrator.getSnapshot,
    voiceNarrator.getSnapshot
  );
}
