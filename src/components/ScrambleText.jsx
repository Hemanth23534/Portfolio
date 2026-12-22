import React, { useEffect, useRef, useState } from 'react';

const CIPHER_CHARS = '01A#F7<>/[]{}';

export function ScrambleText({ children, className = '' }) {
  const text = String(children ?? '');
  const [displayText, setDisplayText] = useState(text);
  const timerRef = useRef(null);

  useEffect(() => {
    setDisplayText(text);
  }, [text]);

  useEffect(() => () => window.clearInterval(timerRef.current), []);

  const scramble = () => {
    window.clearInterval(timerRef.current);
    let revealed = 0;
    timerRef.current = window.setInterval(() => {
      revealed += Math.max(1, Math.ceil(text.length / 16));
      setDisplayText(
        text
          .split('')
          .map((char, index) => {
            if (index < revealed || char === ' ') return char;
            return CIPHER_CHARS[Math.floor(Math.random() * CIPHER_CHARS.length)];
          })
          .join('')
      );
      if (revealed >= text.length) {
        window.clearInterval(timerRef.current);
        setDisplayText(text);
      }
    }, 28);
  };

  const restore = () => {
    window.clearInterval(timerRef.current);
    setDisplayText(text);
  };

  return (
    <span
      aria-label={text}
      className={`text-scramble ${className}`.trim()}
      onPointerEnter={scramble}
      onPointerLeave={restore}
      onFocus={scramble}
      onBlur={restore}
    >
      {displayText}
    </span>
  );
}
