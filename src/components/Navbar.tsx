import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, Sun, Moon } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { scrollToTarget } from '../lib/lenisBridge';
import { Logo } from './Logo';

const NAV_LINKS = [
  { label: 'Home', to: '/', hash: '' },
  { label: 'About', to: '/about', hash: '' },
  { label: 'Services', to: '/services', hash: '' },
  { label: 'Projects', to: '/projects', hash: '' },
  { label: 'Process', to: '/', hash: '#process' },
  { label: 'Reviews', to: '/', hash: '#reviews' },
  { label: 'Contact', to: '/contact', hash: '' },
];

export const Navbar: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 36);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname, location.hash]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [mobileOpen]);

  const handleNavClick = (
    e: React.MouseEvent<HTMLAnchorElement>,
    _to: string,
    hash: string
  ) => {
    if (hash) {
      e.preventDefault();
      setMobileOpen(false);
      if (location.pathname !== '/') {
        navigate('/');
        window.setTimeout(() => {
          scrollToTarget(hash);
        }, 120);
      } else {
        scrollToTarget(hash);
      }
    }
  };

  const isActive = (to: string, hash: string) => {
    if (hash) return false;
    if (to === '/') return location.pathname === '/' && !location.hash;
    return location.pathname.startsWith(to);
  };

  const isDay = theme === 'light';

  return (
    <>
      <header
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled || mobileOpen
            ? 'backdrop-blur-md border-b border-[var(--border)] shadow-[0_6px_30px_-20px_rgba(0,0,0,0.28)] py-3'
            : 'bg-transparent border-b border-transparent py-5'
        }`}
        style={{
          backgroundColor: scrolled || mobileOpen ? 'var(--nav-scrolled)' : 'transparent',
        }}
      >
        <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 flex items-center justify-between gap-4">
          <Link to="/" aria-label="Akruti Interior Designer Home" className="shrink-0">
            <Logo />
          </Link>

          {/* Desktop Navigation */}
          <nav
            aria-label="Primary Navigation"
            className="hidden lg:flex items-center gap-6 xl:gap-8"
          >
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.hash ? `${item.to}${item.hash}` : item.to}
                onClick={(e) => handleNavClick(e, item.to, item.hash)}
                className={`text-[0.82rem] tracking-[0.06em] uppercase font-medium relative py-1 transition-colors duration-300 ${
                  isActive(item.to, item.hash)
                    ? 'text-[var(--accent-text)]'
                    : 'text-[var(--text)] hover:text-[var(--accent-text)]'
                }`}
              >
                {item.label}
                {isActive(item.to, item.hash) && (
                  <span className="absolute left-0 right-0 -bottom-0.5 h-[1.5px] bg-[var(--accent)]" />
                )}
              </Link>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDay ? 'Switch to Dark evening theme' : 'Switch to Day light theme'}
              title={isDay ? 'Switch to Dark mode' : 'Switch to Day mode'}
              className="w-10 h-10 rounded-full border border-[var(--border)] bg-[var(--surface-elevated)]/70 hover:border-[var(--accent)] flex items-center justify-center text-[var(--text)] transition-all duration-300 hover:scale-105 cursor-pointer"
            >
              <span className="theme-icon-wrap">
                <Sun className="theme-icon theme-icon-sun w-[18px] h-[18px] text-[var(--accent-text)]" />
                <Moon className="theme-icon theme-icon-moon w-[18px] h-[18px] text-[var(--accent)]" />
              </span>
            </button>

            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-[0.78rem] font-semibold uppercase tracking-[0.1em] transition-all duration-300 shadow-sm hover:-translate-y-0.5"
            >
              Get a Quote
            </Link>

            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
              aria-expanded={mobileOpen}
              className="lg:hidden w-10 h-10 rounded-lg border border-[var(--border)] bg-[var(--surface-elevated)]/80 flex items-center justify-center text-[var(--text)]"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Full-Height Drawer */}
      <div
        className={`fixed inset-0 z-40 lg:hidden transition-all duration-400 ${
          mobileOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
        aria-hidden={!mobileOpen}
      >
        <div
          className="absolute inset-0 bg-black/45 backdrop-blur-sm"
          onClick={() => setMobileOpen(false)}
        />
        <nav
          aria-label="Mobile Navigation"
          className={`absolute top-0 right-0 h-full w-[82%] max-w-sm bg-[var(--bg)] border-l border-[var(--border)] shadow-2xl pt-24 pb-8 px-7 flex flex-col justify-between transition-transform duration-400 ${
            mobileOpen ? 'translate-x-0' : 'translate-x-full'
          }`}
        >
          <div className="flex flex-col gap-1">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.label}
                to={item.hash ? `${item.to}${item.hash}` : item.to}
                onClick={(e) => handleNavClick(e, item.to, item.hash)}
                className={`font-serif-display text-3xl py-2.5 border-b border-[var(--border)]/60 transition-colors ${
                  isActive(item.to, item.hash)
                    ? 'text-[var(--accent-text)]'
                    : 'text-[var(--text)] hover:text-[var(--accent-text)]'
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="space-y-4 pt-6">
            <button
              type="button"
              onClick={toggleTheme}
              className="w-full flex items-center justify-between px-4 py-3 rounded-lg border border-[var(--border)] bg-[var(--surface)] text-[var(--text)] text-sm font-medium"
            >
              <span>Theme: {isDay ? 'Day (Warm Ivory)' : 'Dark (Evening Mood)'}</span>
              <span className="theme-icon-wrap">
                <Sun className="theme-icon theme-icon-sun w-4 h-4 text-[var(--accent-text)]" />
                <Moon className="theme-icon theme-icon-moon w-4 h-4 text-[var(--accent)]" />
              </span>
            </button>

            <Link
              to="/contact"
              onClick={() => setMobileOpen(false)}
              className="w-full inline-flex items-center justify-center px-5 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-sm font-semibold uppercase tracking-[0.1em]"
            >
              Get a Quote
            </Link>
          </div>
        </nav>
      </div>
    </>
  );
};
