import React, { useEffect, useState } from 'react';
import { NavLink, Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, Download, Menu, Waves, X } from 'lucide-react';
import { NAV_ITEMS, PROFILE } from '../data/portfolioData';
import { hydrophoneAudio, useHydrophone } from '../utils/hydrophoneAudio';
import { MobileDrawer } from './MobileDrawer';
import { ScrambleText } from './ScrambleText';
import { useTheme } from '../context/ThemeContext';

export function Navbar() {
  const { pathname, hash } = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { theme, setTheme, themeOptions } = useTheme();
  const hydrophoneOn = useHydrophone();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="pointer-events-none fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-6 sm:pt-5">
        <div className="mx-auto max-w-7xl">
          <nav
            aria-label="Primary navigation"
            className={`nav-prism-shell pointer-events-auto relative flex items-center justify-between rounded-2xl border px-3 py-2.5 backdrop-blur-2xl transition-all duration-300 sm:px-4 ${
              scrolled
                ? 'border-white/15 bg-[#07090F]/78 shadow-[0_24px_60px_-20px_rgba(0,0,0,0.92)]'
                : 'border-white/10 bg-white/[0.05]'
            }`}
          >
            {/* Subtle violet/lavender rim along top of 3D bar */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-8 top-0 h-px"
              style={{
                background:
                  'linear-gradient(90deg, transparent, var(--accent-glow, var(--accent-primary)), transparent)',
                opacity: 0.65,
              }}
            />

            {/* Brand mark */}
            <Link
              to="/"
              className="group flex shrink-0 items-center gap-3 rounded-xl px-2 py-1 whitespace-nowrap focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/60"
            >
              <span
                className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition-transform duration-300 group-hover:scale-105 group-hover:rotate-3"
                style={{
                  borderColor: 'color-mix(in srgb, var(--accent-primary) 52%, transparent)',
                  background:
                    'linear-gradient(135deg, color-mix(in srgb, var(--accent-primary) 26%, transparent), rgba(10,9,18,0.85), color-mix(in srgb, var(--action-accent, var(--accent-secondary)) 24%, transparent))',
                }}
              >
                <span className="font-heading text-xs font-bold tracking-widest text-white">
                  {PROFILE.shortName}
                </span>
              </span>
              <div className="hidden flex-col sm:flex">
                <span className="whitespace-nowrap font-heading text-sm font-semibold leading-tight tracking-wide theme-text-primary transition-colors">
                  {PROFILE.name}
                </span>
                <span className="whitespace-nowrap font-mono text-[10px] uppercase tracking-[0.18em] theme-text-muted">
                  HEMANTH.DEV
                </span>
              </div>
            </Link>

            {/* Desktop navigation links with active neon underline indicator */}
            <ul className="hidden items-center gap-0 lg:flex">
              {NAV_ITEMS.map((item) => {
                const isActive =
                  item.path === '/'
                    ? pathname === '/' && hash !== '#showcase'
                    : item.path === '/#showcase'
                      ? pathname === '/' && hash === '#showcase'
                      : pathname.startsWith(item.path);

                return (
                  <li key={item.path} className="relative shrink-0">
                    <NavLink
                      to={item.path}
                      className={`relative block isolate whitespace-nowrap rounded-xl px-2 py-2 text-[13px] font-medium transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/60 xl:px-2.5 xl:text-sm ${
                        isActive
                          ? 'theme-text-primary'
                          : 'theme-text-muted hover:text-white'
                      }`}
                    >
                      {isActive && (
                        <motion.span
                          layoutId="active-nav-pill"
                          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                          className="absolute inset-0 z-0 rounded-xl border border-white/10 bg-white/[0.08]"
                        />
                      )}
                      <span className="relative z-10">
                        <ScrambleText>{item.label}</ScrambleText>
                      </span>
                      {isActive && (
                        <motion.span
                          layoutId="active-nav-underline"
                          transition={{ type: 'spring', stiffness: 420, damping: 30 }}
                          className="theme-accent-rule absolute inset-x-3 bottom-0.5 z-10 h-[2px] rounded-full"
                        />
                      )}
                    </NavLink>
                  </li>
                );
              })}
            </ul>

            {/* Hydrophone Sound Toggle, Projects CTA & Mobile Toggle */}
            <div className="flex shrink-0 items-center gap-1.5 xl:gap-2">
              <div className="theme-selector relative inline-flex h-9 shrink-0 flex-nowrap items-center gap-1 whitespace-nowrap rounded-xl border px-2.5 font-mono text-[10px] font-semibold tracking-wide transition-colors focus-within:ring-2">
                <span className="sr-only">Color theme</span>
                <span aria-hidden="true" className="shrink-0 opacity-75">THEME:</span>
                <span aria-hidden="true" className="shrink-0 whitespace-nowrap">
                  {themeOptions.find((option) => option.id === theme)?.shortLabel ?? 'Cosmic'}
                </span>
                <ChevronDown aria-hidden="true" className="h-3 w-3 shrink-0 opacity-75" />
                <select
                  value={theme}
                  onChange={(event) => setTheme(event.target.value)}
                  aria-label="Choose color theme"
                  title="Choose color theme"
                  className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
                >
                  {themeOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => hydrophoneAudio.toggle()}
                aria-pressed={hydrophoneOn}
                aria-label={hydrophoneOn ? 'Mute Hydrophone ambience' : 'Enable Hydrophone ambience'}
                title="Toggle generative Web Audio Hydrophone"
                className={`inline-flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border px-2.5 font-mono text-[11px] font-medium transition-all focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent-primary)]/70 ${
                  hydrophoneOn
                    ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/18 text-white shadow-[0_0_20px_color-mix(in_srgb,var(--accent-primary)_32%,transparent)]'
                    : 'border-white/12 bg-white/[0.05] text-slate-300 hover:border-[var(--accent-primary)]/60 hover:text-white'
                }`}
              >
                <Waves className={`h-3.5 w-3.5 shrink-0 ${hydrophoneOn ? 'animate-pulse theme-accent-primary' : ''}`} />
                <span className="hidden xl:inline">
                  {hydrophoneOn ? 'Audio On' : 'Hydrophone'}
                </span>
              </button>

              <a
                href={PROFILE.resumePath}
                download="Addagada_Hemanth_Resume.pdf"
                aria-label="Download Resume PDF"
                title="Download Resume"
                className="hidden h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/12 bg-white/[0.05] text-slate-200 transition-colors hover:border-[var(--accent-primary)]/60 sm:inline-flex"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
              </a>

              <Link
                to="/projects"
                className="cosmic-navbar-cta hidden shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-3.5 py-2 text-xs font-semibold tracking-wide sm:inline-flex focus:outline-none focus-visible:ring-2 focus-visible:ring-[var(--action-accent)]/70"
              >
                <ScrambleText>View Projects</ScrambleText>
                <ArrowUpRight className="h-3.5 w-3.5 shrink-0" />
              </Link>

              <button
                type="button"
                onClick={() => setDrawerOpen((prev) => !prev)}
                aria-expanded={drawerOpen}
                aria-controls="mobile-nav-drawer"
                aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05] text-slate-100 transition-colors hover:border-[var(--accent-primary)]/60 hover:text-white lg:hidden"
              >
                {drawerOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </button>
            </div>
          </nav>
        </div>
      </header>

      <MobileDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        currentPath={pathname}
        currentHash={hash}
      />
    </>
  );
}
