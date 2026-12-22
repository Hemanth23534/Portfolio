import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  CheckCircle2,
  Cog,
  ExternalLink,
  Gauge,
  Globe,
  Lightbulb,
  Pause,
  Play,
  Rocket,
  RotateCcw,
  SkipForward,
  X,
} from 'lucide-react';
import { PRESENTER_DATA, TOPIC_BADGES } from '../data/presenterScripts';
import { voiceNarrator } from '../utils/voiceNarrator';
import { hydrophoneAudio } from '../utils/hydrophoneAudio';
import { WaveformBars } from './WaveformBars';
import { GitHubIcon } from './BrandIcons';
import { TechBadge } from './TechBadge';
import { ScrambleText } from './ScrambleText';
import { assetUrl } from '../utils/assetUrl';

const BADGE_ICONS = {
  lightbulb: Lightbulb,
  cog: Cog,
  rocket: Rocket,
  globe: Globe,
};

const videoAvailabilityCache = new Map();

async function checkVideoExists(src) {
  if (!src) return false;
  if (videoAvailabilityCache.has(src)) return videoAvailabilityCache.get(src);
  try {
    const res = await fetch(src, {
      method: 'GET',
      headers: { Range: 'bytes=0-1' },
      cache: 'no-store',
    });
    const contentType = (res.headers.get('content-type') || '').toLowerCase();
    const ok = res.ok && !contentType.includes('text/html') && contentType.includes('video');
    videoAvailabilityCache.set(src, ok);
    return ok;
  } catch {
    videoAvailabilityCache.set(src, false);
    return false;
  }
}

function selectEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices() || [];
  if (!voices.length) return null;
  const matchers = [
    (v) => /google us english/i.test(v.name),
    (v) => /microsoft.*natural/i.test(v.name) && /^en/i.test(v.lang),
    (v) => /natural|neural/i.test(v.name) && /^en/i.test(v.lang),
    (v) => /en-in/i.test(v.lang),
    (v) => /en-us/i.test(v.lang),
    (v) => /^en/i.test(v.lang),
  ];
  for (const m of matchers) {
    const found = voices.find(m);
    if (found) return found;
  }
  return voices[0] ?? null;
}

function splitSentences(text) {
  const parts = text.match(/[^.!?]+[.!?]*/g) || [text];
  return parts.map((s) => s.trim()).filter(Boolean);
}

function getActiveSentence(text, progress) {
  const sentences = splitSentences(text);
  if (sentences.length <= 1) return text;
  const totalChars = sentences.reduce((sum, s) => sum + s.length, 0);
  const cursor = Math.min(0.999, Math.max(0, progress)) * totalChars;
  let acc = 0;
  for (const sentence of sentences) {
    acc += sentence.length;
    if (cursor <= acc) return sentence;
  }
  return sentences[sentences.length - 1];
}

function estimateDurationMs(text, rate) {
  const words = text.trim().split(/\s+/).length;
  return Math.max(4200, Math.round((words / (2.45 * rate)) * 1000));
}

