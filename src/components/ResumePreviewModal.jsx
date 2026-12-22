import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Download, ExternalLink, FileText, X } from 'lucide-react';
import { PROFILE } from '../data/portfolioData';

/**
 * Cosmic Glass modal embedding the real 1-page resume PDF with inline preview,
 * Open in New Tab, Download PDF, and a mobile-friendly fallback strip.
 */
export function ResumePreviewModal({ open, onClose }) {
  useEffect(() => {
    if (!open) return undefined;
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

  const modal = (
    <AnimatePresence>
      {open && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Resume Preview — Addagada Hemanth"
          className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="theme-modal-backdrop absolute inset-0 backdrop-blur-xl"
          />

          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 14 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 10 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className="theme-modal-surface relative z-10 flex h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-3xl border shadow-2xl"
          >
            {/* Header */}
            <div className="theme-border-subtle flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                <span className="theme-index-badge flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border">
                  <FileText className="h-4 w-4" aria-hidden="true" />
                </span>
                <div className="min-w-0">
                  <p className="theme-accent-primary font-mono text-[10px] uppercase tracking-[0.2em]">
                    1-Page Resume PDF
                  </p>
                  <h2 className="truncate font-heading text-base font-semibold theme-text-primary sm:text-lg">
                    {PROFILE.name} — Resume
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-modal-control inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 font-mono text-[11px] font-medium"
                >
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="hidden sm:inline">Open in New Tab</span>
                </a>
                <a
                  href={PROFILE.resumePath}
                  download="Addagada_Hemanth_Resume.pdf"
                  className="cosmic-action-button btn-obsidian-primary inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 font-mono text-[11px] font-semibold"
                >
                  <Download className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Download PDF</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close resume preview"
                  className="theme-modal-control flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Embedded PDF Frame */}
            <div className="relative flex-1 overflow-hidden bg-[#0a0912]">
              <iframe
                src={`${PROFILE.resumePath}#view=FitH`}
                title="Addagada Hemanth Resume PDF Preview"
                className="h-full w-full border-0"
              />
            </div>

            {/* Mobile-friendly fallback footer */}
            <div className="theme-border-subtle flex flex-wrap items-center justify-between gap-2 border-t px-4 py-3 text-xs sm:px-6">
              <p className="theme-text-muted">
                Inline PDF preview blocked on your browser? Open it directly or download a copy.
              </p>
              <div className="flex items-center gap-2">
                <a
                  href={PROFILE.resumePath}
                  target="_blank"
                  rel="noreferrer"
                  className="theme-modal-link inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-semibold"
                >
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                  Open PDF
                </a>
                <a
                  href={PROFILE.resumePath}
                  download="Addagada_Hemanth_Resume.pdf"
                  className="theme-modal-control inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-[11px] font-medium"
                >
                  <Download className="h-3 w-3" aria-hidden="true" />
                  Download
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );

  if (typeof document === 'undefined') return null;
  return createPortal(modal, document.body);
}
