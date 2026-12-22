import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  Mail,
  RotateCcw,
  Send,
} from 'lucide-react';
import { PageTransition } from '../components/PageTransition';
import { SectionHeader } from '../components/SectionHeader';
import { GlassCard } from '../components/GlassCard';
import { DigitalIdCard } from '../components/DigitalIdCard';
import { PROFILE } from '../data/portfolioData';

const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
const WEB3FORMS_ACCESS_KEY = (import.meta.env.VITE_WEB3FORMS_ACCESS_KEY || '').trim();

const TOPICS = [
  'Job / Internship',
  'Freelance Project',
  'Collaboration',
  'General Question',
];

const INITIAL_FORM = {
  name: '',
  email: '',
  topic: TOPICS[0],
  message: '',
  botcheck: false,
};

function validateForm(values) {
  const errors = {};
  if (!values.name.trim() || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }
  if (!values.email.trim()) {
    errors.email = 'Please enter your email address.';
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) {
    errors.email = 'Please enter a valid email address.';
  }
  if (!values.message.trim() || values.message.trim().length < 10) {
    errors.message = 'Please enter a message (at least 10 characters).';
  }
  return errors;
}

export function Contact() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [fieldErrors, setFieldErrors] = useState({});
  const [status, setStatus] = useState('idle'); // 'idle' | 'loading' | 'success' | 'error'
  const [submitError, setSubmitError] = useState('');
  const [copiedEmail, setCopiedEmail] = useState(false);

  const missingKey = !WEB3FORMS_ACCESS_KEY;

  const handleChange = (e) => {
    const { name, type, checked, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
    if (submitError) setSubmitError('');
  };

  const handleCopyEmail = async () => {
    try {
      await navigator.clipboard.writeText(PROFILE.email);
      setCopiedEmail(true);
      window.setTimeout(() => setCopiedEmail(false), 2200);
    } catch {
      setCopiedEmail(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    // Spam honeypot — never submit if filled
    if (form.botcheck) return;

    const errors = validateForm(form);
    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      return;
    }

    if (missingKey) {
      setStatus('error');
      setSubmitError(
        'Direct form delivery is temporarily unconfigured in this environment. Please email me directly below.'
      );
      return;
    }

    setStatus('loading');
    setSubmitError('');

    try {
      const response = await fetch(WEB3FORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          access_key: WEB3FORMS_ACCESS_KEY,
          name: form.name.trim(),
          email: form.email.trim(),
          subject: `Portfolio Inquiry from ${form.name.trim()} — ${form.topic}`,
          message: form.message.trim(),
          from_name: 'HEMANTH.DEV Portfolio',
          botcheck: false,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.ok && data.success) {
        setStatus('success');
        setFieldErrors({});
        setForm(INITIAL_FORM);
      } else {
        setStatus('error');
        setSubmitError(
          data.message || 'Unable to send your message right now. Please try again or email me directly.'
        );
      }
    } catch {
      setStatus('error');
      setSubmitError(
        'Network error while sending your message. Please retry or email me directly below.'
      );
    }
  };

  return (
    <PageTransition>
      <SectionHeader
        eyebrow="LAYER 05 // CONTACT · 6,000–10,935 m"
        title="Get in"
        highlight="Touch"
        description="Open to entry-level web development, technical support, ServiceNow, SAP, and Flutter opportunities. Reach out via the digital ID card or send a real message directly to my inbox."
        accent="violet"
      />

      <div className="mt-12 grid items-start gap-8 lg:grid-cols-12">
        {/* Left Side: 3D Mouse-Tilt Digital ID Card + Resume Preview/Download */}
        <div className="lg:col-span-5">
          <DigitalIdCard />
        </div>

        {/* Right Side: Live Web3Forms Glassmorphic Contact Form */}
        <div className="lg:col-span-7">
          <GlassCard accent="violet" interactive={false} className="p-6 sm:p-8">
            {status === 'success' ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.94, y: 12 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="relative flex min-h-[410px] flex-col items-center justify-center text-center"
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute h-52 w-52 rounded-full opacity-40 blur-[75px] animate-pulse-glow"
                  style={{
                    background:
                      'radial-gradient(circle, color-mix(in srgb, var(--accent-primary) 36%, transparent) 0%, color-mix(in srgb, var(--accent-secondary) 26%, transparent) 55%, transparent 78%)',
                  }}
                />
                <div className="theme-status-badge relative z-10 flex h-20 w-20 items-center justify-center rounded-3xl border">
                  <CheckCircle2 className="h-10 w-10" aria-hidden="true" />
                </div>
                <h2 className="relative z-10 mt-6 font-heading text-2xl font-semibold theme-text-primary sm:text-3xl">
                  Message sent!
                </h2>
                <p className="relative z-10 mt-3 max-w-md text-sm leading-relaxed theme-text-muted">
                  Message sent! I&apos;ve received your note at{' '}
                  <span className="font-mono font-semibold theme-text-primary">
                    {PROFILE.email}
                  </span>{' '}
                  and will reply soon.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setStatus('idle');
                    setSubmitError('');
                    setForm(INITIAL_FORM);
                  }}
                  className="btn-obsidian-primary cosmic-action-button relative z-10 mt-7 rounded-xl px-6 py-2.5 text-xs font-semibold"
                >
                  Send Another Message
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-5">
                <div className="theme-divider border-b pb-4">
                  <h2 className="font-heading text-xl font-semibold theme-text-primary">
                    Send a Direct Message
                  </h2>
                  <p className="mt-1 text-xs theme-text-muted">
                    Delivered straight to{' '}
                    <span className="font-mono theme-text-primary">{PROFILE.email}</span>.
                    Typical response within 24 hours.
                  </p>
                </div>

                {/* Helpful fallback when VITE_WEB3FORMS_ACCESS_KEY is absent */}
                {missingKey && (
                  <div role="status" className="contact-fallback-banner rounded-xl p-4 text-xs">
                    <p className="font-medium">
                      Live form key isn&apos;t configured in this build — email me directly instead:
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      <a
                        href={`mailto:${PROFILE.email}`}
                        className="btn-obsidian-primary cosmic-action-button inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[11px] font-semibold"
                      >
                        <Mail className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Email {PROFILE.email}</span>
                      </a>
                      <button
                        type="button"
                        onClick={handleCopyEmail}
                        className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-mono text-[11px]"
                      >
                        {copiedEmail ? (
                          <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        ) : (
                          <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        )}
                        <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Hidden spam honeypot */}
                <input
                  type="checkbox"
                  name="botcheck"
                  checked={form.botcheck}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  aria-hidden="true"
                  style={{ display: 'none' }}
                />

                <div className="grid gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="contact-name"
                      className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.16em] theme-text-primary"
                    >
                      Name *
                    </label>
                    <input
                      id="contact-name"
                      name="name"
                      type="text"
                      required
                      autoComplete="name"
                      value={form.name}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.name)}
                      aria-describedby={fieldErrors.name ? 'contact-name-error' : undefined}
                      placeholder="Your full name"
                      className="contact-input rounded-xl px-4 py-3 text-sm"
                    />
                    {fieldErrors.name && (
                      <p id="contact-name-error" role="alert" className="contact-field-error mt-1.5 text-xs font-medium">
                        {fieldErrors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="contact-email"
                      className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.16em] theme-text-primary"
                    >
                      Email *
                    </label>
                    <input
                      id="contact-email"
                      name="email"
                      type="email"
                      required
                      autoComplete="email"
                      value={form.email}
                      onChange={handleChange}
                      aria-invalid={Boolean(fieldErrors.email)}
                      aria-describedby={fieldErrors.email ? 'contact-email-error' : undefined}
                      placeholder="you@company.com"
                      className="contact-input rounded-xl px-4 py-3 text-sm"
                    />
                    {fieldErrors.email && (
                      <p id="contact-email-error" role="alert" className="contact-field-error mt-1.5 text-xs font-medium">
                        {fieldErrors.email}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="contact-topic"
                    className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.16em] theme-text-primary"
                  >
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    name="topic"
                    value={form.topic}
                    onChange={handleChange}
                    className="contact-input rounded-xl px-4 py-3 text-sm"
                  >
                    {TOPICS.map((topic) => (
                      <option key={topic} value={topic}>
                        {topic}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="contact-message"
                    className="mb-2 block font-mono text-[11px] font-medium uppercase tracking-[0.16em] theme-text-primary"
                  >
                    Message *
                  </label>
                  <textarea
                    id="contact-message"
                    name="message"
                    rows={5}
                    required
                    value={form.message}
                    onChange={handleChange}
                    aria-invalid={Boolean(fieldErrors.message)}
                    aria-describedby={fieldErrors.message ? 'contact-message-error' : undefined}
                    placeholder="Tell me about the opportunity, project, or collaboration..."
                    className="contact-input resize-none rounded-xl px-4 py-3 text-sm"
                  />
                  {fieldErrors.message && (
                    <p id="contact-message-error" role="alert" className="contact-field-error mt-1.5 text-xs font-medium">
                      {fieldErrors.message}
                    </p>
                  )}
                </div>

                {status === 'error' && submitError && (
                  <div role="alert" className="contact-error-banner rounded-xl p-4 text-xs">
                    <div className="flex items-start gap-2.5">
                      <AlertTriangle className="contact-field-error mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="font-medium">{submitError}</p>
                        <div className="mt-3 flex flex-wrap items-center gap-2">
                          {!missingKey && (
                            <button
                              type="submit"
                              className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold"
                            >
                              <RotateCcw className="h-3 w-3" aria-hidden="true" />
                              Retry
                            </button>
                          )}
                          <a
                            href={`mailto:${PROFILE.email}`}
                            className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px]"
                          >
                            <Mail className="h-3 w-3" aria-hidden="true" />
                            <span>mailto: {PROFILE.email}</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopyEmail}
                            className="bento-link-pill inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px]"
                          >
                            {copiedEmail ? (
                              <Check className="h-3 w-3" aria-hidden="true" />
                            ) : (
                              <Copy className="h-3 w-3" aria-hidden="true" />
                            )}
                            <span>{copiedEmail ? 'Copied!' : 'Copy Email'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                  <span className="font-mono text-[11px] theme-text-muted">
                    Reply-To set automatically · Protected by honeypot
                  </span>
                  <button
                    type="submit"
                    disabled={status === 'loading'}
                    className="btn-obsidian-primary cosmic-action-button inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-75"
                  >
                    {status === 'loading' ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                        <span>Sending to Hemanth...</span>
                      </>
                    ) : (
                      <>
                        <span>Send Message</span>
                        <Send className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </div>
              </form>
            )}
          </GlassCard>
        </div>
      </div>
    </PageTransition>
  );
}
