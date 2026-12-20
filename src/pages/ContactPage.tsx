import React, { useEffect } from 'react';
import { ContactSection } from '../components/ContactSection';
import { BUSINESS } from '../data/siteData';

export const ContactPage: React.FC = () => {
  useEffect(() => {
    document.title = 'Contact | Akruti Interior Designer — Book Free Consultation in Surat';
  }, []);

  return (
    <div className="pt-28 sm:pt-36 bg-[var(--bg)] min-h-screen">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10">
        <div className="max-w-2xl space-y-5 mb-4">
          <div className="flex items-center gap-3">
            <span className="accent-rule" />
            <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
              Get In Touch
            </span>
          </div>
          <h1 className="font-serif-display text-5xl sm:text-6xl leading-[1.05] font-medium text-[var(--text)]">
            Let’s Design Your Next Space Together
          </h1>
          <p className="text-base sm:text-lg text-[var(--text-secondary)] leading-[1.78]">
            Serving {BUSINESS.areas.join(', ')} and all of Surat. Reach out for a free
            initial discussion regarding residential, commercial, kitchen, or elevation design.
          </p>
        </div>
      </div>
      <ContactSection compactHeading />
    </div>
  );
};
