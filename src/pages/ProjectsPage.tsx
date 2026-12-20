import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Maximize2 } from 'lucide-react';
import {
  GALLERY_PHOTOS,
  GALLERY_FILTER_TABS,
  PROJECTS,
  type GalleryCategory,
} from '../data/siteData';
import { TiltCard } from '../components/TiltCard';
import { Lightbox } from '../components/Lightbox';

export const ProjectsPage: React.FC = () => {
  const [filter, setFilter] = useState<'all' | GalleryCategory>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);

  useEffect(() => {
    document.title = 'Projects Gallery | Akruti Interior Designer, Surat';
  }, []);

  const visible =
    filter === 'all'
      ? GALLERY_PHOTOS
      : GALLERY_PHOTOS.filter((p) => p.category === filter);

  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-[var(--bg)] min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-8">
          <div className="max-w-2xl space-y-5">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                Portfolio Gallery
              </span>
            </div>
            <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.05] font-medium text-[var(--text)]">
              Curated Homes &amp; Workspaces
            </h1>
            <p className="text-base text-[var(--text-secondary)] leading-[1.78]">
              Browse every residential living space, modular kitchen, bedroom suite, office,
              and exterior elevation crafted by Akruti Interior Designer in Surat. Click any
              photo to view it full-screen.
            </p>
          </div>

          <div
            role="tablist"
            aria-label="Filter gallery photos by category"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {GALLERY_FILTER_TABS.map((tab) => {
              const active = filter === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => {
                    setFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`px-4 py-2 rounded-full text-xs font-medium tracking-[0.08em] whitespace-nowrap border transition-colors cursor-pointer ${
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

        {/* Live Photo Count */}
        <div className="flex items-center justify-between gap-4 pb-8 mb-8 border-b border-[var(--border)] text-xs sm:text-sm text-[var(--text-secondary)]">
          <p aria-live="polite">
            Showing <span className="font-semibold text-[var(--text)]">{visible.length}</span> of{' '}
            <span className="font-semibold text-[var(--text)]">{GALLERY_PHOTOS.length}</span>{' '}
            photos
          </p>
          <span className="hidden sm:inline text-xs uppercase tracking-[0.16em]">
            Click any image for full-screen view
          </span>
        </div>

        {/* Full Masonry Gallery with Lightbox */}
        {visible.length === 0 ? (
          <div className="py-16 text-center rounded-xl border border-[var(--border)] bg-[var(--surface)]/50 space-y-3">
            <p className="font-serif-display text-2xl text-[var(--text)]">
              No photos in this category yet
            </p>
            <button
              type="button"
              onClick={() => setFilter('all')}
              className="px-5 py-2.5 rounded-lg border border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--accent-text)] cursor-pointer"
            >
              Show All Photos
            </button>
          </div>
        ) : (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {visible.map((photo, idx) => {
              const catLabel =
                GALLERY_FILTER_TABS.find((t) => t.id === photo.category)?.label || 'Interior';
              return (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  aria-label={`Open ${photo.title}, ${photo.area} in full-screen lightbox`}
                  className="block w-full text-left break-inside-avoid group cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--accent)] rounded-xl"
                  data-cursor="expand"
                >
                  <TiltCard
                    maxTilt={4}
                    className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden shadow-[var(--shadow-card)]"
                  >
                    <div
                      className={`relative overflow-hidden photo-theme-overlay ${
                        photo.tall ? 'aspect-[4/4.5]' : 'aspect-[4/3]'
                      }`}
                    >
                      <img
                        src={photo.thumb}
                        alt={photo.alt}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
                      />
                      {/* Always visible on touch devices; hover overlay on desktop */}
                      <div className="absolute inset-0 bg-gradient-to-t from-black/78 via-black/22 to-transparent opacity-100 [@media(hover:hover)]:opacity-0 [@media(hover:hover)]:group-hover:opacity-100 [@media(hover:hover)]:group-focus-visible:opacity-100 motion-safe:transition-opacity motion-safe:duration-350 flex flex-col justify-end p-5 sm:p-6">
                        <span className="text-[0.68rem] uppercase tracking-[0.2em] text-[#E6C48C] font-semibold">
                          {catLabel}
                        </span>
                        <h2 className="font-serif-display text-2xl text-white font-medium mt-0.5 leading-snug">
                          {photo.title}
                        </h2>
                        <p className="text-xs text-white/85 mt-0.5 flex items-center justify-between">
                          <span>{photo.area}</span>
                          <Maximize2 className="w-3.5 h-3.5 text-[#E6C48C]" />
                        </p>
                      </div>
                    </div>
                  </TiltCard>
                </button>
              );
            })}
          </div>
        )}

        {/* Featured Project Case Studies */}
        <section className="mt-24 pt-16 border-t border-[var(--border)]">
          <div className="max-w-2xl mb-10 space-y-3">
            <div className="flex items-center gap-3">
              <span className="accent-rule" />
              <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                Case Studies
              </span>
            </div>
            <h2 className="font-serif-display text-3xl sm:text-4xl font-medium text-[var(--text)]">
              Explore Individual Project Stories
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {PROJECTS.map((project) => (
              <Link
                key={project.slug}
                to={`/projects/${project.slug}`}
                className="group rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 flex flex-col justify-between gap-4 hover:border-[var(--accent)] transition-colors shadow-[var(--shadow-card)]"
              >
                <div className="space-y-1.5">
                  <p className="text-[0.68rem] uppercase tracking-[0.18em] text-[var(--sage-text)] font-semibold">
                    {project.category} · {project.year}
                  </p>
                  <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                    {project.title}
                  </h3>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {project.area} · {project.size}
                  </p>
                </div>
                <span className="inline-flex items-center justify-between text-xs font-semibold uppercase tracking-[0.14em] text-[var(--accent-text)] pt-3 border-t border-[var(--border)]/60">
                  Read Case Study
                  <ArrowUpRight className="w-4 h-4" />
                </span>
              </Link>
            ))}
          </div>
        </section>
      </div>

      <Lightbox
        items={visible}
        index={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onChangeIndex={setLightboxIndex}
      />
    </div>
  );
};
