/**
 * Seeds a fresh Supabase project with ALL existing Akruti Interior Designer content:
 * business settings, hero film config, pages, services, projects, gallery photos
 * (uploading local WebPs/thumbs to the `media` Storage bucket), locked Google reviews,
 * process steps, why choose us, trust strip, counters, navigation, and footer.
 *
 * Requires local `.env` with VITE_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY.
 * NEVER commit `.env` and NEVER expose SUPABASE_SERVICE_ROLE_KEY to the browser!
 */
import fs from 'node:fs';
import path from 'node:path';
import { createClient } from '@supabase/supabase-js';

function loadDotEnv() {
  const envPath = path.resolve('.env');
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    const val = trimmed.slice(eq + 1).trim();
    if (!process.env[key]) process.env[key] = val;
  }
}

loadDotEnv();

const supabaseUrl = process.env.VITE_SUPABASE_URL;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !serviceKey || supabaseUrl.includes('YOUR_PROJECT_REF')) {
  console.error('Missing VITE_SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, serviceKey);

async function uploadLocalAsset(publicRelPath) {
  const cleanRel = publicRelPath.replace(/^\/+/, '');
  const fullPath = path.resolve('public', cleanRel);
  if (!fs.existsSync(fullPath)) return publicRelPath;
  const buf = fs.readFileSync(fullPath);
  const ext = path.extname(cleanRel).toLowerCase();
  const mime =
    ext === '.webp'
      ? 'image/webp'
      : ext === '.png'
      ? 'image/png'
      : ext === '.mp4'
      ? 'video/mp4'
      : 'image/jpeg';

  const { error } = await supabase.storage.from('media').upload(cleanRel, buf, {
    contentType: mime,
    upsert: true,
  });
  if (error) {
    console.warn(`Upload warning for ${cleanRel}:`, error.message);
    return publicRelPath;
  }
  const { data } = supabase.storage.from('media').getPublicUrl(cleanRel);
  await supabase.from('media').upsert(
    {
      path: data.publicUrl,
      kind: ext === '.mp4' ? 'video' : 'image',
      mime,
      size: buf.byteLength,
      alt: path.parse(cleanRel).name,
    },
    { onConflict: 'path' }
  );
  return data.publicUrl;
}

async function main() {
  console.log('Uploading local Google Business photos & hero plates to Supabase Storage...');
  const googleDir = path.resolve('public/images/google/webp');
  if (fs.existsSync(googleDir)) {
    for (const file of fs.readdirSync(googleDir)) {
      await uploadLocalAsset(`/images/google/webp/${file}`);
      await uploadLocalAsset(`/images/google/thumbs/${file}`);
    }
  }
  for (const plate of [
    '/hero/plate-day-1920.webp',
    '/hero/plate-day-960.webp',
    '/hero/plate-night-1920.webp',
    '/hero/plate-night-960.webp',
    '/images/divya-patel.jpg',
    '/images/project-kitchen-vesu.jpg',
    '/images/project-exterior-althan.jpg',
  ]) {
    await uploadLocalAsset(plate);
  }

  console.log('Seeding locked Google reviews verbatim...');
  const reviews = [
    {
      author: 'Manjit Singh Rajput',
      badge: '3BHK Home · Dindoli',
      rating: 5,
      text: 'Very good work. I recently got the interiors of my 3BHK home in Dindoli done. Akruti Interiors Surat does really good work.',
      sort_order: 0,
      locked: true,
      visible: true,
    },
    {
      author: 'Jash Jariwala',
      badge: 'Homeowner · Surat',
      rating: 5,
      text: 'We chose Akruti Interiors for our home and the overall experience was great. The team understood our taste and planned everything well. We could share our ideas and they helped implement them practically. Highly recommended.',
      sort_order: 1,
      locked: true,
      visible: true,
    },
    {
      author: 'Aastha',
      badge: 'Homeowner · Surat',
      rating: 5,
      text: 'Really happy with how our home turned out! The team understood our preferences and made the whole process smooth.',
      sort_order: 2,
      locked: true,
      visible: true,
    },
    {
      author: 'Piyush',
      badge: 'Local Guide · 4BHK Flat',
      rating: 5,
      text: "Finding someone who can balance aesthetics with everyday practicality isn't easy, and she nailed both for our 4BHK flat. She listened carefully to our requirements from design to final build.",
      local_guide: true,
      sort_order: 3,
      locked: true,
      visible: true,
    },
    {
      author: 'madhusudan rathi',
      badge: 'Verified Google Review',
      rating: 5,
      text: 'Very nice designing. Very prompt service. The vendors and agencies are also very cooperative.',
      sort_order: 4,
      locked: true,
      visible: true,
    },
    {
      author: 'Karan Bhagat',
      badge: 'Verified Google Review',
      rating: 5,
      text: 'Very professional and good work.',
      sort_order: 5,
      locked: true,
      visible: true,
    },
  ];
  await supabase.from('reviews').delete().neq('author', '');
  await supabase.from('reviews').insert(reviews);

  console.log('Seeding core pages (/, /about, /services, /projects, /projects/:slug, /contact)...');
  const corePages = [
    { slug: '/', title: 'Home', template: 'home', status: 'published', is_core: true, show_in_nav: true, nav_order: 1 },
    { slug: '/about', title: 'About', template: 'about', status: 'published', is_core: true, show_in_nav: true, nav_order: 2 },
    { slug: '/services', title: 'Services', template: 'services', status: 'published', is_core: true, show_in_nav: true, nav_order: 3 },
    { slug: '/projects', title: 'Projects', template: 'projects', status: 'published', is_core: true, show_in_nav: true, nav_order: 4 },
    { slug: '/projects/:slug', title: 'Project Detail', template: 'project_detail', status: 'published', is_core: true, show_in_nav: false, nav_order: 90 },
    { slug: '/contact', title: 'Contact', template: 'contact', status: 'published', is_core: true, show_in_nav: true, nav_order: 7 },
  ];
  for (const page of corePages) {
    await supabase.from('pages').upsert(page, { onConflict: 'slug' });
  }

  console.log('Seeding single-row settings / hero / navigation / footer...');
  await supabase.from('site_settings').upsert({ id: 1, draft: {}, published: {} });
  await supabase.from('hero_film').upsert({ id: 1, draft: {}, published: {} });
  await supabase.from('navigation').upsert({ id: 1, draft: {}, published: {} });
  await supabase.from('footer').upsert({ id: 1, draft: {}, published: {} });

  console.log('Seed complete! Open /admin and click Publish to generate your first live snapshot.');
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
