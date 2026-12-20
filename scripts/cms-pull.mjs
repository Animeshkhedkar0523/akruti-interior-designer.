/**
 * Downloads the latest published snapshot (`published/site.json`) from Supabase Storage
 * into `src/data/content.generated.json` and emits `public/sitemap.xml` + `public/_redirects`.
 * If Supabase env vars are not set yet, keeps `content.generated.json` untouched so
 * the site builds seamlessly from `src/data/siteData.ts` defaults.
 */
import fs from 'node:fs';
import path from 'node:path';

const OUT_JSON = path.resolve('src/data/content.generated.json');
const OUT_SITEMAP = path.resolve('public/sitemap.xml');
const OUT_REDIRECTS = path.resolve('public/_redirects');

const supabaseUrl = process.env.VITE_SUPABASE_URL || '';
const anonKey = process.env.VITE_SUPABASE_ANON_KEY || '';

async function main() {
  if (!supabaseUrl || !supabaseUrl.startsWith('http') || supabaseUrl.includes('YOUR_PROJECT_REF')) {
    console.log('[cms:pull] Supabase env not configured — building from local siteData.ts defaults.');
    writeSitemap([
      '/',
      '/about',
      '/services',
      '/projects',
      '/contact',
    ]);
    return;
  }

  const publicUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/published/site.json`;
  const res = await fetch(publicUrl, {
    headers: anonKey ? { apikey: anonKey } : undefined,
  });

  if (!res.ok) {
    console.warn(`[cms:pull] No published snapshot found (${res.status}). Falling back to local defaults.`);
    return;
  }

  const json = await res.json();
  fs.writeFileSync(OUT_JSON, JSON.stringify(json, null, 2), 'utf8');
  console.log(`[cms:pull] Saved published snapshot (${json.publishedAt || 'unknown'}) to ${OUT_JSON}`);

  const paths = new Set(['/', '/about', '/services', '/projects', '/contact']);
  if (Array.isArray(json.pages)) {
    for (const p of json.pages) {
      if (p.status === 'published' && p.slug && !p.slug.includes(':')) {
        paths.add(p.slug.startsWith('/') ? p.slug : `/${p.slug}`);
      }
    }
  }
  if (Array.isArray(json.projects)) {
    for (const pr of json.projects) {
      if (pr.slug) paths.add(`/projects/${pr.slug}`);
    }
  }
  writeSitemap(Array.from(paths));

  if (Array.isArray(json.redirects) && json.redirects.length > 0) {
    const lines = json.redirects.map((r) => `${r.fromPath} ${r.toPath} ${r.statusCode || 301}`);
    fs.writeFileSync(OUT_REDIRECTS, lines.join('\n') + '\n', 'utf8');
    console.log(`[cms:pull] Wrote ${lines.length} redirect(s) to public/_redirects`);
  }
}

function writeSitemap(urls) {
  const base = 'https://akrutiinteriordesigner.com';
  const today = new Date().toISOString().slice(0, 10);
  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${base}${u}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${u === '/' ? 'weekly' : 'monthly'}</changefreq>
    <priority>${u === '/' ? '1.0' : '0.8'}</priority>
  </url>`
  )
  .join('\n')}
</urlset>
`;
  fs.writeFileSync(OUT_SITEMAP, xml, 'utf8');
  console.log(`[cms:pull] Generated public/sitemap.xml (${urls.length} URLs)`);
}

main().catch((err) => {
  console.error('[cms:pull] Error:', err);
  process.exit(1);
});
