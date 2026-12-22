import React, { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { getZoneByPath } from '../data/abyssZones';

/**
 * Subtle custom cursor hidden automatically on touch devices.
 * Renders a minimal dot on "/" and "/experience", morphing into a themed
 * scanner ring on "/projects", "/certifications", and "/contact".
 */
export function AbyssCursor() {
  const { pathname } = useLocation();
  const zone = getZoneByPath(pathname);
  const [enabled, setEnabled] = useState(false);
  const [visible, setVisible] = useState(false);

  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const posRef = useRef({ x: -100, y: -100 });
  const smoothRef = useRef({ x: -100, y: -100 });

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    setEnabled(mq.matches);
    const onMq = (e) => setEnabled(e.matches);
    mq.addEventListener?.('change', onMq);
    return () => mq.removeEventListener?.('change', onMq);
  }, []);

  useEffect(() => {
    if (!enabled) return;

    let rafId;
    const onMove = (e) => {
      posRef.current.x = e.clientX;
      posRef.current.y = e.clientY;
      if (!visible) setVisible(true);
      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${e.clientX}px, ${e.clientY}px, 0) translate(-50%, -50%)`;
      }
    };
    const onLeave = () => setVisible(false);

    const loop = () => {
      smoothRef.current.x += (posRef.current.x - smoothRef.current.x) * 0.16;
      smoothRef.current.y += (posRef.current.y - smoothRef.current.y) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${smoothRef.current.x}px, ${smoothRef.current.y}px, 0) translate(-50%, -50%)`;
      }
      rafId = requestAnimationFrame(loop);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    document.addEventListener('mouseleave', onLeave);
    rafId = requestAnimationFrame(loop);

    return () => {
      window.removeEventListener('pointermove', onMove);
      document.removeEventListener('mouseleave', onLeave);
      cancelAnimationFrame(rafId);
    };
  }, [enabled, visible]);

  if (!enabled) return null;

  const isTorch = zone.torchCursor;

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 z-[150] transition-opacity duration-300 ${
        visible ? 'opacity-100' : 'opacity-0'
      }`}
    >
      {/* Crisp core cursor dot */}
      <span
        ref={dotRef}
        className="theme-cursor-dot absolute left-0 top-0 h-2 w-2 rounded-full"
      />

      {/* Torch ring on deep zones (/projects, /certifications, /contact) */}
      <span
        ref={ringRef}
        className={`absolute left-0 top-0 rounded-full transition-[width,height,border-color,box-shadow,background-color] duration-300 ${
          isTorch
            ? 'theme-cursor-torch h-16 w-16 border'
              : 'theme-cursor-neutral h-5 w-5 border bg-transparent'
        }`}
      />
    </div>
  );
}
