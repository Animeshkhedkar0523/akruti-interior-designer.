import { z } from 'zod';

export const buttonSchema = z.object({
  label: z.string().min(1),
  href: z.string().min(1),
  style: z.enum(['gold', 'outline']).default('gold'),
  external: z.boolean().optional(),
});

export const visibilitySchema = z.object({
  desktop: z.boolean().default(true),
  tablet: z.boolean().default(true),
  mobile: z.boolean().default(true),
});

export const seoSchema = z.object({
  title: z.string().max(100).default(''),
  description: z.string().max(260).default(''),
  keywords: z.string().default(''),
  ogImage: z.string().default(''),
  canonical: z.string().default(''),
  noindex: z.boolean().default(false),
});

export const sectionInstanceSchema = z.object({
  id: z.string().min(1),
  type: z.string().min(1),
  enabled: z.boolean().default(true),
  visibility: visibilitySchema.default({ desktop: true, tablet: true, mobile: true }),
  props: z.record(z.string(), z.unknown()).default({}),
});

export const pageSchema = z.object({
  slug: z.string().min(1),
  title: z.string().min(1),
  template: z
    .enum(['home', 'about', 'services', 'projects', 'project_detail', 'contact', 'custom'])
    .default('custom'),
  status: z.enum(['draft', 'published', 'hidden']).default('published'),
  isCore: z.boolean().default(false),
  showInNav: z.boolean().default(false),
  navOrder: z.number().default(100),
  seo: seoSchema.default({
    title: '',
    description: '',
    keywords: '',
    ogImage: '',
    canonical: '',
    noindex: false,
  }),
  sections: z.array(sectionInstanceSchema).default([]),
});

export const themeTokensSchema = z.object({
  dayBg: z.string().default('#F7F3EC'),
  daySurface: z.string().default('#EDE4D6'),
  dayText: z.string().default('#2B2724'),
  dayAccent: z.string().default('#B8925A'),
  daySage: z.string().default('#8C9A84'),
  dayBorder: z.string().default('#D9CDBB'),
  darkBg: z.string().default('#141210'),
  darkSurface: z.string().default('#1F1C19'),
  darkText: z.string().default('#F2ECE2'),
  darkAccent: z.string().default('#D4AF72'),
  darkSage: z.string().default('#9FB097'),
  darkBorder: z.string().default('#3A342E'),
  headingFont: z.string().default('Cormorant Garamond'),
  bodyFont: z.string().default('Manrope'),
  borderRadius: z.number().default(12),
  darkImageOverlayPct: z.number().min(0).max(25).default(7),
});

export const businessSettingsSchema = z.object({
  name: z.string(),
  shortName: z.string(),
  wordmark: z.string(),
  founder: z.string(),
  established: z.number(),
  yearsExperience: z.string(),
  projectsCount: z.string(),
  city: z.string(),
  areas: z.array(z.string()),
  futureExpansion: z.string(),
  rating: z.string(),
  reviewCount: z.number(),
  tagline: z.string(),
  subTagline: z.string(),
  phone: z.string(),
  whatsappNumber: z.string(),
  email: z.string(),
  address: z.string(),
  hours: z.string(),
  instagram: z.string(),
  facebook: z.string(),
  mapsUrl: z.string(),
  mapsEmbedUrl: z.string(),
  formspreeEndpoint: z.string().default(''),
  analyticsId: z.string().default(''),
  seo: seoSchema.optional(),
  theme: themeTokensSchema.optional(),
});

