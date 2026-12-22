import React, { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Image as ImageIcon,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { hydrophoneAudio } from '../utils/hydrophoneAudio';
import { voiceNarrator } from '../utils/voiceNarrator';
import { assetUrl } from '../utils/assetUrl';

const INTRO_SEEN_KEY = 'hemanth-dev-intro-seen';
const INTRO_VIDEO_SRC = assetUrl('assets/videos/intro-avatar.mp4');
const AVATAR_PORTRAIT = assetUrl('assets/avatar-3d.png');
const HEADSHOT_PORTRAIT = assetUrl('assets/headshot.png');
const INTRO_DURATION_MS = 60000;
let sessionStorageFallbackSeen = false;
const SCENES = [
  {
    start: 0,
    end: 9,
    label: 'Greeting',
    text: 'Hello, and welcome. My name is Addagada Hemanth. I am a Computer Science undergraduate and Software Engineer from Guntur, Andhra Pradesh, India.',
  },
  {
    start: 9,
    end: 19,
    label: 'Education & Foundation',
    text: 'I am currently pursuing my B.Tech in Computer Science and Engineering at KKR and KSR Institute of Technology and Sciences, maintaining an 8.6 CGPA.',
  },
  {
    start: 19,
    end: 31,
    label: 'Global Certifications',
    text: 'Alongside my degree, I have earned five global enterprise certifications — including SAP ABAP Cloud, SAP Joule Studio Developer, AWS Cloud Practitioner, and ServiceNow CSA and CAD.',
  },
  {
    start: 31,
    end: 41,
    label: 'Industry Internship',
    text: 'In industry, I work as a Software Development Intern at Tek Lyy Solutions, building clean, cross-platform mobile applications using Flutter, Dart, and REST APIs.',
  },
  {
    start: 41,
    end: 52,
    label: 'Featured Projects',
    text: 'I also love shipping real-world products — like TrustVault for tamper-evident secure document sharing, Transpo for commercial fleet rentals, and automated IT workflows in ServiceNow.',
  },
  {
    start: 52,
    end: 60,
    label: 'Welcome & Next Steps',
    text: 'Thank you for visiting my interactive 3D portfolio. Take your time exploring my work, and click any project to hear me walk you through it step by step.',
  },
];

function formatTime(seconds) {
  const totalSeconds = Math.max(0, Math.min(60, Math.floor(seconds)));
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(remainder).padStart(2, '0')}`;
}

const videoAvailabilityCache = new Map();

async function checkVideoExists(src) {
  if (videoAvailabilityCache.has(src)) return videoAvailabilityCache.get(src);
  try {
    const response = await fetch(src, {
      method: 'GET',
      headers: { Range: 'bytes=0-1' },
      cache: 'no-store',
    });
    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const exists =
      response.ok &&
      !contentType.includes('text/html') &&
      contentType.startsWith('video/');
    videoAvailabilityCache.set(src, exists);
    return exists;
  } catch {
    videoAvailabilityCache.set(src, false);
    return false;
  }
}

function chooseEnglishVoice() {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  const voices = window.speechSynthesis.getVoices();
  const preferences = [
    (voice) => /google us english/i.test(voice.name),
    (voice) => /natural|neural/i.test(voice.name) && /^en/i.test(voice.lang),
    (voice) => /^en-in/i.test(voice.lang),
    (voice) => /^en-us/i.test(voice.lang),
    (voice) => /^en/i.test(voice.lang),
  ];
  for (const matches of preferences) {
    const voice = voices.find(matches);
    if (voice) return voice;
  }
  return null;
}

function markIntroSeen() {
  try {
    window.sessionStorage.setItem(INTRO_SEEN_KEY, 'true');
  } catch {
    sessionStorageFallbackSeen = true;
  }
}

function hasSeenIntro() {
  try {
    return window.sessionStorage.getItem(INTRO_SEEN_KEY) === 'true';
  } catch {
    return sessionStorageFallbackSeen;
  }
}

export function IntroVideoStage({ autoOpen = false }) {
  const prefersReducedMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState(false);
  const [mode, setMode] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [needsUserStart, setNeedsUserStart] = useState(false);
  const [speechUnavailable, setSpeechUnavailable] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [activeScene, setActiveScene] = useState(0);
  const [progress, setProgress] = useState(0);
  const [speechRate, setSpeechRate] = useState(0.85);
  const [portrait, setPortrait] = useState(AVATAR_PORTRAIT);
  const [speechPulse, setSpeechPulse] = useState(false);

  const replayButtonRef = useRef(null);
  const dialogRef = useRef(null);
  const skipButtonRef = useRef(null);
  const videoRef = useRef(null);
  const playbackTokenRef = useRef(0);
  const elapsedRef = useRef(0);
  const isPausedRef = useRef(false);
  const pendingSceneRef = useRef(null);
  const speechStartedRef = useRef(false);
  const autoAttemptedRef = useRef(false);
  const startGuardRef = useRef(null);
  const introProgressTimerRef = useRef(null);
  const sentenceTimerRef = useRef(null);
  const pulseTimerRef = useRef(null);

  const stopSpeech = useCallback(() => {
    playbackTokenRef.current += 1;
    if (startGuardRef.current) {
      window.clearTimeout(startGuardRef.current);
      startGuardRef.current = null;
    }
    if (introProgressTimerRef.current) {
      window.clearInterval(introProgressTimerRef.current);
      introProgressTimerRef.current = null;
    }
    if (sentenceTimerRef.current) {
      window.clearTimeout(sentenceTimerRef.current);
      sentenceTimerRef.current = null;
    }
    if (pulseTimerRef.current) {
      window.clearTimeout(pulseTimerRef.current);
      pulseTimerRef.current = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    if (videoRef.current) videoRef.current.pause();
    hydrophoneAudio.setIntroPlaying(false);
  }, []);

  const closeStage = useCallback(() => {
    stopSpeech();
    setIsPlaying(false);
    setIsPaused(false);
    isPausedRef.current = false;
    pendingSceneRef.current = null;
    setNeedsUserStart(false);
    setIsOpen(false);
  }, [stopSpeech]);

  const finishStage = useCallback(() => {
    setProgress(1);
    closeStage();
  }, [closeStage]);

  const speakScene = useCallback(
    (sceneIndex, token, userInitiated, rate = speechRate) => {
      if (token !== playbackTokenRef.current) return;
      if (sceneIndex >= SCENES.length) {
        finishStage();
        return;
      }

      const scene = SCENES[sceneIndex];
      setActiveScene(sceneIndex);
      let utterance;
      try {
        utterance = new SpeechSynthesisUtterance(scene.text);
      } catch {
        setSpeechUnavailable(true);
        if (startGuardRef.current) {
          window.clearTimeout(startGuardRef.current);
          startGuardRef.current = null;
        }
        if (!userInitiated) {
          setIsPlaying(false);
          setNeedsUserStart(true);
          hydrophoneAudio.setIntroPlaying(false);
        }
        return;
      }
      const voice = chooseEnglishVoice();
      utterance.voice = voice;
      utterance.lang = voice?.lang || 'en-US';
      utterance.rate = rate;
      utterance.pitch = 1.0;
      utterance.volume = isMuted ? 0 : 1;

      utterance.onstart = () => {
        if (token !== playbackTokenRef.current) return;
        speechStartedRef.current = true;
        elapsedRef.current = scene.start * 1000;
        setActiveScene(sceneIndex);
        setProgress(scene.start / 60);
        if (startGuardRef.current) {
          window.clearTimeout(startGuardRef.current);
          startGuardRef.current = null;
        }
        setNeedsUserStart(false);
      };
      utterance.onboundary = (event) => {
        if (token !== playbackTokenRef.current) return;
        const charIndex = Number.isFinite(event.charIndex) ? event.charIndex : 0;
        const sceneTime =
          scene.start +
          ((scene.end - scene.start) * Math.min(charIndex, scene.text.length)) /
            scene.text.length;
        elapsedRef.current = sceneTime * 1000;
        setProgress(sceneTime / 60);
        setSpeechPulse(true);
        if (pulseTimerRef.current) window.clearTimeout(pulseTimerRef.current);
        pulseTimerRef.current = window.setTimeout(() => setSpeechPulse(false), 180);
      };
      utterance.onend = () => {
        if (token !== playbackTokenRef.current) return;
        elapsedRef.current = scene.end * 1000;
        setProgress(scene.end / 60);
        if (sceneIndex === SCENES.length - 1) {
          finishStage();
          return;
        }
        sentenceTimerRef.current = window.setTimeout(() => {
          sentenceTimerRef.current = null;
          if (token !== playbackTokenRef.current) return;
          if (isPausedRef.current) {
            pendingSceneRef.current = sceneIndex + 1;
            return;
          }
          speakScene(sceneIndex + 1, token, userInitiated, rate);
        }, 850);
      };
      utterance.onerror = (event) => {
        if (token !== playbackTokenRef.current) return;
        if (!speechStartedRef.current && !userInitiated) {
          playbackTokenRef.current += 1;
          if (startGuardRef.current) {
            window.clearTimeout(startGuardRef.current);
            startGuardRef.current = null;
          }
          window.speechSynthesis.cancel();
          hydrophoneAudio.setIntroPlaying(false);
          setIsPlaying(false);
          setNeedsUserStart(true);
          return;
        }
        if (event.error === 'canceled' || event.error === 'interrupted') return;
        playbackTokenRef.current += 1;
        if (sentenceTimerRef.current) {
          window.clearTimeout(sentenceTimerRef.current);
          sentenceTimerRef.current = null;
        }
        setSpeechUnavailable(true);
        window.speechSynthesis.cancel();
      };

      try {
        window.speechSynthesis.speak(utterance);
      } catch {
        if (startGuardRef.current) {
          window.clearTimeout(startGuardRef.current);
          startGuardRef.current = null;
        }
        if (userInitiated) {
          setSpeechUnavailable(true);
        } else {
          setIsPlaying(false);
          setNeedsUserStart(true);
          hydrophoneAudio.setIntroPlaying(false);
        }
      }
    },
    [finishStage, isMuted, speechRate]
  );

  const startPlayback = useCallback(
    async (userInitiated = false) => {
      voiceNarrator.stop();
      if (mode === 'video') {
        const video = videoRef.current;
        if (!video) return;
        video.muted = isMuted;
        video.playbackRate = speechRate;
        try {
          await video.play();
          setIsPlaying(true);
          setIsPaused(false);
          isPausedRef.current = false;
          setNeedsUserStart(false);
          hydrophoneAudio.setIntroPlaying(true);
        } catch {
          setIsPlaying(false);
          setNeedsUserStart(true);
          hydrophoneAudio.setIntroPlaying(false);
        }
        return;
      }
      if (mode !== 'simulated') return;

      const token = ++playbackTokenRef.current;
      const startScene = SCENES[activeScene];
      elapsedRef.current = startScene.start * 1000;
      speechStartedRef.current = false;
      setProgress(startScene.start / 60);
      pendingSceneRef.current = null;
      if (sentenceTimerRef.current) {
        window.clearTimeout(sentenceTimerRef.current);
        sentenceTimerRef.current = null;
      }
      setActiveScene(activeScene);
      setIsPlaying(true);
      setIsPaused(false);
      isPausedRef.current = false;
      setNeedsUserStart(false);
      hydrophoneAudio.setIntroPlaying(true);

      if (!('speechSynthesis' in window)) {
        setSpeechUnavailable(true);
        if (!userInitiated) {
          setIsPlaying(false);
          setNeedsUserStart(true);
          hydrophoneAudio.setIntroPlaying(false);
          return;
        }
        return;
      }

      setSpeechUnavailable(false);
      if (!userInitiated) {
        startGuardRef.current = window.setTimeout(() => {
          if (token !== playbackTokenRef.current || speechStartedRef.current) return;
          playbackTokenRef.current += 1;
          startGuardRef.current = null;
          window.speechSynthesis.cancel();
          hydrophoneAudio.setIntroPlaying(false);
          setIsPlaying(false);
          setNeedsUserStart(true);
        }, 2200);
      }
      speakScene(activeScene, token, userInitiated, speechRate);
    },
    [activeScene, isMuted, mode, speakScene, speechRate]
  );

  const openStage = useCallback(() => {
    markIntroSeen();
    autoAttemptedRef.current = false;
    elapsedRef.current = 0;
    setProgress(0);
    setActiveScene(0);
    isPausedRef.current = false;
    pendingSceneRef.current = null;
    setMode(null);
    setSpeechUnavailable(false);
    setIsOpen(true);
  }, []);

  useEffect(() => {
    if (!autoOpen || hasSeenIntro()) return;
    openStage();
  }, [autoOpen, openStage]);

  useEffect(() => {
    if (!isOpen) return undefined;
    const previousOverflow = document.body.style.overflow;
    const previousOverflowX = document.documentElement.style.overflowX;
    document.body.style.overflow = 'hidden';
    document.documentElement.style.overflowX = 'hidden';
    const focusTimer = window.setTimeout(() => skipButtonRef.current?.focus(), 0);
    let active = true;
    checkVideoExists(INTRO_VIDEO_SRC).then((exists) => {
      if (active) setMode(exists ? 'video' : 'simulated');
    });

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        closeStage();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = dialogRef.current?.querySelectorAll(
        'button:not([disabled]), input:not([disabled]), [tabindex]:not([tabindex="-1"])'
      );
      if (!focusable?.length) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      active = false;
      window.clearTimeout(focusTimer);
      window.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
      document.documentElement.style.overflowX = previousOverflowX;
      stopSpeech();
      replayButtonRef.current?.focus();
    };
  }, [closeStage, isOpen, stopSpeech]);

  useEffect(() => {
    if (!isOpen || !mode || autoAttemptedRef.current) return;
    autoAttemptedRef.current = true;
    startPlayback(false);
  }, [isOpen, mode, startPlayback]);

  useEffect(() => {
    if (!isPlaying || isPaused || mode !== 'video') return undefined;
    const video = videoRef.current;
    if (!video) return undefined;
    const updateProgress = () => {
      if (video.duration > 0) {
        const time = Math.min(60, video.currentTime);
        elapsedRef.current = time * 1000;
        setProgress(time / 60);
        const sceneIndex = SCENES.findIndex((scene) => time < scene.end);
        setActiveScene(sceneIndex < 0 ? SCENES.length - 1 : sceneIndex);
      }
    };
    video.addEventListener('timeupdate', updateProgress);
    return () => video.removeEventListener('timeupdate', updateProgress);
  }, [isPaused, isPlaying, mode]);

  useEffect(() => {
    if (!isPlaying || isPaused || mode !== 'simulated' || !speechUnavailable) return undefined;
    introProgressTimerRef.current = window.setInterval(() => {
      elapsedRef.current = Math.min(INTRO_DURATION_MS, elapsedRef.current + 100);
      const ratio = elapsedRef.current / INTRO_DURATION_MS;
      setProgress(ratio);
      const time = ratio * 60;
      const sceneIndex = SCENES.findIndex((scene) => time < scene.end);
      setActiveScene(sceneIndex < 0 ? SCENES.length - 1 : sceneIndex);
      if (elapsedRef.current >= INTRO_DURATION_MS) finishStage();
    }, 100);
    return () => {
      if (introProgressTimerRef.current) {
        window.clearInterval(introProgressTimerRef.current);
        introProgressTimerRef.current = null;
      }
    };
  }, [finishStage, isPaused, isPlaying, mode, speechUnavailable]);

  const togglePlayback = () => {
    if (!isPlaying) {
      startPlayback(true);
      return;
    }
    if (isPaused) {
      isPausedRef.current = false;
      setIsPaused(false);
      if (mode === 'video') {
        const video = videoRef.current;
        video?.play().then(() => {
          hydrophoneAudio.setIntroPlaying(true);
          setNeedsUserStart(false);
        }).catch(() => {
          setNeedsUserStart(true);
          setIsPlaying(false);
          setIsPaused(false);
          isPausedRef.current = false;
          hydrophoneAudio.setIntroPlaying(false);
        });
      } else {
        hydrophoneAudio.setIntroPlaying(true);
        if (pendingSceneRef.current !== null && !speechUnavailable) {
          const sceneIndex = pendingSceneRef.current;
          pendingSceneRef.current = null;
          speakScene(sceneIndex, playbackTokenRef.current, true, speechRate);
        } else if (!speechUnavailable && 'speechSynthesis' in window) {
          window.speechSynthesis.resume();
        }
      }
      return;
    }

    isPausedRef.current = true;
    setIsPaused(true);
    if (mode === 'video') {
      videoRef.current?.pause();
    } else {
      if ('speechSynthesis' in window && !speechUnavailable) {
        window.speechSynthesis.pause();
      }
    }
    hydrophoneAudio.setIntroPlaying(false);
  };

  const jumpToScene = (sceneIndex) => {
    const targetIndex = Math.max(0, Math.min(SCENES.length - 1, sceneIndex));
    const target = SCENES[targetIndex];
    setActiveScene(targetIndex);
    setProgress(target.start / 60);
    elapsedRef.current = target.start * 1000;

    if (mode === 'video') {
      const video = videoRef.current;
      if (video) video.currentTime = Math.min(target.start, video.duration || 60);
      return;
    }
    if (mode !== 'simulated') return;

    const token = ++playbackTokenRef.current;
    if (sentenceTimerRef.current) {
      window.clearTimeout(sentenceTimerRef.current);
      sentenceTimerRef.current = null;
    }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    speechStartedRef.current = false;
    pendingSceneRef.current = targetIndex;

    if (isPlaying && !isPaused && !speechUnavailable && 'speechSynthesis' in window) {
      pendingSceneRef.current = null;
      speakScene(targetIndex, token, true, speechRate);
    }
  };

  const toggleSpeed = () => {
    const nextRate = speechRate === 0.85 ? 1 : 0.85;
    setSpeechRate(nextRate);
    if (mode === 'video' && videoRef.current) {
      videoRef.current.playbackRate = nextRate;
      return;
    }
    if (mode !== 'simulated' || !isPlaying || speechUnavailable) return;

    const sceneIndex = pendingSceneRef.current ?? activeScene;
    const token = ++playbackTokenRef.current;
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    elapsedRef.current = SCENES[sceneIndex].start * 1000;
    setProgress(SCENES[sceneIndex].start / 60);
    if (isPaused) {
      pendingSceneRef.current = sceneIndex;
      return;
    }
    pendingSceneRef.current = null;
    speakScene(sceneIndex, token, true, nextRate);
  };

  const toggleMute = () => {
    setIsMuted((muted) => {
      const nextMuted = !muted;
      if (videoRef.current) videoRef.current.muted = nextMuted;
      return nextMuted;
    });
  };

  const seekVideo = (event) => {
    const video = videoRef.current;
    if (video?.duration) {
      video.currentTime = Math.min(60, (Number(event.target.value) / 100) * 60);
    }
  };

  const timestamp = formatTime(progress * 60);
  const activeSceneDetails = SCENES[activeScene];
  const activeSceneLabel = `${formatTime(activeSceneDetails.start)}–${formatTime(activeSceneDetails.end)} // ${activeSceneDetails.label}`;

  return (
    <>
      <button
        ref={replayButtonRef}
        type="button"
        onClick={openStage}
        className="theme-modal-control inline-flex min-h-11 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition-colors hover:border-[var(--accent-primary)]"
        aria-haspopup="dialog"
      >
        <Play aria-hidden="true" className="h-4 w-4 theme-accent-primary" />
        Replay AI Intro
      </button>

      {createPortal(
        <AnimatePresence>
          {isOpen && (
            <motion.div
              className="intro-stage-backdrop fixed inset-0 z-[160] flex items-center justify-center overflow-y-auto p-3 sm:p-6"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: prefersReducedMotion ? 0.01 : 0.28 }}
            >
              <motion.section
                ref={dialogRef}
                role="dialog"
                aria-modal="true"
                aria-labelledby="intro-stage-title"
                className="intro-stage-panel relative my-auto w-full max-w-4xl overflow-hidden rounded-2xl border shadow-2xl sm:rounded-3xl"
                initial={prefersReducedMotion ? false : { opacity: 0, y: 18, scale: 0.97 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={prefersReducedMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
                transition={{ duration: prefersReducedMotion ? 0.01 : 0.32 }}
              >
                <div className="flex items-center justify-between gap-4 border-b px-4 py-3 sm:px-6">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.18em] theme-accent-primary">
                      Personal introduction
                    </p>
                    <h2 id="intro-stage-title" className="mt-1 text-lg font-semibold theme-text-primary sm:text-xl">
                      Meet Addagada Hemanth
                    </h2>
                  </div>
                  <button
                    ref={skipButtonRef}
                    type="button"
                    onClick={closeStage}
                    className="theme-modal-control inline-flex min-h-11 shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-sm font-semibold transition-colors hover:border-[var(--accent-primary)] sm:px-4"
                  >
                    <span>Skip Intro <span aria-hidden="true">→</span></span>
                    <X aria-hidden="true" className="h-4 w-4 sm:hidden" />
                  </button>
                </div>

                <div className="p-3 sm:p-5">
                  <div className="intro-video-frame relative aspect-[4/5] overflow-hidden rounded-xl border sm:aspect-video sm:rounded-2xl">
                    {mode === 'video' ? (
                      <>
                        <video
                          ref={videoRef}
                          src={INTRO_VIDEO_SRC}
                          playsInline
                          preload="auto"
                          muted={isMuted}
                          onEnded={finishStage}
                          onLoadedMetadata={(event) => {
                            const video = event.currentTarget;
                            if (video.duration > 0) {
                              setProgress(video.currentTime / 60);
                              const sceneIndex = SCENES.findIndex(
                                (scene) => video.currentTime < scene.end
                              );
                              setActiveScene(sceneIndex < 0 ? SCENES.length - 1 : sceneIndex);
                            }
                            video.playbackRate = speechRate;
                          }}
                          onError={() => {
                            autoAttemptedRef.current = false;
                            setMode('simulated');
                          }}
                          className="h-full w-full object-contain"
                          aria-label="AI-generated self-introduction video"
                        />
                        <div className="intro-caption-bar absolute inset-x-0 bottom-0 z-10 border-t px-4 py-3 text-center font-medium leading-relaxed md:px-8 md:py-4">
                          <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] theme-accent-primary sm:text-xs">
                            {activeSceneLabel}
                          </p>
                          <p className="text-base leading-relaxed md:text-lg" aria-live="polite" aria-atomic="true">
                            {activeSceneDetails.text}
                          </p>
                        </div>
                      </>
                    ) : mode === 'simulated' ? (
                      <>
                        <div className="absolute left-3 top-3 z-10 inline-flex items-center gap-2 rounded-full border px-3 py-1.5 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] theme-status-badge sm:left-5 sm:top-5 sm:text-[10px]">
                          <span className="live-feed-dot" aria-hidden="true" />
                          AI INTRO // ADDAGADA HEMANTH
                        </div>

                        <div className="intro-portrait-stage absolute inset-0 flex items-center justify-center">
                          <div
                            aria-hidden="true"
                            className={`intro-visualizer-ring ${isPlaying && !isPaused && !prefersReducedMotion ? 'is-active' : ''} ${speechPulse ? 'is-speaking' : ''}`}
                          />
                          <img
                            src={portrait}
                            alt={portrait.endsWith('headshot.png') ? 'Addagada Hemanth portrait' : 'Addagada Hemanth 3D avatar'}
                            className={`intro-portrait-image ${isPlaying && !prefersReducedMotion ? 'is-moving' : ''}`}
                          />
                          <div
                            aria-hidden="true"
                            className={`intro-waveform ${isPlaying && !isPaused && !prefersReducedMotion ? 'is-active' : ''}`}
                          >
                            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((bar) => (
                              <span key={bar} style={{ '--bar-index': bar }} />
                            ))}
                          </div>
                        </div>

                        <div className="intro-caption-bar absolute inset-x-0 bottom-0 z-10 border-t px-4 py-3 text-center font-medium leading-relaxed sm:px-8 sm:py-4">
                          <p className="mb-1 font-mono text-[10px] uppercase tracking-[0.12em] theme-accent-primary sm:text-xs">
                            {activeSceneLabel}
                          </p>
                          <p className="text-base leading-relaxed md:text-lg" aria-live="polite" aria-atomic="true">
                            {activeSceneDetails.text}
                          </p>
                          {speechUnavailable && (
                            <p className="mt-1 font-mono text-[10px] theme-text-muted">
                              Voice narration unavailable — captions are playing.
                            </p>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="flex h-full items-center justify-center">
                        <p role="status" className="font-mono text-xs theme-text-muted">Preparing introduction…</p>
                      </div>
                    )}

                    {needsUserStart && (
                      <div className="intro-start-overlay absolute inset-0 z-20 flex items-center justify-center p-4">
                        <button
                          type="button"
                          onClick={() => startPlayback(true)}
                          className="intro-start-button inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border px-5 py-3 text-sm font-semibold shadow-lg transition-transform hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4"
                        >
                          <Play aria-hidden="true" className="h-4 w-4" />
                          Start 1-Minute AI Introduction
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex min-h-11 flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={togglePlayback}
                        disabled={!mode || mode === 'checking'}
                        aria-label={isPlaying && !isPaused ? 'Pause introduction' : 'Play introduction'}
                        className="theme-modal-control inline-flex h-11 items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold transition-colors hover:border-[var(--accent-primary)] disabled:opacity-50"
                      >
                        {isPlaying && !isPaused ? <Pause aria-hidden="true" className="h-4 w-4" /> : <Play aria-hidden="true" className="h-4 w-4" />}
                        <span>{isPlaying && !isPaused ? 'Pause' : 'Play'}</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToScene(activeScene - 1)}
                        disabled={activeScene === 0}
                        aria-label={`Previous scene${activeScene > 0 ? `: ${SCENES[activeScene - 1].label}` : ''}`}
                        className="theme-modal-control inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors hover:border-[var(--accent-primary)] disabled:opacity-50"
                      >
                        <SkipBack aria-hidden="true" className="h-3.5 w-3.5" />
                        Previous
                      </button>
                      <button
                        type="button"
                        onClick={() => jumpToScene(activeScene + 1)}
                        disabled={activeScene === SCENES.length - 1}
                        aria-label={`Next scene${activeScene < SCENES.length - 1 ? `: ${SCENES[activeScene + 1].label}` : ''}`}
                        className="theme-modal-control inline-flex min-h-11 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold transition-colors hover:border-[var(--accent-primary)] disabled:opacity-50"
                      >
                        Next
                        <SkipForward aria-hidden="true" className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={toggleSpeed}
                        aria-label={`Narration speed ${speechRate === 0.85 ? '0.85x, clear' : '1.0x, normal'}. Switch speed`}
                        aria-pressed={speechRate === 0.85}
                        className="theme-modal-control inline-flex min-h-11 items-center justify-center rounded-xl border px-3 text-xs font-semibold transition-colors hover:border-[var(--accent-primary)]"
                      >
                        {speechRate === 0.85 ? '0.85x (Clear - Default)' : '1.0x (Normal)'}
                      </button>
                      {mode === 'video' && (
                        <button
                          type="button"
                          onClick={toggleMute}
                          aria-label={isMuted ? 'Unmute introduction video' : 'Mute introduction video'}
                          aria-pressed={isMuted}
                          className="theme-modal-control inline-flex h-11 w-11 items-center justify-center rounded-xl border transition-colors hover:border-[var(--accent-primary)]"
                        >
                          {isMuted ? <VolumeX aria-hidden="true" className="h-4 w-4" /> : <Volume2 aria-hidden="true" className="h-4 w-4" />}
                        </button>
                      )}
                      {mode === 'simulated' && (
                        <button
                          type="button"
                          onClick={() => setPortrait((current) =>
                            current === AVATAR_PORTRAIT
                              ? HEADSHOT_PORTRAIT
                              : AVATAR_PORTRAIT
                          )}
                          aria-label="Switch portrait image"
                          className="theme-modal-control inline-flex min-h-11 items-center gap-2 rounded-xl border px-3 text-xs font-medium transition-colors hover:border-[var(--accent-primary)] sm:px-4 sm:text-sm"
                        >
                          <ImageIcon aria-hidden="true" className="h-4 w-4" />
                          Switch portrait
                        </button>
                      )}
                    </div>

                    <div className="flex min-w-0 basis-full items-center gap-3 sm:max-w-md sm:basis-auto sm:flex-1">
                      <span className="min-w-[3.5rem] text-right font-mono text-[10px] tabular-nums theme-text-muted">
                        {timestamp}
                      </span>
                      {mode === 'video' ? (
                        <input
                          type="range"
                          min="0"
                          max="100"
                          step="0.1"
                          value={progress * 100}
                          onChange={seekVideo}
                          aria-label="Seek introduction video"
                          className="intro-progress-range w-full"
                        />
                      ) : (
                        <div
                          role="progressbar"
                          aria-label="Introduction progress"
                          aria-valuemin={0}
                          aria-valuemax={60}
                          aria-valuenow={Math.floor(progress * 60)}
                          className="theme-progress-track h-1.5 flex-1 overflow-hidden rounded-full"
                        >
                          <div className="theme-progress-fill h-full rounded-full transition-[width] duration-100" style={{ width: `${progress * 100}%` }} />
                        </div>
                      )}
                      <span className="min-w-[3.5rem] font-mono text-[10px] tabular-nums theme-text-muted">
                        01:00
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between gap-3 border-t px-4 py-3 font-mono text-[9px] uppercase tracking-[0.12em] theme-text-muted sm:px-6">
                  <span>{mode === 'video' ? 'AI VIDEO PLAYER' : 'SIMULATED PRESENTER'}</span>
                  <span className="inline-flex items-center gap-1.5">
                    <SkipForward aria-hidden="true" className="h-3 w-3" />
                    Escape to skip
                  </span>
                </div>
              </motion.section>
            </motion.div>
          )}
        </AnimatePresence>,
        document.body
      )}
    </>
  );
}
