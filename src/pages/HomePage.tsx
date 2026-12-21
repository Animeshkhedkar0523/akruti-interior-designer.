import React, { Suspense, lazy, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  Home,
  Building2,
  ChefHat,
  SunMedium,
  Box,
  Hammer,
  ArrowRight,
  ArrowUpRight,
  Phone,
  MessageCircle,
  Check,
} from 'lucide-react';
import {
  BUSINESS,
  HERO_MODE,
  SERVICES,
  GALLERY_PHOTOS,
  GALLERY_FILTER_TABS,
  PROCESS_STEPS,
  WHY_CHOOSE_US,
  BEFORE_AFTER_PAIRS,
  getPhoneHref,
  getWhatsAppHref,
  type GalleryCategory,
  type ServiceItem,
} from '../data/siteData';
import { ScrollFilmHero } from '../components/hero/ScrollFilmHero';
import { TiltCard } from '../components/TiltCard';
import { AnimatedCounter } from '../components/AnimatedCounter';
import { BeforeAfterSlider } from '../components/BeforeAfterSlider';
import { ReviewsCarousel } from '../components/ReviewsCarousel';
import { ContactSection } from '../components/ContactSection';
import { Lightbox } from '../components/Lightbox';
import { useTheme } from '../context/ThemeContext';
import { useSiteContent } from '../content/useContent';

const HeroSection3D =
  (HERO_MODE as 'film' | '3d') === '3d'
    ? lazy(() =>
        import('../components/HeroSection').then((m) => ({ default: m.HeroSection }))
      )
    : null;

gsap.registerPlugin(ScrollTrigger);

const SERVICE_ICONS: Record<ServiceItem['icon'], React.FC<{ className?: string }>> = {
  home: Home,
  building: Building2,
  'chef-hat': ChefHat,
  'sun-medium': SunMedium,
  cube: Box,
  hammer: Hammer,
};

