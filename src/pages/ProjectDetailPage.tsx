import React, { useEffect } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, MapPin, Ruler, Calendar, Layers } from 'lucide-react';
import { PROJECTS, getWhatsAppHref } from '../data/siteData';

export const ProjectDetailPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const project = PROJECTS.find((p) => p.slug === slug) || PROJECTS[0];
  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  useEffect(() => {
    document.title = `${project.title}, ${project.area} | Akruti Interior Designer`;
  }, [project]);

  return (
    <div className="pt-28 sm:pt-36 pb-24 bg-[var(--bg)]">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 lg:px-10">
        <Link
          to="/projects"
          className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.16em] text-[var(--text-secondary)] hover:text-[var(--accent-text)] transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Projects
        </Link>

        {/* Header */}
        <div className="space-y-5 mb-10">
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-text)] font-semibold">
            {project.category} · {project.typology}
          </p>
          <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.04] font-medium text-[var(--text)]">
            {project.title}
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] max-w-2xl leading-[1.78]">
            {project.summary}
          </p>
        </div>

        {/* Hero Project Image */}
        <div className="aspect-[16/10] rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] relative photo-theme-overlay mb-12">
          <img
            src={project.image}
            alt={`${project.title} in ${project.area}`}
            className="w-full h-full object-cover"
          />
        </div>

        {/* Project Meta Strip */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 p-7 rounded-xl border border-[var(--border)] bg-[var(--surface)]/70 mb-14">
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <MapPin className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Location
            </p>
            <p className="font-serif-display text-xl text-[var(--text)]">{project.area}</p>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <Ruler className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Area
            </p>
            <p className="font-serif-display text-xl text-[var(--text)]">{project.size}</p>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <Calendar className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Year
            </p>
            <p className="font-serif-display text-xl text-[var(--text)]">{project.year}</p>
          </div>
          <div className="space-y-1">
            <p className="flex items-center gap-1.5 text-[0.7rem] uppercase tracking-[0.16em] text-[var(--text-secondary)]">
              <Layers className="w-3.5 h-3.5 text-[var(--accent-text)]" />
              Scope
            </p>
            <p className="font-serif-display text-xl text-[var(--text)]">{project.typology}</p>
          </div>
        </div>

        {/* Narrative & Materials */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 pb-16 border-b border-[var(--border)]">
          <div className="lg:col-span-7 space-y-8">
            <div className="space-y-3">
              <h2 className="font-serif-display text-3xl font-medium text-[var(--text)]">
                The Brief &amp; Challenge
              </h2>
              <p className="text-[var(--text-secondary)] leading-[1.82]">{project.challenge}</p>
            </div>
            <div className="space-y-3">
              <h2 className="font-serif-display text-3xl font-medium text-[var(--text)]">
                Our Design Approach
              </h2>
              <p className="text-[var(--text-secondary)] leading-[1.82]">{project.solution}</p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-8">
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-7 space-y-4">
              <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                Material Palette
              </h3>
              <div className="flex flex-wrap gap-2">
                {project.materials.map((m) => (
                  <span
                    key={m}
                    className="px-3.5 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text)]"
                  >
                    {m}
                  </span>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-7 space-y-4">
              <h3 className="font-serif-display text-2xl font-medium text-[var(--text)]">
                Deliverables
              </h3>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
                {project.deliverables.map((d) => (
                  <li key={d} className="flex items-center gap-2.5">
                    <Check className="w-4 h-4 text-[var(--accent-text)]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <a
              href={getWhatsAppHref(
                `Hello Akruti Interior Designer, I loved your "${project.title} (${project.area})" project and would like a similar consultation.`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-4 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] transition-colors"
            >
              Inquire About a Similar Space
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>
        </div>

        {/* Next Project */}
        <div className="pt-12 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <span className="text-xs uppercase tracking-[0.22em] text-[var(--text-secondary)]">
            Next Project
          </span>
          <Link
            to={`/projects/${nextProject.slug}`}
            className="group inline-flex items-center gap-3 font-serif-display text-3xl sm:text-4xl text-[var(--text)] hover:text-[var(--accent-text)] transition-colors"
          >
            <span>
              {nextProject.title} — {nextProject.area}
            </span>
            <ArrowRight className="w-6 h-6 transition-transform group-hover:translate-x-1" />
          </Link>
        </div>
      </div>
    </div>
  );
};
