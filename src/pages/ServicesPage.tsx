import React, { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Check, ArrowRight, MessageCircle } from 'lucide-react';
import { SERVICES, getWhatsAppHref } from '../data/siteData';

export const ServicesPage: React.FC = () => {
  const { hash } = useLocation();

  useEffect(() => {
    document.title = 'Services | Akruti Interior Designer — Residential, Commercial & Turnkey Surat';
    if (hash) {
      const target = document.querySelector(hash);
      if (target) {
        window.setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
      }
    }
  }, [hash]);

  return (
    <div className="pt-28 sm:pt-36 bg-[var(--bg)]">
      <section className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pb-14">
        <div className="max-w-3xl space-y-5">
          <div className="flex items-center gap-3">
            <span className="accent-rule" />
            <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
              Our Expertise
            </span>
          </div>
          <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.05] font-medium text-[var(--text)]">
            Interior &amp; Exterior Services Under One Roof
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.8]">
            From initial space planning and photorealistic 3D walkthroughs to complete
            turnkey installation by our in-house Surat team.
          </p>
        </div>
      </section>

      <div className="border-t border-[var(--border)]">
        {SERVICES.map((service, idx) => {
          const reversed = idx % 2 === 1;
          return (
            <section
              key={service.id}
              id={service.id}
              className={`py-20 sm:py-24 border-b border-[var(--border)] scroll-mt-24 ${
                reversed ? 'bg-[var(--surface)]/45' : 'bg-[var(--bg)]'
              }`}
            >
              <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-center">
                <div className={`lg:col-span-6 ${reversed ? 'lg:order-2' : ''}`}>
                  <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] relative photo-theme-overlay">
                    <img
                      src={service.image}
                      alt={`${service.title} — Akruti Interior Designer Surat`}
                      className="w-full h-full object-cover"
                      loading="lazy"
                    />
                  </div>
                </div>

                <div className={`lg:col-span-6 space-y-6 ${reversed ? 'lg:order-1' : ''}`}>
                  <span className="font-serif-display text-2xl text-[var(--accent-text)]">
                    0{idx + 1}
                  </span>
                  <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)] leading-[1.08]">
                    {service.title}
                  </h2>
                  <p className="text-[var(--text-secondary)] leading-[1.8] text-[0.98rem]">
                    {service.fullDesc}
                  </p>

                  <ul className="space-y-3 pt-1">
                    {service.highlights.map((h) => (
                      <li key={h} className="flex items-center gap-3 text-sm text-[var(--text)]">
                        <span className="w-5 h-5 rounded-full bg-[var(--sage)]/20 text-[var(--sage-text)] flex items-center justify-center shrink-0">
                          <Check className="w-3 h-3" />
                        </span>
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="pt-3 flex flex-wrap gap-3">
                    <Link
                      to="/contact"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
                    >
                      Get Estimate
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <a
                      href={getWhatsAppHref(
                        `Hello Akruti Interior Designer, I would like to inquire about ${service.title} in Surat.`
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--text)] transition-colors"
                    >
                      <MessageCircle className="w-4 h-4 text-[#25D366]" />
                      Ask on WhatsApp
                    </a>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </div>
  );
};
