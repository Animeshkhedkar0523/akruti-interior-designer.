import React from 'react';
import { Link } from 'react-router-dom';
import { MapPin, Phone, Mail, Clock, Instagram, Facebook, ArrowUpRight } from 'lucide-react';
import { BUSINESS, SERVICES } from '../data/siteData';
import { Logo } from './Logo';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[var(--surface)] border-t border-[var(--border)] text-[var(--text)]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 pt-16 pb-10">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-[var(--border)]">
          {/* Brand */}
          <div className="lg:col-span-4 space-y-5">
            <Logo />
            <p className="text-[var(--text-secondary)] text-sm leading-relaxed max-w-sm">
              Functional, comfortable spaces that reflect the people living in them.
              Crafted with care in Surat since {BUSINESS.established} by {BUSINESS.founder}.
            </p>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-[var(--border)] bg-[var(--bg)] text-xs text-[var(--text-secondary)]">
              <span className="text-[var(--accent-text)] font-semibold">★ {BUSINESS.rating}</span>
              <span>·</span>
              <span>{BUSINESS.reviewCount} Google Reviews</span>
            </div>
            <div className="flex items-center gap-3 pt-1">
              <a
                href={BUSINESS.instagram.startsWith('http') ? BUSINESS.instagram : '#contact'}
                aria-label="Instagram"
                className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)] transition-colors"
                title={BUSINESS.instagram.startsWith('http') ? 'Instagram' : 'Instagram [ADD LINKS]'}
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href={BUSINESS.facebook.startsWith('http') ? BUSINESS.facebook : '#contact'}
                aria-label="Facebook"
                className="w-9 h-9 rounded-lg border border-[var(--border)] flex items-center justify-center text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)] transition-colors"
                title={BUSINESS.facebook.startsWith('http') ? 'Facebook' : 'Facebook [ADD LINKS]'}
              >
                <Facebook className="w-4 h-4" />
              </a>
              <a
                href={BUSINESS.mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 px-3 h-9 rounded-lg border border-[var(--border)] text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent-text)] hover:border-[var(--accent)] transition-colors"
              >
                Google Maps
                <ArrowUpRight className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-2 space-y-4">
            <h3 className="font-serif-display text-xl font-semibold tracking-wide">Explore</h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {[
                { label: 'Home', to: '/' },
                { label: 'About Studio', to: '/about' },
                { label: 'Services', to: '/services' },
                { label: 'Projects', to: '/projects' },
                { label: 'Our Process', to: '/#process' },
                { label: 'Client Reviews', to: '/#reviews' },
                { label: 'Contact', to: '/contact' },
              ].map((link) => (
                <li key={link.label}>
                  <Link
                    to={link.to}
                    className="hover:text-[var(--accent-text)] transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Services */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif-display text-xl font-semibold tracking-wide">Services</h3>
            <ul className="space-y-2.5 text-sm text-[var(--text-secondary)]">
              {SERVICES.map((service) => (
                <li key={service.id}>
                  <Link
                    to={`/services#${service.id}`}
                    className="hover:text-[var(--accent-text)] transition-colors"
                  >
                    {service.title}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="font-serif-display text-xl font-semibold tracking-wide">Visit Studio</h3>
            <ul className="space-y-3 text-sm text-[var(--text-secondary)]">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[var(--accent-text)] shrink-0 mt-0.5" />
                <span>
                  {BUSINESS.address}, {BUSINESS.city}
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>{BUSINESS.phone}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>{BUSINESS.email}</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Clock className="w-4 h-4 text-[var(--accent-text)] shrink-0" />
                <span>{BUSINESS.hours}</span>
              </li>
            </ul>
            <p className="text-xs text-[var(--text-secondary)] pt-1">
              Serving {BUSINESS.areas.join(' · ')} &amp; expanding {BUSINESS.futureExpansion.toLowerCase()}.
            </p>
          </div>
        </div>

        <div className="pt-7 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[var(--text-secondary)]">
          <p>© 2026 {BUSINESS.name}, Surat. All rights reserved.</p>
          <p>Designed around your life. Built to last.</p>
        </div>
      </div>
    </footer>
  );
};
