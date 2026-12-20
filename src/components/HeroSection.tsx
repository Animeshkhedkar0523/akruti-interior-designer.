import React, { Suspense, lazy, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Sparkles, Sun, Moon } from 'lucide-react';
import { BUSINESS } from '../data/siteData';
import { useTheme } from '../context/ThemeContext';

const LivingRoom3D = lazy(() => import('./LivingRoom3D'));

export const HeroSection: React.FC = () => {
  const { isDark, toggleTheme, reducedMotion } = useTheme();
  const [use3D, setUse3D] = useState(false);
  const [parallaxY, setParallaxY] = useState(0);

  useEffect(() => {
    const check = () => {
      const desktopWide = window.innerWidth >= 900;
      setUse3D(desktopWide && !reducedMotion);
    };
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, [reducedMotion]);

  // Lightweight scroll parallax for mobile fallback image
  useEffect(() => {
    if (use3D || reducedMotion) return;
    const onScroll = () => {
      if (window.scrollY < window.innerHeight * 1.2) {
        setParallaxY(window.scrollY * 0.16);
      }
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [use3D, reducedMotion]);

  return (
    <section
      aria-label="Hero"
      className="relative min-h-[100svh] w-full flex items-center overflow-hidden bg-[var(--bg)]"
    >
      {/* Background visual: 3D Room on Desktop, Day/Night Crossfade Image on Mobile/Fallback */}
      <div className="absolute inset-0">
        {use3D ? (
          <Suspense
            fallback={
              <div className="absolute inset-0">
                <img
                  src={isDark ? '/images/hero-night.jpg' : '/images/hero-day.jpg'}
                  alt="Minimal luxury living room designed by Akruti Interior Designer"
                  className="w-full h-full object-cover"
                />
              </div>
            }
          >
            <div className="w-full h-full">
              <LivingRoom3D isDark={isDark} />
            </div>
          </Suspense>
        ) : (
          <div
            className="absolute inset-0 will-change-transform"
            style={{ transform: `translate3d(0, ${parallaxY}px, 0) scale(1.06)` }}
          >
            <img
              src="/images/hero-day.jpg"
              alt="Sunlit minimal living room interior in warm ivory and oak"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                isDark ? 'opacity-0' : 'opacity-100'
              }`}
              fetchPriority="high"
            />
            <img
              src="/images/hero-night.jpg"
              alt="Evening luxury living room illuminated with warm golden lamps"
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ${
                isDark ? 'opacity-100' : 'opacity-0'
              }`}
              loading="lazy"
            />
          </div>
        )}

        {/* Theme-aware atmospheric scrim so text is always crisp & WCAG AA compliant */}
        <div
          className="absolute inset-0 pointer-events-none transition-all duration-500"
          style={{ background: 'var(--hero-scrim)' }}
        />
        <div
          className="absolute inset-x-0 bottom-0 h-36 pointer-events-none"
          style={{ background: 'var(--hero-bottom-fade)' }}
        />
      </div>

      {/* Hero Copy */}
      <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-28 pb-20 w-full">
        <div className="max-w-xl lg:max-w-[36rem]">
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/70 backdrop-blur-md text-[0.72rem] uppercase tracking-[0.2em] text-[var(--text-secondary)] font-medium mb-7">
            <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
            <span>Surat Studio · Est. {BUSINESS.established}</span>
          </div>

          <h1 className="font-serif-display text-[3.1rem] sm:text-[4.25rem] lg:text-[5.2rem] leading-[1.01] font-medium tracking-[-0.015em] text-[var(--text)] mb-5">
            {BUSINESS.tagline}
          </h1>

          <p className="text-[1rem] sm:text-[1.08rem] leading-[1.72] text-[var(--text-secondary)] max-w-md mb-9 font-normal">
            Thoughtful residential, commercial &amp; 3D interior design led by{' '}
            <span className="text-[var(--text)] font-medium">{BUSINESS.founder}</span>.
            Functional spaces crafted around your family and budget, concept to completion.
          </p>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5">
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-[0.82rem] font-semibold uppercase tracking-[0.12em] transition-all duration-300 shadow-[0_14px_34px_-14px_rgba(184,146,90,0.65)] hover:-translate-y-0.5"
            >
              Book Free Consultation
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/projects"
              className="inline-flex items-center justify-center gap-2 px-7 py-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]/65 hover:bg-[var(--surface)] hover:border-[var(--accent)] backdrop-blur-md text-[var(--text)] text-[0.82rem] font-semibold uppercase tracking-[0.12em] transition-all duration-300"
            >
              View Our Work
            </Link>
          </div>

          {/* Signature interactive lighting cue */}
          <div className="mt-10 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleTheme}
              className="group inline-flex items-center gap-2.5 px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/65 hover:border-[var(--accent)] backdrop-blur-md text-xs text-[var(--text-secondary)] hover:text-[var(--text)] transition-all duration-300 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              <span>
                {isDark ? 'Evening Mood Active — Switch to Daylight' : 'Daylight Active — Preview Evening Glow'}
              </span>
              {isDark ? (
                <Sun className="w-3.5 h-3.5 text-[var(--accent)] transition-transform duration-500 group-hover:rotate-45" />
              ) : (
                <Moon className="w-3.5 h-3.5 text-[var(--accent-text)] transition-transform duration-500 group-hover:-rotate-12" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Scroll indicator */}
      <div className="hidden sm:flex absolute bottom-8 left-1/2 -translate-x-1/2 z-10 flex-col items-center gap-2 pointer-events-none">
        <span className="text-[0.62rem] uppercase tracking-[0.3em] text-[var(--text-secondary)]">
          Scroll
        </span>
        <span className="w-px h-10 bg-gradient-to-b from-[var(--accent)] to-transparent" />
      </div>
    </section>
  );
};
