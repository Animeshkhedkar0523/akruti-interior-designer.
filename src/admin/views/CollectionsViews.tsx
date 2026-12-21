import React, { useState } from 'react';
import imageCompression from 'browser-image-compression';
import {
  Lock,
  Plus,
  Trash2,
  Upload,
  Star,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
} from 'lucide-react';
import { useCms } from '../cmsStore';
import { BeforeAfterSlider } from '../../components/BeforeAfterSlider';
import { ImagePickerField } from '../components/ImagePickerField';
import type { GalleryRecord, ReviewRecord } from '../../content/schema';

export const GalleryView: React.FC = () => {
  const { draft, updateDraft, addMedia, notify } = useCms();
  const [catFilter, setCatFilter] = useState('all');
  const [uploading, setUploading] = useState(false);

  const featuredCount = draft.gallery.filter((g) => g.featuredOnHome).length;

  const handleBulkUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);
    try {
      const added: GalleryRecord[] = [];
      for (const file of Array.from(files)) {
        if (file.size > 15 * 1024 * 1024) {
          notify('error', `${file.name} exceeds 15 MB limit.`);
          continue;
        }
        const fullBlob = await imageCompression(file, {
          maxWidthOrHeight: 1600,
          initialQuality: 0.8,
          fileType: 'image/webp',
          useWebWorker: true,
        });
        const thumbBlob = await imageCompression(file, {
          maxWidthOrHeight: 600,
          initialQuality: 0.78,
          fileType: 'image/webp',
          useWebWorker: true,
        });
        const fullUrl = URL.createObjectURL(fullBlob);
        const thumbUrl = URL.createObjectURL(thumbBlob);
        const cleanTitle = file.name.replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ');
        const id = `upload-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`;
        added.push({
          id,
          src: fullUrl,
          thumb: thumbUrl,
          category: 'living',
          title: cleanTitle,
          area: 'Surat',
          alt: `${cleanTitle} — Akruti Interior Designer Surat`,
          isRealPhoto: true,
          featuredOnHome: false,
        });
        addMedia({
          id: `m-${id}`,
          path: fullUrl,
          thumbPath: thumbUrl,
          kind: 'image',
          mime: 'image/webp',
          size: fullBlob.size,
          alt: `${cleanTitle} — Akruti Interior Designer Surat`,
          tags: ['upload', 'webp'],
          createdAt: new Date().toISOString(),
        });
      }
      if (added.length > 0) {
        updateDraft((prev) => ({ ...prev, gallery: [...added, ...prev.gallery] }));
        notify('success', `Compressed & added ${added.length} WebP photo(s) + 600px thumbs.`);
      }
    } finally {
      setUploading(false);
    }
  };

  const toggleFeatured = (id: string, next: boolean) => {
    if (next && featuredCount >= 9) {
      notify('error', 'Maximum 9 photos can be featured on the homepage.');
      return;
    }
    updateDraft((prev) => ({
      ...prev,
      gallery: prev.gallery.map((g) => (g.id === id ? { ...g, featuredOnHome: next } : g)),
    }));
  };

  const visible =
    catFilter === 'all'
      ? draft.gallery
      : catFilter === 'placeholder'
      ? draft.gallery.filter((g) => !g.isRealPhoto)
      : draft.gallery.filter((g) => g.category === catFilter);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
            Gallery Photos ({draft.gallery.length})
          </h1>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Featured on homepage: <strong>{featuredCount} / 9</strong> · Real Google photos first.
          </p>
        </div>

        <label className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer">
          <Upload className="w-4 h-4" />
          {uploading ? 'Compressing WebP…' : 'Bulk Upload Photos'}
          <input
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp,image/heic"
            className="hidden"
            onChange={(e) => handleBulkUpload(e.target.files)}
          />
        </label>
      </div>

      <div className="flex flex-wrap gap-2">
        {['all', 'living', 'bedroom', 'kitchen', 'office', 'exterior', 'other', 'placeholder'].map(
          (c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCatFilter(c)}
              className={`px-3.5 py-1.5 rounded-full text-xs uppercase tracking-wider border cursor-pointer ${
                catFilter === c
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'border-[var(--border)] text-[var(--text-secondary)]'
              }`}
            >
              {c}
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
        {visible.map((photo) => (
          <div
            key={photo.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden flex flex-col"
          >
            <div className="relative aspect-[4/3] bg-[var(--surface)]">
              <img
                src={photo.thumb}
                alt={photo.alt}
                className="w-full h-full object-cover"
                loading="lazy"
              />
              {!photo.isRealPhoto && (
                <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-amber-600 text-white text-[0.65rem] font-semibold uppercase">
                  Placeholder
                </span>
              )}
            </div>
            <div className="p-4 space-y-2.5 text-xs">
              <input
                type="text"
                value={photo.title}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    gallery: prev.gallery.map((g) =>
                      g.id === photo.id ? { ...g, title: e.target.value } : g
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)] font-medium text-[var(--text)]"
              />
              <div className="grid grid-cols-2 gap-2">
                <select
                  value={photo.category}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === photo.id
                          ? { ...g, category: e.target.value as GalleryRecord['category'] }
                          : g
                      ),
                    }))
                  }
                  className="px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)]"
                >
                  {['living', 'bedroom', 'kitchen', 'office', 'exterior', 'other'].map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  value={photo.area}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      gallery: prev.gallery.map((g) =>
                        g.id === photo.id ? { ...g, area: e.target.value } : g
                      ),
                    }))
                  }
                  placeholder="Surat"
                  className="px-2 py-1.5 rounded border border-[var(--border)] bg-[var(--bg)]"
                />
              </div>
              <input
                type="text"
                value={photo.alt}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    gallery: prev.gallery.map((g) =>
                      g.id === photo.id ? { ...g, alt: e.target.value } : g
                    ),
                  }))
                }
                placeholder="Required alt text…"
                className={`w-full px-2.5 py-1.5 rounded border bg-[var(--bg)] ${
                  photo.alt.trim().length < 5 ? 'border-red-500' : 'border-[var(--border)]'
                }`}
              />
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={photo.featuredOnHome}
                    onChange={(e) => toggleFeatured(photo.id, e.target.checked)}
                    className="accent-[var(--accent)]"
                  />
                  Featured on home
                </label>
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      gallery: prev.gallery.filter((g) => g.id !== photo.id),
                    }))
                  }
                  className="text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
                  title="Remove photo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ProjectsView: React.FC = () => {
  const { draft, updateDraft, notify } = useCms();
  const [selectedSlug, setSelectedSlug] = useState<string>(draft.projects[0]?.slug || '');
  const active = draft.projects.find((p) => p.slug === selectedSlug);

  const addProject = () => {
    const slug = `new-project-${Date.now()}`;
    updateDraft((prev) => ({
      ...prev,
      projects: [
        ...prev.projects,
        {
          slug,
          title: 'New Interior Project',
          area: 'Surat',
          category: 'Living Room',
          typology: 'Residential Turnkey',
          size: '1,600 sq. ft.',
          year: '2026',
          image: '/images/google/webp/akruti-google-09.webp',
          summary: '',
          challenge: '',
          solution: '',
          materials: [],
          deliverables: [],
          featured: true,
          status: 'draft',
        },
      ],
    }));
    setSelectedSlug(slug);
    notify('success', 'Added new draft project.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Projects / Case Studies
        </h1>
        <button
          type="button"
          onClick={addProject}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          Add Project
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-4 space-y-2">
          {draft.projects.map((p) => (
            <button
              key={p.slug}
              type="button"
              onClick={() => setSelectedSlug(p.slug)}
              className={`w-full text-left rounded-lg border p-3.5 flex items-center gap-3 cursor-pointer ${
                selectedSlug === p.slug
                  ? 'border-[var(--accent)] bg-[var(--accent)]/10'
                  : 'border-[var(--border)] bg-[var(--surface-elevated)]'
              }`}
            >
              <img src={p.image} alt={p.title} className="w-14 h-12 rounded object-cover shrink-0" />
              <div className="min-w-0">
                <p className="font-serif-display text-lg text-[var(--text)] truncate">{p.title}</p>
                <p className="text-xs text-[var(--text-secondary)]">
                  {p.category} · {p.area}
                </p>
              </div>
            </button>
          ))}
        </div>

        <div className="lg:col-span-8">
          {active && (
            <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="font-serif-display text-3xl text-[var(--text)]">{active.title}</h2>
                <a
                  href={`/projects/${active.slug}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs text-[var(--accent-text)] font-semibold"
                >
                  Preview <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                {(
                  [
                    ['title', 'Title'],
                    ['area', 'Area'],
                    ['typology', 'Typology'],
                    ['size', 'Size'],
                    ['year', 'Year'],
                  ] as const
                ).map(([k, label]) => (
                  <label key={k} className="space-y-1">
                    <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                      {label}
                    </span>
                    <input
                      type="text"
                      value={String(active[k] || '')}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          projects: prev.projects.map((p) =>
                            p.slug === active.slug ? { ...p, [k]: e.target.value } : p
                          ),
                        }))
                      }
                      className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)]"
                    />
                  </label>
                ))}
              </div>
              <ImagePickerField
                label="Cover Photo"
                value={active.image}
                onChange={(url) =>
                  updateDraft((prev) => ({
                    ...prev,
                    projects: prev.projects.map((p) =>
                      p.slug === active.slug ? { ...p, image: url } : p
                    ),
                  }))
                }
              />
              {(['summary', 'challenge', 'solution'] as const).map((field) => (
                <label key={field} className="block space-y-1">
                  <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    {field}
                  </span>
                  <textarea
                    rows={2}
                    value={active[field]}
                    onChange={(e) =>
                      updateDraft((prev) => ({
                        ...prev,
                        projects: prev.projects.map((p) =>
                          p.slug === active.slug ? { ...p, [field]: e.target.value } : p
                        ),
                      }))
                    }
                    className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                  />
                </label>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const ServicesView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  return (
    <div className="space-y-6">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">Services</h1>
      <div className="space-y-4">
        {draft.services.map((s) => (
          <div
            key={s.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <input
                type="text"
                value={s.title}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    services: prev.services.map((x) =>
                      x.id === s.id ? { ...x, title: e.target.value } : x
                    ),
                  }))
                }
                className="font-serif-display text-2xl bg-transparent border-b border-[var(--border)] focus:border-[var(--accent)] focus:outline-none text-[var(--text)]"
              />
              <label className="flex items-center gap-2 text-xs cursor-pointer">
                <input
                  type="checkbox"
                  checked={s.enabled}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      services: prev.services.map((x) =>
                        x.id === s.id ? { ...x, enabled: e.target.checked } : x
                      ),
                    }))
                  }
                  className="accent-[var(--accent)]"
                />
                Enabled
              </label>
            </div>
            <textarea
              rows={2}
              value={s.shortDesc}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  services: prev.services.map((x) =>
                    x.id === s.id ? { ...x, shortDesc: e.target.value } : x
                  ),
                }))
              }
              className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <ImagePickerField
              label="Service Photo"
              value={s.image}
              onChange={(url) =>
                updateDraft((prev) => ({
                  ...prev,
                  services: prev.services.map((x) =>
                    x.id === s.id ? { ...x, image: url } : x
                  ),
                }))
              }
            />
          </div>
        ))}
      </div>
    </div>
  );
};

export const BeforeAfterView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Before / After Pairs
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1">
          Flag pairs as real site photos once you replace the concept placeholders.
        </p>
      </div>
      <div className="space-y-6">
        {draft.beforeAfter.map((pair) => (
          <div
            key={pair.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif-display text-2xl text-[var(--text)]">{pair.title}</h2>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    updateDraft((prev) => ({
                      ...prev,
                      beforeAfter: prev.beforeAfter.map((p) =>
                        p.id === pair.id
                          ? { ...p, beforeImage: p.afterImage, afterImage: p.beforeImage }
                          : p
                      ),
                    }))
                  }
                  className="px-3 py-1 rounded-full border border-[var(--border)] hover:border-[var(--accent)] text-[0.68rem] uppercase font-semibold text-[var(--text)] cursor-pointer"
                >
                  ⇄ Swap Before &amp; After
                </button>
                <span
                  className={`px-3 py-1 rounded-full text-[0.68rem] uppercase font-semibold ${
                    pair.isRealPair
                      ? 'bg-[var(--sage)]/20 text-[var(--sage-text)]'
                      : 'bg-amber-500/20 text-amber-700 dark:text-amber-300'
                  }`}
                >
                  {pair.isRealPair ? 'Real Pair' : 'Concept Placeholder'}
                </span>
              </div>
            </div>
            <div className="max-w-2xl">
              <BeforeAfterSlider
                beforeImage={pair.beforeImage}
                afterImage={pair.afterImage}
                beforeLabel={pair.beforeLabel}
                afterLabel={pair.afterLabel}
                alt={pair.title}
                beforeStyle={pair.isRealPair ? 'photo' : 'concept'}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <ImagePickerField
                label="Before — Old Interior"
                value={pair.beforeImage}
                onChange={(url) =>
                  updateDraft((prev) => ({
                    ...prev,
                    beforeAfter: prev.beforeAfter.map((p) =>
                      p.id === pair.id ? { ...p, beforeImage: url } : p
                    ),
                  }))
                }
              />
              <ImagePickerField
                label="After — New Interior"
                value={pair.afterImage}
                onChange={(url) =>
                  updateDraft((prev) => ({
                    ...prev,
                    beforeAfter: prev.beforeAfter.map((p) =>
                      p.id === pair.id ? { ...p, afterImage: url } : p
                    ),
                  }))
                }
              />
            </div>
            <label className="flex items-center gap-2 text-xs cursor-pointer">
              <input
                type="checkbox"
                checked={pair.isRealPair}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    beforeAfter: prev.beforeAfter.map((p) =>
                      p.id === pair.id
                        ? {
                            ...p,
                            isRealPair: e.target.checked,
                            beforeStyle: e.target.checked ? 'photo' : 'concept',
                          }
                        : p
                    ),
                  }))
                }
                className="accent-[var(--accent)]"
              />
              This is a real matching before/after construction pair
            </label>
          </div>
        ))}
      </div>
    </div>
  );
};

export const ReviewsView: React.FC = () => {
  const { draft, updateDraft, notify } = useCms();
  const [form, setForm] = useState({
    author: '',
    text: '',
    rating: 5,
    reviewDate: '',
    googleUrl: '',
    confirmed: false,
  });

  const addReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.confirmed) {
      notify('error', 'Please confirm the review is copied verbatim from Google.');
      return;
    }
    const item: ReviewRecord = {
      id: `review-${Date.now()}`,
      author: form.author.trim(),
      badge: 'Verified Google Review',
      rating: form.rating,
      text: form.text.trim(),
      googleUrl: form.googleUrl.trim(),
      reviewDate: form.reviewDate,
      visible: true,
      locked: true,
    };
    updateDraft((prev) => ({ ...prev, reviews: [...prev.reviews, item] }));
    setForm({ author: '', text: '', rating: 5, reviewDate: '', googleUrl: '', confirmed: false });
    notify('success', 'Added locked Google review.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
          Google Reviews ({draft.reviews.length})
        </h1>
        <p className="text-sm text-[var(--text-secondary)] mt-1 flex items-center gap-1.5">
          <Lock className="w-3.5 h-3.5 text-[var(--accent-text)]" />
          Reviews must match Google Business Profile verbatim — locked rows cannot be edited.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {draft.reviews.map((r) => (
          <div
            key={r.id}
            className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-0.5 text-[var(--accent)]">
                {[...Array(r.rating)].map((_, idx) => (
                  <Star key={idx} className="w-4 h-4 fill-current" />
                ))}
              </div>
              <span className="inline-flex items-center gap-1 text-[0.65rem] uppercase tracking-wider text-[var(--text-secondary)]">
                <Lock className="w-3 h-3" />
                Locked
              </span>
            </div>
            <p className="text-sm text-[var(--text)] leading-relaxed">“{r.text}”</p>
            <div className="flex items-center justify-between pt-2 border-t border-[var(--border)]/60 text-xs">
              <span className="font-serif-display text-lg text-[var(--text)]">{r.author}</span>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={r.visible}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      reviews: prev.reviews.map((x) =>
                        x.id === r.id ? { ...x, visible: e.target.checked } : x
                      ),
                    }))
                  }
                  className="accent-[var(--accent)]"
                />
                Visible
              </label>
            </div>
          </div>
        ))}
      </div>

      <form
        onSubmit={addReview}
        className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4"
      >
        <h2 className="font-serif-display text-2xl text-[var(--text)]">
          Add Real Google Review
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            required
            type="text"
            placeholder="Reviewer name (exact)"
            value={form.author}
            onChange={(e) => setForm((p) => ({ ...p, author: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
          <input
            type="date"
            value={form.reviewDate}
            onChange={(e) => setForm((p) => ({ ...p, reviewDate: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
          <input
            required
            type="url"
            placeholder="Google review URL"
            value={form.googleUrl}
            onChange={(e) => setForm((p) => ({ ...p, googleUrl: e.target.value }))}
            className="px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
          />
        </div>
        <textarea
          required
          rows={3}
          placeholder="Paste exact review text from Google Business Profile…"
          value={form.text}
          onChange={(e) => setForm((p) => ({ ...p, text: e.target.value }))}
          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
        />
        <label className="flex items-center gap-2 text-xs text-[var(--text)] cursor-pointer">
          <input
            type="checkbox"
            checked={form.confirmed}
            onChange={(e) => setForm((p) => ({ ...p, confirmed: e.target.checked }))}
            className="accent-[var(--accent)]"
          />
          I confirm this is copied exactly from our Google Business Profile.
        </label>
        <button
          type="submit"
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
        >
          <CheckCircle2 className="w-4 h-4" />
          Add Locked Review
        </button>
      </form>
    </div>
  );
};

export const ProcessWhyView: React.FC = () => {
  const { draft, updateDraft } = useCms();
  return (
    <div className="space-y-8">
      <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
        Process, Why Us &amp; Counters
      </h1>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">4-Step Process</h2>
        {draft.processSteps.map((step, i) => (
          <div key={step.number} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
            <span className="sm:col-span-1 font-serif-display text-2xl text-[var(--accent-text)]">
              {step.number}
            </span>
            <input
              type="text"
              value={step.title}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  processSteps: prev.processSteps.map((s, idx) =>
                    idx === i ? { ...s, title: e.target.value } : s
                  ),
                }))
              }
              className="sm:col-span-4 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <textarea
              rows={2}
              value={step.desc}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  processSteps: prev.processSteps.map((s, idx) =>
                    idx === i ? { ...s, desc: e.target.value } : s
                  ),
                }))
              }
              className="sm:col-span-7 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4">
        <h2 className="font-serif-display text-2xl text-[var(--text)]">Why Choose Us</h2>
        {draft.whyPoints.map((pt, i) => (
          <div key={pt.number} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-start">
            <span className="sm:col-span-1 font-serif-display text-2xl text-[var(--accent-text)]">
              {pt.number}
            </span>
            <input
              type="text"
              value={pt.title}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  whyPoints: prev.whyPoints.map((s, idx) =>
                    idx === i ? { ...s, title: e.target.value } : s
                  ),
                }))
              }
              className="sm:col-span-4 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <textarea
              rows={2}
              value={pt.desc}
              onChange={(e) =>
                updateDraft((prev) => ({
                  ...prev,
                  whyPoints: prev.whyPoints.map((s, idx) =>
                    idx === i ? { ...s, desc: e.target.value } : s
                  ),
                }))
              }
              className="sm:col-span-7 px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
          </div>
        ))}
      </section>

      <section className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-serif-display text-2xl text-[var(--text)]">Animated Counters</h2>
          <span className="text-xs text-[var(--accent-text)] flex items-center gap-1">
            <AlertTriangle className="w-3.5 h-3.5" />
            Confirm exact project count before launch
          </span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {draft.counters.map((c, i) => (
            <div key={c.id} className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 space-y-2">
              <input
                type="number"
                step={c.decimals > 0 ? 0.1 : 1}
                value={c.value}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    counters: prev.counters.map((x, idx) =>
                      idx === i ? { ...x, value: Number(e.target.value) } : x
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-elevated)] text-sm font-semibold"
              />
              <input
                type="text"
                value={c.label}
                onChange={(e) =>
                  updateDraft((prev) => ({
                    ...prev,
                    counters: prev.counters.map((x, idx) =>
                      idx === i ? { ...x, label: e.target.value } : x
                    ),
                  }))
                }
                className="w-full px-2.5 py-1.5 rounded border border-[var(--border)] bg-[var(--surface-elevated)] text-xs"
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
