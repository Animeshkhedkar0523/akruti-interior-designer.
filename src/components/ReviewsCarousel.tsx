import React, { useState } from 'react';
import { ChevronLeft, ChevronRight, Star, ArrowUpRight, Quote } from 'lucide-react';
import { BUSINESS, REVIEWS } from '../data/siteData';

export const ReviewsCarousel: React.FC = () => {
  const [index, setIndex] = useState(0);

  const prev = () => setIndex((i) => (i - 1 + REVIEWS.length) % REVIEWS.length);
  const next = () => setIndex((i) => (i + 1) % REVIEWS.length);

  // Show 3 cards on desktop, cycling smoothly
  const visible = [0, 1, 2].map((offset) => REVIEWS[(index + offset) % REVIEWS.length]);

  return (
    <section
      id="reviews"
      className="py-20 sm:py-28 bg-[var(--surface)]/65 border-y border-[var(--border)] scroll-mt-20"
    >
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-14">
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                Client Voices
              </span>
            </div>
            <h2 className="font-serif-display text-4xl sm:text-5xl font-medium tracking-tight text-[var(--text)]">
              Loved by Families in Surat
            </h2>
            <p className="text-sm text-[var(--text-secondary)] flex items-center gap-2">
              <span className="inline-flex items-center gap-0.5 text-[var(--accent-text)]">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-current" />
                ))}
              </span>
              <span className="font-semibold text-[var(--text)]">{BUSINESS.rating}</span>
              <span>based on {BUSINESS.reviewCount} verified Google reviews</span>
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={prev}
              aria-label="Previous review"
              className="w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] flex items-center justify-center text-[var(--text)] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label="Next review"
              className="w-11 h-11 rounded-full border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] flex items-center justify-center text-[var(--text)] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {visible.map((review, i) => (
            <article
              key={`${review.author}-${i}`}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-7 sm:p-8 flex flex-col justify-between shadow-[var(--shadow-card)] transition-all duration-300"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-0.5 text-[var(--accent)]">
                    {[...Array(review.rating)].map((_, starIdx) => (
                      <Star key={starIdx} className="w-4 h-4 fill-current" />
                    ))}
                  </div>
                  <Quote className="w-6 h-6 text-[var(--border)]" />
                </div>
                <p className="text-[var(--text)] text-[0.95rem] leading-[1.75] font-normal">
                  “{review.text}”
                </p>
              </div>
              <div className="pt-6 mt-6 border-t border-[var(--border)]/70">
                <p className="font-serif-display text-xl font-semibold text-[var(--text)]">
                  {review.author}
                </p>
                <p className="text-xs text-[var(--text-secondary)] mt-0.5 tracking-wide">
                  {review.badge || 'Google Review'}
                </p>
              </div>
            </article>
          ))}
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            {REVIEWS.map((r, dotIdx) => (
              <button
                key={r.author}
                type="button"
                aria-label={`Show review by ${r.author}`}
                onClick={() => setIndex(dotIdx)}
                className={`h-1.5 rounded-full transition-all duration-300 cursor-pointer ${
                  dotIdx === index
                    ? 'w-8 bg-[var(--accent)]'
                    : 'w-2 bg-[var(--border)] hover:bg-[var(--accent)]/60'
                }`}
              />
            ))}
          </div>

          <a
            href={BUSINESS.mapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] hover:text-[var(--accent-text)] transition-colors"
          >
            Read all reviews on Google
            <ArrowUpRight className="w-4 h-4" />
          </a>
        </div>
      </div>
    </section>
  );
};
