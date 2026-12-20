/**
 * Converts `public/hero/plate-day.png` and `public/hero/plate-night.png`
 * into 1920w and 960w WebP plates (quality 82), keeping originals untouched.
 * If those PNGs are not present yet, falls back to converting `public/images/hero-day.jpg`
 * and `public/images/hero-night.jpg` so LCP plates always exist locally.
 *
 * Usage: node scripts/convert-hero-plates.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const HERO_DIR = path.resolve('public/hero');
fs.mkdirSync(HERO_DIR, { recursive: true });

const pairs = [
  {
    name: 'day',
    preferred: path.join(HERO_DIR, 'plate-day.png'),
    fallback: path.resolve('public/images/hero-day.jpg'),
  },
  {
    name: 'night',
    preferred: path.join(HERO_DIR, 'plate-night.png'),
    fallback: path.resolve('public/images/hero-night.jpg'),
  },
];

for (const { name, preferred, fallback } of pairs) {
  const src = fs.existsSync(preferred) ? preferred : fallback;
  if (!fs.existsSync(src)) {
    console.warn(`Skipping ${name}: neither ${preferred} nor ${fallback} found.`);
    continue;
  }
  const usingFallback = src === fallback;
  const outDesktop = path.join(HERO_DIR, `plate-${name}-1920.webp`);
  const outMobile = path.join(HERO_DIR, `plate-${name}-960.webp`);

  await sharp(src)
    .rotate()
    .resize({ width: 1920, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outDesktop);

  await sharp(src)
    .rotate()
    .resize({ width: 960, withoutEnlargement: true })
    .webp({ quality: 82 })
    .toFile(outMobile);

  console.log(
    `Generated plate-${name}-1920.webp & plate-${name}-960.webp from ${path.basename(src)}${
      usingFallback ? ' (fallback until plate PNG supplied)' : ''
    }`
  );
}
