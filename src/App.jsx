import React, { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { AmbientBackground } from './components/AmbientBackground';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { VoiceControlBar } from './components/VoiceControlBar';
import { AbyssLoader } from './components/AbyssLoader';
import { AbyssHud } from './components/AbyssHud';
import { AbyssCursor } from './components/AbyssCursor';
import { SonarRippleLayer } from './components/SonarRippleLayer';
import { voiceNarrator } from './utils/voiceNarrator';
import { WebGLFallback } from './three/WebGLFallback';
import { Home } from './pages/Home';
import { Projects } from './pages/Projects';
import { Certifications } from './pages/Certifications';
import { Experience } from './pages/Experience';
import { Contact } from './pages/Contact';

const AbyssCanvas = lazy(() =>
  import('./three/AbyssCanvas').then((mod) => ({ default: mod.AbyssCanvas }))
);

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (!hash) window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname, hash]);

  useEffect(() => {
    // Stop active voice narration cleanly when navigating between routes
    voiceNarrator.stop();
  }, [pathname]);
  return null;
}

export default function App() {
  const location = useLocation();
  const [loaderComplete, setLoaderComplete] = useState(false);
  const handleLoaderComplete = useCallback(() => setLoaderComplete(true), []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative isolate flex min-h-screen flex-col text-slate-100">
        <ScrollToTop />
        <AbyssLoader onComplete={handleLoaderComplete} />
        <AmbientBackground />

        {/* Single persistent full-screen WebGL Ocean Depth & Post-Processing Canvas */}
        <Suspense fallback={<WebGLFallback compact={location.pathname !== '/'} />}>
          <AbyssCanvas />
        </Suspense>

        <SonarRippleLayer />
        <Navbar />

        <div className="relative z-10 flex-1">
          <AnimatePresence mode="wait">
            <Routes location={location} key={location.pathname}>
              <Route
                path="/"
                element={<Home autoIntro={loaderComplete && location.pathname === '/'} />}
              />
              <Route path="/projects" element={<Projects />} />
              <Route path="/certifications" element={<Certifications />} />
              <Route path="/experience" element={<Experience />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </AnimatePresence>
        </div>

        <Footer />
        <AbyssHud />
        <VoiceControlBar />
        <AbyssCursor />
      </div>
    </MotionConfig>
  );
}
