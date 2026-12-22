import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowRight, Box, Cpu, Download, Layers, Mail } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { GlassCard } from '../components/GlassCard';
import { TechBadge } from '../components/TechBadge';
import { TiltAvatarCard } from '../components/TiltAvatarCard';
import { GitHubIcon, LinkedInIcon } from '../components/BrandIcons';
import { PROFILE, PROJECTS, TECH_STACK_GROUPS } from '../data/portfolioData';
import { ScrambleText } from '../components/ScrambleText';
import { IntroVideoStage } from '../components/IntroVideoStage';
import { Showcase3D } from '../components/Showcase3D';
import { SkillsMarquee } from '../components/SkillsMarquee';

const PILLAR_ICONS = [Layers, Box, Cpu];

export function Home({ autoIntro = false }) {
  const featuredProjects = PROJECTS.slice(0, 3);

  return (
    <PageTransition className="pt-24 sm:pt-28 lg:pt-32">
      <div aria-hidden="true" className="home-canvas-scrim pointer-events-none fixed inset-0 z-0" />
      {/* SPLIT 2-COLUMN HERO */}
      <section className="relative grid min-h-[calc(100svh-8rem)] grid-cols-1 items-center gap-12 pb-[13vw] lg:grid-cols-12 lg:gap-10">
        {/* LEFT COLUMN */}
        <div className="relative z-10 lg:col-span-7">
          {/* Glowing Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="cosmic-status-pill inline-flex items-center gap-2.5 rounded-full border px-4 py-1.5 backdrop-blur-xl"
          >
            <span className="relative flex h-2 w-2 shrink-0">
              <span className="cosmic-status-ping absolute inline-flex h-full w-full animate-ping rounded-full opacity-70" />
              <span className="cosmic-status-dot relative inline-flex h-2 w-2 rounded-full" />
            </span>
            <span className="font-mono text-[11px] font-medium tracking-[0.14em] theme-text-primary">
              {PROFILE.availability}
            </span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.16 }}
            className="mt-7"
          >
            <p className="font-mono text-sm font-medium tracking-wide theme-accent-primary sm:text-base lg:text-lg">
              CSE Student · Flutter & Cloud Developer
            </p>
            <h1 className="mt-4 font-heading text-4xl font-semibold tracking-tight theme-text-primary sm:text-5xl">
              Addagada Hemanth
            </h1>
          </motion.div>

          {/* Short Punchy Bio */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22 }}
            className="mt-4 max-w-2xl text-base leading-relaxed theme-text-muted sm:text-lg"
          >
            {PROFILE.summary}
          </motion.p>

          {/* Primary & Secondary CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.28 }}
            className="mt-8 flex flex-wrap items-center gap-3.5"
          >
            <Link
              to="/projects"
              className="btn-obsidian-primary cosmic-action-button inline-flex items-center gap-2.5 rounded-xl px-6 py-3.5 text-sm font-semibold"
            >
              <ScrambleText>View Projects</ScrambleText>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <Link
              to="/contact"
              className="inline-flex items-center gap-2.5 rounded-xl border border-white/15 bg-white/[0.05] px-6 py-3.5 text-sm font-medium text-slate-100 backdrop-blur-md transition-all hover:border-[#8B5CF6]/70 hover:bg-white/[0.09]"
            >
              <Mail className="cosmic-icon-orange h-4 w-4 theme-accent-primary" />
              <span>Contact Me</span>
            </Link>
            <a
              href={PROFILE.resumePath}
              download="Addagada_Hemanth_Resume.pdf"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.05] px-5 py-3.5 text-sm font-medium text-slate-100 backdrop-blur-md transition-all hover:border-[#8B5CF6]/70 hover:bg-white/[0.09]"
            >
              <Download className="cosmic-icon-orange h-4 w-4 theme-accent-primary" />
              <span>Download Resume</span>
            </a>
            <IntroVideoStage autoOpen={autoIntro} />
          </motion.div>

          {/* Social Links */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.36 }}
            className="mt-8 flex flex-wrap items-center gap-3"
          >
            <a
              href={PROFILE.socials.github}
              target="_blank"
              rel="noreferrer"
              aria-label="Addagada Hemanth on GitHub"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur-xl transition-all hover:border-[#00F0FF]/50 hover:text-white hover:shadow-[0_0_20px_rgba(0,240,255,0.2)]"
            >
              <GitHubIcon className="h-4 w-4 text-[#00F0FF] transition-transform group-hover:scale-110" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.socials.linkedin}
              target="_blank"
              rel="noreferrer"
              aria-label="Addagada Hemanth on LinkedIn"
              className="group inline-flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-4 py-2 text-xs font-medium text-slate-300 backdrop-blur-xl transition-all hover:border-[#7C3AED]/55 hover:text-white hover:shadow-[0_0_20px_rgba(124,58,237,0.24)]"
            >
              <LinkedInIcon className="h-4 w-4 text-[#C4A6FF] transition-transform group-hover:scale-110" />
              <span>LinkedIn</span>
            </a>
          </motion.div>
        </div>

        {/* RIGHT COLUMN: 3D Tilt Glass Card Avatar Showcase */}
        <div className="relative z-10 lg:col-span-5">
          <TiltAvatarCard
            imageSrc={PROFILE.avatarPath}
            alt="Addagada Hemanth stylized 3D portrait avatar"
          />
        </div>
        <div
          aria-hidden="true"
          className="cosmic-display-name pointer-events-none absolute bottom-14 left-1/2 z-[3] w-screen -translate-x-1/2 select-none whitespace-nowrap text-center font-heading text-[clamp(4.2rem,15.5vw,15rem)] font-bold uppercase leading-[0.8] tracking-[-0.06em]"
        >
          HEMANTH
        </div>
      </section>

      {/* TWO-ROW INFINITE MONOCHROME SKILLS & CERTS MARQUEE */}
      <div className="relative z-10">
        <SkillsMarquee />
      </div>

      {/* STATS GLASS STRIP */}
      <section className="relative z-10 mt-16 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {PROFILE.stats.map((stat, idx) => (
          <GlassCard
            key={stat.label}
            accent={stat.accent}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.45, delay: idx * 0.06 }}
            className="p-5 sm:p-6"
          >
            <p className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
              {stat.label}
            </p>
            <p
              className={`mt-2 font-heading text-xl font-semibold sm:text-2xl ${
                stat.accent === 'violet' ? 'text-[#C4A6FF]' : 'text-[#6DF6FF]'
              }`}
            >
              {stat.value}
            </p>
          </GlassCard>
        ))}
      </section>

      {/* ENGINEERING PILLARS */}
      <section className="relative z-10 mt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#00F0FF]">
              Capabilities
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Crafted Across the Stack
            </h2>
          </div>
          <Link
            to="/experience"
            className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-300 transition-colors hover:text-[#00F0FF]"
          >
            <span>View Experience</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {PROFILE.pillars.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            const accent = idx % 2 === 1 ? 'violet' : 'cyan';

            return (
              <GlassCard
                key={pillar.title}
                accent={accent}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{ duration: 0.48, delay: idx * 0.08 }}
                className="flex flex-col p-6 sm:p-7"
              >
                <div
                  className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                    accent === 'violet'
                      ? 'border-[#7C3AED]/40 bg-[#7C3AED]/15 text-[#C4A6FF]'
                      : 'border-[#00F0FF]/35 bg-[#00F0FF]/12 text-[#00F0FF]'
                  }`}
                >
                  <Icon className="cosmic-icon-orange h-5 w-5" />
                </div>
                <h3 className="mt-5 font-heading text-xl font-semibold text-white">
                  {pillar.title}
                </h3>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-slate-300/85">
                  {pillar.description}
                </p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {pillar.stack.map((tech) => (
                    <TechBadge key={tech} tone={accent}>
                      {tech}
                    </TechBadge>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* FEATURED PROJECTS PREVIEW */}
      <section className="relative z-10 mt-24">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#A78BFA]">
              Featured Builds
            </p>
            <h2 className="mt-2 font-heading text-3xl font-semibold tracking-tight text-white sm:text-4xl">
              Selected Projects
            </h2>
          </div>
          <Link
            to="/projects"
            className="group inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-wider text-slate-300 transition-colors hover:text-[#00F0FF]"
          >
            <span>Browse All ({PROJECTS.length})</span>
            <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {featuredProjects.map((project, idx) => (
            <GlassCard
              key={project.id}
              accent={project.accent}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.48, delay: idx * 0.08 }}
              className="flex flex-col p-6"
            >
              <div className="flex items-center justify-between">
                <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                  {project.category}
                </span>
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider ${
                    project.accent === 'violet'
                      ? 'border-[#7C3AED]/40 bg-[#7C3AED]/15 text-[#C4A6FF]'
                      : 'border-[#00F0FF]/35 bg-[#00F0FF]/10 text-[#7CF7FF]'
                  }`}
                >
                  {project.year}
                </span>
              </div>
              <h3 className="mt-4 font-heading text-xl font-semibold text-white">
                {project.title}
              </h3>
              <p className="mt-1 text-xs font-medium text-slate-400">
                {project.subtitle}
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300/85">
                {project.summary}
              </p>
              <div className="mt-5 flex flex-wrap gap-1.5">
                {project.tech.slice(0, 4).map((t) => (
                  <TechBadge key={t}>{t}</TechBadge>
                ))}
              </div>
              <Link
                to="/projects"
                className="group mt-6 inline-flex items-center gap-2.5 font-mono text-xs uppercase tracking-wider theme-text-primary transition-colors"
              >
                <span>Open Case Study</span>
                <span className="cosmic-circle-arrow inline-flex h-7 w-7 items-center justify-center rounded-full border border-white/15 transition-transform group-hover:translate-x-0.5">
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            </GlassCard>
          ))}
        </div>
      </section>

      {/* TECH STACK MATRIX */}
      <section className="relative z-10 mt-24">
        <GlassCard interactive={false} className="p-6 sm:p-8">
          <div className="grid gap-8 md:grid-cols-3">
            {TECH_STACK_GROUPS.map((group) => (
              <div key={group.label}>
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-slate-400">
                  {group.label}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {group.items.map((item) => (
                    <TechBadge key={item}>{item}</TechBadge>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </GlassCard>
      </section>
      <Showcase3D />
    </PageTransition>
  );
}
