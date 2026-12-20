import React, { useState } from 'react';
import {
  Trash2,
  Download,
  Phone,
  MessageCircle,
  Mail,
  RotateCcw,
  AlertTriangle,
  CheckCircle2,
  Shield,
} from 'lucide-react';
import { useCms, type AdminRole, type LeadRow } from '../cmsStore';
import { contrastRatio, passesWCAGAA } from '../contrast';
import { DEFAULT_SNAPSHOT } from '../../content/defaults';

export const MediaLibraryView: React.FC = () => {
  const { media, deleteMedia, getMediaUsages, notify } = useCms();
  const [search, setSearch] = useState('');
  const filtered = media.filter(
    (m) =>
      m.path.toLowerCase().includes(search.toLowerCase()) ||
      m.alt.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
            Media Library ({media.length})
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Deletion is automatically blocked for any file currently referenced on the site.
          </p>
        </div>
        <input
          type="search"
          placeholder="Search files or alt text…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-4 py-2 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)] text-sm w-64"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filtered.map((item) => {
          const usages = getMediaUsages(item.path);
          return (
            <div
              key={item.id}
              className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden flex flex-col"
            >
              <div className="aspect-[4/3] bg-[var(--surface)]">
                {item.kind === 'image' ? (
                  <img
                    src={item.thumbPath || item.path}
                    alt={item.alt}
                    loading="lazy"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs uppercase text-[var(--text-secondary)]">
                    {item.kind}
                  </div>
                )}
              </div>
              <div className="p-3 space-y-2 text-xs flex-1 flex flex-col justify-between">
                <div>
                  <p className="font-mono text-[0.68rem] text-[var(--text)] truncate">
                    {item.path}
                  </p>
                  <p className="text-[var(--text-secondary)] mt-0.5">
                    {usages.length > 0 ? `Used in: ${usages.join(', ')}` : 'Unused'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const res = deleteMedia(item.id);
                    if (!res.ok) notify('error', res.reason || 'Blocked');
                    else notify('success', 'Deleted unused asset.');
                  }}
                  className="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded border border-[var(--border)] hover:border-red-500 hover:text-red-500 text-xs cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Delete
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export const LeadsView: React.FC = () => {
  const { leads, updateLead, notify } = useCms();
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<LeadRow | null>(leads[0] || null);

  const visible =
    statusFilter === 'all' ? leads : leads.filter((l) => l.status === statusFilter);

  const exportCsv = () => {
    const header = 'Name,Phone,Email,Property,Budget,Status,Message,Created\n';
    const rows = leads
      .map(
        (l) =>
          `"${l.name}","${l.phone}","${l.email}","${l.propertyType}","${l.budget}","${l.status}","${l.message.replace(/"/g, '""')}","${l.createdAt}"`
      )
      .join('\n');
    const blob = new Blob([header + rows], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'akruti-leads.csv';
    a.click();
    URL.revokeObjectURL(url);
    notify('success', 'Exported leads to CSV.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Leads Inbox ({leads.length})
        </h1>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'new', 'contacted', 'site_visit', 'quoted', 'won', 'lost'].map((s) => (
          <button
            key={s}
            type="button"
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs uppercase border cursor-pointer ${
              statusFilter === s
                ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                : 'border-[var(--border)] text-[var(--text-secondary)]'
            }`}
          >
            {s.replace('_', ' ')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden divide-y divide-[var(--border)]/60">
          {visible.map((lead) => (
            <button
              key={lead.id}
              type="button"
              onClick={() => setSelected(lead)}
              className={`w-full text-left p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-[var(--surface)]/50 ${
                selected?.id === lead.id ? 'bg-[var(--accent)]/10' : ''
              }`}
            >
              <div>
                <p className="font-medium text-[var(--text)]">{lead.name}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {lead.propertyType} · {lead.budget} · {lead.phone}
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[0.65rem] uppercase font-semibold bg-[var(--surface)] text-[var(--accent-text)]">
                {lead.status.replace('_', ' ')}
              </span>
            </button>
          ))}
        </div>

        <div className="lg:col-span-5">
          {selected && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
              <h2 className="font-serif-display text-3xl text-[var(--text)]">{selected.name}</h2>
              <p className="text-sm text-[var(--text-secondary)]">{selected.message}</p>
              <div className="flex flex-wrap gap-2">
                <a
                  href={`tel:${selected.phone}`}
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-medium"
                >
                  <Phone className="w-3.5 h-3.5" /> Call
                </a>
                <a
                  href={`https://wa.me/${selected.phone.replace(/\D/g, '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-[#25D366] text-white text-xs font-medium"
                >
                  <MessageCircle className="w-3.5 h-3.5" /> WhatsApp
                </a>
                {selected.email && (
                  <a
                    href={`mailto:${selected.email}`}
                    className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[var(--border)] text-xs font-medium"
                  >
                    <Mail className="w-3.5 h-3.5" /> Email
                  </a>
                )}
              </div>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Status
                </span>
                <select
                  value={selected.status}
                  onChange={(e) => {
                    const next = e.target.value as LeadRow['status'];
                    updateLead(selected.id, { status: next });
                    setSelected({ ...selected, status: next });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                >
                  {['new', 'contacted', 'site_visit', 'quoted', 'won', 'lost'].map((s) => (
                    <option key={s} value={s}>
                      {s.replace('_', ' ')}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Private Notes
                </span>
                <textarea
                  rows={3}
                  value={selected.notes}
                  onChange={(e) => {
                    updateLead(selected.id, { notes: e.target.value });
                    setSelected({ ...selected, notes: e.target.value });
                  }}
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </label>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const BusinessView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  const b = draft.business;
  const setField = (key: keyof typeof b, val: unknown) =>
    updateDraft((prev) => ({ ...prev, business: { ...prev.business, [key]: val } }));

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Business Information
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Changes here automatically feed Contact, CTA Banner, WhatsApp button, Footer, and JSON-LD schema.
        </p>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
        {(
          [
            ['name', 'Business Name'],
            ['founder', 'Founder & Principal Designer'],
            ['phone', 'Phone Number'],
            ['whatsappNumber', 'WhatsApp Digits (e.g. 919876543210)'],
            ['email', 'Email Address'],
            ['hours', 'Working Hours'],
            ['address', 'Full Studio Address'],
            ['instagram', 'Instagram URL'],
            ['facebook', 'Facebook URL'],
            ['formspreeEndpoint', 'Formspree Endpoint (optional)'],
            ['projectsCount', 'Projects Count (confirm exact)'],
            ['rating', 'Google Rating (must match GBP)'],
          ] as const
        ).map(([key, label]) => (
          <label key={key} className="space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              {label}
            </span>
            <input
              type="text"
              value={String(b[key] ?? '')}
              onChange={(e) => setField(key, e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </label>
        ))}
      </div>
    </div>
  );
};

export const NavFooterView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
        Navigation &amp; Footer
      </h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">Header CTA</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <input
            type="text"
            value={draft.navigation.ctaLabel}
            onChange={(e) =>
              updateDraft((prev) => ({
                ...prev,
                navigation: { ...prev.navigation, ctaLabel: e.target.value },
              }))
            }
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
          <input
            type="text"
            value={draft.navigation.ctaTo}
            onChange={(e) =>
              updateDraft((prev) => ({
                ...prev,
                navigation: { ...prev.navigation, ctaTo: e.target.value },
              }))
            }
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm font-mono"
          />
        </div>
      </div>

      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">Footer Copy</h2>
        <textarea
          rows={2}
          value={draft.footer.shortLine}
          onChange={(e) =>
            updateDraft((prev) => ({
              ...prev,
              footer: { ...prev.footer, shortLine: e.target.value },
            }))
          }
          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
        />
        <input
          type="text"
          value={draft.footer.copyright}
          onChange={(e) =>
            updateDraft((prev) => ({
              ...prev,
              footer: { ...prev.footer, copyright: e.target.value },
            }))
          }
          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
        />
      </div>
    </div>
  );
};

export const SeoView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  const seo = draft.business.seo || {
    title: '',
    description: '',
    keywords: '',
    ogImage: '',
    canonical: '',
    noindex: false,
  };
  const setSeo = (k: keyof typeof seo, v: unknown) =>
    updateDraft((prev) => ({
      ...prev,
      business: { ...prev.business, seo: { ...seo, [k]: v } },
    }));

  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
        Global SEO &amp; Search Preview
      </h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            Title ({seo.title.length}/60)
          </span>
          <input
            type="text"
            value={seo.title}
            onChange={(e) => setSeo('title', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            Meta Description ({seo.description.length}/160)
          </span>
          <textarea
            rows={3}
            value={seo.description}
            onChange={(e) => setSeo('description', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </label>
        <label className="block space-y-1">
          <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
            Keywords
          </span>
          <input
            type="text"
            value={seo.keywords}
            onChange={(e) => setSeo('keywords', e.target.value)}
            className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </label>

        {/* Live Google SERP Preview */}
        <div className="mt-6 p-5 rounded-xl border border-[var(--border)] bg-white text-left space-y-1">
          <p className="text-xs text-[#202124]">https://akrutiinteriordesigner.com</p>
          <p className="text-lg text-[#1a0dab] font-medium leading-snug">{seo.title}</p>
          <p className="text-sm text-[#4d5156] leading-snug">{seo.description}</p>
        </div>
      </div>
    </div>
  );
};

export const DesignThemeView: React.FC = () => {
  const { draft, updateDraft, notify, user } = useCms();
  const theme = draft.business.theme || DEFAULT_SNAPSHOT.business.theme!;

  const setTok = (k: keyof typeof theme, v: string | number) =>
    updateDraft((prev) => ({
      ...prev,
      business: { ...prev.business, theme: { ...theme, [k]: v } },
    }));

  const dayRatio = contrastRatio(theme.dayText, theme.dayBg);
  const darkRatio = contrastRatio(theme.darkText, theme.darkBg);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
            Design &amp; Theme Tokens
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            {user?.role === 'owner'
              ? 'Live WCAG AA contrast checking ensures both Day and Dark themes remain readable.'
              : 'Read-only preview — Owner role required to modify global theme tokens.'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            updateDraft((prev) => ({
              ...prev,
              business: { ...prev.business, theme: DEFAULT_SNAPSHOT.business.theme },
            }));
            notify('info', 'Reset to original Akruti theme tokens.');
          }}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border border-[var(--border)] text-xs font-semibold cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Original Theme
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl">Day Theme</h2>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                passesWCAGAA(dayRatio) ? 'text-[var(--sage-text)]' : 'text-red-500'
              }`}
            >
              {passesWCAGAA(dayRatio) ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              {dayRatio}:1 WCAG AA
            </span>
          </div>
          {(
            [
              ['dayBg', 'Background'],
              ['daySurface', 'Surface'],
              ['dayText', 'Primary Text'],
              ['dayAccent', 'Accent Brass'],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center justify-between text-sm">
              <span>{label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme[k]}
                  onChange={(e) => setTok(k, e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <span className="font-mono text-xs">{theme[k]}</span>
              </div>
            </label>
          ))}
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-serif-display text-2xl">Dark Theme</h2>
            <span
              className={`inline-flex items-center gap-1 text-xs font-semibold ${
                passesWCAGAA(darkRatio) ? 'text-[var(--sage-text)]' : 'text-red-500'
              }`}
            >
              {passesWCAGAA(darkRatio) ? (
                <CheckCircle2 className="w-4 h-4" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              {darkRatio}:1 WCAG AA
            </span>
          </div>
          {(
            [
              ['darkBg', 'Background'],
              ['darkSurface', 'Surface'],
              ['darkText', 'Primary Text'],
              ['darkAccent', 'Accent Gold'],
            ] as const
          ).map(([k, label]) => (
            <label key={k} className="flex items-center justify-between text-sm">
              <span>{label}</span>
              <div className="flex items-center gap-2">
                <input
                  type="color"
                  value={theme[k]}
                  onChange={(e) => setTok(k, e.target.value)}
                  className="w-8 h-8 rounded cursor-pointer"
                />
                <span className="font-mono text-xs">{theme[k]}</span>
              </div>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
};

export const UsersView: React.FC = () => {
  const { usersList, setUsersList, user, notify } = useCms();
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<AdminRole>('editor');

  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
        Users &amp; Roles
      </h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] divide-y divide-[var(--border)]/60">
        {usersList.map((u) => (
          <div key={u.id} className="p-4 flex items-center justify-between gap-4">
            <div>
              <p className="font-medium text-[var(--text)]">{u.name}</p>
              <p className="text-xs text-[var(--text-secondary)]">{u.email}</p>
            </div>
            <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full border border-[var(--border)] text-xs uppercase font-semibold">
              <Shield className="w-3 h-3 text-[var(--accent-text)]" />
              {u.role}
            </span>
          </div>
        ))}
      </div>
      {user?.role === 'owner' && (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setUsersList((prev) => [
              ...prev,
              { id: `u-${Date.now()}`, email, name: email.split('@')[0], role },
            ]);
            setEmail('');
            notify('success', 'Invited team member.');
          }}
          className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 flex flex-wrap gap-3"
        >
          <input
            required
            type="email"
            placeholder="team@akrutiinteriordesigner.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="flex-1 min-w-[200px] px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
          <select
            value={role}
            onChange={(e) => setRole(e.target.value as AdminRole)}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          >
            <option value="editor">Editor (drafts only)</option>
            <option value="admin">Admin (publish + leads)</option>
            <option value="owner">Owner (full access)</option>
          </select>
          <button
            type="submit"
            className="px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            Invite
          </button>
        </form>
      )}
    </div>
  );
};

export const HistoryView: React.FC = () => {
  const { versions, restoreVersion, exportSnapshotJson } = useCms();
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Version History &amp; Restore
        </h1>
        <button
          type="button"
          onClick={exportSnapshotJson}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Draft JSON
        </button>
      </div>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] divide-y divide-[var(--border)]/60">
        {versions.map((v) => (
          <div key={v.id} className="p-4 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="font-medium text-[var(--text)]">{v.label}</p>
              <p className="text-xs text-[var(--text-secondary)]">
                {v.action.toUpperCase()} · {v.author} ·{' '}
                {new Date(v.createdAt).toLocaleString('en-IN')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => restoreVersion(v.id)}
              className="px-3.5 py-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold cursor-pointer"
            >
              Restore to Draft
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export const SettingsView: React.FC = () => {
  const { supabaseReady, exportSnapshotJson } = useCms();
  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
        CMS Settings
      </h1>
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-3 text-sm">
        <p>
          <strong>Supabase Connection:</strong>{' '}
          <span className={supabaseReady ? 'text-[var(--sage-text)]' : 'text-[var(--accent-text)]'}>
            {supabaseReady ? 'Connected' : 'Not configured (Local Studio Mode)'}
          </span>
        </p>
        <p className="text-[var(--text-secondary)]">
          To connect live cloud auth, Storage, leads inbox, and automated deploys, follow{' '}
          <code>SETUP.md</code> and add <code>VITE_SUPABASE_URL</code> +{' '}
          <code>VITE_SUPABASE_ANON_KEY</code> to <code>.env</code>.
        </p>
        <button
          type="button"
          onClick={exportSnapshotJson}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Download content.generated.json
        </button>
      </div>
    </div>
  );
};
