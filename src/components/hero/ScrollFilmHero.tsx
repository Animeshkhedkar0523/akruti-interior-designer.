import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Moon, Sparkles, Sun } from 'lucide-react';
import { BUSINESS, GALLERY_PHOTOS, HERO_FILM } from '../../data/siteData';
import { useTheme } from '../../context/ThemeContext';
import { getLenisScrollY, scrollToTarget } from '../../lib/lenisBridge';
import { FilmFrameCache, type FilmKey } from './frameCache';
import type { DecodeRequest, WorkerMessage } from './filmDecoder.worker';
import {
  PLAN_SCALES,
  PLAN_TIMES,
  REEL_DURATION,
  SCENE_H,
  SCENE_W,
  TURN_WINDOW,
  clamp,
  easeIO,
  easeIn,
  easeOut,
  filmTimeFromReel,
  fx,
  getSceneMetrics,
  lin,
  placeSign,
  setInteractive,
  show,
} from './reel';
import './scrollFilmHero.css';

interface FanCard {
  id: string;
  label: string;
  title: string;
  thumb: string;
  alt: string;
  to: string;
  primary?: boolean;
}

const FAN_CARDS: FanCard[] = [
  {
    id: 'google-09',
    label: 'RESIDENTIAL',
    title:
      GALLERY_PHOTOS.find((p) => p.id === 'google-09')?.title ||
      'Curved Beige Living Room Seating',
    thumb:
      GALLERY_PHOTOS.find((p) => p.id === 'google-09')?.thumb ||
      '/images/google/thumbs/akruti-google-09.webp',
    alt:
      GALLERY_PHOTOS.find((p) => p.id === 'google-09')?.alt ||
      'Warm oak paneled living room in Surat',
    to: '/projects/curved-beige-living-surat',
  },
  {
    id: 'google-06',
    label: 'BEDROOM',
    title:
      GALLERY_PHOTOS.find((p) => p.id === 'google-06')?.title ||
      'Sage & Travertine Master Bedroom',
    thumb:
      GALLERY_PHOTOS.find((p) => p.id === 'google-06')?.thumb ||
      '/images/google/thumbs/akruti-google-06.webp',
    alt:
      GALLERY_PHOTOS.find((p) => p.id === 'google-06')?.alt ||
      'Sage and travertine master bedroom in Surat',
    to: '/projects/sage-travertine-master-suite',
  },
  {
    id: 'google-03',
    label: 'COMMERCIAL',
    title:
      GALLERY_PHOTOS.find((p) => p.id === 'google-03')?.title ||
      'Commercial Reception Lobby',
    thumb:
      GALLERY_PHOTOS.find((p) => p.id === 'google-03')?.thumb ||
      '/images/google/thumbs/akruti-google-03.webp',
    alt:
      GALLERY_PHOTOS.find((p) => p.id === 'google-03')?.alt ||
      'Commercial reception lobby in Surat',
    to: '/projects/commercial-reception-lobby',
    primary: true,
  },
];

function shouldSkipFilmDownload(): boolean {
  if (typeof window === 'undefined') return true;
  if (typeof VideoDecoder === 'undefined' || typeof OffscreenCanvas === 'undefined') {
    return true;
  }
  const nav = navigator as Navigator & {
    connection?: { saveData?: boolean; effectiveType?: string };
  };
  const conn = nav.connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === '2g' || conn?.effectiveType === 'slow-2g') return true;
  return false;
}

