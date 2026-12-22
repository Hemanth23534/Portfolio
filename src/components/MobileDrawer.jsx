import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { NavLink } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, Waves, X, ChevronRight } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { NAV_ITEMS, PROFILE } from '../data/portfolioData';
import { hydrophoneAudio, useHydrophone } from '../utils/hydrophoneAudio';

export function MobileDrawer({ open, onClose, currentPath, currentHash = '' }) {
  const hydroOn = useHydrophone();
  useEffect(() => {
    if (!open) return;

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const drawerContent = (
    <AnimatePresence>
      {open && (
        <div
          id="mobile-nav-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
          className="fixed inset-0 z-[90] lg:hidden"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.24 }}
            onClick={onClose}
            className="absolute inset-0 bg-[#07090F]/75 backdrop-blur-md"
          />

          {/* Glass Drawer Panel */}
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 360, damping: 34 }}
            className="absolute inset-y-0 right-0 flex w-[84%] max-w-sm flex-col border-l border-white/10 bg-[#0B0F1A]/92 p-6 shadow-[-24px_0_64px_rgba(0,0,0,0.85)] backdrop-blur-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/10 pb-5">
              <div>
                <p className="font-heading text-base font-semibold text-white">
                  {PROFILE.name}
                </p>
                <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00F0FF]">
                  Navigation
                </p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-white/10 bg-white/5 text-slate-200 hover:border-[#00F0FF]/45 hover:text-[#00F0FF]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <nav className="mt-6 flex flex-1 flex-col gap-2">
              {NAV_ITEMS.map((item, idx) => {
                const isActive =
                  item.path === '/'
                    ? currentPath === '/' && currentHash !== '#showcase'
                    : item.path === '/#showcase'
                      ? currentPath === '/' && currentHash === '#showcase'
                      : currentPath.startsWith(item.path);

                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 * idx, duration: 0.25 }}
                  >
                    <NavLink
                      to={item.path}
                      onClick={onClose}
                      className={`group relative flex items-center justify-between rounded-xl border px-4 py-3.5 text-sm font-medium transition-all ${
                        isActive
                          ? 'border-[#00F0FF]/45 bg-gradient-to-r from-[#00F0FF]/12 to-[#7C3AED]/10 text-white shadow-[0_0_24px_rgba(0,240,255,0.12)]'
                          : 'border-white/[0.06] bg-white/[0.03] text-slate-300 hover:border-white/15 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <span
                          className={`h-1.5 w-1.5 rounded-full transition-colors ${
                            isActive
                              ? 'bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]'
                              : 'bg-slate-600 group-hover:bg-slate-300'
                          }`}
                        />
                        {item.label}
                      </span>
                      <ChevronRight
                        className={`h-4 w-4 transition-transform ${
                          isActive
                            ? 'text-[#00F0FF] translate-x-0.5'
                            : 'text-slate-500 group-hover:translate-x-0.5'
                        }`}
                      />
                    </NavLink>
                  </motion.div>
                );
              })}
            </nav>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              <button
                type="button"
                onClick={() => hydrophoneAudio.toggle()}
                aria-pressed={hydroOn}
                className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2.5 font-mono text-xs font-semibold transition-all ${
                  hydroOn
                    ? 'border-[#00F0FF]/60 bg-[#00F0FF]/15 text-[#9EF8FF]'
                    : 'border-white/10 bg-white/[0.04] text-slate-300'
                }`}
              >
                <Waves className={`h-4 w-4 ${hydroOn ? 'text-[#00F0FF]' : 'text-slate-400'}`} />
                <span>{hydroOn ? 'Hydrophone Audio: On' : 'Enable Hydrophone Audio'}</span>
              </button>

              <a
                href={PROFILE.resumePath}
                download="Addagada_Hemanth_Resume.pdf"
                className="btn-obsidian-primary flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold"
              >
                <Download className="h-4 w-4 text-[#00F0FF]" />
                <span>Download Resume</span>
              </a>

              <div className="flex items-center justify-center gap-3">
                <a
                  href={PROFILE.socials.github}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="GitHub"
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 hover:border-[#00F0FF]/45 hover:text-[#00F0FF]"
                >
                  <GitHubIcon className="h-4 w-4" />
                  <span>GitHub</span>
                </a>
                <a
                  href={PROFILE.socials.linkedin}
                  target="_blank"
                  rel="noreferrer"
                  aria-label="LinkedIn"
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 text-xs text-slate-300 hover:border-[#7C3AED]/50 hover:text-[#C4A6FF]"
                >
                  <LinkedInIcon className="h-4 w-4" />
                  <span>LinkedIn</span>
                </a>
              </div>
            </div>
          </motion.aside>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(drawerContent, document.body);
}
