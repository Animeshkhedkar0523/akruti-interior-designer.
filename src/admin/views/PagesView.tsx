import React, { useEffect, useRef, useState } from 'react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Plus,
  GripVertical,
  Eye,
  EyeOff,
  Trash2,
  Copy,
  Monitor,
  Tablet,
  Smartphone,
  ArrowLeft,
  Settings2,
} from 'lucide-react';
import { useCms } from '../cmsStore';
import {
  SECTION_DEFINITIONS,
  getSectionDefinition,
} from '../../content/sectionRegistry';
import type { PageConfig, SectionInstance } from '../../content/schema';
import { RichTextEditor } from '../components/RichTextEditor';
import { ImagePickerField } from '../components/ImagePickerField';

const SortableSectionRow: React.FC<{
  section: SectionInstance;
  selected: boolean;
  onSelect: () => void;
  onToggleEnabled: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
}> = ({ section, selected, onSelect, onToggleEnabled, onDuplicate, onDelete }) => {
  const { attributes, listeners, setNodeRef, transform, transition } = useSortable({
    id: section.id,
  });
  const def = getSectionDefinition(section.type);

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Transform.toString(transform), transition }}
      className={`rounded-lg border p-2.5 flex items-center gap-2 transition-colors ${
        selected
          ? 'border-[var(--accent)] bg-[var(--accent)]/10'
          : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)]/50'
      }`}
    >
      <button
        type="button"
        aria-label={`Reorder ${def?.label || section.type}`}
        className="text-[var(--text-secondary)] hover:text-[var(--text)] cursor-grab active:cursor-grabbing shrink-0"
        {...attributes}
        {...listeners}
      >
        <GripVertical className="w-4 h-4" />
      </button>

      <button
        type="button"
        onClick={onSelect}
        className="flex-1 text-left min-w-0 cursor-pointer"
      >
        <p className="text-xs font-semibold text-[var(--text)] truncate">
          {def?.label || section.type}
        </p>
        <p className="text-[0.65rem] text-[var(--text-secondary)] truncate">{section.type}</p>
      </button>

      <button
        type="button"
        onClick={onToggleEnabled}
        title={section.enabled ? 'Hide section' : 'Show section'}
        className="p-1 text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
      >
        {section.enabled ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
      </button>
      <button
        type="button"
        onClick={onDuplicate}
        title="Duplicate section"
        className="p-1 text-[var(--text-secondary)] hover:text-[var(--accent-text)] cursor-pointer"
      >
        <Copy className="w-3.5 h-3.5" />
      </button>
      <button
        type="button"
        onClick={onDelete}
        title="Delete section"
        className="p-1 text-[var(--text-secondary)] hover:text-red-500 cursor-pointer"
      >
        <Trash2 className="w-3.5 h-3.5" />
      </button>
    </div>
  );
};

