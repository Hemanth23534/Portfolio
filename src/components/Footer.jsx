import React from 'react';
import { Mail, Phone } from 'lucide-react';
import { GitHubIcon, LinkedInIcon } from './BrandIcons';
import { PROFILE } from '../data/portfolioData';

export function Footer() {
  return (
    <footer className="cosmic-minimal-footer relative z-10 border-t">
      <div className="mx-auto flex max-w-7xl flex-col items-center gap-6 px-5 py-8 sm:px-8 lg:flex-row lg:justify-between lg:px-10">
        <p className="font-heading text-sm font-semibold tracking-wide theme-text-primary">
          {PROFILE.name}
        </p>

        <nav aria-label="Social and contact links" className="flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-sm">
          <a
            href="https://github.com/Hemanth23534"
            target="_blank"
            rel="noreferrer"
            className="cosmic-footer-link inline-flex items-center gap-2"
          >
            <GitHubIcon className="h-4 w-4" />
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/addagada-hemanth-342061299/"
            target="_blank"
            rel="noreferrer"
            className="cosmic-footer-link inline-flex items-center gap-2"
          >
            <LinkedInIcon className="h-4 w-4" />
            LinkedIn
          </a>
          <a href={`mailto:${PROFILE.email}`} className="cosmic-footer-link inline-flex items-center gap-2">
            <Mail className="h-4 w-4" />
            {PROFILE.email}
          </a>
          <a href="tel:+917842854984" className="cosmic-footer-link inline-flex items-center gap-2">
            <Phone className="h-4 w-4" />
            +91 7842854984
          </a>
        </nav>
      </div>

      <div className="border-t border-white/[0.06] px-5 py-4 text-center font-mono text-[11px] text-slate-400 sm:px-8">
        © 2026 Addagada Hemanth. All rights reserved.
      </div>
    </footer>
  );
}