export const HomePage: React.FC = () => {
  const { reducedMotion } = useTheme();
  const { snapshot } = useSiteContent();
  const beforeAfterList =
    snapshot.beforeAfter.filter((b) => b.enabled !== false).length > 0
      ? snapshot.beforeAfter.filter((b) => b.enabled !== false)
      : BEFORE_AFTER_PAIRS;
  const [activeFilter, setActiveFilter] = useState<'all' | GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeTransform, setActiveTransform] = useState(0);
  const pageRef = useRef<HTMLDivElement>(null);

  const filteredGallery =
    activeFilter === 'all'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === activeFilter);
  const featuredGallery = filteredGallery.slice(0, 9);

  useEffect(() => {
    document.title = 'Akruti Interior Designer | Best Interior Designer in Surat Since 2007';
  }, []);

  useEffect(() => {
    if (reducedMotion || !pageRef.current) return;
    const ctx = gsap.context(() => {
      // Fade & slide up reveals
      gsap.utils.toArray<HTMLElement>('[data-reveal="up"]').forEach((el) => {
        gsap.fromTo(
          el,
          { y: 34, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.85,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 86%',
              once: true,
            },
          }
        );
      });

      // Image clip-path wipe unmask
      gsap.utils.toArray<HTMLElement>('[data-reveal="clip"]').forEach((el) => {
        gsap.fromTo(
          el,
          { clipPath: 'inset(12% 0% 0% 0%)', opacity: 0.4, scale: 1.04 },
          {
            clipPath: 'inset(0% 0% 0% 0%)',
            opacity: 1,
            scale: 1,
            duration: 1.0,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: el,
              start: 'top 84%',
              once: true,
            },
          }
        );
      });

      // Subtle parallax layers in About section
      gsap.utils.toArray<HTMLElement>('[data-parallax]').forEach((el) => {
        const amt = Number(el.dataset.parallax || 30);
        gsap.fromTo(
          el,
          { y: -amt },
          {
            y: amt,
            ease: 'none',
            scrollTrigger: {
              trigger: el,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.2,
            },
          }
        );
      });

      // Animated horizontal process timeline line
      const line = pageRef.current?.querySelector('.process-line-fill');
      if (line) {
        gsap.fromTo(
          line,
          { scaleX: 0 },
          {
            scaleX: 1,
            duration: 1.2,
            ease: 'power2.out',
            transformOrigin: 'left center',
            scrollTrigger: {
              trigger: '#process',
              start: 'top 72%',
              once: true,
            },
          }
        );
      }
    }, pageRef);

    return () => ctx.revert();
  }, [reducedMotion]);

  const currentPair = beforeAfterList[activeTransform % beforeAfterList.length] || BEFORE_AFTER_PAIRS[0];

  return (
    <div ref={pageRef} className="w-full">
      {/* 2. HERO (Scroll-driven Film Hero by default; 3D fallback only when HERO_MODE === '3d') */}
      {HeroSection3D ? (
        <Suspense fallback={null}>
          <HeroSection3D />
        </Suspense>
      ) : (
        <ScrollFilmHero />
      )}

      {/* 3. TRUST STRIP */}
      <section
        id="trust-strip"
        aria-label="Studio credentials"
        className="border-y border-[var(--border)] bg-[var(--surface)]/75 scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 py-6 sm:py-7">
          <div className="flex flex-wrap items-center justify-center lg:justify-between gap-x-8 gap-y-4 text-xs sm:text-[0.82rem] uppercase tracking-[0.18em] text-[var(--text-secondary)] font-medium">
            <span className="flex items-center gap-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent)]" />
              Since {BUSINESS.established}
            </span>
            <span className="hidden sm:inline text-[var(--border)]">·</span>
            <span className="flex items-center gap-2.5">
              <span className="text-[var(--accent-text)] font-semibold">★ {BUSINESS.rating}</span>
              on Google ({BUSINESS.reviewCount} Reviews)
            </span>
            <span className="hidden sm:inline text-[var(--border)]">·</span>
            <span>Residential &amp; Commercial</span>
            <span className="hidden sm:inline text-[var(--border)]">·</span>
            <span>Turnkey Execution</span>
          </div>
        </div>
      </section>

      {/* 4. ABOUT SECTION WITH PARALLAX LAYERS */}
      <section id="about" className="py-20 sm:py-28 lg:py-32 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Layered Images */}
            <div className="lg:col-span-6 relative pb-12 sm:pb-16 pr-6 sm:pr-14">
              <div
                data-reveal="clip"
                className="relative aspect-[3/4] max-w-md rounded-xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] photo-theme-overlay"
              >
                <img
                  src="/images/divya-patel.jpg"
                  alt="Mrs. Divya Patel, Founder & Principal Designer at Akruti Interior Designer Surat"
                  className="w-full h-full object-cover object-top"
                  loading="lazy"
                />
              </div>

              {/* Overlapping parallax detail card */}
              <div
                data-parallax="24"
                className="hidden sm:block absolute right-0 bottom-0 w-52 md:w-60 aspect-[4/3] rounded-xl overflow-hidden border-4 border-[var(--bg)] shadow-[var(--shadow-soft)] photo-theme-overlay"
              >
                <img
                  src="/images/google/thumbs/akruti-google-09.webp"
                  alt="Warm oak paneled living room interior designed by Akruti Interior Designer in Surat"
                  className="w-full h-full object-cover"
                  loading="lazy"
                  decoding="async"
                />
              </div>

              {/* Floating credential badge */}
              <div
                data-parallax="-14"
                className="absolute left-4 sm:-left-5 bottom-4 sm:bottom-10 px-5 py-4 rounded-xl bg-[var(--surface-elevated)] border border-[var(--border)] shadow-[var(--shadow-card)]"
              >
                <p className="font-serif-display text-3xl font-semibold text-[var(--accent-text)] leading-none">
                  {BUSINESS.established}
                </p>
                <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[var(--text-secondary)] mt-1">
                  Founded in Surat
                </p>
              </div>
            </div>

            {/* Editorial Copy + Counters */}
            <div data-reveal="up" className="lg:col-span-6 space-y-6">
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  Our Story
                </span>
              </div>

              <h2 className="font-serif-display text-4xl sm:text-5xl lg:text-[3.4rem] leading-[1.08] font-medium text-[var(--text)]">
                Warm, Practical Spaces Built Around Real Lives
              </h2>

              <p className="text-[var(--text-secondary)] leading-[1.82] text-[0.98rem]">
                Founded in {BUSINESS.established} in Surat by principal designer{' '}
                <strong className="text-[var(--text)] font-semibold">{BUSINESS.founder}</strong>,
                Akruti Interior Designer brings together calm architectural aesthetics and
                everyday practicality. Every 2BHK, 3BHK, 4BHK home, villa, and commercial
                space starts by listening closely to the people who will live or work inside it.
              </p>

              <p className="text-[var(--text-secondary)] leading-[1.82] text-[0.98rem]">
                From Dindoli and Vesu to Adajan, Pal, Althan, and Varachha—we tailor every
                plan, finish, and execution schedule strictly around your requirements and
                budget, with a vision to bring enduring Surat craftsmanship across Gujarat.
              </p>

              {/* Animated Counters */}
              <div className="grid grid-cols-3 gap-4 sm:gap-6 py-6 my-4 border-y border-[var(--border)]">
                <div>
                  <p className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
                    <AnimatedCounter end={18} suffix="+" />
                  </p>
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                    Years Experience
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--text)]">
                    <AnimatedCounter end={500} suffix="+" />
                  </p>
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                    Projects*
                  </p>
                </div>
                <div>
                  <p className="font-serif-display text-3xl sm:text-4xl font-semibold text-[var(--accent-text)]">
                    <AnimatedCounter end={4.6} decimals={1} suffix="★" />
                  </p>
                  <p className="text-[0.72rem] uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                    Google Rating
                  </p>
                </div>
              </div>

              <div className="pt-1 flex flex-wrap items-center gap-4">
                <Link
                  to="/about"
                  className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] hover:border-[var(--accent)] hover:bg-[var(--surface)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text)] transition-all duration-300"
                >
                  Know More
                  <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
                </Link>
                <span className="text-[0.72rem] text-[var(--text-secondary)] italic">
                  *Approximate milestone — confirm exact count before launch
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. SERVICES GRID (6 3D TILT CARDS) */}
      <section
        id="services"
        className="py-20 sm:py-28 bg-[var(--surface)]/55 border-y border-[var(--border)] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div
            data-reveal="up"
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14"
          >
            <div className="max-w-xl space-y-4">
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  What We Do
                </span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)]">
                Complete Design &amp; Turnkey Services
              </h2>
            </div>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)] hover:text-[var(--text)] transition-colors"
            >
              Explore All Services
              <ArrowUpRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SERVICES.map((service, idx) => {
              const Icon = SERVICE_ICONS[service.icon];
              return (
                <Link key={service.id} to={`/services#${service.id}`} className="block h-full">
                  <TiltCard className="h-full rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-7 sm:p-8 flex flex-col justify-between shadow-[var(--shadow-card)] hover:border-[var(--accent)]/70 transition-colors">
                    <div>
                      <div className="flex items-center justify-between mb-6">
                        <div className="w-12 h-12 rounded-xl bg-[var(--surface)] border border-[var(--border)] flex items-center justify-center text-[var(--accent-text)]">
                          <Icon className="w-5 h-5" />
                        </div>
                        <span className="font-serif-display text-lg text-[var(--text-secondary)]">
                          0{idx + 1}
                        </span>
                      </div>
                      <h3 className="font-serif-display text-[1.85rem] font-medium text-[var(--text)] mb-3 leading-snug">
                        {service.title}
                      </h3>
                      <p className="text-sm text-[var(--text-secondary)] leading-[1.72]">
                        {service.shortDesc}
                      </p>
                    </div>
                    <div className="pt-6 mt-6 border-t border-[var(--border)]/60 flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)]">
                      <span>Learn More</span>
                      <ArrowRight className="w-4 h-4" />
                    </div>
                  </TiltCard>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* 6. FEATURED PROJECTS (FILTERABLE MASONRY GALLERY) */}
      <section id="projects" className="py-20 sm:py-28 bg-[var(--bg)] scroll-mt-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div
            data-reveal="up"
            className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  Selected Works
                </span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)]">
                Featured Projects Across Surat
              </h2>
            </div>

            {/* Filter Tabs */}
            <div
              role="tablist"
              aria-label="Filter projects by category"
              className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
            >
              {GALLERY_FILTER_TABS.map((tab) => {
                const active = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => {
                      setActiveFilter(tab.id);
                      setLightboxIndex(null);
                    }}
                    className={`px-4 py-2 rounded-full text-xs font-medium tracking-[0.08em] whitespace-nowrap border transition-all duration-300 cursor-pointer ${
                      active
                        ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                        : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)] hover:text-[var(--text)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {featuredGallery.map((photo, idx) => {
              const catLabel =
                GALLERY_FILTER_TABS.find((t) => t.id === photo.category)?.label || 'Interior';
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${photo.title}, ${photo.area} in lightbox`}
                  className="block w-full text-left break-inside-avoid group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
                  data-cursor="expand"
                >
                  <TiltCard
                    maxTilt={4}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden shadow-[var(--shadow-card)]"
                  >
                    <div
                      className={`relative overflow-hidden photo-theme-overlay ${
                        photo.tall ? 'aspect-[4/4.4]' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={photo.thumb}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:ease-out motion-safe:group-hover:scale-105"
                      />
                      {/* Always visible on touch devices; hover reveal on desktop */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100 motion-safe:transition-opacity motion-safe:duration-400 flex flex-col justify-end p-5 sm:p-6">
                        <span className="text-[0.68rem] uppercase tracking-[0.2em] text-[#E6C48C] font-semibold">
                          {catLabel}
                        </span>
                        <h3 className="font-serif-display text-2xl sm:text-[1.7rem] text-white font-medium mt-0.5 leading-snug">
                          {photo.title}
                        </h3>
                        <p className="text-xs text-white/85 mt-0.5 flex items-center justify-between">
                          <span>{photo.area}</span>
                          <ArrowUpRight className="w-4 h-4 text-[#E6C48C]" />
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </button>
              );
            })}
          </div>

          <div className="mt-12 text-center">
            <Link
              to="/projects"
              className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] bg-[var(--surface-elevated)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text)] transition-colors"
            >
              View All Projects
              <ArrowRight className="w-4 h-4 text-[var(--accent-text)]" />
            </Link>
          </div>
        </div>
      </section>

      <Lightbox
        items={featuredGallery}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />

      {/* 7. OUR PROCESS (ANIMATED 4-STEP HORIZONTAL TIMELINE) */}
      <section
        id="process"
        className="py-20 sm:py-28 bg-[var(--surface)]/60 border-y border-[var(--border)] scroll-mt-20"
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div data-reveal="up" className="max-w-2xl mb-16 space-y-4">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                How We Work
              </span>
            </div>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)]">
              From First Conversation to Key Handover
            </h2>
          </div>

          <div className="relative">
            {/* Desktop Horizontal Connecting Line */}
            <div className="hidden lg:block absolute top-7 left-0 right-0 h-px bg-[var(--border)]">
              <div className="process-line-fill h-full w-full bg-[var(--accent)] origin-left" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-6 relative z-10">
              {PROCESS_STEPS.map((step) => (
                <div key={step.number} data-reveal="up" className="space-y-5">
                  <div className="w-14 h-14 rounded-full border border-[var(--accent)] bg-[var(--bg)] flex items-center justify-center shadow-sm">
                    <span className="font-serif-display text-xl font-semibold text-[var(--accent-text)]">
                      {step.number}
                    </span>
                  </div>
                  <div className="space-y-2.5 pr-2">
                    <h3 className="font-serif-display text-2xl font-medium text-[var(--text)] leading-snug">
                      {step.title}
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)] leading-[1.72]">
                      {step.desc}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 8. WHY CHOOSE US */}
      <section className="py-20 sm:py-28 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div data-reveal="up" className="lg:col-span-5 space-y-5">
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  Why Akruti Interiors
                </span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-medium leading-[1.1] text-[var(--text)]">
                Thoughtful Craft, Zero Guesswork
              </h2>
              <p className="text-sm sm:text-base text-[var(--text-secondary)] leading-[1.75]">
                Designing your first home or upgrading a commercial workspace should feel
                exciting, calm, and transparent—never overwhelming.
              </p>
              <div className="pt-2 space-y-2.5 text-sm text-[var(--text)]">
                {[
                  'Dedicated involvement from Mrs. Divya Patel',
                  'Trusted Surat vendors & disciplined timelines',
                  'Warm post-handover support',
                ].map((line) => (
                  <div key={line} className="flex items-center gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-[var(--sage)]/20 text-[var(--sage-text)] flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3" />
                    </span>
                    <span>{line}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
              {WHY_CHOOSE_US.map((item) => (
                <div
                  key={item.number}
                  data-reveal="up"
                  className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-7 space-y-3 shadow-[var(--shadow-card)]"
                >
                  <span className="font-serif-display text-2xl font-semibold text-[var(--accent-text)]">
                    {item.number}
                  </span>
                  <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[var(--text-secondary)] leading-[1.7]">
                    {item.desc}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 9. BEFORE / AFTER DRAG SLIDER */}
      <section className="py-20 sm:py-28 bg-[var(--bg)] border-t border-[var(--border)]">
        <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
          <div
            data-reveal="up"
            className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10"
          >
            <div className="space-y-4">
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  Transformations
                </span>
              </div>
              <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)]">
                Drag to Compare Before &amp; After
              </h2>
            </div>

            <div className="flex items-center gap-2">
              {beforeAfterList.map((pair, idx) => (
                <button
                  key={pair.id}
                  type="button"
                  onClick={() => setActiveTransform(idx)}
                  className={`px-4 py-2 rounded-lg text-xs font-semibold uppercase tracking-[0.1em] whitespace-nowrap border transition-colors cursor-pointer ${
                    activeTransform === idx
                      ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)]'
                      : 'border-[var(--border)] bg-[var(--surface-elevated)] text-[var(--text-secondary)] hover:border-[var(--accent)]'
                  }`}
                >
                  {idx === 0 ? 'Living Room' : 'Bedroom'}
                </button>
              ))}
            </div>
          </div>

          <BeforeAfterSlider
            beforeImage={currentPair.beforeImage}
            afterImage={currentPair.afterImage}
            beforeLabel={currentPair.beforeLabel}
            afterLabel={currentPair.afterLabel}
            alt={currentPair.title}
            beforeStyle={currentPair.beforeStyle || 'photo'}
          />

          <div className="mt-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-sm">
            <p className="font-serif-display text-2xl text-[var(--text)]">
              {currentPair.title}{' '}
              <span className="text-[var(--text-secondary)] text-base font-sans">
                — {currentPair.location}
              </span>
            </p>
            <p className="text-xs text-[var(--text-secondary)]">{currentPair.scope}</p>
          </div>
        </div>
      </section>

      {/* 10. CLIENT REVIEWS CAROUSEL */}
      <ReviewsCarousel />

      {/* 11. INVERTED THEME CTA BANNER */}
      <section className="py-16 sm:py-20 bg-[var(--bg)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div
            data-reveal="up"
            className="rounded-2xl border px-7 sm:px-12 lg:px-16 py-14 sm:py-16 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-8 shadow-[var(--shadow-soft)] transition-colors duration-500"
            style={{
              backgroundColor: 'var(--cta-bg)',
              borderColor: 'var(--cta-border)',
            }}
          >
            <div className="max-w-xl space-y-3">
              <p
                className="text-xs uppercase tracking-[0.26em] font-semibold"
                style={{ color: 'var(--cta-accent)' }}
              >
                {BUSINESS.subTagline}
              </p>
              <h2
                className="font-serif-display text-4xl sm:text-5xl font-medium leading-[1.08]"
                style={{ color: 'var(--cta-text)' }}
              >
                Ready to transform your space?
              </h2>
              <p className="text-sm sm:text-base leading-relaxed" style={{ color: 'var(--cta-sub)' }}>
                Book a free consultation with {BUSINESS.founder} for your flat, bungalow, office,
                or showroom in Surat.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full lg:w-auto shrink-0">
              <a
                href={getPhoneHref()}
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] transition-all"
              >
                <Phone className="w-4 h-4" />
                Call Now
              </a>
              <a
                href={getWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2.5 px-7 py-4 rounded-lg border text-xs font-semibold uppercase tracking-[0.14em] transition-all hover:opacity-85"
                style={{
                  borderColor: 'var(--cta-accent)',
                  color: 'var(--cta-text)',
                }}
              >
                <MessageCircle className="w-4 h-4" />
                WhatsApp Us
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* 12. CONTACT SECTION */}
      <ContactSection />
    </div>
  );
};
