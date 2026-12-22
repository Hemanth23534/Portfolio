import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';

export const THEMES = {
  'cosmic-glass': {
    label: 'Cosmic Glass',
    scheme: 'dark',
    tokens: {
      bgCanvas: '#000000',
      sceneCanvas: '#0A0912',
      bgSurface: 'rgba(255, 255, 255, 0.05)',
      textPrimary: '#FFFFFF',
      textMuted: '#C4B5FD',
      borderSubtle: 'rgba(255, 255, 255, 0.12)',
      accentPrimary: '#8B5CF6',
      accentSecondary: '#FF6B00',
      accentTertiary: '#A855F7',
      accentGlow: '#D8B4FE',
      actionAccent: '#FF6B00',
      displayGradientStart: '#FFFFFF',
      displayGradientEnd: '#C4B5FD',
      textOnAccent: '#000000',
    },
  },
  'tech-dark': {
    label: 'Tech & Dark Mode',
    scheme: 'dark',
    tokens: {
      bgCanvas: '#0F172A',
      bgSurface: '#1E293B',
      textPrimary: '#F8FAFC',
      textMuted: '#94A3B8',
      borderSubtle: '#334155',
      accentPrimary: '#22D3EE',
      accentSecondary: '#38BDF8',
      actionAccent: '#22D3EE',
      textOnAccent: '#0F172A',
    },
  },
  'editorial-minimal': {
    label: 'Editorial Minimal',
    scheme: 'light',
    tokens: {
      bgCanvas: '#FAFAFA',
      bgSurface: '#FFFFFF',
      textPrimary: '#18181B',
      textMuted: '#52525B',
      borderSubtle: '#E4E4E7',
      accentPrimary: '#2563EB',
      accentSecondary: '#DBEAFE',
      actionAccent: '#2563EB',
      textOnAccent: '#FFFFFF',
    },
  },
  'creative-expressive': {
    label: 'Creative & Expressive',
    scheme: 'dark',
    tokens: {
      bgCanvas: '#161616',
      bgSurface: '#222222',
      textPrimary: '#F5F5F4',
      textMuted: '#A8A29E',
      borderSubtle: '#2E2E2E',
      accentPrimary: '#F8B400',
      accentSecondary: '#FF6F61',
      actionAccent: '#F8B400',
      textOnAccent: '#161616',
    },
  },
  'warm-editorial': {
    label: 'Warm Editorial & Consulting',
    scheme: 'light',
    tokens: {
      bgCanvas: '#F4EFEA',
      bgSurface: '#FCFBF9',
      textPrimary: '#1C1917',
      textMuted: '#57534E',
      borderSubtle: '#E7E5E4',
      accentPrimary: '#881337',
      accentSecondary: '#BFA181',
      actionAccent: '#881337',
      textOnAccent: '#FCFBF9',
    },
  },
};

const ThemeContext = createContext(null);

function getInitialTheme() {
  if (typeof window === 'undefined') return 'cosmic-glass';
  const savedTheme = window.localStorage.getItem('hemanth-dev-theme');
  return Object.prototype.hasOwnProperty.call(THEMES, savedTheme) ? savedTheme : 'cosmic-glass';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(getInitialTheme);
  const value = useMemo(
    () => ({
      theme,
      setTheme,
      themeOptions: Object.entries(THEMES).map(([id, details]) => ({
        id,
        label: details.label,
        shortLabel: {
          'cosmic-glass': 'Cosmic Glass',
          'tech-dark': 'Tech / Dark',
          'editorial-minimal': 'Editorial',
          'creative-expressive': 'Creative',
          'warm-editorial': 'Warm Editorial',
        }[id],
      })),
      tokens: THEMES[theme].tokens,
      isLightTheme: THEMES[theme].scheme === 'light',
    }),
    [theme]
  );

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    window.localStorage.setItem('hemanth-dev-theme', theme);
  }, [theme]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
