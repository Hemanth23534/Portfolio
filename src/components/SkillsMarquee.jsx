import React from 'react';
import {
  Braces,
  Cloud,
  Code2,
  Cpu,
  Database,
  Globe,
  Layers,
  Palette,
  Server,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Workflow,
} from 'lucide-react';

const ROW_ONE_SKILLS = [
  { label: 'Flutter', icon: Smartphone },
  { label: 'Dart', icon: Code2 },
  { label: 'MySQL', icon: Database },
  { label: 'HTML5', icon: Globe },
  { label: 'CSS3', icon: Palette },
  { label: 'JavaScript', icon: Braces },
  { label: 'Node.js', icon: Server },
];

const ROW_TWO_CERTS = [
  { label: 'SAP ABAP Cloud', icon: Layers },
  { label: 'SAP Joule Studio', icon: Sparkles },
  { label: 'ServiceNow CSA', icon: ShieldCheck },
  { label: 'ServiceNow CAD', icon: Workflow },
  { label: 'AWS Cloud Practitioner', icon: Cloud },
  { label: 'Google Cloud Computing', icon: Cpu },
];

function MarqueeGroup({ items, duplicate = false }) {
  const repeated = [...items, ...items];

  return (
    <div
      aria-hidden={duplicate || undefined}
      className={`flex shrink-0 items-center gap-12 pr-12 sm:gap-16 sm:pr-16 lg:gap-20 lg:pr-20 ${
        duplicate ? 'skills-marquee-group-duplicate' : ''
      }`}
    >
      {repeated.map((item, idx) => {
        const Icon = item.icon;
        return (
          <span
            key={`${item.label}-${idx}`}
            className="skills-marquee-item whitespace-nowrap font-heading text-lg font-medium tracking-tight sm:text-xl lg:text-2xl"
          >
            <Icon className="h-5 w-5 sm:h-6 sm:w-6" strokeWidth={1.65} aria-hidden="true" />
            <span>{item.label}</span>
          </span>
        );
      })}
    </div>
  );
}

/**
 * Full-bleed two-row infinite monochrome skills & certifications marquee.
 * No borders or boxes around individual items; hover transitions to bright
 * white with a subtle violet (#A855F7) glow in Cosmic Glass.
 */
export function SkillsMarquee({ compact = false, className = '' }) {
  return (
    <section
      aria-label="Technical skills and global certifications"
      className={`skills-marquee-band ${compact ? 'py-7 sm:py-9' : 'py-10 sm:py-14'} ${className}`}
    >
      <div className="flex flex-col gap-6 sm:gap-8">
        {/* Row 1: Right to Left */}
        <div className="skills-marquee-mask">
          <div className="skills-marquee-track skills-marquee-track--left">
            <MarqueeGroup items={ROW_ONE_SKILLS} />
            <MarqueeGroup items={ROW_ONE_SKILLS} duplicate />
          </div>
        </div>

        {/* Row 2: Left to Right */}
        <div className="skills-marquee-mask">
          <div className="skills-marquee-track skills-marquee-track--right">
            <MarqueeGroup items={ROW_TWO_CERTS} />
            <MarqueeGroup items={ROW_TWO_CERTS} duplicate />
          </div>
        </div>
      </div>
    </section>
  );
}