export const PagesView: React.FC<{ initialSlug?: string }> = ({ initialSlug }) => {
  const { draft, updateDraft, notify, user } = useCms();
  const [editingSlug, setEditingSlug] = useState<string | null>(initialSlug || null);
  const [selectedSectionId, setSelectedSectionId] = useState<string | null>(null);
  const [rightTab, setRightTab] = useState<'section' | 'settings'>('section');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [previewWidth, setPreviewWidth] = useState<'100%' | '768px' | '375px'>('100%');
  const [newPageOpen, setNewPageOpen] = useState(false);
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageSlug, setNewPageSlug] = useState('');
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  const activePage = editingSlug
    ? draft.pages.find((p) => p.slug === editingSlug) || null
    : null;

  // Send live draft preview updates via postMessage
  useEffect(() => {
    const win = iframeRef.current?.contentWindow;
    if (!win || !activePage) return;
    win.postMessage(
      { type: 'AKRUTI_CMS_PREVIEW', snapshot: draft },
      window.location.origin
    );
  }, [draft, activePage]);

  const createPage = () => {
    const cleanTitle = newPageTitle.trim();
    const cleanSlug =
      '/' +
      (newPageSlug || cleanTitle)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '');
    if (!cleanTitle || cleanSlug === '/') {
      notify('error', 'Enter a valid page title and slug.');
      return;
    }
    if (draft.pages.some((p) => p.slug === cleanSlug)) {
      notify('error', 'A page with that slug already exists.');
      return;
    }
    const page: PageConfig = {
      slug: cleanSlug,
      title: cleanTitle,
      template: 'custom',
      status: 'published',
      isCore: false,
      showInNav: false,
      navOrder: draft.pages.length + 1,
      seo: {
        title: `${cleanTitle} | ${draft.business.name}`,
        description: '',
        keywords: '',
        ogImage: '',
        canonical: '',
        noindex: false,
      },
      sections: [
        {
          id: `sec-${Date.now()}`,
          type: 'RichText',
          enabled: true,
          visibility: { desktop: true, tablet: true, mobile: true },
          props: {
            eyebrow: 'Akruti Interiors',
            heading: cleanTitle,
            body: '<p>Start writing your custom page content here.</p>',
          },
        },
      ],
    };
    updateDraft((prev) => ({ ...prev, pages: [...prev.pages, page] }));
    setNewPageOpen(false);
    setNewPageTitle('');
    setNewPageSlug('');
    setEditingSlug(cleanSlug);
    setSelectedSectionId(page.sections[0].id);
    notify('success', `Created page "${cleanTitle}" at ${cleanSlug}`);
  };

  if (!activePage) {
    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-serif-display text-4xl font-medium text-[var(--text)]">
              Pages &amp; Section Builder
            </h1>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Edit core pages, reorder sections with drag-and-drop, or create custom pages.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setNewPageOpen(true)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            New Page
          </button>
        </div>

        <div className="rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="border-b border-[var(--border)] text-left text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              <tr>
                <th className="px-5 py-3.5">Title</th>
                <th className="px-5 py-3.5">URL Slug</th>
                <th className="px-5 py-3.5">Template</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Sections</th>
                <th className="px-5 py-3.5">In Nav</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border)]/60">
              {draft.pages.map((page) => (
                <tr key={page.slug} className="hover:bg-[var(--surface)]/40">
                  <td className="px-5 py-3.5 font-medium text-[var(--text)]">{page.title}</td>
                  <td className="px-5 py-3.5 font-mono text-xs text-[var(--text-secondary)]">
                    {page.slug}
                  </td>
                  <td className="px-5 py-3.5 text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                    {page.template}
                  </td>
                  <td className="px-5 py-3.5">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[0.68rem] uppercase font-semibold ${
                        page.status === 'published'
                          ? 'bg-[var(--sage)]/20 text-[var(--sage-text)]'
                          : 'bg-[var(--surface)] text-[var(--text-secondary)]'
                      }`}
                    >
                      {page.status}
                    </span>
                  </td>
                  <td className="px-5 py-3.5 text-[var(--text-secondary)]">
                    {page.sections.length}
                  </td>
                  <td className="px-5 py-3.5">
                    <input
                      type="checkbox"
                      aria-label={`Show ${page.title} in navigation`}
                      checked={page.showInNav}
                      onChange={(e) =>
                        updateDraft((prev) => ({
                          ...prev,
                          pages: prev.pages.map((p) =>
                            p.slug === page.slug ? { ...p, showInNav: e.target.checked } : p
                          ),
                        }))
                      }
                      className="accent-[var(--accent)]"
                    />
                  </td>
                  <td className="px-5 py-3.5 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => {
                        setEditingSlug(page.slug);
                        setSelectedSectionId(page.sections[0]?.id || null);
                      }}
                      className="px-3 py-1.5 rounded-md border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
                    >
                      Edit
                    </button>
                    {!page.isCore && user?.role === 'owner' && (
                      <button
                        type="button"
                        onClick={() => {
                          if (!window.confirm(`Delete page "${page.title}"?`)) return;
                          updateDraft((prev) => ({
                            ...prev,
                            pages: prev.pages.filter((p) => p.slug !== page.slug),
                          }));
                          notify('success', `Deleted ${page.title}`);
                        }}
                        className="px-3 py-1.5 rounded-md border border-[var(--border)] hover:border-red-500 hover:text-red-500 text-xs cursor-pointer"
                      >
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* New Page Modal */}
        {newPageOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4 shadow-2xl">
              <h2 className="font-serif-display text-3xl text-[var(--text)]">Create Custom Page</h2>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Page Title
                </span>
                <input
                  type="text"
                  value={newPageTitle}
                  onChange={(e) => setNewPageTitle(e.target.value)}
                  placeholder="e.g. Diwali Offer 2026"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  URL Slug (optional)
                </span>
                <input
                  type="text"
                  value={newPageSlug}
                  onChange={(e) => setNewPageSlug(e.target.value)}
                  placeholder="diwali-offer-2026"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)] font-mono"
                />
              </label>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setNewPageOpen(false)}
                  className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={createPage}
                  className="px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
                >
                  Create Page
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  const activeSection = activePage.sections.find((s) => s.id === selectedSectionId) || null;
  const activeDef = activeSection ? getSectionDefinition(activeSection.type) : null;

  const updatePageSections = (fn: (list: SectionInstance[]) => SectionInstance[]) => {
    updateDraft((prev) => ({
      ...prev,
      pages: prev.pages.map((p) =>
        p.slug === activePage.slug ? { ...p, sections: fn(p.sections) } : p
      ),
    }));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    updatePageSections((list) => {
      const oldIdx = list.findIndex((i) => i.id === active.id);
      const newIdx = list.findIndex((i) => i.id === over.id);
      return arrayMove(list, oldIdx, newIdx);
    });
  };

  const addSection = (type: string) => {
    const def = getSectionDefinition(type);
    if (!def) return;
    const newSec: SectionInstance = {
      id: `sec-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      type: def.type,
      enabled: true,
      visibility: { desktop: true, tablet: true, mobile: true },
      props: JSON.parse(JSON.stringify(def.defaultProps)),
    };
    updatePageSections((list) => [...list, newSec]);
    setSelectedSectionId(newSec.id);
    setPickerOpen(false);
    setRightTab('section');
  };

  const updateSectionProp = (key: string, val: unknown) => {
    if (!activeSection) return;
    updatePageSections((list) =>
      list.map((s) =>
        s.id === activeSection.id ? { ...s, props: { ...s.props, [key]: val } } : s
      )
    );
  };

  const previewUrl = activePage.slug.includes(':') ? '/projects' : activePage.slug;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setEditingSlug(null)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs hover:border-[var(--accent)] cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            All Pages
          </button>
          <h1 className="font-serif-display text-3xl text-[var(--text)]">
            {activePage.title}{' '}
            <span className="text-sm font-mono text-[var(--text-secondary)]">
              {activePage.slug}
            </span>
          </h1>
        </div>

        <div className="flex items-center gap-1.5">
          {[
            { w: '100%' as const, icon: Monitor, label: 'Desktop' },
            { w: '768px' as const, icon: Tablet, label: 'Tablet' },
            { w: '375px' as const, icon: Smartphone, label: 'Mobile' },
          ].map((d) => (
            <button
              key={d.label}
              type="button"
              onClick={() => setPreviewWidth(d.w)}
              title={`${d.label} preview`}
              className={`p-2 rounded-lg border cursor-pointer ${
                previewWidth === d.w
                  ? 'border-[var(--accent)] bg-[var(--accent)]/15 text-[var(--accent-text)]'
                  : 'border-[var(--border)] text-[var(--text-secondary)]'
              }`}
            >
              <d.icon className="w-4 h-4" />
            </button>
          ))}
        </div>
      </div>

      {/* Split-View Builder */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-4 items-start">
        {/* Left: Sections List */}
        <div className="xl:col-span-3 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
              Sections ({activePage.sections.length})
            </h2>
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[var(--accent)] text-[var(--accent-contrast)] text-[0.68rem] font-semibold uppercase cursor-pointer"
            >
              <Plus className="w-3 h-3" />
              Add
            </button>
          </div>

          <DndContext
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext
              items={activePage.sections.map((s) => s.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2 max-h-[60vh] overflow-y-auto pr-1">
                {activePage.sections.map((sec) => (
                  <SortableSectionRow
                    key={sec.id}
                    section={sec}
                    selected={sec.id === selectedSectionId}
                    onSelect={() => {
                      setSelectedSectionId(sec.id);
                      setRightTab('section');
                    }}
                    onToggleEnabled={() =>
                      updatePageSections((list) =>
                        list.map((s) => (s.id === sec.id ? { ...s, enabled: !s.enabled } : s))
                      )
                    }
                    onDuplicate={() =>
                      updatePageSections((list) => {
                        const copy: SectionInstance = {
                          ...JSON.parse(JSON.stringify(sec)),
                          id: `sec-${Date.now()}`,
                        };
                        return [...list, copy];
                      })
                    }
                    onDelete={() =>
                      updatePageSections((list) => list.filter((s) => s.id !== sec.id))
                    }
                  />
                ))}
              </div>
            </SortableContext>
          </DndContext>
        </div>

        {/* Center: Field Editor */}
        <div className="xl:col-span-4 rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-4 space-y-4">
          <div className="flex items-center gap-2 border-b border-[var(--border)] pb-3">
            <button
              type="button"
              onClick={() => setRightTab('section')}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                rightTab === 'section'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              Section Fields
            </button>
            <button
              type="button"
              onClick={() => setRightTab('settings')}
              className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-md text-xs font-semibold cursor-pointer ${
                rightTab === 'settings'
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  : 'text-[var(--text-secondary)]'
              }`}
            >
              <Settings2 className="w-3.5 h-3.5" />
              Page &amp; SEO
            </button>
          </div>

          {rightTab === 'settings' ? (
            <div className="space-y-4">
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Page Title
                </span>
                <input
                  type="text"
                  value={activePage.title}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      pages: prev.pages.map((p) =>
                        p.slug === activePage.slug ? { ...p, title: e.target.value } : p
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  SEO Title ({activePage.seo.title.length}/60)
                </span>
                <input
                  type="text"
                  value={activePage.seo.title}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      pages: prev.pages.map((p) =>
                        p.slug === activePage.slug
                          ? { ...p, seo: { ...p.seo, title: e.target.value } }
                          : p
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
                  Meta Description ({activePage.seo.description.length}/160)
                </span>
                <textarea
                  rows={3}
                  value={activePage.seo.description}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      pages: prev.pages.map((p) =>
                        p.slug === activePage.slug
                          ? { ...p, seo: { ...p.seo, description: e.target.value } }
                          : p
                      ),
                    }))
                  }
                  className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                />
              </label>
              <label className="flex items-center gap-2 text-xs text-[var(--text)]">
                <input
                  type="checkbox"
                  checked={activePage.seo.noindex}
                  onChange={(e) =>
                    updateDraft((prev) => ({
                      ...prev,
                      pages: prev.pages.map((p) =>
                        p.slug === activePage.slug
                          ? { ...p, seo: { ...p.seo, noindex: e.target.checked } }
                          : p
                      ),
                    }))
                  }
                  className="accent-[var(--accent)]"
                />
                Hide from search engines (noindex)
              </label>
            </div>
          ) : !activeSection || !activeDef ? (
            <p className="text-sm text-[var(--text-secondary)] py-8 text-center">
              Select a section on the left to edit its fields.
            </p>
          ) : (
            <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-1">
              <div>
                <h3 className="font-serif-display text-2xl text-[var(--text)]">
                  {activeDef.label}
                </h3>
                <p className="text-xs text-[var(--text-secondary)]">{activeDef.description}</p>
              </div>

              {/* Per-device visibility */}
              <div className="p-3 rounded-lg border border-[var(--border)] bg-[var(--bg)] flex items-center justify-between text-xs">
                <span className="text-[var(--text-secondary)] font-medium">Visible on:</span>
                <div className="flex items-center gap-3">
                  {(['desktop', 'tablet', 'mobile'] as const).map((dev) => (
                    <label key={dev} className="flex items-center gap-1 capitalize cursor-pointer">
                      <input
                        type="checkbox"
                        checked={activeSection.visibility?.[dev] !== false}
                        onChange={(e) =>
                          updatePageSections((list) =>
                            list.map((s) =>
                              s.id === activeSection.id
                                ? {
                                    ...s,
                                    visibility: { ...s.visibility, [dev]: e.target.checked },
                                  }
                                : s
                            )
                          )
                        }
                        className="accent-[var(--accent)]"
                      />
                      {dev}
                    </label>
                  ))}
                </div>
              </div>

              {activeDef.fields.length === 0 ? (
                <p className="text-xs text-[var(--text-secondary)] bg-[var(--surface)]/60 p-3 rounded-lg">
                  This section pulls from its dedicated collection or Hero Film Editor in the sidebar.
                </p>
              ) : (
                activeDef.fields.map((field) => {
                  const val = activeSection.props[field.key];
                  return (
                    <div key={field.key} className="space-y-1">
                      {field.type !== 'image' && (
                        <label className="block text-xs uppercase tracking-wider text-[var(--text-secondary)] font-medium">
                          {field.label}
                        </label>
                      )}
                      {field.type === 'image' ? (
                        <ImagePickerField
                          label={field.label}
                          value={String(val ?? '')}
                          onChange={(url) => updateSectionProp(field.key, url)}
                        />
                      ) : field.type === 'textarea' ? (
                        <textarea
                          rows={3}
                          value={String(val ?? '')}
                          onChange={(e) => updateSectionProp(field.key, e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                        />
                      ) : field.type === 'richtext' ? (
                        <RichTextEditor
                          value={String(val ?? '')}
                          onChange={(html) => updateSectionProp(field.key, html)}
                        />
                      ) : field.type === 'boolean' ? (
                        <label className="flex items-center gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={Boolean(val)}
                            onChange={(e) => updateSectionProp(field.key, e.target.checked)}
                            className="accent-[var(--accent)]"
                          />
                          Enabled
                        </label>
                      ) : field.type === 'number' ? (
                        <input
                          type="number"
                          value={Number(val ?? 0)}
                          onChange={(e) => updateSectionProp(field.key, Number(e.target.value))}
                          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                        />
                      ) : field.type === 'select' ? (
                        <select
                          value={String(val ?? '')}
                          onChange={(e) => updateSectionProp(field.key, e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                        >
                          {field.options?.map((o) => (
                            <option key={o.value} value={o.value}>
                              {o.label}
                            </option>
                          ))}
                        </select>
                      ) : (
                        <input
                          type="text"
                          value={String(val ?? '')}
                          onChange={(e) => updateSectionProp(field.key, e.target.value)}
                          className="w-full px-3 py-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
                        />
                      )}
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>

        {/* Right: Live Iframe Preview */}
        <div className="xl:col-span-5 rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden flex flex-col items-center p-2">
          <div
            style={{ width: previewWidth }}
            className="h-[64vh] bg-[var(--bg)] rounded-lg overflow-hidden border border-[var(--border)] transition-all duration-300"
          >
            <iframe
              ref={iframeRef}
              title="Live Draft Preview"
              src={previewUrl}
              onLoad={() => {
                iframeRef.current?.contentWindow?.postMessage(
                  { type: 'AKRUTI_CMS_PREVIEW', snapshot: draft },
                  window.location.origin
                );
              }}
              className="w-full h-full border-0"
            />
          </div>
        </div>
      </div>

      {/* Add Section Picker Modal */}
      {pickerOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-3xl max-h-[82vh] overflow-y-auto rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="font-serif-display text-3xl text-[var(--text)]">Add a Section</h2>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                className="text-xs px-3 py-1.5 rounded-md border border-[var(--border)] cursor-pointer"
              >
                Close
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {SECTION_DEFINITIONS.map((def) => (
                <button
                  key={def.type}
                  type="button"
                  onClick={() => addSection(def.type)}
                  className="text-left rounded-lg border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--accent)] p-4 space-y-1.5 cursor-pointer transition-colors"
                >
                  <p className="text-[0.65rem] uppercase tracking-wider text-[var(--accent-text)] font-semibold">
                    {def.category}
                  </p>
                  <p className="font-serif-display text-xl text-[var(--text)]">{def.label}</p>
                  <p className="text-xs text-[var(--text-secondary)] leading-relaxed">
                    {def.description}
                  </p>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
