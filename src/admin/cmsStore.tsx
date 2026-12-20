import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import { DEFAULT_SNAPSHOT } from '../content/defaults';
import type { SiteSnapshot } from '../content/schema';
import { getSupabaseClient, isSupabaseConfigured } from '../lib/supabaseClient';

export type AdminRole = 'owner' | 'admin' | 'editor';

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: AdminRole;
}

export interface LeadRow {
  id: string;
  name: string;
  phone: string;
  email: string;
  propertyType: string;
  budget: string;
  message: string;
  sourcePage: string;
  status: 'new' | 'contacted' | 'site_visit' | 'quoted' | 'won' | 'lost';
  notes: string;
  createdAt: string;
}

export interface MediaAsset {
  id: string;
  path: string;
  thumbPath?: string;
  kind: 'image' | 'video' | 'svg';
  mime: string;
  size: number;
  width?: number;
  height?: number;
  alt: string;
  tags: string[];
  createdAt: string;
}

export interface VersionEntry {
  id: string;
  label: string;
  action: 'save' | 'publish' | 'restore';
  author: string;
  createdAt: string;
  snapshot: SiteSnapshot;
}

export interface AuditEntry {
  id: string;
  actor: string;
  action: string;
  entity: string;
  summary: string;
  createdAt: string;
}

export interface ToastMsg {
  id: string;
  kind: 'success' | 'error' | 'info';
  text: string;
}

const DRAFT_STORAGE_KEY = 'akruti-cms-draft-v1';

interface CmsContextValue {
  user: AdminUser | null;
  authLoading: boolean;
  supabaseReady: boolean;
  signIn: (email: string, password: string) => Promise<{ error?: string }>;
  signInDemo: () => void;
  signOut: () => Promise<void>;
  draft: SiteSnapshot;
  published: SiteSnapshot;
  dirty: boolean;
  differsFromLive: boolean;
  autosaveStatus: 'saved' | 'saving' | 'unsaved';
  updateDraft: (updater: (prev: SiteSnapshot) => SiteSnapshot) => void;
  undo: () => void;
  redo: () => void;
  canUndo: boolean;
  canRedo: boolean;
  saveDraft: (label?: string) => Promise<void>;
  publish: (label: string) => Promise<{ ok: boolean; error?: string; deployStatus?: string }>;
  restoreVersion: (versionId: string) => void;
  exportSnapshotJson: () => void;
  leads: LeadRow[];
  updateLead: (id: string, patch: Partial<LeadRow>) => void;
  media: MediaAsset[];
  addMedia: (item: MediaAsset) => void;
  updateMedia: (id: string, patch: Partial<MediaAsset>) => void;
  deleteMedia: (id: string) => { ok: boolean; reason?: string };
  getMediaUsages: (path: string) => string[];
  versions: VersionEntry[];
  auditLog: AuditEntry[];
  usersList: AdminUser[];
  setUsersList: React.Dispatch<React.SetStateAction<AdminUser[]>>;
  toasts: ToastMsg[];
  notify: (kind: ToastMsg['kind'], text: string) => void;
  dismissToast: (id: string) => void;
  logAction: (action: string, entity: string, summary: string) => void;
}

const CmsContext = createContext<CmsContextValue | undefined>(undefined);

function seedMediaFromSnapshot(snap: SiteSnapshot): MediaAsset[] {
  const seen = new Set<string>();
  const out: MediaAsset[] = [];
  const push = (p: string, alt: string, thumb?: string) => {
    if (!p || seen.has(p)) return;
    seen.add(p);
    out.push({
      id: `media-${out.length + 1}`,
      path: p,
      thumbPath: thumb,
      kind: p.endsWith('.mp4') ? 'video' : p.endsWith('.svg') ? 'svg' : 'image',
      mime: p.endsWith('.webp') ? 'image/webp' : p.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg',
      size: 62000,
      alt,
      tags: p.includes('/google/') ? ['google', 'real'] : p.includes('/hero/') ? ['hero'] : ['studio'],
      createdAt: '2026-12-20T12:00:00Z',
    });
  };
  snap.gallery.forEach((g) => push(g.src, g.alt, g.thumb));
  push(snap.heroFilm.plateDay, 'Day hero plate', snap.heroFilm.plateDayMobile);
  push(snap.heroFilm.plateNight, 'Night hero plate', snap.heroFilm.plateNightMobile);
  push('/images/divya-patel.jpg', 'Mrs. Divya Patel portrait');
  return out;
}

