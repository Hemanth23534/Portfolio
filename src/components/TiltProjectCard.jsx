import React, { useRef } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { ArrowUpRight, ExternalLink, Presentation, Sparkles, Square, Volume2 } from 'lucide-react';
import { TechBadge } from './TechBadge';
import { GitHubIcon } from './BrandIcons';
import { WaveformBars } from './WaveformBars';
import { NARRATION_ENTRIES, useVoiceNarrator, voiceNarrator } from '../utils/voiceNarrator';
import { ScrambleText } from './ScrambleText';

/**
 * Asymmetric Bento-style 3D perspective mouse-tilt glassmorphic project card.
 * Clicking the card or orange corner arrow opens the voice-narrated ProjectPresenterModal.
 */
export function TiltProjectCard({
  project,
  highlighted = false,
  featured = false,
  index = 0,
  className = '',
  onOpenPresenter,
}) {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const voice = useVoiceNarrator();
  const hasNarration = Boolean(NARRATION_ENTRIES[project.id]);
  const isNarrating = voice.isPlaying && voice.activeId === project.id;

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);

  const smoothX = useSpring(mouseX, { stiffness: 200, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 200, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [5, -5]);
  const rotateY = useTransform(smoothX, [0, 1], [-5, 5]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const glareBg = useMotionTemplate`radial-gradient(380px circle at ${glareX} ${glareY}, color-mix(in srgb, var(--accent-primary) 16%, transparent), transparent 68%)`;

  const handlePointerMove = (e) => {
    if (prefersReduced || !cardRef.current) return;
    const rect = cardRef.current.getBoundingClientRect();
    mouseX.set((e.clientX - rect.left) / rect.width);
    mouseY.set((e.clientY - rect.top) / rect.height);
  };

  const handlePointerLeave = () => {
    mouseX.set(0.5);
    mouseY.set(0.5);
  };

  const stateClass = isNarrating
    ? 'bento-card-narrating animate-narrating-glow'
    : highlighted
      ? 'bento-card-highlighted'
      : '';

  return (
    <motion.div
      id={`project-${project.id}`}
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.36, delay: index * 0.05, ease: [0.22, 1, 0.36, 1] }}
      style={{ perspective: 1200 }}
      className={`scroll-mt-28 h-full ${className}`}
    >
      <motion.article
        ref={cardRef}
        role="button"
        tabIndex={0}
        aria-label={`Open Interactive Presenter for ${project.title}`}
        onClick={() => onOpenPresenter?.(project)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenPresenter?.(project);
          }
        }}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? { transformStyle: 'preserve-3d' }
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className={`bento-card group relative flex h-full cursor-pointer flex-col overflow-hidden rounded-3xl p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/70 sm:p-7 ${
          featured ? 'lg:p-8' : ''
        } ${stateClass}`}
      >
        {/* Dynamic mouse-following subtle specular glare */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl"
            style={{ background: glareBg }}
          />
        )}

        <div className="relative z-10 flex h-full flex-col">
          {/* Header Row with Corner Vibrant Orange Arrow Button */}
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="theme-index-badge inline-flex h-8 min-w-8 items-center justify-center rounded-lg border px-2 font-mono text-[11px] font-bold">
                  {project.indexLabel}
                </span>
                <span className="font-mono text-[10px] uppercase tracking-[0.2em] theme-text-muted">
                  {project.category}
                </span>
                {featured && (
                  <span className="theme-status-badge inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider">
                    <Sparkles className="h-3 w-3" aria-hidden="true" />
                    Featured
                  </span>
                )}
              </div>
              <p className="mt-2 text-xs font-medium theme-text-muted">
                {project.subtitle}
              </p>
            </div>

            <button
              type="button"
              aria-label={`Launch ${project.shortName} 3D Presenter Tour`}
              onClick={(e) => {
                e.stopPropagation();
                onOpenPresenter?.(project);
              }}
              className="bento-arrow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-[#FF6B00]/80"
            >
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
            </button>
          </div>

          {/* Title & Description */}
          <h2
            className={`mt-5 font-heading font-semibold leading-snug theme-text-primary ${
              featured ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-[1.35rem]'
            }`}
          >
            <ScrambleText>{project.title}</ScrambleText>
          </h2>
          <p className={`mt-3 leading-relaxed theme-text-muted ${featured ? 'max-w-3xl text-sm sm:text-base' : 'text-sm'}`}>
            {project.summary}
          </p>

          {/* Key Bullet Highlights */}
          <ul
            className={`theme-divider mt-5 flex-1 border-t pt-4 ${
              featured ? 'grid gap-3 sm:grid-cols-3' : 'space-y-2'
            }`}
          >
            {project.highlights.map((bullet) => (
              <li
                key={bullet}
                className="flex items-start gap-2.5 text-xs leading-relaxed theme-text-primary sm:text-[13px]"
              >
                <span
                  aria-hidden="true"
                  className="theme-status-dot mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                />
                <span className="opacity-90">{bullet}</span>
              </li>
            ))}
          </ul>

          {/* Tech Stack Tags */}
          <div className="mt-5 flex flex-wrap gap-1.5">
            {project.tech.map((t) => (
              <TechBadge key={t} tone={project.accent}>
                {t}
              </TechBadge>
            ))}
          </div>

          {/* Voice Guide & Interactive Presenter Actions */}
          <div className={`mt-5 flex flex-wrap items-center gap-2 ${featured ? 'sm:flex-nowrap' : ''}`}>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenPresenter?.(project);
              }}
              className="btn-obsidian-primary cosmic-action-button inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 font-mono text-[11px] font-semibold tracking-wide"
            >
              <Presentation className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>3D Tour</span>
            </button>

            {hasNarration && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  voiceNarrator.toggle(project.id);
                }}
                aria-pressed={isNarrating}
                className={`bento-link-pill inline-flex flex-1 items-center justify-center gap-2 whitespace-nowrap rounded-xl px-3.5 py-2.5 font-mono text-[11px] font-semibold tracking-wide focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/70 ${
                  isNarrating ? 'is-active' : ''
                }`}
              >
                {isNarrating ? (
                  <>
                    <Square className="h-3 w-3 shrink-0 fill-current" aria-hidden="true" />
                    <span>Stop</span>
                    <WaveformBars compact />
                  </>
                ) : (
                  <>
                    <Volume2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>Listen</span>
                  </>
                )}
              </button>
            )}
          </div>

          {/* Direct Links Row */}
          <div className="theme-divider mt-4 flex flex-wrap items-center gap-2.5 border-t pt-4">
            {project.liveUrl && (
              <a
                href={project.liveUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium"
              >
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Live Demo</span>
              </a>
            )}
            {project.repoUrl && (
              <a
                href={project.repoUrl}
                target="_blank"
                rel="noreferrer"
                onClick={(e) => e.stopPropagation()}
                className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-medium"
              >
                <GitHubIcon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>GitHub</span>
              </a>
            )}
            <span className="ml-auto font-mono text-[10px] uppercase tracking-[0.16em] theme-text-muted">
              {project.status} · {project.year}
            </span>
          </div>
        </div>
      </motion.article>
    </motion.div>
  );
}
