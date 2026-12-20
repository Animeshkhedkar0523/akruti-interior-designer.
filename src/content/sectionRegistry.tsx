import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, ArrowRight } from 'lucide-react';
import { sanitizeRichText, type SectionInstance, type SiteSnapshot } from './schema';

export interface FieldDef {
  key: string;
  label: string;
  type: 'text' | 'textarea' | 'richtext' | 'image' | 'number' | 'boolean' | 'select' | 'link';
  options?: { value: string; label: string }[];
  helper?: string;
}

export interface SectionDefinition {
  type: string;
  label: string;
  category: 'Core' | 'Content Blocks';
  description: string;
  defaultProps: Record<string, unknown>;
  fields: FieldDef[];
}

export const SECTION_DEFINITIONS: SectionDefinition[] = [
  {
    type: 'ScrollFilmHero',
    label: 'Scroll Film Hero',
    category: 'Core',
    description: 'Signature scroll-scrubbed Day/Night film hero. Edit beats in Hero Film Editor.',
    defaultProps: {},
    fields: [],
  },
  {
    type: 'TrustStrip',
    label: 'Trust Strip',
    category: 'Core',
    description: 'Credential ribbon below the hero (established year, Google rating, turnkey).',
    defaultProps: {},
    fields: [],
  },
  {
    type: 'About',
    label: 'About & Counters',
    category: 'Core',
    description: 'Founder portrait, parallax detail image, studio story, and animated counters.',
    defaultProps: {
      eyebrow: 'Our Story',
      heading: 'Warm, Practical Spaces Built Around Real Lives',
      founderImage: '/images/divya-patel.jpg',
      founderAlt: 'Mrs. Divya Patel, Founder & Principal Designer at Akruti Interior Designer Surat',
      detailImage: '/images/google/thumbs/akruti-google-09.webp',
      buttonLabel: 'Know More',
      buttonHref: '/about',
      footnote: '*Approximate milestone — confirm exact count before launch',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'founderImage', label: 'Founder Portrait Image', type: 'image' },
      { key: 'founderAlt', label: 'Founder Portrait Alt Text', type: 'text' },
      { key: 'detailImage', label: 'Parallax Detail Photo', type: 'image' },
      { key: 'buttonLabel', label: 'Button Label', type: 'text' },
      { key: 'buttonHref', label: 'Button Link', type: 'link' },
      { key: 'footnote', label: 'Footnote', type: 'text' },
    ],
  },
  {
    type: 'ServicesGrid',
    label: 'Services Grid',
    category: 'Core',
    description: '6 tilt cards sourced from the Services collection.',
    defaultProps: {
      eyebrow: 'What We Do',
      heading: 'Complete Design & Turnkey Services',
      linkLabel: 'Explore All Services',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'linkLabel', label: 'Link Label', type: 'text' },
    ],
  },
  {
    type: 'FeaturedProjects',
    label: 'Featured Projects Gallery',
    category: 'Core',
    description: 'Filterable masonry gallery with full-screen Lightbox.',
    defaultProps: {
      eyebrow: 'Selected Works',
      heading: 'Featured Projects Across Surat',
      maxItems: 9,
      showFilters: true,
      ctaLabel: 'View All Projects',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'maxItems', label: 'Max Photos Shown', type: 'number' },
      { key: 'showFilters', label: 'Show Filter Tabs', type: 'boolean' },
      { key: 'ctaLabel', label: 'Button Label', type: 'text' },
    ],
  },
  {
    type: 'ProcessTimeline',
    label: 'Process Timeline',
    category: 'Core',
    description: 'Animated 4-step horizontal timeline.',
    defaultProps: {
      eyebrow: 'How We Work',
      heading: 'From First Conversation to Key Handover',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  {
    type: 'WhyChooseUs',
    label: 'Why Choose Us',
    category: 'Core',
    description: '4 value pillars for families and commercial clients.',
    defaultProps: {
      eyebrow: 'Why Akruti Interiors',
      heading: 'Thoughtful Craft, Zero Guesswork',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  {
    type: 'BeforeAfter',
    label: 'Before / After Slider',
    category: 'Core',
    description: 'Interactive drag comparison slider.',
    defaultProps: {
      eyebrow: 'Transformations',
      heading: 'Drag to Compare Before & After',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  {
    type: 'ReviewsCarousel',
    label: 'Client Reviews Carousel',
    category: 'Core',
    description: 'Verified Google reviews carousel (locked verbatim text).',
    defaultProps: {
      eyebrow: 'Client Voices',
      heading: 'Loved by Families in Surat',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  {
    type: 'CTABanner',
    label: 'CTA Banner (Inverted)',
    category: 'Core',
    description: 'Theme-inverted banner with Call Now & WhatsApp Us buttons.',
    defaultProps: {
      heading: 'Ready to transform your space?',
      subText:
        'Book a free consultation with Mrs. Divya Patel for your flat, bungalow, office, or showroom in Surat.',
    },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'subText', label: 'Supporting Text', type: 'textarea' },
    ],
  },
  {
    type: 'ContactSection',
    label: 'Contact Form & Map',
    category: 'Core',
    description: 'Consultation inquiry form with Studio info and Google Map.',
    defaultProps: {
      eyebrow: 'Begin Your Project',
      heading: 'Book a Free Studio Consultation',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
    ],
  },
  // ---- Generic Blocks for Custom Pages ----
  {
    type: 'RichText',
    label: 'Rich Text Block',
    category: 'Content Blocks',
    description: 'Editorial heading and formatted body copy.',
    defaultProps: {
      eyebrow: 'Studio Note',
      heading: 'Thoughtful Spaces for Everyday Living',
      body: '<p>Share your story, design philosophy, or project update here.</p>',
    },
    fields: [
      { key: 'eyebrow', label: 'Eyebrow Label', type: 'text' },
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body Copy', type: 'richtext' },
    ],
  },
  {
    type: 'ImageWithText',
    label: 'Image + Text Split',
    category: 'Content Blocks',
    description: 'Side-by-side editorial photograph and copy.',
    defaultProps: {
      heading: 'Crafted Around Your Family',
      body: '<p>Every residence begins with careful listening and photorealistic 3D planning.</p>',
      image: '/images/google/webp/akruti-google-09.webp',
      alt: 'Warm living room interior in Surat',
      side: 'left',
      buttonLabel: 'Book Consultation',
      buttonHref: '/contact',
    },
    fields: [
      { key: 'heading', label: 'Heading', type: 'text' },
      { key: 'body', label: 'Body Copy', type: 'richtext' },
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Image Alt Text', type: 'text' },
      {
        key: 'side',
        label: 'Image Position',
        type: 'select',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'right', label: 'Right' },
        ],
      },
      { key: 'buttonLabel', label: 'Button Label', type: 'text' },
      { key: 'buttonHref', label: 'Button Link', type: 'link' },
    ],
  },
  {
    type: 'FullWidthImage',
    label: 'Full-Width Image',
    category: 'Content Blocks',
    description: 'Wide architectural photograph with optional caption.',
    defaultProps: {
      image: '/images/google/webp/akruti-google-06.webp',
      alt: 'Master bedroom interior in Surat',
      caption: '',
    },
    fields: [
      { key: 'image', label: 'Image', type: 'image' },
      { key: 'alt', label: 'Alt Text', type: 'text' },
      { key: 'caption', label: 'Caption', type: 'text' },
    ],
  },
  {
    type: 'Quote',
    label: 'Editorial Quote',
    category: 'Content Blocks',
    description: 'Pull quote framed with brass hairlines.',
    defaultProps: {
      text: 'Good design balances beauty with everyday practicality.',
      author: 'Mrs. Divya Patel',
    },
    fields: [
      { key: 'text', label: 'Quote Text', type: 'textarea' },
      { key: 'author', label: 'Attribution', type: 'text' },
    ],
  },
  {
    type: 'FAQ',
    label: 'FAQ Accordion',
    category: 'Content Blocks',
    description: 'Expandable frequently asked questions block.',
    defaultProps: {
      heading: 'Frequently Asked Questions',
      q1: 'Do you provide turnkey execution?',
      a1: 'Yes — concept, 3D renders, material selection, and complete on-site installation by our own team.',
      q2: 'Which areas of Surat do you serve?',
      a2: 'We serve all of Surat including Dindoli, Vesu, Adajan, Pal, Althan, and Varachha.',
    },
    fields: [
      { key: 'heading', label: 'Section Heading', type: 'text' },
      { key: 'q1', label: 'Question 1', type: 'text' },
      { key: 'a1', label: 'Answer 1', type: 'textarea' },
      { key: 'q2', label: 'Question 2', type: 'text' },
      { key: 'a2', label: 'Answer 2', type: 'textarea' },
    ],
  },
  {
    type: 'Stats',
    label: 'Stats Strip',
    category: 'Content Blocks',
    description: 'Displays the configured studio counters.',
    defaultProps: {
      heading: '',
    },
    fields: [{ key: 'heading', label: 'Optional Heading', type: 'text' }],
  },
  {
    type: 'ButtonRow',
    label: 'Button Row',
    category: 'Content Blocks',
    description: 'Centered gold and outline call-to-action buttons.',
    defaultProps: {
      primaryLabel: 'Book Free Consultation',
      primaryHref: '/contact',
      secondaryLabel: 'View Projects',
      secondaryHref: '/projects',
    },
    fields: [
      { key: 'primaryLabel', label: 'Primary Button Label', type: 'text' },
      { key: 'primaryHref', label: 'Primary Button Link', type: 'link' },
      { key: 'secondaryLabel', label: 'Secondary Button Label', type: 'text' },
      { key: 'secondaryHref', label: 'Secondary Button Link', type: 'link' },
    ],
  },
  {
    type: 'Spacer',
    label: 'Spacer / Divider',
    category: 'Content Blocks',
    description: 'Clean vertical breathing room with optional hairline.',
    defaultProps: { height: 64, showLine: true },
    fields: [
      { key: 'height', label: 'Height (px)', type: 'number' },
      { key: 'showLine', label: 'Show Divider Line', type: 'boolean' },
    ],
  },
  {
    type: 'MapEmbed',
    label: 'Studio Map Embed',
    category: 'Content Blocks',
    description: 'Dark-mode aware embedded Google Map for Surat studio.',
    defaultProps: { heading: 'Visit Our Studio' },
    fields: [{ key: 'heading', label: 'Heading', type: 'text' }],
  },
];

export function getSectionDefinition(type: string) {
  return SECTION_DEFINITIONS.find((d) => d.type === type);
}

export function getVisibilityClasses(vis?: { desktop?: boolean; tablet?: boolean; mobile?: boolean }) {
  if (!vis) return '';
  const classes: string[] = [];
  if (vis.mobile === false) classes.push('hidden md:block');
  if (vis.tablet === false) classes.push('md:hidden lg:block');
  if (vis.desktop === false) classes.push('lg:hidden');
  return classes.join(' ');
}

const FaqBlock: React.FC<{ props: Record<string, unknown> }> = ({ props }) => {
  const [open, setOpen] = useState<number | null>(0);
  const items = [
    { q: String(props.q1 || ''), a: String(props.a1 || '') },
    { q: String(props.q2 || ''), a: String(props.a2 || '') },
  ].filter((x) => x.q);

  return (
    <section className="py-16 sm:py-24 bg-[var(--bg)]">
      <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-6">
        {Boolean(props.heading) && (
          <h2 className="font-serif-display text-4xl font-medium text-[var(--text)] text-center mb-8">
            {String(props.heading)}
          </h2>
        )}
        <div className="divide-y divide-[var(--border)] border-y border-[var(--border)]">
          {items.map((item, idx) => {
            const active = open === idx;
            return (
              <div key={idx} className="py-5">
                <button
                  type="button"
                  onClick={() => setOpen(active ? null : idx)}
                  className="w-full flex items-center justify-between gap-4 text-left cursor-pointer"
                >
                  <span className="font-serif-display text-2xl text-[var(--text)]">{item.q}</span>
                  <ChevronDown
                    className={`w-5 h-5 text-[var(--accent-text)] transition-transform ${
                      active ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {active && (
                  <p className="mt-3 text-sm text-[var(--text-secondary)] leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
};

export const GenericBlockRenderer: React.FC<{
  section: SectionInstance;
  snapshot: SiteSnapshot;
}> = ({ section, snapshot }) => {
  const p = section.props || {};
  switch (section.type) {
    case 'RichText':
      return (
        <section className="py-16 sm:py-24 bg-[var(--bg)]">
          <div className="max-w-3xl mx-auto px-5 sm:px-8 space-y-5">
            {Boolean(p.eyebrow) && (
              <div className="flex items-center gap-3">
                <span className="accent-rule" />
                <span className="text-xs uppercase tracking-[0.24em] text-[var(--accent-text)] font-semibold">
                  {String(p.eyebrow)}
                </span>
              </div>
            )}
            {Boolean(p.heading) && (
              <h2 className="font-serif-display text-4xl sm:text-5xl font-medium text-[var(--text)]">
                {String(p.heading)}
              </h2>
            )}
            <div
              className="text-[var(--text-secondary)] leading-[1.85] space-y-4 text-base"
              dangerouslySetInnerHTML={{ __html: sanitizeRichText(String(p.body || '')) }}
            />
          </div>
        </section>
      );

    case 'ImageWithText': {
      const right = p.side === 'right';
      return (
        <section className="py-16 sm:py-24 bg-[var(--bg)]">
          <div className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className={`lg:col-span-6 ${right ? 'lg:order-2' : ''}`}>
              <div className="aspect-[4/3] rounded-xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] relative photo-theme-overlay">
                <img
                  src={String(p.image || '')}
                  alt={String(p.alt || '')}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
            <div className={`lg:col-span-6 space-y-5 ${right ? 'lg:order-1' : ''}`}>
              <h2 className="font-serif-display text-4xl font-medium text-[var(--text)]">
                {String(p.heading || '')}
              </h2>
              <div
                className="text-[var(--text-secondary)] leading-[1.8]"
                dangerouslySetInnerHTML={{ __html: sanitizeRichText(String(p.body || '')) }}
              />
              {Boolean(p.buttonLabel) && (
                <Link
                  to={String(p.buttonHref || '/contact')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em]"
                >
                  {String(p.buttonLabel)}
                  <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          </div>
        </section>
      );
    }

    case 'FullWidthImage':
      return (
        <section className="py-10 bg-[var(--bg)]">
          <figure className="max-w-7xl mx-auto px-5 sm:px-8 lg:px-10 space-y-3">
            <div className="aspect-[16/9] rounded-2xl overflow-hidden border border-[var(--border)] shadow-[var(--shadow-soft)] relative photo-theme-overlay">
              <img
                src={String(p.image || '')}
                alt={String(p.alt || '')}
                loading="lazy"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            {Boolean(p.caption) && (
              <figcaption className="text-xs text-[var(--text-secondary)] text-center">
                {String(p.caption)}
              </figcaption>
            )}
          </figure>
        </section>
      );

    case 'Quote':
      return (
        <section className="py-16 sm:py-24 bg-[var(--surface)]/55 border-y border-[var(--border)]">
          <blockquote className="max-w-3xl mx-auto px-5 sm:px-8 text-center space-y-5">
            <span className="accent-rule mx-auto" />
            <p className="font-serif-display text-3xl sm:text-5xl italic text-[var(--text)] leading-snug">
              “{String(p.text || '')}”
            </p>
            {Boolean(p.author) && (
              <footer className="text-xs uppercase tracking-[0.22em] text-[var(--accent-text)] font-semibold">
                — {String(p.author)}
              </footer>
            )}
          </blockquote>
        </section>
      );

    case 'FAQ':
      return <FaqBlock props={p} />;

    case 'Stats':
      return (
        <section className="py-16 bg-[var(--surface)]/60 border-y border-[var(--border)]">
          <div className="max-w-5xl mx-auto px-5 sm:px-8">
            {Boolean(p.heading) && (
              <h2 className="font-serif-display text-3xl text-center text-[var(--text)] mb-8">
                {String(p.heading)}
              </h2>
            )}
            <div className="grid grid-cols-3 gap-6 text-center">
              {snapshot.counters.map((c) => (
                <div key={c.id}>
                  <p className="font-serif-display text-4xl sm:text-5xl font-semibold text-[var(--accent-text)]">
                    {c.value.toFixed(c.decimals)}
                    {c.suffix}
                  </p>
                  <p className="text-xs uppercase tracking-[0.14em] text-[var(--text-secondary)] mt-1">
                    {c.label}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </section>
      );

    case 'ButtonRow':
      return (
        <section className="py-12 bg-[var(--bg)]">
          <div className="max-w-4xl mx-auto px-5 flex flex-wrap justify-center gap-4">
            {Boolean(p.primaryLabel) && (
              <Link
                to={String(p.primaryHref || '/contact')}
                className="px-7 py-3.5 rounded-lg bg-[var(--accent)] hover:bg-[var(--accent-hover)] text-[var(--accent-contrast)] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                {String(p.primaryLabel)}
              </Link>
            )}
            {Boolean(p.secondaryLabel) && (
              <Link
                to={String(p.secondaryHref || '/projects')}
                className="px-7 py-3.5 rounded-lg border border-[var(--border)] hover:border-[var(--accent)] text-[var(--text)] text-xs font-semibold uppercase tracking-[0.14em]"
              >
                {String(p.secondaryLabel)}
              </Link>
            )}
          </div>
        </section>
      );

    case 'Spacer':
      return (
        <div
          style={{ height: `${Number(p.height) || 48}px` }}
          className="flex items-center max-w-7xl mx-auto px-5 sm:px-8 lg:px-10"
        >
          {Boolean(p.showLine) && <span className="w-full h-px bg-[var(--border)]" />}
        </div>
      );

    case 'MapEmbed':
      return (
        <section className="py-16 bg-[var(--bg)]">
          <div className="max-w-6xl mx-auto px-5 sm:px-8 space-y-6">
            {Boolean(p.heading) && (
              <h2 className="font-serif-display text-4xl font-medium text-[var(--text)]">
                {String(p.heading)}
              </h2>
            )}
            <div className="rounded-xl border border-[var(--border)] overflow-hidden h-[360px] bg-[var(--surface)]">
              <iframe
                title="Akruti Interior Designer Studio Map"
                src={snapshot.business.mapsEmbedUrl}
                loading="lazy"
                className="w-full h-full border-0"
                style={{ filter: 'var(--map-filter)' }}
              />
            </div>
          </div>
        </section>
      );

    default:
      return null;
  }
};
