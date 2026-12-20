import React, { Suspense, lazy, useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';
import Lenis from 'lenis';
import { setLenisInstance, scrollToTarget } from './lib/lenisBridge';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { ContentProvider } from './content/useContent';
import { Navbar } from './components/Navbar';
import { Footer } from './components/Footer';
import { WhatsAppButton } from './components/WhatsAppButton';
import { CustomCursor } from './components/CustomCursor';
import { HomePage } from './pages/HomePage';
import { AboutPage } from './pages/AboutPage';
import { ServicesPage } from './pages/ServicesPage';
import { ProjectsPage } from './pages/ProjectsPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ContactPage } from './pages/ContactPage';
import { CustomPage } from './pages/CustomPage';

// Lazy-loaded Admin CMS — public visitors NEVER download this chunk
const AdminApp = lazy(() => import('./admin/AdminApp'));

const ScrollManager: React.FC = () => {
  const { pathname, hash } = useLocation();
  const { reducedMotion } = useTheme();
  const isAdmin = pathname.startsWith('/admin');

  useEffect(() => {
    if (reducedMotion || isAdmin) return;
    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    setLenisInstance(lenis);
    let rafId = 0;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };
    rafId = requestAnimationFrame(raf);
    return () => {
      cancelAnimationFrame(rafId);
      setLenisInstance(null);
      lenis.destroy();
    };
  }, [reducedMotion, isAdmin]);

  useEffect(() => {
    if (isAdmin) return;
    if (hash) {
      window.setTimeout(() => {
        scrollToTarget(hash);
      }, 100);
    } else {
      scrollToTarget(0, true);
    }
  }, [pathname, hash, isAdmin]);

  return null;
};

const PublicLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <>
    <CustomCursor />
    <div className="min-h-screen flex flex-col bg-[var(--bg)] text-[var(--text)]">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
      <WhatsAppButton />
    </div>
  </>
);

const AppRoutes: React.FC = () => {
  const { pathname } = useLocation();

  if (pathname.startsWith('/admin')) {
    return (
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[var(--bg)] text-[var(--text-secondary)] text-sm">
            Loading Akruti Admin Studio…
          </div>
        }
      >
        <AdminApp />
      </Suspense>
    );
  }

  return (
    <PublicLayout>
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/services" element={<ServicesPage />} />
        <Route path="/projects" element={<ProjectsPage />} />
        <Route path="/projects/:slug" element={<ProjectDetailPage />} />
        <Route path="/contact" element={<ContactPage />} />
        <Route path="/:slug" element={<CustomPage />} />
      </Routes>
    </PublicLayout>
  );
};

export const App: React.FC = () => {
  return (
    <ThemeProvider>
      <ContentProvider>
        <BrowserRouter>
          <ScrollManager />
          <AppRoutes />
        </BrowserRouter>
      </ContentProvider>
    </ThemeProvider>
  );
};

export default App;