export const heroFilmSchema = z.object({
  mode: z.enum(['film', '3d']).default('film'),
  day: z.string(),
  night: z.string(),
  plateDay: z.string(),
  plateNight: z.string(),
  plateDayMobile: z.string(),
  plateNightMobile: z.string(),
  fps: z.number().default(25),
  reelDuration: z.number().default(11),
  desktopTrackVh: z.number().default(1000),
  mobileTrackVh: z.number().default(800),
  keys: z.array(z.tuple([z.number(), z.number()])),
  turnStart: z.number().default(4.4),
  turnEnd: z.number().default(5.4),
  turnShiftX: z.number().default(-900),
  vpX: z.number().default(800),
  vpY: z.number().default(455),
  skipLabel: z.string().default('Skip intro ↓'),
  introPill: z.string().default('Surat Studio · Est. 2007'),
  introH1: z.string().default('Spaces that reflect you.'),
  introDescription: z.string(),
  introPrimaryBtn: buttonSchema,
  introSecondaryBtn: buttonSchema,
  dayPillLabel: z.string().default('Daylight Active — Preview Evening Glow'),
  darkPillLabel: z.string().default('Evening Mood Active — Switch to Daylight'),
  signAText: z.string().default('Designed around\nyour life.'),
  signASub: z.string().default('AKRUTI INTERIORS'),
  signBText: z.string().default('Built\nto last.'),
  signBSub: z.string().default('AKRUTI INTERIORS'),
  wallText: z.string().default('Since\n2007.'),
  zoneLabel: z.string().default('Service'),
  zoneTitle: z.string().default('Modular\nKitchens'),
  zoneText: z.string().default('Designed around how your family cooks, built by our own installation team.'),
  zoneMore: z.string().default('3D RENDERS BEFORE WORK STARTS'),
  zonePrimaryBtn: buttonSchema,
  zoneSecondaryBtn: buttonSchema,
  planCardIds: z.array(z.string()).max(3),
  slide1Title: z.string().default('From concept\nto completion.'),
  slide1Stats: z.string().default('18+ Years · 4.6★ on Google (13 reviews) · Turnkey Execution'),
  slide1Btn: buttonSchema,
  slide2Lead: z.string().default('See every room in 3D\nbefore work starts.'),
  slide2Title: z.string().default('3D VISUALIZATION'),
  slide2Btn: buttonSchema,
});

export const navLinkSchema = z.object({
  label: z.string().min(1),
  to: z.string().min(1),
  hash: z.string().default(''),
});

export const navConfigSchema = z.object({
  links: z.array(navLinkSchema),
  ctaLabel: z.string().default('Get a Quote'),
  ctaTo: z.string().default('/contact'),
});

export const footerConfigSchema = z.object({
  shortLine: z.string(),
  copyright: z.string().default('© {year} Akruti Interior Designer, Surat. All rights reserved.'),
  tagline: z.string().default('Designed around your life. Built to last.'),
  quickLinks: z.array(navLinkSchema),
});

export const serviceRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  shortDesc: z.string(),
  fullDesc: z.string(),
  icon: z.enum(['home', 'building', 'chef-hat', 'sun-medium', 'cube', 'hammer']),
  highlights: z.array(z.string()),
  image: z.string(),
  enabled: z.boolean().default(true),
});

export const projectRecordSchema = z.object({
  slug: z.string(),
  title: z.string(),
  area: z.string(),
  category: z.enum(['Living Room', 'Bedroom', 'Kitchen', 'Office', 'Exterior']),
  typology: z.string(),
  size: z.string(),
  year: z.string(),
  image: z.string(),
  tall: z.boolean().optional(),
  summary: z.string(),
  challenge: z.string(),
  solution: z.string(),
  materials: z.array(z.string()),
  deliverables: z.array(z.string()),
  featured: z.boolean().default(true),
  status: z.enum(['draft', 'published', 'hidden']).default('published'),
});

export const galleryRecordSchema = z.object({
  id: z.string(),
  src: z.string(),
  thumb: z.string(),
  category: z.enum(['living', 'bedroom', 'kitchen', 'office', 'exterior', 'other']),
  title: z.string(),
  area: z.string().default('Surat'),
  alt: z.string().min(1),
  isRealPhoto: z.boolean().default(true),
  tall: z.boolean().optional(),
  featuredOnHome: z.boolean().default(true),
  projectSlug: z.string().optional(),
});

export const beforeAfterRecordSchema = z.object({
  id: z.string(),
  title: z.string(),
  location: z.string(),
  scope: z.string(),
  beforeImage: z.string(),
  afterImage: z.string(),
  beforeLabel: z.string(),
  afterLabel: z.string(),
  beforeStyle: z.enum(['photo', 'concept']).default('concept'),
  isRealPair: z.boolean().default(false),
  enabled: z.boolean().default(true),
});

export const reviewRecordSchema = z.object({
  id: z.string(),
  author: z.string(),
  badge: z.string().default('Verified Google Review'),
  rating: z.number().min(1).max(5).default(5),
  text: z.string(),
  googleUrl: z.string().default(''),
  reviewDate: z.string().default(''),
  visible: z.boolean().default(true),
  locked: z.boolean().default(true),
});

export const processStepSchema = z.object({
  number: z.string(),
  title: z.string(),
  desc: z.string(),
});

