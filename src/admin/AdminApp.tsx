import React, { useEffect, useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import {
  LayoutDashboard,
  FileText,
  Home,
  Film,
  Briefcase,
  Images,
  Wrench,
  Columns2,
  Star,
  ListChecks,
  Navigation,
  FolderOpen,
  Inbox,
  Building2,
  Search,
  Palette,
  Users,
  History,
  Settings,
  Sun,
  Moon,
  Save,
  Upload,
  Eye,
  LogOut,
  Menu,
  X,
  Undo2,
  Redo2,
  Command,
} from 'lucide-react';
import { CmsProvider, useCms } from './cmsStore';
import { useTheme } from '../context/ThemeContext';
import { DashboardView } from './views/DashboardView';
import { PagesView } from './views/PagesView';
import { HeroFilmView } from './views/HeroFilmView';
import {
  GalleryView,
  ProjectsView,
  ServicesView,
  BeforeAfterView,
  ReviewsView,
  ProcessWhyView,
} from './views/CollectionsViews';
import {
  MediaLibraryView,
  LeadsView,
  BusinessView,
  NavFooterView,
  SeoView,
  DesignThemeView,
  UsersView,
  HistoryView,
  SettingsView,
} from './views/SystemViews';

const queryClient = new QueryClient();

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'pages', label: 'Pages', icon: FileText },
  { id: 'homepage', label: 'Homepage', icon: Home },
  { id: 'hero', label: 'Hero Film', icon: Film },
  { id: 'projects', label: 'Projects', icon: Briefcase },
  { id: 'gallery', label: 'Gallery', icon: Images },
  { id: 'services', label: 'Services', icon: Wrench },
  { id: 'before-after', label: 'Before / After', icon: Columns2 },
  { id: 'reviews', label: 'Reviews', icon: Star },
  { id: 'process', label: 'Process & Why Us', icon: ListChecks },
  { id: 'nav-footer', label: 'Nav & Footer', icon: Navigation },
  { id: 'media', label: 'Media Library', icon: FolderOpen },
  { id: 'leads', label: 'Leads Inbox', icon: Inbox },
  { id: 'business', label: 'Business Info', icon: Building2 },
  { id: 'seo', label: 'SEO', icon: Search },
  { id: 'design', label: 'Design (Theme)', icon: Palette },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'history', label: 'History', icon: History },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const;

const AdminLogin: React.FC = () => {
  const { signIn, signInDemo, supabaseReady } = useCms();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    setErr('');
    const res = await signIn(email, password);
    if (res.error) setErr(res.error);
    setBusy(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] px-4 py-12">
      <div className="w-full max-w-md rounded-2xl border border-[var(--border)] bg-[var(--surface-elevated)] p-8 space-y-6 shadow-[var(--shadow-soft)]">
        <div className="text-center space-y-2">
          <p className="font-serif-display text-3xl tracking-[0.2em] font-semibold text-[var(--text)]">
            AKRUTI
          </p>
          <p className="text-xs uppercase tracking-[0.22em] text-[var(--accent-text)] font-semibold">
            Studio Admin CMS
          </p>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Email
            </span>
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
            />
          </label>
          <label className="block space-y-1">
            <span className="text-xs uppercase tracking-wider text-[var(--text-secondary)]">
              Password
            </span>
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm text-[var(--text)]"
            />
          </label>
          {err && <p className="text-xs text-red-500">{err}</p>}
          <button
            type="submit"
            disabled={busy || !supabaseReady}
            className="w-full py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em] disabled:opacity-50 cursor-pointer"
          >
            {busy ? 'Signing in…' : 'Sign In'}
          </button>
        </form>

        <div className="pt-4 border-t border-[var(--border)] space-y-3 text-center">
          <p className="text-xs text-[var(--text-secondary)]">
            {supabaseReady
              ? 'Or explore locally without touching production:'
              : 'Supabase env vars not set yet. Open in Local Studio Mode to test every editor:'}
          </p>
          <button
            type="button"
            onClick={signInDemo}
            className="w-full py-2.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--text)] cursor-pointer"
          >
            Open Local Studio Mode
          </button>
        </div>
      </div>
    </div>
  );
};

