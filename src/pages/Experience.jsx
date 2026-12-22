import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Briefcase,
  Cloud,
  Code2,
  Cpu,
  Download,
  GraduationCap,
  Smartphone,
  Sparkles,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SectionHeader } from '../components/SectionHeader';
import { GlassCard } from '../components/GlassCard';
import { TechBadge } from '../components/TechBadge';
import { SkillsMarquee } from '../components/SkillsMarquee';
import { EXPERIENCE_TIMELINE, PROFILE, SKILLS_PILLARS } from '../data/portfolioData';

const PILLAR_ICONS = [Cloud, Smartphone, Code2, Cpu];

export function Experience() {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <PageTransition>
      <SectionHeader
        eyebrow="LAYER 02 // EXPERIENCE & SKILLS · 200–1,000 m"
        title="Experience &"
        highlight="Education"
        description="Industry internship experience in Flutter mobile engineering, four core technical pillars, and academic milestones."
        accent="cyan"
      />

      <SkillsMarquee compact className="mt-10" />

      {/* TOP PROFILE BANNER: 3D Glowing Circular Portrait Frame + 4-Pillar Skills Grid */}
      <section className="mt-12 grid items-center gap-8 lg:grid-cols-12">
        {/* Glowing Animated 3D Circular Frame for /assets/portrait-cutout.png */}
        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center lg:col-span-4"
        >
          <div className="relative flex h-64 w-64 items-center justify-center sm:h-72 sm:w-72">
            {/* Ambient pulsing cyan/violet aura */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 rounded-full opacity-55 blur-[48px] animate-pulse-glow"
              style={{
                background:
                  'conic-gradient(from 120deg, color-mix(in srgb, var(--accent-primary) 58%, transparent), color-mix(in srgb, var(--accent-secondary) 66%, transparent), color-mix(in srgb, var(--accent-primary) 58%, transparent))',
              }}
            />

            {/* Outer slowly rotating dashed cyan orbital ring */}
            <div
              aria-hidden="true"
              className="animate-spin-slow pointer-events-none absolute inset-0 rounded-full border border-dashed border-[#00F0FF]/55 shadow-[0_0_24px_rgba(0,240,255,0.2)]"
            />

            {/* Middle counter-rotating gradient conic ring */}
            <div
              aria-hidden="true"
              className="animate-spin-slow-reverse pointer-events-none absolute inset-3 rounded-full p-[2px]"
              style={{
                background:
                  'conic-gradient(from 0deg, var(--accent-primary), transparent 35%, var(--accent-secondary) 55%, transparent 85%, var(--accent-primary))',
              }}
            >
              <div className="theme-bg-canvas h-full w-full rounded-full" />
            </div>

            {/* Inner circular glass bezel holding /assets/portrait-cutout.png */}
            <div className="relative z-10 h-[82%] w-[82%] overflow-hidden rounded-full border border-white/20 bg-gradient-to-b from-[#0E1629] to-[#07090F] shadow-[0_24px_60px_-18px_rgba(0,0,0,0.9),inset_0_1px_0_rgba(255,255,255,0.28)]">
              {!imgFailed ? (
                <img
                  src={PROFILE.portraitPath}
                  alt="Addagada Hemanth portrait"
                  onError={() => setImgFailed(true)}
                  className="h-full w-full object-cover object-top"
                  draggable={false}
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center p-4 text-center">
                  <span className="font-heading text-4xl font-bold text-white">AH</span>
                  <span className="mt-1 font-mono text-[10px] uppercase tracking-wider text-slate-400">
                    portrait-cutout.png
                  </span>
                </div>
              )}
            </div>
          </div>

          <div className="mt-6 text-center">
            <h2 className="font-heading text-xl font-semibold text-white">
              {PROFILE.name}
            </h2>
            <p className="mt-1 font-mono text-[11px] uppercase tracking-[0.18em] text-[#7CF7FF]">
              B.Tech CSE · KITS Guntur (2027)
            </p>
            <a
              href={PROFILE.resumePath}
              download="Addagada_Hemanth_Resume.pdf"
              className="btn-obsidian-primary cosmic-action-button mt-4 inline-flex items-center gap-2 rounded-xl px-4 py-2 font-mono text-xs font-semibold"
            >
              <Download className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Download Resume</span>
            </a>
          </div>
        </motion.div>

        {/* 4-Pillar Skills Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:col-span-8">
          {SKILLS_PILLARS.map((pillar, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            const isViolet = pillar.accent === 'violet';

            return (
              <GlassCard
                key={pillar.title}
                accent={pillar.accent}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.44, delay: idx * 0.06 }}
                className="flex flex-col p-5 sm:p-6"
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${
                      isViolet
                        ? 'border-[#7C3AED]/45 bg-[#7C3AED]/15 text-[#C4A6FF]'
                        : 'border-[#00F0FF]/40 bg-[#00F0FF]/12 text-[#00F0FF]'
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="font-heading text-base font-semibold text-white">
                    {pillar.title}
                  </h3>
                </div>
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {pillar.skills.map((skill) => (
                    <TechBadge key={skill} tone={pillar.accent}>
                      {skill}
                    </TechBadge>
                  ))}
                </div>
              </GlassCard>
            );
          })}
        </div>
      </section>

      {/* ANIMATED VERTICAL TIMELINE */}
      <section className="mt-20">
        <div className="mb-10 flex items-center gap-3">
          <Sparkles className="h-5 w-5 text-[#00F0FF]" />
          <h2 className="font-heading text-2xl font-semibold text-white sm:text-3xl">
            Career & Academic Timeline
          </h2>
        </div>

        <div className="relative">
          {/* Glowing vertical light spine */}
          <div
            aria-hidden="true"
            className="absolute bottom-4 left-4 top-4 w-px bg-gradient-to-b from-[#00F0FF] via-[#7C3AED] to-[#00F0FF]/20 shadow-[0_0_12px_rgba(0,240,255,0.5)] sm:left-6"
          />

          <div className="space-y-8">
            {EXPERIENCE_TIMELINE.map((item, idx) => {
              const isViolet = item.accent === 'violet';
              const isWork = item.kind === 'experience';

              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, x: -18 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.25 }}
                  transition={{ duration: 0.48, delay: idx * 0.08 }}
                  className="relative pl-12 sm:pl-16"
                >
                  {/* Glowing node beacon */}
                  <span
                    aria-hidden="true"
                    className={`absolute left-[9px] top-7 flex h-3.5 w-3.5 items-center justify-center rounded-full border sm:left-[17px] ${
                      isViolet
                        ? 'border-[#D6C3FF] bg-[#7C3AED] shadow-[0_0_18px_rgba(124,58,237,0.95)]'
                        : 'border-[#B2FCFF] bg-[#00F0FF] shadow-[0_0_18px_rgba(0,240,255,0.95)]'
                    }`}
                  />

                  <GlassCard accent={item.accent} className="p-6 sm:p-7">
                    <div className="flex flex-col justify-between gap-4 border-b border-white/10 pb-5 sm:flex-row sm:items-start">
                      <div>
                        <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.18em] text-slate-400">
                          {isWork ? (
                            <Briefcase className="h-3.5 w-3.5 text-[#00F0FF]" />
                          ) : (
                            <GraduationCap className="h-3.5 w-3.5 text-[#C4A6FF]" />
                          )}
                          <span>{isWork ? 'Experience' : 'Education'}</span>
                        </div>
                        <h3 className="mt-2 font-heading text-xl font-semibold text-white sm:text-2xl">
                          {item.title}
                        </h3>
                        <p className="mt-1 text-sm font-medium text-slate-300">
                          {item.organization}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2 sm:flex-col sm:items-end">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 font-mono text-xs font-semibold ${
                            item.status === 'Active' || item.status === 'Current'
                              ? 'border-[#00F0FF]/55 bg-[#00F0FF]/15 text-[#8CF7FF] shadow-[0_0_16px_rgba(0,240,255,0.22)]'
                              : isViolet
                                ? 'border-[#7C3AED]/45 bg-[#7C3AED]/15 text-[#D5C5FF]'
                                : 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#7CF7FF]'
                          }`}
                        >
                          {(item.status === 'Active' || item.status === 'Current') && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#00F0FF] animate-pulse" />
                          )}
                          {item.period}
                        </span>
                        <span className="font-mono text-xs text-slate-300">
                          {item.metric}
                        </span>
                      </div>
                    </div>

                    <p className="mt-4 text-sm leading-relaxed text-slate-300/90 sm:text-base">
                      {item.summary}
                    </p>

                    <ul className="mt-4 space-y-2">
                      {item.highlights.map((bullet) => (
                        <li
                          key={bullet}
                          className="flex items-start gap-2.5 text-sm text-slate-300"
                        >
                          <span
                            className={`mt-2 h-1.5 w-1.5 shrink-0 rounded-full ${
                              isViolet ? 'bg-[#A78BFA]' : 'bg-[#00F0FF]'
                            }`}
                          />
                          <span>{bullet}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 flex flex-wrap gap-1.5">
                      {item.tech.map((t) => (
                        <TechBadge key={t} tone={item.accent}>
                          {t}
                        </TechBadge>
                      ))}
                    </div>
                  </GlassCard>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>
    </PageTransition>
  );
}
