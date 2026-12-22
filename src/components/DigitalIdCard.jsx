import React, { useRef, useState } from 'react';
import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from 'framer-motion';
import { Check, Copy, Download, Eye, Mail, MapPin, Phone, ShieldCheck } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { ResumePreviewModal } from './ResumePreviewModal';
import { PROFILE } from '../data/portfolioData';

/**
 * Fallback-safe copy helper so one-click Copy works in all modern & restricted contexts.
 */
async function copyText(text) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export function DigitalIdCard() {
  const cardRef = useRef(null);
  const prefersReduced = useReducedMotion();
  const [imgFailed, setImgFailed] = useState(false);
  const [copiedField, setCopiedField] = useState(null);
  const [previewOpen, setPreviewOpen] = useState(false);

  const mouseX = useMotionValue(0.5);
  const mouseY = useMotionValue(0.5);
  const smoothX = useSpring(mouseX, { stiffness: 190, damping: 24 });
  const smoothY = useSpring(mouseY, { stiffness: 190, damping: 24 });

  const rotateX = useTransform(smoothY, [0, 1], [7, -7]);
  const rotateY = useTransform(smoothX, [0, 1], [-7, 7]);
  const glareX = useTransform(smoothX, [0, 1], ['0%', '100%']);
  const glareY = useTransform(smoothY, [0, 1], ['0%', '100%']);

  const glareBg = useMotionTemplate`radial-gradient(360px circle at ${glareX} ${glareY}, color-mix(in srgb, var(--accent-primary) 18%, transparent), color-mix(in srgb, var(--accent-secondary) 10%, transparent) 46%, transparent 72%)`;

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

  const handleCopy = async (field, value) => {
    try {
      await copyText(value);
      setCopiedField(field);
      window.setTimeout(() => {
        setCopiedField((prev) => (prev === field ? null : prev));
      }, 2200);
    } catch {
      setCopiedField(null);
    }
  };

  return (
    <div style={{ perspective: 1200 }}>
      <motion.div
        ref={cardRef}
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        style={
          prefersReduced
            ? { transformStyle: 'preserve-3d' }
            : { rotateX, rotateY, transformStyle: 'preserve-3d' }
        }
        className="metallic-glass-surface relative overflow-hidden rounded-3xl border border-white/15 p-6 shadow-[0_28px_80px_-24px_rgba(0,0,0,0.88),0_0_0_1px_rgba(255,255,255,0.08),inset_0_1px_0_rgba(255,255,255,0.26)] sm:p-7"
      >
        {/* Top prismatic edge hairline */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-10 top-0 h-px bg-gradient-to-r from-transparent via-[#00F0FF]/75 to-transparent"
        />

        {/* Cursor-tracking holographic glare */}
        {!prefersReduced && (
          <motion.div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-3xl"
            style={{ background: glareBg }}
          />
        )}

        <div className="relative z-10">
          {/* ID Badge Top Strip */}
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.22em] text-[#7CF7FF]">
              <ShieldCheck className="h-3.5 w-3.5 text-[#00F0FF]" />
              <span>Digital ID · Dev Card</span>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#8CF7FF]">
              <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
              Active
            </span>
          </div>

          {/* Headshot + Identity */}
          <div className="mt-6 flex items-center gap-4">
            <div className="relative isolate h-20 w-20 shrink-0 rounded-2xl p-[2px] sm:h-24 sm:w-24">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-2xl border opacity-75"
                style={{ borderColor: 'var(--accent-primary)' }}
              />
              <div className="relative z-10 h-full w-full overflow-hidden rounded-[14px] border border-white/15 bg-[#07090F]">
                {!imgFailed ? (
                  <img
                    src={PROFILE.headshotPath}
                    alt="Addagada Hemanth headshot"
                    onError={() => setImgFailed(true)}
                    className="h-full w-full object-cover object-top"
                    draggable={false}
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center font-heading text-2xl font-bold text-white">
                    {PROFILE.shortName}
                  </div>
                )}
              </div>
            </div>

            <div className="relative z-10 min-w-0 flex-1">
              <h2 className="font-heading text-2xl font-semibold leading-tight text-white">
                {PROFILE.name}
              </h2>
              <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.14em] text-[#C4A6FF]">
                SAP &amp; Cloud Certified Dev
              </p>
              <div className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-300">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[#00F0FF]" />
                <span>{PROFILE.location}</span>
              </div>
            </div>
          </div>

          {/* Copyable Email & Phone Rows */}
          <div className="mt-6 space-y-3">
            {/* Email */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#07090F]/65 px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Mail className="h-4 w-4 shrink-0 text-[#00F0FF]" />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
                    Email
                  </p>
                  <p className="truncate font-mono text-xs text-white sm:text-[13px]">
                    {PROFILE.email}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Copy email address"
                onClick={() => handleCopy('email', PROFILE.email)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-all hover:border-[#00F0FF]/55 hover:text-[#00F0FF]"
              >
                {copiedField === 'email' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#00F0FF]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>

            {/* Phone */}
            <div className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-[#07090F]/65 px-3.5 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <Phone className="h-4 w-4 shrink-0 text-[#A78BFA]" />
                <div className="min-w-0">
                  <p className="font-mono text-[9px] uppercase tracking-[0.2em] text-slate-400">
                    Phone
                  </p>
                  <p className="truncate font-mono text-xs text-white sm:text-[13px]">
                    {PROFILE.phone}
                  </p>
                </div>
              </div>
              <button
                type="button"
                aria-label="Copy phone number"
                onClick={() => handleCopy('phone', PROFILE.phone)}
                className="inline-flex shrink-0 items-center gap-1.5 rounded-lg border border-white/10 bg-white/[0.06] px-3 py-1.5 font-mono text-[11px] text-slate-200 transition-all hover:border-[#7C3AED]/60 hover:text-[#C4A6FF]"
              >
                {copiedField === 'phone' ? (
                  <>
                    <Check className="h-3.5 w-3.5 text-[#C4A6FF]" />
                    <span>Copied</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Direct Social Links + Resume Download */}
          <div className="mt-6 grid grid-cols-2 gap-3 border-t border-white/10 pt-5">
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] py-2.5 text-xs font-medium text-slate-100 transition-all hover:border-[#00F0FF]/55 hover:text-[#00F0FF] hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]"
            >
              <GitHubIcon className="h-4 w-4" />
              <span>GitHub</span>
            </a>
            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              className="flex items-center justify-center gap-2 rounded-xl border border-white/12 bg-white/[0.05] py-2.5 text-xs font-medium text-slate-100 transition-all hover:border-[#7C3AED]/60 hover:text-[#C4A6FF] hover:shadow-[0_0_20px_rgba(124,58,237,0.24)]"
            >
              <LinkedInIcon className="h-4 w-4" />
              <span>LinkedIn</span>
            </a>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPreviewOpen(true)}
              className="bento-link-pill inline-flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
            >
              <Eye className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Preview Resume</span>
            </button>
            <a
              href={PROFILE.resumePath}
              download="Addagada_Hemanth_Resume.pdf"
              className="btn-obsidian-primary cosmic-action-button flex items-center justify-center gap-2 rounded-xl py-2.5 text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>
        </div>
      </motion.div>

      <ResumePreviewModal open={previewOpen} onClose={() => setPreviewOpen(false)} />
    </div>
  );
}