const AdminShell: React.FC = () => {
  const {
    user,
    authLoading,
    signOut,
    autosaveStatus,
    differsFromLive,
    saveDraft,
    publish,
    undo,
    redo,
    canUndo,
    canRedo,
    leads,
    toasts,
    dismissToast,
    supabaseReady,
  } = useCms();
  const { isDark, toggleTheme } = useTheme();
  const [tab, setTab] = useState<string>('dashboard');
  const [mobileMenu, setMobileMenu] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [paletteQ, setPaletteQ] = useState('');
  const [publishOpen, setPublishOpen] = useState(false);
  const [publishLabel, setPublishLabel] = useState('');

  // Inject noindex, nofollow on /admin
  useEffect(() => {
    document.title = 'Admin Studio | Akruti Interior Designer';
    let robots = document.querySelector('meta[name="robots"]') as HTMLMetaElement | null;
    if (!robots) {
      robots = document.createElement('meta');
      robots.name = 'robots';
      document.head.appendChild(robots);
    }
    const prev = robots.content;
    robots.content = 'noindex, nofollow';
    return () => {
      if (robots) robots.content = prev || 'index, follow';
    };
  }, []);

  // Keyboard shortcuts: Ctrl/Cmd+K, Ctrl/Cmd+S, Ctrl/Cmd+Shift+P
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (mod && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((v) => !v);
      } else if (mod && e.key.toLowerCase() === 's') {
        e.preventDefault();
        saveDraft('Manual save (Ctrl+S)');
      } else if (mod && e.shiftKey && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setPublishOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [saveDraft]);

  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-sm text-[var(--text-secondary)]">
        Checking admin session…
      </div>
    );
  }

  if (!user) return <AdminLogin />;

  const newLeadCount = leads.filter((l) => l.status === 'new').length;
  const activeLabel = NAV_ITEMS.find((n) => n.id === tab)?.label || 'Dashboard';

  const renderView = () => {
    switch (tab) {
      case 'dashboard':
        return <DashboardView onNavigate={setTab} />;
      case 'pages':
        return <PagesView />;
      case 'homepage':
        return <PagesView initialSlug="/" />;
      case 'hero':
        return <HeroFilmView />;
      case 'projects':
        return <ProjectsView />;
      case 'gallery':
        return <GalleryView />;
      case 'services':
        return <ServicesView />;
      case 'before-after':
        return <BeforeAfterView />;
      case 'reviews':
        return <ReviewsView />;
      case 'process':
        return <ProcessWhyView />;
      case 'nav-footer':
        return <NavFooterView />;
      case 'media':
        return <MediaLibraryView />;
      case 'leads':
        return <LeadsView />;
      case 'business':
        return <BusinessView />;
      case 'seo':
        return <SeoView />;
      case 'design':
        return <DesignThemeView />;
      case 'users':
        return <UsersView />;
      case 'history':
        return <HistoryView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <DashboardView onNavigate={setTab} />;
    }
  };

  const sidebarContent = (
    <div className="flex flex-col h-full">
      <div className="px-5 py-5 border-b border-[var(--border)] flex items-center justify-between">
        <div>
          <p className="font-serif-display text-2xl tracking-[0.2em] font-semibold text-[var(--text)] leading-none">
            AKRUTI
          </p>
          <p className="text-[0.6rem] uppercase tracking-[0.24em] text-[var(--accent-text)] mt-1 font-semibold">
            CMS Studio
          </p>
        </div>
        <button
          type="button"
          onClick={() => setMobileMenu(false)}
          className="lg:hidden p-1.5 text-[var(--text-secondary)]"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = tab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setTab(item.id);
                setMobileMenu(false);
              }}
              className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] text-[var(--accent-contrast)] font-semibold'
                  : 'text-[var(--text-secondary)] hover:bg-[var(--surface)] hover:text-[var(--text)]'
              }`}
            >
              <span className="flex items-center gap-2.5 truncate">
                <item.icon className="w-4 h-4 shrink-0" />
                <span className="truncate">{item.label}</span>
              </span>
              {item.id === 'leads' && newLeadCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[0.62rem] font-bold ${
                    active
                      ? 'bg-[var(--bg)] text-[var(--text)]'
                      : 'bg-[var(--accent)] text-[var(--accent-contrast)]'
                  }`}
                >
                  {newLeadCount}
                </span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-[var(--border)] space-y-2 text-xs">
        <div className="px-2 py-1 truncate">
          <p className="font-medium text-[var(--text)] truncate">{user.name}</p>
          <p className="text-[var(--text-secondary)] uppercase text-[0.65rem]">{user.role}</p>
        </div>
        <button
          type="button"
          onClick={signOut}
          className="w-full flex items-center gap-2 px-3 py-2 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text-secondary)] hover:text-[var(--text)] cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex bg-[var(--bg)] text-[var(--text)]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-60 shrink-0 border-r border-[var(--border)] bg-[var(--surface)]/55 sticky top-0 h-screen">
        {sidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {mobileMenu && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setMobileMenu(false)} />
          <aside className="relative z-10 w-64 max-w-[82%] bg-[var(--bg)] border-r border-[var(--border)] h-full">
            {sidebarContent}
          </aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/90 backdrop-blur-md px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenu(true)}
              className="lg:hidden p-2 rounded-lg border border-[var(--border)]"
              aria-label="Open sidebar"
            >
              <Menu className="w-4 h-4" />
            </button>
            <div className="min-w-0">
              <p className="text-xs text-[var(--text-secondary)] truncate">
                Admin / <span className="text-[var(--text)] font-medium">{activeLabel}</span>
              </p>
              <p className="text-[0.65rem] text-[var(--accent-text)]">
                {autosaveStatus === 'saving'
                  ? 'Saving…'
                  : differsFromLive
                  ? 'Draft differs from live'
                  : 'All changes saved'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setPaletteOpen(true)}
              title="Command palette (Ctrl+K)"
              className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-[var(--border)] text-xs text-[var(--text-secondary)] cursor-pointer"
            >
              <Command className="w-3.5 h-3.5" />
              K
            </button>
            <button
              type="button"
              onClick={undo}
              disabled={!canUndo}
              title="Undo"
              className="hidden md:inline-flex p-2 rounded-lg border border-[var(--border)] disabled:opacity-40 cursor-pointer"
            >
              <Undo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={redo}
              disabled={!canRedo}
              title="Redo"
              className="hidden md:inline-flex p-2 rounded-lg border border-[var(--border)] disabled:opacity-40 cursor-pointer"
            >
              <Redo2 className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label="Toggle Day/Dark theme"
              className="p-2 rounded-lg border border-[var(--border)] cursor-pointer"
            >
              {isDark ? <Sun className="w-4 h-4 text-[var(--accent)]" /> : <Moon className="w-4 h-4" />}
            </button>
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] text-xs font-medium hover:border-[var(--accent)]"
            >
              <Eye className="w-3.5 h-3.5" />
              Live Site
            </a>
            <button
              type="button"
              onClick={() => saveDraft('Manual save')}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-xs font-medium cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Save</span>
            </button>
            <button
              type="button"
              onClick={() => setPublishOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5" />
              Publish
            </button>
          </div>
        </header>

        {!supabaseReady && (
          <div className="bg-[var(--surface)] border-b border-[var(--border)] px-5 py-2 text-xs text-[var(--text-secondary)]">
            <strong className="text-[var(--accent-text)]">Local Studio Mode:</strong> Edits save to your browser. Add Supabase keys in <code>.env</code> (see <code>SETUP.md</code>) for cloud auth, Storage &amp; automated live deploys.
          </div>
        )}

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1600px] w-full mx-auto">
          {renderView()}
        </main>
      </div>

      {/* Command Palette (Ctrl/Cmd+K) */}
      {paletteOpen && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-start justify-center pt-20 p-4"
          onClick={() => setPaletteOpen(false)}
        >
          <div
            className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <input
              autoFocus
              type="text"
              placeholder="Jump to any section, page, or setting…"
              value={paletteQ}
              onChange={(e) => setPaletteQ(e.target.value)}
              className="w-full px-4 py-3.5 bg-transparent border-b border-[var(--border)] text-sm focus:outline-none"
            />
            <div className="max-h-72 overflow-y-auto p-2 space-y-0.5">
              {NAV_ITEMS.filter((n) =>
                n.label.toLowerCase().includes(paletteQ.toLowerCase())
              ).map((n) => (
                <button
                  key={n.id}
                  type="button"
                  onClick={() => {
                    setTab(n.id);
                    setPaletteOpen(false);
                    setPaletteQ('');
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm hover:bg-[var(--surface)] text-left cursor-pointer"
                >
                  <n.icon className="w-4 h-4 text-[var(--accent-text)]" />
                  {n.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Publish Confirmation Dialog */}
      {publishOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-xl border border-[var(--border)] bg-[var(--surface-elevated)] p-6 space-y-4 shadow-2xl">
            <h2 className="font-serif-display text-3xl text-[var(--text)]">
              Publish Changes Live?
            </h2>
            <p className="text-xs text-[var(--text-secondary)]">
              Creates an immutable snapshot in version history and triggers the deploy hook (if configured in Supabase secrets).
            </p>
            <input
              type="text"
              placeholder="Optional label (e.g. Diwali offer update)"
              value={publishLabel}
              onChange={(e) => setPublishLabel(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-lg border border-[var(--border)] bg-[var(--bg)] text-sm"
            />
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setPublishOpen(false)}
                className="px-4 py-2 rounded-lg border border-[var(--border)] text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  await publish(publishLabel.trim() || 'Published update');
                  setPublishLabel('');
                  setPublishOpen(false);
                }}
                className="px-5 py-2 rounded-lg bg-[var(--accent)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-wider cursor-pointer"
              >
                Confirm Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications */}
      <div className="fixed bottom-4 right-4 z-[60] space-y-2 max-w-sm">
        {toasts.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => dismissToast(t.id)}
            className={`block w-full text-left px-4 py-3 rounded-lg border text-xs font-medium shadow-lg cursor-pointer ${
              t.kind === 'error'
                ? 'bg-red-600 text-white border-red-700'
                : t.kind === 'success'
                ? 'bg-[var(--surface-elevated)] text-[var(--text)] border-[var(--accent)]'
                : 'bg-[var(--surface)] text-[var(--text)] border-[var(--border)]'
            }`}
          >
            {t.text}
          </button>
        ))}
      </div>
    </div>
  );
};

export const AdminApp: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <CmsProvider>
      <AdminShell />
    </CmsProvider>
  </QueryClientProvider>
);

export default AdminApp;
