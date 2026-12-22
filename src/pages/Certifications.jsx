import React from 'react';
import { Award, RotateCw } from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SectionHeader } from '../components/SectionHeader';
import { FlipCertCard } from '../components/FlipCertCard';
import { CERTIFICATIONS } from '../data/portfolioData';

export function Certifications() {
  return (
    <PageTransition>
      <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
        <SectionHeader
          eyebrow="LAYER 04 // CREDENTIALS · 4,000–6,000 m"
          title="Enterprise"
          highlight="Certifications"
          description="5 global certifications spanning SAP ABAP Cloud, SAP Joule Studio Business AI, Amazon Web Services, and ServiceNow platform engineering."
          accent="violet"
        />

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#7C3AED]/35 bg-[#7C3AED]/12 px-4 py-2 font-mono text-xs text-[#D8C7FF] backdrop-blur-xl">
            <Award className="h-4 w-4 text-[#C4A6FF]" />
            <span>{CERTIFICATIONS.length} Global Credentials</span>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] text-slate-300 backdrop-blur-xl">
            <RotateCw className="h-3.5 w-3.5 text-[#00F0FF]" />
            <span>Hover or click cards to flip</span>
          </div>
        </div>
      </div>

      {/* 5 Interactive 3D-Flipping Metallic Glass Cards */}
      <div className="mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {CERTIFICATIONS.map((cert, idx) => (
          <div
            key={cert.id}
            className={
              idx === 3
                ? 'lg:col-span-1'
                : idx === 4
                  ? 'md:col-span-2 lg:col-span-1'
                  : ''
            }
          >
            <FlipCertCard cert={cert} index={idx} />
          </div>
        ))}
      </div>
    </PageTransition>
  );
}