export function ProjectPresenterModal({ project, onClose }) {
  const prefersReduced = useReducedMotion();
  const presenter = project ? PRESENTER_DATA[project.id] : null;
  const topics = useMemo(() => presenter?.topics ?? [], [presenter]);

  const [topicIndex, setTopicIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [rate, setRate] = useState(1);
  const [progress, setProgress] = useState(0);
  const [videoUrl, setVideoUrl] = useState(null);
  const [mode, setMode] = useState('speech'); // 'speech' | 'visual'

  const rateRef = useRef(1);
  const sessionTokenRef = useRef(0);
  const progressIntervalRef = useRef(null);
  const elapsedRef = useRef(0);
  const durationRef = useRef(6000);
  const tickStartRef = useRef(0);
  const modeRef = useRef('speech');
  const videoRef = useRef(null);

  const clearTimers = useCallback(() => {
    if (progressIntervalRef.current) {
      window.clearInterval(progressIntervalRef.current);
      progressIntervalRef.current = null;
    }
  }, []);

  const stopSpeech = useCallback(() => {
    clearTimers();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore cancel error
      }
    }
    if (videoRef.current) {
      try {
        videoRef.current.pause();
      } catch {
        // ignore video pause error
      }
    }
  }, [clearTimers]);

  const startTopicRef = useRef(null);

  const startProgressTicker = useCallback(
    (token, durationMs, autoAdvanceOnComplete, nextTopicIdx) => {
      clearTimers();
      durationRef.current = durationMs;
      tickStartRef.current = Date.now();

      progressIntervalRef.current = window.setInterval(() => {
        if (token !== sessionTokenRef.current) {
          clearTimers();
          return;
        }
        const totalElapsed = elapsedRef.current + (Date.now() - tickStartRef.current);
        const pct = Math.min(1, totalElapsed / durationRef.current);
        setProgress(pct);

        if (autoAdvanceOnComplete && pct >= 1) {
          clearTimers();
          if (nextTopicIdx < topics.length) {
            startTopicRef.current?.(nextTopicIdx, rateRef.current);
          } else {
            setIsPlaying(false);
            setIsPaused(false);
            setCompleted(true);
            setProgress(1);
          }
        }
      }, 80);
    },
    [clearTimers, topics.length]
  );

  const startTopic = useCallback(
    (index, activeRate) => {
      if (!topics[index]) return;

      // Cancel any background Voice Guide narration and prior utterances immediately
      voiceNarrator.stop();
      sessionTokenRef.current += 1;
      const token = sessionTokenRef.current;
      stopSpeech();

      const topic = topics[index];
      const estMs = estimateDurationMs(topic.script, activeRate);
      elapsedRef.current = 0;

      setTopicIndex(index);
      setProgress(0);
      setCompleted(false);
      setIsPaused(false);
      setIsPlaying(true);

      const enterVisualMode = () => {
        if (token !== sessionTokenRef.current) return;
        modeRef.current = 'visual';
        setMode('visual');
        startProgressTicker(token, estMs, true, index + 1);
      };

      if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
        enterVisualMode();
        return;
      }

      modeRef.current = 'speech';
      setMode('speech');
      const utterance = new SpeechSynthesisUtterance(topic.script);
      const voice = selectEnglishVoice();
      if (voice) utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-US';
      utterance.rate = activeRate;
      utterance.pitch = 1.0;

      let started = false;
      const spokenStart = Date.now();

      utterance.onstart = () => {
        started = true;
      };

      utterance.onend = () => {
        if (token !== sessionTokenRef.current) return;
        const elapsed = Date.now() - spokenStart;
        // Guard against browsers/webviews that abort synthesis instantly without audio
        if (!started || elapsed < 1200) {
          enterVisualMode();
          return;
        }
        clearTimers();
        if (index + 1 < topics.length) {
          startTopicRef.current?.(index + 1, activeRate);
        } else {
          setProgress(1);
          setIsPlaying(false);
          setIsPaused(false);
          setCompleted(true);
        }
      };

      utterance.onerror = (event) => {
        if (token !== sessionTokenRef.current) return;
        if (event?.error === 'canceled' || event?.error === 'interrupted') return;
        enterVisualMode();
      };

      // Smooth progress bar tracking while speech plays (won't prematurely advance in speech mode)
      startProgressTicker(token, estMs, false, index + 1);

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        enterVisualMode();
      }
    },
    [topics, stopSpeech, startProgressTicker, clearTimers]
  );

  useEffect(() => {
    startTopicRef.current = startTopic;
  }, [startTopic]);

  // Auto-duck Hydrophone ambient volume to 15% whenever Presenter Modal is speaking
  useEffect(() => {
    hydrophoneAudio.setPresenterSpeaking(Boolean(project && isPlaying));
    return () => {
      if (!project) hydrophoneAudio.setPresenterSpeaking(false);
    };
  }, [project, isPlaying]);

  useEffect(() => {
    return () => hydrophoneAudio.setPresenterSpeaking(false);
  }, []);

  // Open / close lifecycle: auto-play Topic 1 on open, hard-stop everything on close
  useEffect(() => {
    if (!project || !presenter) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let mounted = true;
    setVideoUrl(null);
    checkVideoExists(presenter.videoSrc).then((exists) => {
      if (mounted && exists) setVideoUrl(presenter.videoSrc);
    });

    // Auto-start presenter narration from Topic 1 when opening the modal
    rateRef.current = 1;
    setRate(1);
    startTopic(0, 1);

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      mounted = false;
      sessionTokenRef.current += 1;
      stopSpeech();
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [project, presenter, onClose, startTopic, stopSpeech]);

  const handleTogglePlayPause = () => {
    if (completed) {
      startTopic(0, rate);
      return;
    }

    if (isPlaying && !isPaused) {
      // Pause
      elapsedRef.current += Date.now() - tickStartRef.current;
      clearTimers();
      setIsPaused(true);
      setIsPlaying(false);
      if (modeRef.current === 'speech' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.pause();
        } catch {
          // ignore
        }
      }
      if (videoRef.current) videoRef.current.pause();
    } else if (isPaused) {
      // Resume
      setIsPaused(false);
      setIsPlaying(true);
      const token = sessionTokenRef.current;
      if (modeRef.current === 'speech' && 'speechSynthesis' in window) {
        try {
          window.speechSynthesis.resume();
        } catch {
          startTopic(topicIndex, rate);
          return;
        }
        startProgressTicker(token, durationRef.current, false, topicIndex + 1);
      } else {
        startProgressTicker(token, durationRef.current, true, topicIndex + 1);
      }
      if (videoRef.current) videoRef.current.play().catch(() => {});
    } else {
      startTopic(topicIndex, rate);
    }
  };

  const handleReplay = () => {
    startTopic(topicIndex, rate);
  };

  const handleToggleRate = () => {
    const nextRate = rate === 1 ? 1.25 : 1;
    rateRef.current = nextRate;
    setRate(nextRate);
    if (videoRef.current) videoRef.current.playbackRate = nextRate;
    if (isPlaying || isPaused) {
      startTopic(topicIndex, nextRate);
    }
  };

  const handleNextTopic = () => {
    const nextIdx = (topicIndex + 1) % topics.length;
    startTopic(nextIdx, rate);
  };

  const handleJumpTopic = (idx) => {
    startTopic(idx, rate);
  };

  const activeTopic = topics[topicIndex];
  const activeBadge = TOPIC_BADGES[topicIndex] ?? TOPIC_BADGES[0];
  const BadgeIcon = BADGE_ICONS[activeBadge.icon] ?? Lightbulb;
  const activeSentence = useMemo(
    () => (activeTopic ? getActiveSentence(activeTopic.script, progress) : ''),
    [activeTopic, progress]
  );

  const modalContent = (
    <AnimatePresence>
      {project && presenter && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Interactive Presenter: ${project.shortName}`}
          className="fixed inset-0 z-[110] flex items-center justify-center p-3 sm:p-6"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="theme-modal-backdrop absolute inset-0 backdrop-blur-xl"
          />

          {/* Full-screen presenter modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 14 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="theme-modal-surface relative z-10 flex max-h-[94vh] w-full max-w-6xl flex-col overflow-hidden rounded-[2rem] border shadow-[0_24px_70px_-24px_rgba(0,0,0,0.32)] backdrop-blur-2xl"
          >
            {/* Subtle glowing 3D background ring behind modal content */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -right-28 -top-28 h-96 w-96 rounded-full opacity-25 blur-[95px]"
              style={{
                background:
                  'conic-gradient(from 45deg, var(--accent-primary), var(--accent-secondary), var(--accent-primary))',
              }}
            />
            <div
              aria-hidden="true"
              className="theme-border-subtle animate-spin-slow pointer-events-none absolute left-1/2 top-1/2 h-[540px] w-[540px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed opacity-50"
            />
            <div
              aria-hidden="true"
              className="theme-accent-rule pointer-events-none absolute inset-x-16 top-0 h-px opacity-60"
            />

            {/* Modal Header Bar */}
            <div className="theme-border-subtle relative z-10 flex items-center justify-between gap-4 border-b px-5 py-4 sm:px-7">
              <div className="flex min-w-0 items-center gap-3">
                <span className="theme-index-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border font-mono text-xs font-bold">
                  {project.indexLabel}
                </span>
                <div className="min-w-0">
                  <p className="theme-accent-primary font-mono text-[10px] uppercase tracking-[0.2em]">
                    Interactive 3D Project Presenter
                  </p>
                  <h2 className="truncate font-heading text-lg font-semibold text-white sm:text-xl">
                    <ScrambleText>{project.title}</ScrambleText>
                  </h2>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="Close presenter modal"
                className="theme-modal-control flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Split 40% / 60% Body */}
            <div className="relative z-10 flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
              {/* LEFT PANEL: THE PRESENTER STAGE (40%) */}
              <div className="theme-modal-panel theme-border-subtle relative flex flex-col items-center justify-between border-b p-5 sm:p-7 lg:w-[40%] lg:border-b-0 lg:border-r">
                {/* Floating expression / status badge above avatar */}
                <motion.div
                  key={activeBadge.label}
                  initial={{ opacity: 0, y: -8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.25 }}
                  className="theme-status-badge inline-flex items-center gap-2 rounded-full border px-4 py-1.5 font-mono text-[11px] font-semibold backdrop-blur-xl"
                >
                  <BadgeIcon className="h-3.5 w-3.5 shrink-0" />
                  <span>{activeBadge.label}</span>
                </motion.div>

                {/* Avatar / Talking Video Stage with Reactive Holographic Soundwave Rings */}
                <div className="relative my-5 flex h-60 w-60 items-center justify-center sm:h-72 sm:w-72">
                  {/* Reactive pulsing soundwave rings (active when speaking) */}
                  {isPlaying && !prefersReduced && (
                    <>
                      <span
                        aria-hidden="true"
                        className="theme-soundwave-ring soundwave-ring pointer-events-none absolute inset-2 rounded-full border"
                      />
                      <span
                        aria-hidden="true"
                        className="theme-soundwave-ring soundwave-ring-delay pointer-events-none absolute inset-2 rounded-full border opacity-75"
                      />
                      <span
                        aria-hidden="true"
                        className="theme-soundwave-ring soundwave-ring-delay-2 pointer-events-none absolute inset-2 rounded-full border opacity-50"
                      />
                    </>
                  )}

                  {/* Soft radial glow aura */}
                  <div
                    aria-hidden="true"
                    className={`pointer-events-none absolute inset-6 rounded-full blur-[46px] transition-opacity duration-500 ${
                      isPlaying ? 'opacity-65' : 'opacity-35'
                    }`}
                    style={{
                      background:
                        'radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 30%, transparent) 0%, color-mix(in srgb, var(--accent-secondary) 22%, transparent) 58%, transparent 80%)',
                    }}
                  />

                  {/* Orbital glass ring frame */}
                  <div
                    className={`theme-avatar-frame relative z-10 flex h-[86%] w-[86%] items-end justify-center overflow-hidden rounded-full border-2 bg-gradient-to-b transition-all duration-300 ${
                      isPlaying
                        ? 'animate-narrating-glow'
                        : 'theme-border-subtle shadow-[0_20px_50px_rgba(0,0,0,0.32)]'
                    }`}
                  >
                    {videoUrl ? (
                      <video
                        ref={videoRef}
                        src={videoUrl}
                        playsInline
                        controls={false}
                        autoPlay
                        className="h-full w-full object-cover object-top"
                      />
                    ) : (
                      <img
                        src={assetUrl('assets/avatar-3d.png')}
                        alt="Addagada Hemanth presenting project"
                        draggable={false}
                        className={`h-[96%] w-[96%] object-contain object-bottom drop-shadow-[0_12px_26px_rgba(0,0,0,0.65)] ${
                          isPlaying && !prefersReduced ? 'animate-presenter-speaking' : ''
                        }`}
                      />
                    )}
                  </div>
                </div>

                {/* Live Synchronized Subtitle / Caption Bar beneath avatar */}
                <div className="theme-caption-box w-full rounded-2xl border p-4 backdrop-blur-xl">
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <div className="theme-accent-primary inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em]">
                      {isPlaying && <span aria-hidden="true" className="live-feed-dot" />}
                      {isPlaying ? <WaveformBars compact /> : <CheckCircle2 className="theme-accent-secondary h-3.5 w-3.5" />}
                      <span>
                        {isPlaying
                          ? 'LIVE VOICE FEED'
                          : isPaused
                            ? 'Paused'
                            : completed
                              ? 'Presentation Complete'
                              : 'Ready'}
                      </span>
                    </div>
                    <span className="theme-text-muted font-mono text-[10px]">
                      Topic {topicIndex + 1} / {topics.length}
                    </span>
                  </div>
                  <p className="theme-text-primary min-h-[3.4rem] font-mono text-xs leading-relaxed sm:text-[13px]">
                    <span className="theme-accent-primary">
                      &gt; NARRATING_TOPIC_{String(topicIndex + 1).padStart(2, '0')}:{' '}
                    </span>
                    {activeSentence}
                  </p>
                </div>
              </div>

              {/* RIGHT PANEL: TOPIC-BY-TOPIC BREAKDOWN (60%) */}
              <div className="flex flex-1 flex-col justify-between p-5 sm:p-7 lg:w-[60%] lg:overflow-y-auto">
                <div>
                  <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                    <p className="theme-text-muted font-mono text-[11px] uppercase tracking-[0.2em]">
                      Click any topic to jump narration
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {project.tech.slice(0, 4).map((t) => (
                        <TechBadge key={t} tone={project.accent}>
                          {t}
                        </TechBadge>
                      ))}
                    </div>
                  </div>

                  {/* 4 Interactive Topic Cards */}
                  <div className="space-y-3">
                    {topics.map((topic, idx) => {
                      const isActive = idx === topicIndex;
                      const isPast = idx < topicIndex || completed;

                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => handleJumpTopic(idx)}
                          className={`theme-topic-card group relative w-full overflow-hidden rounded-2xl border p-4 text-left transition-all duration-300 focus:outline-none ${
                            isActive ? 'theme-active-topic' : isPast ? 'theme-past-topic' : ''
                          }`}
                        >
                          <div className="flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                              <span
                                className={`theme-topic-number flex h-7 w-7 shrink-0 items-center justify-center rounded-lg font-mono text-[11px] font-bold ${
                                  isActive ? 'theme-topic-number-active' : isPast ? 'theme-topic-number-past' : ''
                                }`}
                              >
                                {isPast && !isActive ? '✓' : `0${idx + 1}`}
                              </span>
                              <span className="font-heading text-base font-semibold text-white">
                                {topic.title}
                              </span>
                            </div>

                            <span
                              className={`font-mono text-[10px] uppercase tracking-wider ${
                                isActive ? 'theme-accent-primary' : 'theme-text-muted'
                              }`}
                            >
                              {isActive ? (isPlaying ? 'Speaking' : isPaused ? 'Paused' : 'Active') : 'Jump'}
                            </span>
                          </div>

                          <AnimatePresence initial={false}>
                            {isActive && (
                              <motion.ul
                                initial={{ height: 0, opacity: 0 }}
                                animate={{ height: 'auto', opacity: 1 }}
                                exit={{ height: 0, opacity: 0 }}
                                transition={{ duration: 0.28 }}
                                className="overflow-hidden"
                              >
                                <div className="theme-border-subtle mt-3.5 space-y-2 border-t pt-3">
                                  {topic.bullets.map((bullet) => (
                                    <li
                                      key={bullet}
                                      className="theme-text-primary flex items-start gap-2.5 text-xs leading-relaxed sm:text-[13px]"
                                    >
                                      <span className="theme-status-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full" />
                                      <span>{bullet}</span>
                                    </li>
                                  ))}
                                </div>
                              </motion.ul>
                            )}
                          </AnimatePresence>

                          {/* Live Progress Bar along bottom of active card */}
                          {isActive && (
                            <div
                              aria-hidden="true"
                              className="theme-topic-progress-track absolute inset-x-0 bottom-0 h-[3px]"
                            >
                              <div
                                className="theme-topic-progress-fill h-full transition-[width] duration-100"
                                style={{ width: `${Math.round(progress * 100)}%` }}
                              />
                            </div>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Bottom Controls Bar */}
                <div className="theme-border-subtle mt-6 flex flex-col gap-3 border-t pt-5 sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={handleTogglePlayPause}
                      className="btn-obsidian-primary inline-flex items-center gap-2 rounded-xl px-4 py-2.5 font-mono text-xs font-semibold"
                    >
                      {isPlaying ? (
                        <>
                          <Pause className="h-3.5 w-3.5 text-[var(--text-on-accent)]" />
                          <span>Pause</span>
                        </>
                      ) : (
                        <>
                          <Play className="h-3.5 w-3.5 fill-[var(--text-on-accent)] text-[var(--text-on-accent)]" />
                          <span>{completed ? 'Replay All' : isPaused ? 'Resume' : 'Play'}</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleReplay}
                      title="Replay current topic"
                      aria-label="Replay current topic"
                      className="theme-modal-control inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 font-mono text-xs transition-colors"
                    >
                      <RotateCcw className="h-3.5 w-3.5" />
                      <span>Replay</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleToggleRate}
                      aria-label={`Toggle narration speed. Current ${rate}x`}
                      className="theme-modal-control inline-flex items-center gap-1.5 rounded-xl border px-3 py-2.5 font-mono text-xs font-semibold transition-colors"
                    >
                      <Gauge className="theme-accent-secondary h-3.5 w-3.5" />
                      <span>{rate}x</span>
                    </button>

                    <button
                      type="button"
                      onClick={handleNextTopic}
                      className="theme-modal-control inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 font-mono text-xs transition-colors"
                    >
                      <span>Next Topic</span>
                      <SkipForward className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  {/* Direct Live Demo & GitHub Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    {project.liveUrl && (
                      <a
                        href={project.liveUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="theme-modal-link inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold transition-all"
                      >
                        <span>Open Live Demo</span>
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}
                    {project.repoUrl && (
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="theme-modal-control inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2.5 font-mono text-xs font-medium transition-all"
                      >
                        <GitHubIcon className="theme-accent-secondary h-3.5 w-3.5" />
                        <span>View GitHub</span>
                      </a>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modalContent, document.body);
}
