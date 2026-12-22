import React from 'react';
import { motion } from 'framer-motion';

/**
 * Editorial Fraunces serif heading with smooth word-by-word slide-up reveal.
 */
export function KineticTitle({
  text,
  gradientText,
  as = 'h1',
  className = '',
  delay = 0.05,
}) {
  const Tag = as;
  const words = (text || '').trim().split(/\s+/).filter(Boolean);
  const gWords = (gradientText || '').trim().split(/\s+/).filter(Boolean);

  return (
    <Tag className={`font-heading ${className}`}>
      {words.map((word, idx) => (
        <span key={`w-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.06em]">
          <motion.span
            initial={{ y: '108%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.62,
              delay: delay + idx * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block"
          >
            {word}
          </motion.span>
        </span>
      ))}
      {gWords.map((word, idx) => (
        <span key={`g-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.26em] pb-[0.06em]">
          <motion.span
            initial={{ y: '108%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{
              duration: 0.66,
              delay: delay + (words.length + idx) * 0.07,
              ease: [0.22, 1, 0.36, 1],
            }}
            className="inline-block bg-gradient-to-r from-[#2BE4FF] via-[#9EEFFF] to-[#A78BFA] bg-clip-text text-transparent"
          >
            {word}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