export const whyPointSchema = z.object({
  number: z.string(),
  title: z.string(),
  desc: z.string(),
});

export const trustItemSchema = z.object({
  id: z.string(),
  text: z.string(),
  accent: z.boolean().default(false),
});

export const counterItemSchema = z.object({
  id: z.string(),
  value: z.number(),
  decimals: z.number().default(0),
  suffix: z.string().default(''),
  label: z.string(),
});

export const redirectSchema = z.object({
  fromPath: z.string(),
  toPath: z.string(),
  statusCode: z.number().default(301),
});

export const siteSnapshotSchema = z.object({
  version: z.number().default(1),
  publishedAt: z.string(),
  publishedBy: z.string().default('defaults'),
  label: z.string().default('Seeded snapshot'),
  business: businessSettingsSchema,
  heroFilm: heroFilmSchema,
  navigation: navConfigSchema,
  footer: footerConfigSchema,
  pages: z.array(pageSchema),
  services: z.array(serviceRecordSchema),
  projects: z.array(projectRecordSchema),
  gallery: z.array(galleryRecordSchema),
  beforeAfter: z.array(beforeAfterRecordSchema),
  reviews: z.array(reviewRecordSchema),
  processSteps: z.array(processStepSchema),
  whyPoints: z.array(whyPointSchema),
  trustItems: z.array(trustItemSchema),
  counters: z.array(counterItemSchema),
  redirects: z.array(redirectSchema).default([]),
});

export type ButtonConfig = z.infer<typeof buttonSchema>;
export type SeoMeta = z.infer<typeof seoSchema>;
export type VisibilityConfig = z.infer<typeof visibilitySchema>;
export type SectionInstance = z.infer<typeof sectionInstanceSchema>;
export type PageConfig = z.infer<typeof pageSchema>;
export type ThemeTokens = z.infer<typeof themeTokensSchema>;
export type BusinessSettings = z.infer<typeof businessSettingsSchema>;
export type HeroFilmConfig = z.infer<typeof heroFilmSchema>;
export type NavConfig = z.infer<typeof navConfigSchema>;
export type FooterConfig = z.infer<typeof footerConfigSchema>;
export type ServiceRecord = z.infer<typeof serviceRecordSchema>;
export type ProjectRecord = z.infer<typeof projectRecordSchema>;
export type GalleryRecord = z.infer<typeof galleryRecordSchema>;
export type BeforeAfterRecord = z.infer<typeof beforeAfterRecordSchema>;
export type ReviewRecord = z.infer<typeof reviewRecordSchema>;
export type ProcessStep = z.infer<typeof processStepSchema>;
export type WhyPoint = z.infer<typeof whyPointSchema>;
export type TrustItem = z.infer<typeof trustItemSchema>;
export type CounterItem = z.infer<typeof counterItemSchema>;
export type SiteSnapshot = z.infer<typeof siteSnapshotSchema>;

/**
 * Allows only safe subset of tags: p, strong, em, a[href], br, ul, ol, li.
 */
export function sanitizeRichText(html: string): string {
  if (!html) return '';
  if (typeof DOMParser === 'undefined') {
    return html.replace(/<script[\s\S]*?<\/script>/gi, '');
  }
  const parser = new DOMParser();
  const doc = parser.parseFromString(html, 'text/html');
  const allowed = new Set(['P', 'STRONG', 'EM', 'A', 'BR', 'UL', 'OL', 'LI']);

  const walk = (node: Node) => {
    const children = Array.from(node.childNodes);
    for (const child of children) {
      if (child.nodeType === Node.ELEMENT_NODE) {
        const el = child as HTMLElement;
        if (!allowed.has(el.tagName)) {
          const text = doc.createTextNode(el.textContent || '');
          el.replaceWith(text);
          continue;
        }
        // Strip unsafe attributes
        for (const attr of Array.from(el.attributes)) {
          if (el.tagName === 'A' && attr.name === 'href') {
            const val = attr.value.trim();
            if (!/^(https?:|mailto:|tel:|\/|#)/i.test(val)) {
              el.removeAttribute(attr.name);
            }
          } else {
            el.removeAttribute(attr.name);
          }
        }
        if (el.tagName === 'A') {
          el.setAttribute('rel', 'noopener noreferrer');
        }
        walk(el);
      }
    }
  };
  walk(doc.body);
  return doc.body.innerHTML;
}
