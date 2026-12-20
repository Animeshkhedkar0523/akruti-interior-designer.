import React, { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, MapPin, Award, Users, Compass } from 'lucide-react';
import { BUSINESS, WHY_CHOOSE_US } from '../data/siteData';
import { AnimatedCounter } from '../components/AnimatedCounter';

export const AboutPage: React.FC = () => {
  useEffect(() => {
    document.title = 'About | Akruti Interior Designer — Mrs. Divya Patel, Surat';
  }, []);

  return (
    <div className="pt-28 sm:pt-36 bg-[var(--bg)]">
      {/* Intro */}
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-20">
        <div className="max-w-3xl space-y-5 mb-14">
          <div className="flex items-center gap-3">
            <span className="accent-rule" />
            <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
              About Our Studio
            </span>
          </div>
          <h1 className="font-serif-display text-5xl sm:text-6xl lg:text-[4.2rem] leading-[1.04] font-medium text-[var(--text)]">
            Designing Calm, Enduring Homes Since {BUSINESS.established}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.8]">
            Led by Founder &amp; Principal Designer {BUSINESS.founder}, Akruti Interior Designer
            transforms apartments, bungalows, offices, and showrooms across Surat into timeless,
            deeply personal spaces.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[3/4] rounded-xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] relative photo-theme-overlay">
              <img
                src="/images/divya-patel.jpg"
                alt="Mrs. Divya Patel — Principal Designer at Akruti Interior Designer"
                className="w-full h-full object-cover object-top"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="font-serif-display text-3xl sm:text-4xl font-medium text-[var(--text)]">
              Meet {BUSINESS.founder}
            </h2>
            <p className="text-[var(--text-secondary)] leading-[1.85]">
              When Akruti Interiors opened its doors in Surat in 2007, our belief was simple:
              great interior design should never feel intimidating or purely decorative. It should
              make everyday mornings smoother, storage effortless, and evenings warm and
              restorative.
            </p>
            <p className="text-[var(--text-secondary)] leading-[1.85]">
              Over the last 18+ years, Mrs. Divya Patel has personally guided homeowners,
              families, and business owners through every phase—listening to habits and budgets
              first, presenting clear 3D visualizations before work starts, and overseeing our
              own skilled execution team until final handover.
            </p>

            <div className="grid grid-cols-3 gap-6 py-7 border-y border-[var(--border)]">
              <div>
                <p className="font-serif-display text-4xl font-semibold text-[var(--text)]">
                  <AnimatedCounter end={18} suffix="+" />
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                  Years
                </p>
              </div>
              <div>
                <p className="font-serif-display text-4xl font-semibold text-[var(--text)]">
                  <AnimatedCounter end={500} suffix="+" />
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                  Projects*
                </p>
              </div>
              <div>
                <p className="font-serif-display text-4xl font-semibold text-[var(--accent-text)]">
                  <AnimatedCounter end={4.6} decimals={1} suffix="★" />
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                  Google Rating
                </p>
              </div>
            </div>

            <div className="pt-2">
              <Link
                to="/contact"
                className="inline-flex items-center gap-2.5 px-7 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] transition-all"
              >
                Schedule a Meeting
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy Pillars */}
      <section className="py-20 bg-[var(--surface)]/65 border-y border-[var(--border)]">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: Compass,
                title: 'Our Philosophy',
                text: 'Functional, comfortable spaces that reflect the people living in them—never cookie-cutter templates.',
              },
              {
                icon: Users,
                title: 'In-House Team',
                text: 'Trusted craftsmen, supervisors, and cooperative vendors delivering disciplined site progress from day one.',
              },
              {
                icon: Award,
                title: 'Built Around Budget',
                text: 'Smart material selection and clear planning ensure high-craft interiors respectful of every family’s budget.',
              },
            ].map((pillar) => (
              <div
                key={pillar.title}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-8 space-y-4 shadow-[var(--shadow-card)]"
              >
                <pillar.icon className="w-6 h-6 text-[var(--accent-text)]" />
                <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                  {pillar.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-[1.75]">
                  {pillar.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Areas Served + Future Vision */}
      <section className="py-20 max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-4">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                Where We Work
              </span>
            </div>
            <h2 className="font-serif-display text-4xl font-medium text-[var(--text)]">
              Rooted in Surat, Growing Across Gujarat
            </h2>
            <p className="text-sm text-[var(--text-secondary)] leading-[1.75]">
              We serve the entire Surat metropolitan area and are preparing to bring our
              turnkey design process to families and businesses across Gujarat.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {BUSINESS.areas.map((area) => (
                <span
                  key={area}
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)] text-xs font-medium text-[var(--text)]"
                >
                  <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" />
                  {area}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-[var(--sage)] bg-[var(--sage)]/15 text-xs font-medium text-[var(--sage-text)]">
                Next: {BUSINESS.futureExpansion}
              </span>
            </div>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {WHY_CHOOSE_US.map((w) => (
              <div
                key={w.number}
                className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-2"
              >
                <span className="font-serif-display text-xl text-[var(--accent-text)]">
                  {w.number}
                </span>
                <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                  {w.title}
                </h3>
                <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{w.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
