import React, { useEffect, useState } from 'react';
import { useReducedMotion } from 'framer-motion';

/**
 * Animated typing/rotating role subtitle with blinking cyan prism cursor.
 */
export function RoleTypewriter({ roles, className = '' }) {
  const prefersReduced = useReducedMotion();
  const [roleIndex, setRoleIndex] = useState(0);
  const [displayText, setDisplayText] = useState(roles?.[0] ?? '');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    if (!roles?.length || prefersReduced) {
      setDisplayText(roles?.[0] ?? '');
      return;
    }

    const currentRole = roles[roleIndex % roles.length];
    let timeoutId;

    if (!isDeleting && displayText.length < currentRole.length) {
      timeoutId = window.setTimeout(() => {
        setDisplayText(currentRole.slice(0, displayText.length + 1));
      }, 48);
    } else if (!isDeleting && displayText.length === currentRole.length) {
      timeoutId = window.setTimeout(() => {
        setIsDeleting(true);
      }, 2100);
    } else if (isDeleting && displayText.length > 0) {
      timeoutId = window.setTimeout(() => {
        setDisplayText(currentRole.slice(0, displayText.length - 1));
      }, 28);
    } else if (isDeleting && displayText.length === 0) {
      setIsDeleting(false);
      setRoleIndex((prev) => (prev + 1) % roles.length);
    }

    return () => window.clearTimeout(timeoutId);
  }, [displayText, isDeleting, roleIndex, roles, prefersReduced]);

  return (
    <p
      aria-live="polite"
      className={`min-h-[2.25rem] font-mono text-sm font-medium tracking-wide text-[#7CF7FF] sm:text-base lg:text-lg ${className}`}
    >
      <span className="text-slate-400 mr-2">&gt;</span>
      <span className="bg-gradient-to-r from-[#00F0FF] via-[#9EEFFF] to-[#C4A6FF] bg-clip-text text-transparent">
        {displayText}
      </span>
      <span
        aria-hidden="true"
        className="ml-1 inline-block h-[1.05em] w-[2px] translate-y-[2px] animate-pulse bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]"
      />
    </p>
  );
}
