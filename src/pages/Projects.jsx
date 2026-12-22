import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Briefcase, GraduationCap, Radio } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SectionHeader } from '../components/SectionHeader';
import { FilterTabs } from '../components/FilterTabs';
import { TiltProjectCard } from '../components/TiltProjectCard';
import { ProjectPresenterModal } from '../components/ProjectPresenterModal';
import { PROJECT_CATEGORIES, PROJECTS } from '../data/portfolioData';

const BENTO_ORDER = ['trustvault', 'servicenow-network', 'transpo', 'oxford-vit'];

function ExperienceBentoCard() {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.96 }}
      transition={{ duration: 0.36, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
      className="h-full"
    >
      <Link
        to="/experience"
        aria-label="View full Experience and Education timeline"
        className="bento-card group flex h-full flex-col overflow-hidden rounded-3xl p-6 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#8B5CF6]/70 sm:p-7"
      >
        <div className="relative z-10 flex h-full flex-col">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] theme-text-muted">
                Snapshot · Track Record
              </span>
              <h2 className="mt-2 font-heading text-xl font-semibold leading-snug theme-text-primary sm:text-[1.35rem]">
                Experience &amp; Education
              </h2>
            </div>

            <span
              aria-hidden="true"
              className="bento-arrow-btn inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full"
            >
              <ArrowUpRight className="h-4 w-4" strokeWidth={2.2} />
            </span>
          </div>

          <div className="mt-6 flex flex-1 flex-col gap-5">
            <div className="flex items-start gap-3">
              <span className="theme-index-badge mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border">
                <Briefcase className="h-4 w-4" aria-hidden="true" />
              </span>
              <div>
                <p className="text-sm font-semibold theme-text-primary">
                  Software Development Intern (Flutter)
                </p>
                <p className="mt-0.5 text-xs theme-text-muted">
                  Tek Lyy Solutions
                </p>
              </div>
            </div>

            <div className="theme-divider border-t pt-4">
              <div className="flex items-start gap-3">
                <span className="theme-index-badge mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border">
                  <GraduationCap className="h-4 w-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold theme-text-primary">
                    B.Tech CSE — KKR &amp; KSR Institute of Technology and Sciences (KITS), Guntur
                  </p>
                  <p className="mt-1 font-mono text-[11px] theme-accent-primary">
                    2027 · CGPA: 8.6/10
                  </p>
                </div>
              </div>
            </div>

            <div className="theme-divider border-t pt-4">
              <p className="text-xs leading-relaxed theme-text-muted">
                Intermediate — Oxford VIT Junior College (95%)
              </p>
              <p className="mt-1.5 text-xs leading-relaxed theme-text-muted">
                SSC — St. Mary&apos;s E.M High School (99%)
              </p>
            </div>
          </div>

          <div className="theme-divider mt-6 flex items-center justify-between border-t pt-4 font-mono text-[11px] uppercase tracking-[0.16em] theme-accent-primary">
            <span>Explore Full Timeline</span>
            <span aria-hidden="true">04 Milestones</span>
          </div>
        </div>
      </Link>
    </motion.div>
  );
}

export function Projects() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [highlightedId, setHighlightedId] = useState(null);
  const [presenterProject, setPresenterProject] = useState(null);
  const timerRef = useRef(null);

  const handleClosePresenter = useCallback(() => {
    setPresenterProject(null);
  }, []);

  const orderedProjects = useMemo(() => {
    return [...PROJECTS].sort(
      (a, b) => BENTO_ORDER.indexOf(a.id) - BENTO_ORDER.indexOf(b.id)
    );
  }, []);

  const filtered = useMemo(() => {
    if (activeCategory === 'All') return orderedProjects;
    return orderedProjects.filter((p) => p.category === activeCategory);
  }, [activeCategory, orderedProjects]);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelectProject = (projectId) => {
    if (activeCategory !== 'All') {
      const target = PROJECTS.find((p) => p.id === projectId);
      if (target && target.category !== activeCategory) {
        setActiveCategory('All');
      }
    }

    setHighlightedId(projectId);
    if (timerRef.current) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setHighlightedId(null);
    }, 3200);

    window.setTimeout(() => {
      const el = document.getElementById(`project-${projectId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 80);
  };

  const isAll = activeCategory === 'All';

  return (
    <PageTransition>
      <SectionHeader
        eyebrow="LAYER 03 // PROJECTS · 1,000–4,000 m"
        title="Interactive"
        highlight="Projects"
        description="Sweep your cursor torch through the project layer to reveal bioluminescent jellyfish, click open water for a 3D sonar ping, or select any Bento card for the voice-narrated 3D Presenter tour."
        accent="cyan"
      />

      {/* Sleek Glass Jump Dock keeping Midnight Zone 3D scene open & unobstructed at 60 FPS */}
      <div className="bento-card mt-10 overflow-hidden rounded-2xl">
        <div className="theme-divider flex flex-wrap items-center justify-between gap-2 border-b px-4 py-2.5">
          <div className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] theme-accent-primary">
            <Radio className="h-3.5 w-3.5 animate-pulse" aria-hidden="true" />
            <span>Click open water to fire a sonar ping</span>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] theme-text-muted">
            Quick Jump · 4 Monoliths
          </span>
        </div>
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4">
          {orderedProjects.map((project) => {
            const isSelected = highlightedId === project.id;
            return (
              <button
                key={project.id}
                type="button"
                onClick={() => handleSelectProject(project.id)}
                className={`quick-jump-btn theme-divider flex items-center justify-center gap-2 border-r px-3 py-3 font-mono text-xs last:border-r-0 ${
                  isSelected ? 'is-active' : ''
                }`}
              >
                <span className="font-semibold theme-accent-primary">
                  {project.indexLabel}
                </span>
                <span className="truncate">{project.shortName}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Category Filter Pills */}
      <div className="mt-12 flex flex-wrap items-center justify-between gap-4">
        <FilterTabs
          items={PROJECT_CATEGORIES}
          active={activeCategory}
          onChange={setActiveCategory}
          layoutId="projects-filter-pill"
        />
        <span className="font-mono text-xs uppercase tracking-[0.18em] theme-text-muted">
          Showing {filtered.length} of {PROJECTS.length} Projects
          {isAll ? ' + Profile Card' : ''}
        </span>
      </div>

      {/* Asymmetric Bento Grid (3x2 balanced on desktop, 1-col stacked on mobile) */}
      <motion.div
        layout
        className={`mt-8 grid gap-6 ${
          isAll
            ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3'
            : filtered.length === 1
              ? 'max-w-4xl grid-cols-1'
              : 'grid-cols-1 md:grid-cols-2'
        }`}
      >
        <AnimatePresence mode="popLayout">
          {filtered.map((project, idx) => {
            const isFeatured = isAll && project.id === 'trustvault';
            return (
              <TiltProjectCard
                key={project.id}
                project={project}
                index={idx}
                featured={isFeatured}
                highlighted={highlightedId === project.id}
                className={isFeatured ? 'md:col-span-2 lg:col-span-2' : ''}
                onOpenPresenter={setPresenterProject}
              />
            );
          })}
          {isAll && <ExperienceBentoCard key="experience-education-bento" />}
        </AnimatePresence>
      </motion.div>

      <ProjectPresenterModal
        project={presenterProject}
        onClose={handleClosePresenter}
      />
    </PageTransition>
  );
}