export const CmsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const supabaseReady = isSupabaseConfigured();
  const [user, setUser] = useState<AdminUser | null>(() => {
    if (!supabaseReady) {
      const saved = sessionStorage.getItem('akruti-demo-admin');
      return saved ? (JSON.parse(saved) as AdminUser) : null;
    }
    return null;
  });
  const [authLoading, setAuthLoading] = useState(supabaseReady);

  const [published, setPublished] = useState<SiteSnapshot>(DEFAULT_SNAPSHOT);
  const [draft, setDraft] = useState<SiteSnapshot>(() => {
    try {
      const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
      if (raw) return JSON.parse(raw) as SiteSnapshot;
    } catch {
      // ignore
    }
    return DEFAULT_SNAPSHOT;
  });

  const [undoStack, setUndoStack] = useState<SiteSnapshot[]>([]);
  const [redoStack, setRedoStack] = useState<SiteSnapshot[]>([]);
  const [dirty, setDirty] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<'saved' | 'saving' | 'unsaved'>('saved');

  const [media, setMedia] = useState<MediaAsset[]>(() => seedMediaFromSnapshot(DEFAULT_SNAPSHOT));
  const [leads, setLeads] = useState<LeadRow[]>([
    {
      id: 'lead-demo-1',
      name: 'Sample Inquiry (Demo)',
      phone: '+91 98XXX XXXXX',
      email: 'client@example.com',
      propertyType: '3BHK',
      budget: '₹10 – ₹20 Lakh',
      message: 'Connect Supabase to receive real contact form leads here.',
      sourcePage: '/',
      status: 'new',
      notes: '',
      createdAt: new Date().toISOString(),
    },
  ]);

  const [versions, setVersions] = useState<VersionEntry[]>([
    {
      id: 'v-initial',
      label: 'Initial seeded snapshot',
      action: 'publish',
      author: 'system',
      createdAt: '2026-12-20T00:00:00.000Z',
      snapshot: DEFAULT_SNAPSHOT,
    },
  ]);

  const [auditLog, setAuditLog] = useState<AuditEntry[]>([
    {
      id: 'a-1',
      actor: 'system',
      action: 'seed',
      entity: 'site',
      summary: 'Initialized CMS from siteData.ts defaults (10 real Google photos, 6 locked reviews)',
      createdAt: '2026-12-20T00:00:00.000Z',
    },
  ]);

  const [usersList, setUsersList] = useState<AdminUser[]>([
    {
      id: 'owner-1',
      email: 'owner@akrutiinteriordesigner.com',
      name: 'Mrs. Divya Patel',
      role: 'owner',
    },
  ]);

  const [toasts, setToasts] = useState<ToastMsg[]>([]);
  const autosaveTimerRef = useRef<number | null>(null);

  const notify = useCallback((kind: ToastMsg['kind'], text: string) => {
    const id = `t-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev, { id, kind, text }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const logAction = useCallback(
    (action: string, entity: string, summary: string) => {
      setAuditLog((prev) => [
        {
          id: `a-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
          actor: user?.email || 'owner',
          action,
          entity,
          summary,
          createdAt: new Date().toISOString(),
        },
        ...prev.slice(0, 79),
      ]);
    },
    [user]
  );

  // Sync Supabase auth session when configured
  useEffect(() => {
    if (!supabaseReady) return;
    let mounted = true;
    getSupabaseClient().then(async (client) => {
      if (!client || !mounted) return;
      const { data } = await client.auth.getUser();
      if (data.user) {
        const { data: profile } = await client
          .from('profiles')
          .select('name, role, email')
          .eq('id', data.user.id)
          .single();
        if (mounted) {
          setUser({
            id: data.user.id,
            email: profile?.email || data.user.email || '',
            name: profile?.name || data.user.email || 'Admin',
            role: (profile?.role as AdminRole) || 'editor',
          });
        }
        // Load real leads if authorized
        const { data: leadRows } = await client
          .from('leads')
          .select('*')
          .order('created_at', { ascending: false })
          .limit(200);
        if (leadRows && mounted) {
          setLeads(
            leadRows.map((r) => ({
              id: r.id,
              name: r.name,
              phone: r.phone,
              email: r.email,
              propertyType: r.property_type,
              budget: r.budget,
              message: r.message,
              sourcePage: r.source_page,
              status: r.status,
              notes: r.notes,
              createdAt: r.created_at,
            }))
          );
        }
      }
      if (mounted) setAuthLoading(false);
    });
    return () => {
      mounted = false;
    };
  }, [supabaseReady]);

  // Warn before unloading with unsaved changes
  useEffect(() => {
    const onBeforeUnload = (e: BeforeUnloadEvent) => {
      if (dirty) {
        e.preventDefault();
        e.returnValue = '';
      }
    };
    window.addEventListener('beforeunload', onBeforeUnload);
    return () => window.removeEventListener('beforeunload', onBeforeUnload);
  }, [dirty]);

  // Session inactivity timeout (30 min)
  useEffect(() => {
    if (!user) return;
    let timer = window.setTimeout(() => {
      notify('info', 'Session paused after 30 minutes of inactivity.');
    }, 30 * 60 * 1000);
    const reset = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        notify('info', 'Session paused after 30 minutes of inactivity.');
      }, 30 * 60 * 1000);
    };
    window.addEventListener('pointerdown', reset);
    window.addEventListener('keydown', reset);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('pointerdown', reset);
      window.removeEventListener('keydown', reset);
    };
  }, [user, notify]);

  const signIn = useCallback(
    async (email: string, password: string) => {
      const client = await getSupabaseClient();
      if (!client) {
        return { error: 'Supabase is not configured yet. Use Local Studio Mode or add .env keys.' };
      }
      const { data, error } = await client.auth.signInWithPassword({ email, password });
      if (error || !data.user) {
        return { error: error?.message || 'Sign in failed' };
      }
      const { data: profile } = await client
        .from('profiles')
        .select('name, role, email')
        .eq('id', data.user.id)
        .single();
      setUser({
        id: data.user.id,
        email: profile?.email || data.user.email || email,
        name: profile?.name || email.split('@')[0],
        role: (profile?.role as AdminRole) || 'editor',
      });
      logAction('login', 'auth', `${email} signed in`);
      return {};
    },
    [logAction]
  );

  const signInDemo = useCallback(() => {
    const demoUser: AdminUser = {
      id: 'owner-1',
      email: 'owner@akrutiinteriordesigner.com',
      name: 'Mrs. Divya Patel (Local Studio)',
      role: 'owner',
    };
    setUser(demoUser);
    sessionStorage.setItem('akruti-demo-admin', JSON.stringify(demoUser));
    logAction('login', 'auth', 'Opened Local Studio Preview');
  }, [logAction]);

  const signOut = useCallback(async () => {
    const client = await getSupabaseClient();
    if (client) await client.auth.signOut();
    sessionStorage.removeItem('akruti-demo-admin');
    setUser(null);
  }, []);

  const saveDraft = useCallback(
    async (label = 'Draft autosave') => {
      setAutosaveStatus('saving');
      try {
        localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(draft));
        const client = await getSupabaseClient();
        if (client && user) {
          await client
            .from('site_settings')
            .update({ draft: draft.business, updated_by: user.id })
            .eq('id', 1);
          await client
            .from('hero_film')
            .update({ draft: draft.heroFilm, updated_by: user.id })
            .eq('id', 1);
        }
        setVersions((prev) => [
          {
            id: `v-${Date.now()}`,
            label,
            action: 'save',
            author: user?.email || 'owner',
            createdAt: new Date().toISOString(),
            snapshot: draft,
          },
          ...prev.slice(0, 49),
        ]);
        setDirty(false);
        setAutosaveStatus('saved');
        logAction('save', 'draft', label);
      } catch {
        setAutosaveStatus('unsaved');
        notify('error', 'Failed to save draft.');
      }
    },
    [draft, user, logAction, notify]
  );

  const updateDraft = useCallback(
    (updater: (prev: SiteSnapshot) => SiteSnapshot) => {
      setDraft((prev) => {
        const next = updater(prev);
        setUndoStack((u) => [...u.slice(-29), prev]);
        setRedoStack([]);
        return next;
      });
      setDirty(true);
      setAutosaveStatus('unsaved');

      // Autosave 5s after last change
      if (autosaveTimerRef.current) window.clearTimeout(autosaveTimerRef.current);
      autosaveTimerRef.current = window.setTimeout(() => {
        setDraft((current) => {
          try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(current));
          } catch {
            // ignore
          }
          setAutosaveStatus('saved');
          setDirty(false);
          return current;
        });
      }, 5000);
    },
    []
  );

  const undo = useCallback(() => {
    setUndoStack((prev) => {
      if (prev.length === 0) return prev;
      const last = prev[prev.length - 1];
      setRedoStack((r) => [draft, ...r.slice(0, 29)]);
      setDraft(last);
      setDirty(true);
      setAutosaveStatus('unsaved');
      return prev.slice(0, -1);
    });
  }, [draft]);

  const redo = useCallback(() => {
    setRedoStack((prev) => {
      if (prev.length === 0) return prev;
      const next = prev[0];
      setUndoStack((u) => [...u.slice(-29), draft]);
      setDraft(next);
      setDirty(true);
      setAutosaveStatus('unsaved');
      return prev.slice(1);
    });
  }, [draft]);

  const publish = useCallback(
    async (label: string) => {
      if (user?.role === 'editor') {
        notify('error', 'Editors can save drafts only. Ask an admin or owner to publish.');
        return { ok: false, error: 'Insufficient role' };
      }
      await saveDraft(`Pre-publish save: ${label}`);
      const client = await getSupabaseClient();
      if (client) {
        try {
          const { data, error } = await client.functions.invoke('publish', {
            body: { label },
          });
          if (error) throw error;
          setPublished({ ...draft, publishedAt: new Date().toISOString(), label });
          notify('success', `Published "${label}" successfully!`);
          logAction('publish', 'site', `Published: ${label}`);
          return { ok: true, deployStatus: data?.deployStatus || 'triggered' };
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'Publish failed';
          notify('error', msg);
          return { ok: false, error: msg };
        }
      }
      // Local Studio Mode publish (updates in-memory published snapshot & versions)
      const nowIso = new Date().toISOString();
      const nextPub: SiteSnapshot = {
        ...draft,
        publishedAt: nowIso,
        publishedBy: user?.email || 'owner',
        label,
      };
      setPublished(nextPub);
      setVersions((prev) => [
        {
          id: `v-pub-${Date.now()}`,
          label,
          action: 'publish',
          author: user?.email || 'owner',
          createdAt: nowIso,
          snapshot: nextPub,
        },
        ...prev.slice(0, 49),
      ]);
      logAction('publish', 'site', `Published locally: "${label}"`);
      notify('success', `Snapshot "${label}" published locally. Export JSON or connect Supabase to deploy live.`);
      return { ok: true, deployStatus: 'local' };
    },
    [draft, user, saveDraft, notify, logAction]
  );

  const restoreVersion = useCallback(
    (versionId: string) => {
      const target = versions.find((v) => v.id === versionId);
      if (!target) return;
      updateDraft(() => JSON.parse(JSON.stringify(target.snapshot)) as SiteSnapshot);
      logAction('restore', 'version', `Restored version "${target.label}" into draft`);
      notify('info', `Restored "${target.label}" into draft. Review and publish when ready.`);
    },
    [versions, updateDraft, logAction, notify]
  );

  const exportSnapshotJson = useCallback(() => {
    const blob = new Blob([JSON.stringify(draft, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.generated.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('success', 'Downloaded content.generated.json');
  }, [draft, notify]);

  const updateLead = useCallback(
    (id: string, patch: Partial<LeadRow>) => {
      setLeads((prev) => prev.map((l) => (l.id === id ? { ...l, ...patch } : l)));
      logAction('update', 'lead', `Updated lead ${id}`);
      getSupabaseClient().then((client) => {
        if (client) {
          client
            .from('leads')
            .update({ status: patch.status, notes: patch.notes })
            .eq('id', id)
            .then(() => {});
        }
      });
    },
    [logAction]
  );

  const getMediaUsages = useCallback(
    (path: string) => {
      const usages: string[] = [];
      if (draft.gallery.some((g) => g.src === path || g.thumb === path)) usages.push('Gallery Photos');
      if (draft.projects.some((p) => p.image === path)) usages.push('Projects');
      if (draft.services.some((s) => s.image === path)) usages.push('Services');
      if (draft.beforeAfter.some((b) => b.beforeImage === path || b.afterImage === path))
        usages.push('Before / After');
      if (
        [
          draft.heroFilm.day,
          draft.heroFilm.night,
          draft.heroFilm.plateDay,
          draft.heroFilm.plateNight,
          draft.heroFilm.plateDayMobile,
          draft.heroFilm.plateNightMobile,
        ].includes(path)
      ) {
        usages.push('Hero Film');
      }
      draft.pages.forEach((p) => {
        if (JSON.stringify(p.sections).includes(path)) usages.push(`Page: ${p.title}`);
      });
      return usages;
    },
    [draft]
  );

  const addMedia = useCallback(
    (item: MediaAsset) => {
      setMedia((prev) => [item, ...prev]);
      logAction('upload', 'media', `Uploaded ${item.path}`);
    },
    [logAction]
  );

  const updateMedia = useCallback((id: string, patch: Partial<MediaAsset>) => {
    setMedia((prev) => prev.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  }, []);

  const deleteMedia = useCallback(
    (id: string) => {
      const item = media.find((m) => m.id === id);
      if (!item) return { ok: false, reason: 'File not found' };
      const usages = getMediaUsages(item.path);
      if (usages.length > 0) {
        return {
          ok: false,
          reason: `Cannot delete — currently used in: ${usages.join(', ')}`,
        };
      }
      setMedia((prev) => prev.filter((m) => m.id !== id));
      logAction('delete', 'media', `Deleted ${item.path}`);
      return { ok: true };
    },
    [media, getMediaUsages, logAction]
  );

  const differsFromLive = JSON.stringify(draft) !== JSON.stringify(published);

  return (
    <CmsContext.Provider
      value={{
        user,
        authLoading,
        supabaseReady,
        signIn,
        signInDemo,
        signOut,
        draft,
        published,
        dirty,
        differsFromLive,
        autosaveStatus,
        updateDraft,
        undo,
        redo,
        canUndo: undoStack.length > 0,
        canRedo: redoStack.length > 0,
        saveDraft,
        publish,
        restoreVersion,
        exportSnapshotJson,
        leads,
        updateLead,
        media,
        addMedia,
        updateMedia,
        deleteMedia,
        getMediaUsages,
        versions,
        auditLog,
        usersList,
        setUsersList,
        toasts,
        notify,
        dismissToast,
        logAction,
      }}
    >
      {children}
    </CmsContext.Provider>
  );
};

export function useCms() {
  const ctx = useContext(CmsContext);
  if (!ctx) throw new Error('useCms must be used inside CmsProvider');
  return ctx;
}
