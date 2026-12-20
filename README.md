# Akruti Interior Designer — Web Platform & Studio CMS

Modern, editorial, dual-theme (**Day & Dark**) website and headless **Admin CMS** for **Akruti Interior Designer** (`Akruti Interiors`), an interior design studio in **Surat, Gujarat, India**, founded by **Mrs. Divya Patel** in **2007**.

- **Live Website:** [https://akruti-interior-designer.pages.dev](https://akruti-interior-designer.pages.dev)
- **Admin CMS Studio:** [https://akruti-interior-designer.pages.dev/admin](https://akruti-interior-designer.pages.dev/admin)
- **Google Rating:** **4.6 ★** (13 verified Google reviews)
- **Hosting:** Cloudflare Pages (with SPA routing via `public/_redirects`)

---

## Visual Preview

| Day Theme (Warm Ivory) | Dark Theme (Evening Mood) |
| :---: | :---: |
| ![Day Hero Plate](public/hero/plate-day-960.webp) | ![Dark Hero Plate](public/hero/plate-night-960.webp) |

### Real Studio Work (Google Business Profile — WebP Optimized)

| Curved Beige Living Room | Sage & Travertine Master Suite | Commercial Reception Lobby |
| :---: | :---: | :---: |
| ![Curved Beige Living Room Seating](public/images/google/thumbs/akruti-google-09.webp) | ![Sage and Travertine Master Bedroom](public/images/google/thumbs/akruti-google-06.webp) | ![Commercial Reception Lobby](public/images/google/thumbs/akruti-google-03.webp) |

| Modern Living Room & TV Unit | Charcoal Master Suite | 3D Isometric Floor Plan |
| :---: | :---: | :---: |
| ![Modern Living Room and TV Unit](public/images/google/thumbs/akruti-google-07.webp) | ![Contemporary Charcoal Master Suite](public/images/google/thumbs/akruti-google-05.webp) | ![3D Isometric 3BHK Floor Plan](public/images/google/thumbs/akruti-google-04.webp) |

---

## Architecture & Highlights

### 1. Dual Theme System (Day & Dark) & Typography
- **Day Theme (Warm Ivory):** `#F7F3EC` background, `#EDE4D6` surface, `#2B2724` primary text, `#B8925A` brushed brass (`#856333` WCAG AA small text), `#8C9A84` muted sage, `#D9CDBB` hairline borders.
- **Dark Theme (Evening Mood):** `#141210` deep charcoal-brown, `#1F1C19` surface, `#F2ECE2` primary text, `#D4AF72` warm gold, `#9FB097` sage, `#3A342E` borders, subtle **7%** photo dim overlay, and dark-styled Google Map embed.
- **Zero Flash of Wrong Theme:** Inline `<head>` script detects `localStorage` / `prefers-color-scheme`, sets `data-theme`, updates `<meta name="theme-color">`, and preloads the viewport- & theme-matched LCP hero WebP plate before first paint.
- **Typography:** `Cormorant Garamond` (editorial serif headings) + `Manrope` (clean sans-serif UI & body).

### 2. Scroll-Driven "Camera Film" Hero (`HERO_MODE = 'film'`)
- Pinned sticky stage (`1000vh` desktop / `800vh` mobile) driven by a single reel-time value **`T` (0 → 11s)** synchronized with **Lenis** smooth scroll via `src/lib/lenisBridge.ts`.
- Off-main-thread decoding via **Vite Module Worker** (`src/components/hero/filmDecoder.worker.ts`) using `mp4box` v2.6.0 + `VideoDecoder` + `OffscreenCanvas` → JPEG blobs.
- **LRU `ImageBitmap` Cache** (`src/components/hero/frameCache.ts`): 36 bitmaps per film on desktop, 24 on mobile, farthest-frame eviction with `.close()`.
- **Signature Day ↔ Night Crossfade:** Smooth `1.0s` `easeIO` transition between day and night states with a screen-blended warm radial lamp glow (`rgba(255, 184, 107, 0.22)`).
- **UI Beats:** Intro (`<h1>` kept in DOM), flying perspective taglines (`#signA`, `#signB`), wall slogan (`#wall`), glass Modular Kitchens service card (`#zone`), 3-card real photo fan (`#plans`), overview slides (`#s1`, `#s2`, arrows, dots), and first-focusable **`Skip intro ↓`** button.
- **Graceful Fallbacks:** Works cleanly with theme-matched WebP plates when MP4 files aren't supplied yet, skips film downloads on `saveData` / `2g`, and renders a stacked accessible layout for `prefers-reduced-motion`.
- **Optional 3D Mode:** `LivingRoom3D.tsx` stays in the repo behind `HERO_MODE = '3d'` and is **100% excluded** from the default film-mode bundle (`three.js` is never downloaded by visitors).

### 3. Multi-Page Public Website
- **`/` (Home):** Sticky glass navbar, Scroll Film Hero, Trust Strip, About (portrait + parallax detail + animated counters), 6 3D-tilt Service cards, Filterable Masonry Featured Projects (up to 9, full-screen Lightbox), 4-step animated Process Timeline, Why Choose Us, interactive Before/After drag slider, verbatim Google Reviews carousel, inverted-theme CTA banner, Contact form (honeypot + lazy `submit-lead` Edge Function + Formspree + WhatsApp handoff) + dark-styled Google Map at verified coordinates (`21.1504518, 72.7758308`), Footer, floating WhatsApp button, and desktop-only custom cursor.
- **`/about`:** Studio story, Mrs. Divya Patel profile, philosophy pillars, Surat localities & Gujarat expansion roadmap.
- **`/services`:** Dedicated alternating sections with anchor links for all 6 services.
- **`/projects`:** Complete gallery (`Showing X of Y photos`), filter tabs, touch-always-visible / desktop-hover labels, accessible **Lightbox** (arrow keys, swipe, `Tab` focus trap, backdrop close), and individual case study grid.
- **`/projects/:slug`:** Full case study template (metadata strip, brief, solution, material palette, deliverables, WhatsApp CTA, Next Project navigation).
- **`/contact`:** Full consultation inquiry form, studio details, and interactive Google Map.
- **`/:slug`:** Dynamic catch-all renderer for custom pages created in the Admin CMS.

### 4. Real Google Business Photos WebP Pipeline
- All 10 original photos preserved in `public/images/google/`.
- `npm run photos:convert` (`sharp`) generates:
  - `public/images/google/webp/*.webp` (max `1600px`, quality `80`)
  - `public/images/google/thumbs/*.webp` (`600px`, quality `78` — **~251 KB combined** for all 10 thumbnails!)
- Zero hotlinked `lh3.googleusercontent.com` URLs anywhere.

### 5. Lazy-Loaded Admin Panel (CMS) at `/admin`
Completely code-split into a separate lazy chunk (`AdminApp-*.js`) so **public visitors never download admin, Tiptap, dnd-kit, or Supabase JS**.
- **Dashboard:** Metrics, leads funnel, actionable **Site Health** checklist, and audit feed.
- **Pages & Split-View Section Builder:** `@dnd-kit` drag-and-drop reorder, hide/duplicate/delete, per-device visibility, add-section picker (11 core + 9 generic blocks), auto-generated forms with **Tiptap** restricted rich text, and **live `postMessage` iframe preview** (`1440 / 768 / 375`).
- **Hero Film Editor:** Beat copy, client-side `mp4box` MP4 validator, timeline scrubber with coloured beat windows, and collapsible Advanced Timings (`KEYS`, `TURN_WINDOW`, `VP`).
- **Collections:** Gallery bulk WebP upload (`browser-image-compression`, max-9 homepage guard), Projects, Services, Before/After live slider preview, **Locked Google Reviews** (verbatim protection), and Process/Why/Counters.
- **System:** Media Library (blocks deleting in-use files), Leads Inbox (CSV export, Call/WhatsApp/Email, notes), Navigation & Footer, Business Info, SEO (live Google SERP preview), **Design/Theme** (WCAG 2.1 AA contrast checker + reset), Users & Roles, Version History (restore to draft + export JSON), `Ctrl+K` Command Palette, `Ctrl+S` save, `Ctrl+Shift+P` publish, and 5-second autosave.
- Works out of the box in **Local Studio Mode** (browser-saved drafts) until Supabase keys are configured.

### 6. Supabase Backend & Security
- **Migration:** `supabase/migrations/20261220000001_init_cms.sql` — 22 tables, Row Level Security on every table, unexposed `private.get_my_role()` helper, locked-review integrity trigger, `updated_at` triggers, and `media` / `published` Storage buckets.
- **Edge Functions:**
  - `publish`: role-verified (`owner`/`admin`) immutable snapshot publisher + `DEPLOY_HOOK_URL` trigger.
  - `submit-lead`: public contact form endpoint with honeypot spam check, SHA-256 IP rate limit (5 / 15 min), and optional Resend email notification.
  - `scheduled-publish`: cron-triggered scheduled publisher.
- **SEO & Static Build:** `robots.txt` (`Disallow: /admin`), `sitemap.xml`, `InteriorDesigner` JSON-LD schema, Open Graph tags, and `npm run cms:pull` build-time snapshot downloader.

---

## Project Structure

```text
├── public/
│   ├── favicon.svg
│   ├── robots.txt
│   ├── sitemap.xml
│   ├── _redirects
│   ├── hero/                    # Theme-matched WebP LCP plates (1920w / 960w)
│   └── images/
│       ├── divya-patel.jpg
│       ├── hero-day.jpg / hero-night.jpg
│       └── google/              # Originals + webp/ + thumbs/
├── scripts/
│   ├── convert-google-photos.mjs
│   ├── convert-hero-plates.mjs
│   ├── cms-pull.mjs
│   ├── cms-seed.mjs
│   └── cms-types.mjs
├── src/
│   ├── admin/                   # Lazy-loaded CMS Studio (/admin)
│   ├── components/              # Navbar, Footer, Lightbox, Contact, Reviews, Tilt, Sliders
│   │   └── hero/                # ScrollFilmHero, reel.ts, frameCache.ts, filmDecoder.worker.ts
│   ├── content/                 # schema.ts, defaults.ts, useContent.tsx, sectionRegistry.tsx
│   ├── context/ThemeContext.tsx
│   ├── data/                    # siteData.ts + content.generated.json
│   ├── lib/                     # lenisBridge.ts, supabaseClient.ts
│   └── pages/                   # Home, About, Services, Projects, Detail, Contact, Custom, 404
├── supabase/
│   ├── migrations/20261220000001_init_cms.sql
│   └── functions/               # publish, submit-lead, scheduled-publish
├── ADMIN_GUIDE.md
├── SETUP.md
└── .env.example
```

---

## Tech Stack

- **Frontend:** React 18, TypeScript, Vite 6, Tailwind CSS v4, React Router 7
- **Motion & Media:** GSAP ScrollTrigger, Lenis, `mp4box` v2.6.0, WebCodecs `VideoDecoder`, optional Three.js
- **Admin CMS:** `@tanstack/react-query`, `@dnd-kit`, Tiptap v2, `zod`, `browser-image-compression`, `lucide-react`
- **Backend & Hosting:** Supabase (Postgres + Auth + Storage + Edge Functions), Cloudflare Pages

---

## Local Development

```bash
npm install
npm run dev
```

Build & preview production bundle:

```bash
npm run cms:pull
npm run build
npm run preview
```

Convert newly added Google photos or hero plates:

```bash
npm run photos:convert
npm run hero:plates
```

See **[SETUP.md](SETUP.md)** for full Supabase setup & Edge Function deployment, and **[ADMIN_GUIDE.md](ADMIN_GUIDE.md)** for the plain-language studio editing manual.

---

## Remaining Placeholders / TODOs Before Launch

- Fill real business details in `src/data/siteData.ts` (and mirror in `index.html` JSON-LD): `[ADD NUMBER]`, `whatsappNumber`, `[ADD EMAIL]`, `[ADD FULL ADDRESS]`, `[ADD HOURS]`, `[ADD LINKS]`, and confirm `projectsCount` (`500+`).
- Supply photoreal `public/hero/akruti-day.mp4`, `akruti-night.mp4` (1920×1080, 25 fps, matching frame count), `plate-day.png`, and `plate-night.png`, then run `npm run hero:plates`.
- Optional: add real Google photos for Kitchen & Exterior categories and matching real Before/After site pairs.
- Connect a live Supabase project via `SETUP.md` to replace Local Studio Mode with cloud auth, Storage, and automated live publishing.

---

© 2026 **Akruti Interior Designer**, Surat, Gujarat. All rights reserved.