export const ScrollFilmHero: React.FC = () => {
  const { isDark, toggleTheme, reducedMotion } = useTheme();
  const [isMobilePlate, setIsMobilePlate] = useState(
    () => typeof window !== 'undefined' && window.innerWidth <= 820
  );
  const [activeDot, setActiveDot] = useState<0 | 1>(0);

  // Refs for direct rAF style writes (no React state churn during scroll)
  const sectionRef = useRef<HTMLElement>(null);
  const plateRef = useRef<HTMLDivElement>(null);
  const plateDayRef = useRef<HTMLDivElement>(null);
  const plateNightRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const lampGlowRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const signARef = useRef<HTMLDivElement>(null);
  const signBRef = useRef<HTMLDivElement>(null);
  const wallRef = useRef<HTMLDivElement>(null);
  const zoneRef = useRef<HTMLDivElement>(null);
  const plansRef = useRef<HTMLDivElement>(null);
  const planCardRefs = useRef<(HTMLDivElement | null)[]>([null, null, null]);
  const introRef = useRef<HTMLDivElement>(null);
  const overRef = useRef<HTMLDivElement>(null);
  const s1Ref = useRef<HTMLDivElement>(null);
  const s2Ref = useRef<HTMLDivElement>(null);
  const prevArrowRef = useRef<HTMLButtonElement>(null);
  const nextArrowRef = useRef<HTMLButtonElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);

  const targetDarkRef = useRef(isDark ? 1 : 0);
  const slideManualRef = useRef<number | null>(null);
  const activeDotRef = useRef<0 | 1>(0);
  const zoneOpenRef = useRef(false);
  const card3HoverRef = useRef(false);

  // Keep target theme in sync for 1.0 s crossfade inside the rAF loop
  useEffect(() => {
    targetDarkRef.current = isDark ? 1 : 0;
  }, [isDark]);

  // Responsive plate choice (960w mobile vs 1920w desktop)
  useEffect(() => {
    const onResize = () => setIsMobilePlate(window.innerWidth <= 820);
    window.addEventListener('resize', onResize, { passive: true });
    return () => window.removeEventListener('resize', onResize);
  }, []);

  // Main scroll-driven rAF + lazy worker decoding
  useEffect(() => {
    if (reducedMotion) return;

    const section = sectionRef.current;
    const canvas = canvasRef.current;
    if (!section || !canvas) return;

    const isMobileInit = window.innerWidth <= 820;
    const canvasW = isMobileInit ? 960 : 1280;
    const canvasH = isMobileInit ? 540 : 720;
    canvas.width = canvasW;
    canvas.height = canvasH;
    const ctx = canvas.getContext('2d', { alpha: false });

    let p = 0;
    let lastP = 0;
    let sm = 0;
    let themeMix = targetDarkRef.current;
    let themeAnimStart: number | null = null;
    let themeAnimFrom = themeMix;
    let themeAnimTo = themeMix;
    let lastTargetDark = targetDarkRef.current;
    let lastFrameKey = '';
    let hasDrawnFrame = false;
    let rafId = 0;
    let lastTime = performance.now();
    let forceRedraw = true;

    const cache = new FilmFrameCache(
      isMobileInit ? 24 : 36,
      HERO_FILM.fps,
      () => {
        forceRedraw = true;
      }
    );

    const layoutScene = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const metrics = getSceneMetrics(vw, vh);
      const { S, tight } = metrics;

      if (sceneRef.current) {
        sceneRef.current.style.transform = `translate(${(-SCENE_W / 2) * S}px, ${
          (-SCENE_H / 2) * S
        }px) scale(${S})`;
      }
      const boxW = `${SCENE_W * S}px`;
      const boxH = `${SCENE_H * S}px`;
      if (plateRef.current) {
        plateRef.current.style.width = boxW;
        plateRef.current.style.height = boxH;
      }
      canvas.style.width = boxW;
      canvas.style.height = boxH;
      plansRef.current?.classList.toggle('is-tight', tight);
      return metrics;
    };

    let metrics = layoutScene();
    const onResize = () => {
      metrics = layoutScene();
      forceRedraw = true;
    };
    window.addEventListener('resize', onResize, { passive: true });

    // Defer film worker fetching until after window load + requestIdleCallback
    let worker: Worker | null = null;
    let cancelled = false;
    let idleHandle: number | null = null;

    const startDecoder = () => {
      if (cancelled || shouldSkipFilmDownload()) return;
      try {
        worker = new Worker(new URL('./filmDecoder.worker.ts', import.meta.url), {
          type: 'module',
        });
      } catch {
        return;
      }

      worker.onmessage = (ev: MessageEvent<WorkerMessage>) => {
        const msg = ev.data;
        if (msg.type === 'meta') {
          cache.setMeta(msg.film, msg.n, msg.fps);
        } else if (msg.type === 'frame') {
          cache.putBlob(msg.film, msg.i, msg.blob);
        } else if (msg.type === 'done') {
          cache.markDone(msg.film);
        } else if (msg.type === 'error') {
          cache.markFailed(msg.film);
        }
      };

      const firstFilm: FilmKey = targetDarkRef.current > 0.5 ? 'night' : 'day';
      const secondFilm: FilmKey = firstFilm === 'day' ? 'night' : 'day';

      const reqFirst: DecodeRequest = {
        film: firstFilm,
        url: firstFilm === 'day' ? HERO_FILM.day : HERO_FILM.night,
        width: canvasW,
        height: canvasH,
      };
      const reqSecond: DecodeRequest = {
        film: secondFilm,
        url: secondFilm === 'day' ? HERO_FILM.day : HERO_FILM.night,
        width: canvasW,
        height: canvasH,
      };

      worker.postMessage(reqFirst);
      worker.postMessage(reqSecond);
    };

    const scheduleDecoder = () => {
      const win = window as Window & {
        requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      };
      if (typeof win.requestIdleCallback === 'function') {
        idleHandle = win.requestIdleCallback(startDecoder, { timeout: 2500 });
      } else {
        idleHandle = window.setTimeout(startDecoder, 400);
      }
    };

    if (document.readyState === 'complete') {
      scheduleDecoder();
    } else {
      window.addEventListener('load', scheduleDecoder, { once: true });
    }

    const drawFilmFrame = (filmTime: number, scrollDir: 1 | -1) => {
      const fps = HERO_FILM.fps;
      const x = filmTime * fps;
      const i0 = Math.floor(x);
      const frac = clamp(x - i0, 0, 1);

      const dayReady = cache.isReady('day');
      const nightReady = cache.isReady('night');

      if (dayReady) cache.prefetch('day', i0, scrollDir);
      if (nightReady) cache.prefetch('night', i0, scrollDir);

      // Update plate fallback opacity whenever either film isn't decoded yet
      if (plateDayRef.current && plateNightRef.current) {
        plateDayRef.current.style.opacity = (1 - themeMix).toFixed(4);
        plateNightRef.current.style.opacity = themeMix.toFixed(4);
      }

      if (!ctx || (!dayReady && !nightReady)) {
        return;
      }

      // If transitioning to a film that isn't decoded yet, keep plates visible for smooth crossfade
      const needBoth = themeMix > 0.01 && themeMix < 0.99;
      if (needBoth && (!dayReady || !nightReady)) {
        if (plateRef.current) plateRef.current.style.opacity = '1';
        canvas.classList.remove('is-live');
        return;
      }

      if (!needBoth && themeMix <= 0.01 && !dayReady) {
        if (plateRef.current) plateRef.current.style.opacity = '1';
        canvas.classList.remove('is-live');
        return;
      }

      if (!needBoth && themeMix >= 0.99 && !nightReady) {
        if (plateRef.current) plateRef.current.style.opacity = '1';
        canvas.classList.remove('is-live');
        return;
      }

      const key = `${i0}:${frac.toFixed(2)}:${themeMix.toFixed(2)}:${dayReady}:${nightReady}`;
      if (key === lastFrameKey && !forceRedraw) return;

      const drawBlendedFilm = (film: FilmKey, masterAlpha: number) => {
        if (masterAlpha <= 0.005) return false;
        const b0 = cache.getBitmap(film, i0);
        if (!b0) return false;
        ctx.globalAlpha = masterAlpha;
        ctx.drawImage(b0, 0, 0, canvasW, canvasH);
        if (frac > 0.01) {
          const b1 = cache.getBitmap(film, i0 + 1);
          if (b1 && b1 !== b0) {
            ctx.globalAlpha = masterAlpha * frac;
            ctx.drawImage(b1, 0, 0, canvasW, canvasH);
          }
        }
        return true;
      };

      ctx.globalAlpha = 1;
      let drewAny = false;
      if (themeMix < 0.995 && dayReady) {
        drewAny = drawBlendedFilm('day', 1) || drewAny;
      }
      if (themeMix > 0.005 && nightReady) {
        const nightAlpha = drewAny ? themeMix : 1;
        drewAny = drawBlendedFilm('night', nightAlpha) || drewAny;
      }
      ctx.globalAlpha = 1;

      if (drewAny) {
        lastFrameKey = key;
        forceRedraw = false;
        if (!hasDrawnFrame) {
          hasDrawnFrame = true;
          canvas.classList.add('is-live');
          window.setTimeout(() => {
            if (plateRef.current && hasDrawnFrame) {
              plateRef.current.style.opacity = '0';
            }
          }, 420);
        } else if (plateRef.current && plateRef.current.style.opacity !== '0') {
          plateRef.current.style.opacity = '0';
        }
        canvas.classList.add('is-live');
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(Math.max((now - lastTime) / 1000, 0.001), 0.05);
      lastTime = now;

      // 1. Scroll -> damped reel progress -> T (0..11 s)
      const scrollable = Math.max(1, section.offsetHeight - window.innerHeight);
      const scrollY = getLenisScrollY();
      const progress = clamp((scrollY - section.offsetTop) / scrollable, 0, 1);

      const damp = 1 - Math.exp(-dt * 7);
      p += (progress - p) * damp;
      if (Math.abs(progress - p) < 0.0002) p = progress;

      const scrollDir: 1 | -1 = p >= lastP ? 1 : -1;
      lastP = p;
      const T = p * REEL_DURATION;

      // 2. Signature Day ↔ Night 1.0 s easeIO crossfade
      if (targetDarkRef.current !== lastTargetDark) {
        lastTargetDark = targetDarkRef.current;
        themeAnimFrom = themeMix;
        themeAnimTo = lastTargetDark;
        themeAnimStart = now;
        forceRedraw = true;
      }
      if (themeAnimStart !== null) {
        const elapsed = (now - themeAnimStart) / 1000;
        const tNorm = clamp(elapsed / 1.0, 0, 1);
        themeMix = themeAnimFrom + (themeAnimTo - themeAnimFrom) * easeIO(tNorm);
        if (tNorm >= 1) {
          themeMix = themeAnimTo;
          themeAnimStart = null;
        }
        forceRedraw = true;
      }

      // Soft warm radial lamp glow peaking around themeMix ≈ 0.5 -> 0.8 when switching to dark
      if (lampGlowRef.current) {
        const glowPeak =
          themeAnimTo === 1
            ? Math.sin(clamp((themeMix - 0.15) / 0.85, 0, 1) * Math.PI) * 0.95
            : Math.sin(themeMix * Math.PI) * 0.35;
        lampGlowRef.current.style.opacity = clamp(glowPeak, 0, 1).toFixed(3);
      }

      // 3. Draw film frame (or crossfade plates while decoding / when MP4s absent)
      drawFilmFrame(filmTimeFromReel(T), scrollDir);

      const { VX0, VW, narrow, tight } = metrics;

      // 5.1 Intro (screen space)
      const introOut = easeIn(lin(T, 0.9, 1.6));
      show(
        introRef.current,
        1 - introOut,
        `translateY(calc(${(-introOut * 40).toFixed(2)} * var(--u)))`,
        introOut * 8
      );
      setInteractive(introRef.current, introOut < 0.5);

      // 5.2 Floating taglines flying past (perspective)
      const turn = easeIO(lin(T, TURN_WINDOW.start, TURN_WINDOW.end));
      placeSign(
        signARef.current,
        easeIn(lin(T, 0.8, 2.7)) * 0.93,
        { x: 0, y: -80 },
        36,
        lin(T, 0.8, 1.2),
        turn
      );
      placeSign(
        signBRef.current,
        -1.4 + (0.93 + 1.4) * easeIn(lin(T, 2.5, 4.4)),
        { x: 0, y: -70 },
        34,
        lin(T, 2.5, 2.9),
        turn
      );

      // 5.3 Wall slogan on kitchen wall
      const wIn = easeOut(lin(T, 4.9, 5.6));
      const wOut = easeIn(lin(T, 7.6, 8.2));
      const wallW = wallRef.current?.offsetWidth || 220;
      show(
        wallRef.current,
        wIn * (1 - wOut) * 0.92,
        `translate(${(
          fx(1060, wallW, VX0, VW) -
          wOut * 420 +
          (1 - wIn) * 260
        ).toFixed(1)}px, 170px) perspective(900px) rotateY(-10deg)`,
        (1 - wIn) * 6 + wOut * 8
      );

      // 5.4 Glass service card (#zone)
      const zIn = easeOut(lin(T, 5.3, 5.7));
      const zOut = lin(T, 6.3, 6.6);
      const zoneOp = zIn * (1 - zOut);
      show(
        zoneRef.current,
        zoneOp,
        `translate(${(fx(170, 330, VX0, VW) - zOut * 160).toFixed(1)}px, ${
          narrow ? 390 : 330
        }px) perspective(1000px) rotateY(16deg) scale(${(0.94 + 0.06 * zIn).toFixed(3)})`,
        (1 - zIn) * 10 + zOut * 12
      );
      setInteractive(zoneRef.current, zoneOp > 0.5);
      if (zoneRef.current && zoneOp <= 0.5 && zoneOpenRef.current) {
        zoneOpenRef.current = false;
        zoneRef.current.classList.remove('open');
      }

      // 5.5 Project fan (#plans)
      const pOut = easeIn(lin(T, 7.55, 8.0));
      const pw = tight ? 440 : 692;
      const pfit = Math.min(1, Math.max(0.45, (VW - 100) / pw));
      if (plansRef.current) {
        plansRef.current.style.transform = `translate(${(
          fx(250, pw * pfit, VX0, VW, 20) - pOut * 40
        ).toFixed(1)}px, ${(250 + pOut * 60 + (1 - pfit) * 120).toFixed(1)}px) scale(${(
          pfit * (1 - pOut * 0.45)
        ).toFixed(3)})`;
      }
      const plansInteractive = T > 6.8 && T < 7.6;
      setInteractive(plansRef.current, plansInteractive);

      for (let i = 0; i < 3; i++) {
        const cardEl = planCardRefs.current[i];
        const t0 = PLAN_TIMES[i];
        const k = easeOut(lin(T, t0, t0 + 0.3));
        const sc = PLAN_SCALES[i];
        if (i === 2 && cardEl) {
          if (!plansInteractive && cardEl.classList.contains('lift')) {
            cardEl.classList.remove('lift');
          } else if (plansInteractive && card3HoverRef.current) {
            cardEl.classList.add('lift');
          }
        }
        show(
          cardEl,
          k * (1 - lin(T, 7.7, 8.0)),
          `perspective(1200px) rotateY(-16deg) translateY(${((1 - k) * 30).toFixed(
            1
          )}px) scale(${sc})`,
          (1 - k) * 12
        );
      }

      // 5.6 Overview slides (#over)
      const oIn = easeOut(lin(T, 8.9, 9.3));
      const autoSlide = lin(T, 10.0, 10.5);
      if (T < 9.9) slideManualRef.current = null;
      const goal = slideManualRef.current ?? autoSlide;
      sm += (goal - sm) * (slideManualRef.current === null ? 1 : 0.12);

      show(
        s1Ref.current,
        oIn * (1 - sm),
        `translateY(-50%) scale(${(1.25 - 0.25 * oIn).toFixed(3)})`,
        (1 - oIn) * 14 + sm * 10
      );
      setInteractive(s1Ref.current, oIn * (1 - sm) > 0.45);

      show(s2Ref.current, oIn * sm, 'translateY(-50%)', (1 - sm) * 10);
      setInteractive(s2Ref.current, oIn * sm > 0.45);

      const arrowOp = lin(T, 9.9, 10.1);
      if (prevArrowRef.current && nextArrowRef.current) {
        prevArrowRef.current.style.opacity = arrowOp.toFixed(3);
        nextArrowRef.current.style.opacity = arrowOp.toFixed(3);
        prevArrowRef.current.style.pointerEvents = arrowOp > 0.5 ? 'auto' : 'none';
        nextArrowRef.current.style.pointerEvents = arrowOp > 0.5 ? 'auto' : 'none';
        prevArrowRef.current.tabIndex = arrowOp > 0.5 ? 0 : -1;
        nextArrowRef.current.tabIndex = arrowOp > 0.5 ? 0 : -1;
      }

      if (dotsRef.current) {
        dotsRef.current.style.opacity = oIn.toFixed(3);
        dotsRef.current.style.pointerEvents = oIn > 0.5 ? 'auto' : 'none';
        const dotBtns = dotsRef.current.querySelectorAll<HTMLButtonElement>('button');
        dotBtns.forEach((b) => {
          b.tabIndex = oIn > 0.5 ? 0 : -1;
        });
      }

      const nextDot: 0 | 1 = sm >= 0.5 ? 1 : 0;
      if (nextDot !== activeDotRef.current) {
        activeDotRef.current = nextDot;
        setActiveDot(nextDot);
      }
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelled = true;
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      window.removeEventListener('load', scheduleDecoder);
      if (idleHandle !== null) {
        const win = window as Window & { cancelIdleCallback?: (id: number) => void };
        if (typeof win.cancelIdleCallback === 'function') {
          win.cancelIdleCallback(idleHandle);
        } else {
          window.clearTimeout(idleHandle);
        }
      }
      worker?.terminate();
      cache.dispose();
    };
  }, [reducedMotion]);

  const plateDayUrl = isMobilePlate ? HERO_FILM.plateDayMobile : HERO_FILM.plateDay;
  const plateNightUrl = isMobilePlate ? HERO_FILM.plateNightMobile : HERO_FILM.plateNight;

  const handleSkipIntro = () => {
    scrollToTarget('#trust-strip');
  };

  // Reduced motion: simple stacked accessible layout with 0.4s theme crossfade
  if (reducedMotion) {
    return (
      <section
        id="hero-reel"
        aria-label="Hero"
        className="relative bg-[var(--bg)] pt-28 pb-20"
        style={{ height: 'auto' }}
      >
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-400"
            style={{
              backgroundImage: `url(${plateDayUrl})`,
              opacity: isDark ? 0 : 1,
            }}
          />
          <div
            className="absolute inset-0 bg-cover bg-center transition-opacity duration-400"
            style={{
              backgroundImage: `url(${plateNightUrl})`,
              opacity: isDark ? 1 : 0,
            }}
          />
          <div
            className="absolute inset-0"
            style={{ background: 'var(--hero-scrim)' }}
          />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-12">
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleSkipIntro}
              className="px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 text-xs font-medium text-[var(--text)]"
            >
              Skip intro ↓
            </button>
          </div>

          <div className="max-w-xl mx-auto text-center space-y-5 flex flex-col items-center">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/75 text-[0.72rem] uppercase tracking-[0.2em] text-[var(--text-secondary)] font-medium">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              <span>Surat Studio · Est. {BUSINESS.established}</span>
            </div>
            <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.02] font-medium text-[var(--text)]">
              {BUSINESS.tagline}
            </h1>
            <p className="text-base leading-relaxed text-[var(--text-secondary)]">
              Thoughtful residential, commercial &amp; 3D interior design led by{' '}
              <span className="text-[var(--text)] font-medium">{BUSINESS.founder}</span>.
              Functional spaces crafted around your family and budget, concept to completion.
            </p>
            <div className="flex flex-wrap justify-center gap-3">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.12em]"
              >
                Book Free Consultation
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/projects"
                className="inline-flex items-center gap-2 px-7 py-3.5 rounded-lg border border-[var(--border)] bg-[var(--bg)]/75 text-[var(--text)] text-xs font-semibold uppercase tracking-[0.12em]"
              >
                View Our Work
              </Link>
            </div>
          </div>

          <div className="glass max-w-sm p-6 space-y-3">
            <p className="text-[0.68rem] uppercase tracking-[0.2em] text-[var(--accent-text)] font-semibold">
              Service
            </p>
            <h2 className="font-serif-display text-3xl font-semibold">Modular Kitchens</h2>
            <p className="text-sm text-[var(--text-secondary)]">
              Designed around how your family cooks, built by our own installation team.
            </p>
            <Link
              to="/services#modular-kitchen"
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.12em]"
            >
              Explore
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {FAN_CARDS.map((card) => (
              <div key={card.id} className="glass p-4 space-y-3">
                <div className="relative h-40 rounded-lg overflow-hidden photo-theme-overlay">
                  <img
                    src={card.thumb}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="text-[0.68rem] uppercase tracking-[0.16em] text-[var(--accent-text)] font-semibold">
                  {card.label}
                </p>
                <h3 className="font-serif-display text-xl font-semibold">{card.title}</h3>
                <Link
                  to={card.to}
                  className="inline-flex w-full items-center justify-center px-4 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.12em]"
                >
                  View Project
                </Link>
              </div>
            ))}
          </div>

          <div className="pt-4 text-center space-y-4">
            <h2 className="font-serif-display text-4xl sm:text-5xl font-semibold text-[var(--text)]">
              From concept to completion.
            </h2>
            <p className="text-sm text-[var(--text-secondary)]">
              18+ Years · 4.6★ on Google (13 reviews) · Turnkey Execution
            </p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section id="hero-reel" ref={sectionRef} aria-label="Hero">
      <div className="stage">
        {/* First focusable element in hero */}
        <button
          type="button"
          onClick={handleSkipIntro}
          className="skip-intro inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/75 backdrop-blur-md text-[0.7rem] uppercase tracking-[0.14em] font-medium text-[var(--text)] hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          Skip intro ↓
        </button>

        {/* LCP Theme Plates */}
        <div id="plate" ref={plateRef} aria-hidden="true">
          <div
            ref={plateDayRef}
            className="plate-layer"
            style={{
              backgroundImage: `url(${plateDayUrl})`,
              opacity: isDark ? 0 : 1,
            }}
          />
          <div
            ref={plateNightRef}
            className="plate-layer"
            style={{
              backgroundImage: `url(${plateNightUrl})`,
              opacity: isDark ? 1 : 0,
            }}
          />
        </div>

        {/* Decoded Frame Canvas */}
        <canvas id="film" ref={canvasRef} aria-hidden="true" />

        {/* Warm lamp switch-on glow during Day → Night crossfade */}
        <div ref={lampGlowRef} className="lamp-glow" aria-hidden="true" />

        {/* Atmospheric Vignettes & Left Scrim */}
        <div className="vignette" aria-hidden="true">
          <div className="vignette-top" />
          <div className="vignette-bottom" />
        </div>
        <div className="intro-scrim" aria-hidden="true" />

        {/* Scaled 1600×900 Scene Layer */}
        <div className="scene" ref={sceneRef}>
          <div id="signA" ref={signARef} className="reel-sign" aria-hidden="true">
            Designed around
            <br />
            your life.
            <small>AKRUTI INTERIORS</small>
          </div>

          <div id="signB" ref={signBRef} className="reel-sign" aria-hidden="true">
            Built
            <br />
            to last.
            <small>AKRUTI INTERIORS</small>
          </div>

          <div id="wall" ref={wallRef} aria-hidden="true">
            Since
            <br />
            2007.
          </div>

          {/* 5.4 Glass Service Card */}
          <div
            id="zone"
            ref={zoneRef}
            className="glass"
            onMouseEnter={() => {
              zoneOpenRef.current = true;
              zoneRef.current?.classList.add('open');
            }}
            onMouseLeave={() => {
              zoneOpenRef.current = false;
              zoneRef.current?.classList.remove('open');
            }}
          >
            <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-[var(--accent-text)] mb-2">
              Service
            </p>
            <h3 className="font-serif-display text-[34px] font-semibold leading-[1.02] mb-2.5">
              Modular
              <br />
              Kitchens
            </h3>
            <p className="text-[14px] leading-[1.5] opacity-85 mb-3">
              Designed around how your family cooks, built by our own installation team.
            </p>
            <div className="zone-more mb-3">
              <div>
                <p className="text-[12px] tracking-[0.16em] font-semibold text-[var(--accent-text)] uppercase pb-2 border-b border-[var(--border)]/60">
                  3D RENDERS BEFORE WORK STARTS
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              <Link
                to="/services#modular-kitchen"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                Explore
              </Link>
              <a
                href="#contact"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToTarget('#contact');
                }}
                className="zone-secondary-btn inline-flex items-center justify-center px-5 py-2.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
              >
                Book a Site Visit
              </a>
            </div>
          </div>

          {/* 5.5 Real Project Fan */}
          <div id="plans" ref={plansRef}>
            {FAN_CARDS.map((card, i) => (
              <div
                key={card.id}
                ref={(el) => {
                  planCardRefs.current[i] = el;
                }}
                className="plan glass"
                onMouseEnter={() => {
                  if (i === 2) {
                    card3HoverRef.current = true;
                    planCardRefs.current[2]?.classList.add('lift');
                  }
                }}
                onMouseLeave={() => {
                  if (i === 2) {
                    card3HoverRef.current = false;
                    planCardRefs.current[2]?.classList.remove('lift');
                  }
                }}
              >
                <div className="relative h-[150px] rounded-[8px] overflow-hidden mb-3 photo-theme-overlay">
                  <img
                    src={card.thumb}
                    alt={card.alt}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover"
                  />
                </div>
                <p className="sub text-[11px] font-semibold tracking-[0.14em] uppercase text-[var(--accent-text)] mb-1">
                  {card.label} · Surat
                </p>
                <h4 className="font-serif-display text-[22px] font-semibold leading-[1.12] mb-3">
                  {card.title}
                </h4>
                <Link
                  to={card.to}
                  className={
                    card.primary
                      ? 'w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors'
                      : 'w-full inline-flex items-center justify-center px-4 py-2.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-[11px] font-semibold uppercase tracking-[0.12em] transition-colors'
                  }
                >
                  View Project
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* 5.1 Screen-space Intro (keeps real page <h1>, centered cleanly) */}
        <div id="intro" ref={introRef}>
          <div className="intro-inner">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 backdrop-blur-md text-[0.68rem] sm:text-[0.72rem] uppercase tracking-[0.18em] sm:tracking-[0.2em] text-[var(--text-secondary)] font-medium mb-4 sm:mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)] shrink-0" />
              <span>Surat Studio · Est. {BUSINESS.established}</span>
            </div>

            <h1>{BUSINESS.tagline}</h1>

            <p className="intro-lead">
              Thoughtful residential, commercial &amp; 3D interior design led by{' '}
              <span className="text-[var(--text)] font-semibold">{BUSINESS.founder}</span>.
              Functional spaces crafted around your family and budget, concept to completion.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full max-w-[320px] sm:max-w-none">
              <Link
                to="/contact"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 sm:py-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-[0.78rem] sm:text-[0.82rem] font-semibold uppercase tracking-[0.12em] transition-all duration-300 shadow-[0_14px_34px_-14px_rgba(184,146,90,0.65)] hover:-translate-y-0.5"
              >
                Book Free Consultation
                <ArrowRight className="w-4 h-4 shrink-0" />
              </Link>
              <Link
                to="/projects"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 sm:py-4 rounded-lg border border-[var(--border)] bg-[var(--bg)]/80 hover:bg-[var(--surface)] hover:border-[var(--accent)] backdrop-blur-md text-[var(--text)] text-[0.78rem] sm:text-[0.82rem] font-semibold uppercase tracking-[0.12em] transition-all duration-300"
              >
                View Our Work
              </Link>
            </div>

            <div className="mt-5 sm:mt-7 flex items-center justify-center">
              <button
                type="button"
                onClick={toggleTheme}
                className="group inline-flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 rounded-full border border-[var(--border)] bg-[var(--bg)]/80 hover:border-[var(--accent)] backdrop-blur-md text-[0.72rem] sm:text-xs text-[var(--text-secondary)] hover:text-[var(--text)] transition-all duration-300 cursor-pointer max-w-[calc(100vw-40px)]"
              >
                <Sparkles className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0" />
                <span className="truncate">
                  {isDark
                    ? 'Evening Mood — Switch to Day'
                    : 'Daylight — Preview Evening Glow'}
                </span>
                {isDark ? (
                  <Sun className="w-3.5 h-3.5 text-[var(--accent)] shrink-0 transition-transform duration-500 group-hover:rotate-45" />
                ) : (
                  <Moon className="w-3.5 h-3.5 text-[var(--accent-text)] shrink-0 transition-transform duration-500 group-hover:-rotate-12" />
                )}
              </button>
            </div>
          </div>
        </div>

        {/* 5.6 Overview Slides */}
        <div id="over" ref={overRef}>
          <div id="s1" ref={s1Ref} className="over-slide">
            <h2 aria-hidden="true">
              From concept
              <br />
              to completion.
            </h2>
            <span
              className="block mx-auto bg-[var(--accent)]"
              style={{
                width: 'calc(72 * var(--u))',
                height: '1px',
                marginTop: 'calc(24 * var(--u))',
                marginBottom: 'calc(18 * var(--u))',
              }}
              aria-hidden="true"
            />
            <p
              className="font-medium text-[var(--text)]"
              style={{
                fontSize: 'clamp(0.85rem, calc(16 * var(--u)), 1.05rem)',
                marginBottom: 'calc(28 * var(--u))',
                textShadow: '0 2px 18px color-mix(in srgb, var(--bg) 65%, transparent)',
              }}
              aria-hidden="true"
            >
              18+ Years · 4.6★ on Google (13 reviews) · Turnkey Execution
            </p>
            <a
              href="#contact"
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget('#contact');
              }}
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              Book Free Consultation
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div id="s2" ref={s2Ref} className="over-slide">
            <p className="s2-lead" aria-hidden="true">
              See every room in 3D
              <br />
              before work starts.
            </p>
            <h2 aria-hidden="true">3D VISUALIZATION</h2>
            <Link
              to="/projects"
              className="inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-lg border border-[var(--border)] bg-[var(--bg)]/70 hover:bg-[var(--surface)] hover:border-[var(--accent)] backdrop-blur-md text-[var(--text)] text-xs font-semibold uppercase tracking-[0.12em] transition-colors"
            >
              View Our Work
            </Link>
          </div>
        </div>

        {/* Overview Slide Arrows */}
        <button
          ref={prevArrowRef}
          type="button"
          aria-label="Previous overview slide"
          onClick={() => {
            slideManualRef.current = 0;
          }}
          className="over-arrow over-arrow-prev"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <button
          ref={nextArrowRef}
          type="button"
          aria-label="Next overview slide"
          onClick={() => {
            slideManualRef.current = 1;
          }}
          className="over-arrow over-arrow-next"
        >
          <ChevronRight className="w-5 h-5" />
        </button>

        {/* Overview Slide Dots */}
        <div ref={dotsRef} className="over-dots">
          <button
            type="button"
            aria-label="Overview slide 1"
            onClick={() => {
              slideManualRef.current = 0;
            }}
            className={`over-dot ${activeDot === 0 ? 'is-active' : ''}`}
          />
          <button
            type="button"
            aria-label="Overview slide 2"
            onClick={() => {
              slideManualRef.current = 1;
            }}
            className={`over-dot ${activeDot === 1 ? 'is-active' : ''}`}
          />
        </div>
      </div>
    </section>
  );
};

export default ScrollFilmHero;
