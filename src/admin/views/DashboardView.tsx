import React from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Inbox,
  Clock,
  HardDrive,
  ArrowRight,
  FileEdit,
} from 'lucide-react';
import { useCms } from '../cmsStore';

interface DashboardViewProps {
  onNavigate: (tab: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { draft, published, differsFromLive, leads, media, auditLog } = useCms();

  const b = draft.business;
  const newLeads = leads.filter((l) => l.status === 'new').length;
  const totalBytes = media.reduce((sum, m) => sum + (m.size || 0), 0);
  const totalMb = (totalBytes / (1024 * 1024)).toFixed(2);

  const missingAlt = draft.gallery.filter((g) => !g.alt || g.alt.trim().length < 5);
  const hasRealKitchen = draft.gallery.some((g) => g.category === 'kitchen' && g.isRealPhoto);
  const hasRealExterior = draft.gallery.some((g) => g.category === 'exterior' && g.isRealPhoto);
  const hasConceptBA = draft.beforeAfter.some((p) => !p.isRealPair);

  const healthItems = [
    {
      ok: !b.phone.includes('[ADD'),
      label: 'Phone number filled',
      fix: 'business',
    },
    {
      ok: Boolean(b.whatsappNumber),
      label: 'WhatsApp number (digits only) configured',
      fix: 'business',
    },
    {
      ok: !b.email.includes('[ADD'),
      label: 'Email address filled',
      fix: 'business',
    },
    {
      ok: !b.address.includes('[ADD'),
      label: 'Full studio address filled',
      fix: 'business',
    },
    {
      ok: !b.hours.includes('[ADD'),
      label: 'Working hours filled',
      fix: 'business',
    },
    {
      ok: !b.instagram.includes('[ADD') && !b.facebook.includes('[ADD'),
      label: 'Instagram & Facebook links added',
      fix: 'business',
    },
    {
      ok: missingAlt.length === 0,
      label:
        missingAlt.length === 0
          ? 'All gallery photos have alt text'
          : `${missingAlt.length} photo(s) missing alt text`,
      fix: 'gallery',
    },
    {
      ok: hasRealKitchen,
      label: hasRealKitchen
        ? 'Real modular kitchen photo uploaded'
        : 'No real kitchen photo yet (using fallback)',
      fix: 'gallery',
    },
    {
      ok: hasRealExterior,
      label: hasRealExterior
        ? 'Real exterior elevation photo uploaded'
        : 'No real exterior photo yet (using fallback)',
      fix: 'gallery',
    },
    {
      ok: !hasConceptBA,
      label: hasConceptBA
        ? 'Before/After sliders still use concept placeholders'
        : 'Real Before/After construction pairs active',
      fix: 'before-after',
    },
    {
      ok: !draft.heroFilm.day.endsWith('.mp4') ? false : true,
      label: 'Supply akruti-day.mp4 & akruti-night.mp4 in Hero Film Editor',
      fix: 'hero',
      warn: true,
    },
    {
      ok: (b.seo?.title?.length ?? 0) > 0 && (b.seo?.title?.length ?? 0) <= 68,
      label: 'Global SEO title length healthy',
      fix: 'seo',
    },
  ];

  const leadsByStatus = ['new', 'contacted', 'site_visit', 'quoted', 'won', 'lost'].map(
    (s) => ({
      status: s,
      count: leads.filter((l) => l.status === s).length,
    })
  );

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Studio Dashboard
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Manage every page, photo, review, hero film, and consultation lead for Akruti Interior Designer.
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('leads')}
          className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-3">
            <span>New Leads</span>
            <Inbox className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="font-serif-display text-4xl font-semibold text-[var(--text)]">
            {newLeads}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{leads.length} total inquiries</p>
        </button>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5">
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-3">
            <span>Last Published</span>
            <Clock className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="font-serif-display text-2xl font-semibold text-[var(--text)] leading-tight">
            {new Date(published.publishedAt).toLocaleDateString('en-IN', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            })}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1 truncate">
            by {published.publishedBy}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('pages')}
          className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-3">
            <span>Draft Status</span>
            <FileEdit className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="font-serif-display text-2xl font-semibold text-[var(--text)]">
            {differsFromLive ? 'Unpublished Changes' : 'In Sync'}
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            {draft.pages.length} pages · {draft.gallery.length} photos
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('media')}
          className="text-left rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 hover:border-[var(--accent)] transition-colors cursor-pointer"
        >
          <div className="flex items-center justify-between text-[var(--text-secondary)] text-xs uppercase tracking-wider mb-3">
            <span>Media Storage</span>
            <HardDrive className="w-4 h-4 text-[var(--accent-text)]" />
          </div>
          <p className="font-serif-display text-4xl font-semibold text-[var(--text)]">
            {totalMb} <span className="text-lg font-sans text-[var(--text-secondary)]">MB</span>
          </p>
          <p className="text-xs text-[var(--text-secondary)] mt-1">{media.length} assets indexed</p>
        </button>
      </div>

      {/* Leads Funnel */}
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6">
        <h2 className="font-serif-display text-2xl font-medium text-[var(--text)] mb-4">
          Leads by Status
        </h2>
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
          {leadsByStatus.map((item) => (
            <div
              key={item.status}
              className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-center"
            >
              <p className="font-serif-display text-2xl font-semibold text-[var(--accent-text)]">
                {item.count}
              </p>
              <p className="text-[0.68rem] uppercase tracking-wider text-[var(--text-secondary)] mt-0.5">
                {item.status.replace('_', ' ')}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Site Health Checklist */}
        <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl font-medium text-[var(--text)]">
              Site Health Checklist
            </h2>
            <span className="text-xs text-[var(--text-secondary)]">
              {healthItems.filter((h) => h.ok && !h.warn).length} / {healthItems.length} complete
            </span>
          </div>
          <ul className="divide-y divide-[var(--border)]/60">
            {healthItems.map((item) => (
              <li
                key={item.label}
                className="py-3 flex items-center justify-between gap-3 text-sm"
              >
                <span className="flex items-center gap-2.5">
                  {item.ok && !item.warn ? (
                    <CheckCircle2 className="w-4 h-4 text-[var(--sage-text)] shrink-0" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                  )}
                  <span
                    className={
                      item.ok && !item.warn ? 'text-[var(--text-secondary)]' : 'text-[var(--text)]'
                    }
                  >
                    {item.label}
                  </span>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate(item.fix)}
                  className="text-xs font-semibold uppercase tracking-wider text-[var(--accent-text)] hover:underline inline-flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  Open
                  <ArrowRight className="w-3 h-3" />
                </button>
              </li>
            ))}
          </ul>
        </div>

        {/* Recent Activity */}
        <div className="lg:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
          <h2 className="font-serif-display text-2xl font-medium text-[var(--text)]">
            Recent Activity
          </h2>
          <ul className="space-y-3 text-xs">
            {auditLog.slice(0, 10).map((entry) => (
              <li
                key={entry.id}
                className="pb-3 border-b border-[var(--border)]/60 last:border-0 space-y-0.5"
              >
                <p className="text-[var(--text)] font-medium">{entry.summary}</p>
                <p className="text-[var(--text-secondary)]">
                  {entry.actor} · {entry.action} ·{' '}
                  {new Date(entry.createdAt).toLocaleTimeString('en-IN', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </div>
  );
};
