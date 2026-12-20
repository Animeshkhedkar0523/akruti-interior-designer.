/**
 * Converts every real Google Business photo placed inside `public/images/google/`
 * into:
 *   - 1600px max-width WebP (quality 80) -> `public/images/google/webp/<name>.webp`
 *   - 600px max-width WebP thumbnail (quality 78) -> `public/images/google/thumbs/<name>.webp`
 * Originals in `public/images/google/` are kept untouched.
 *
 * Usage:
 *   1. Install sharp once: `npm install -D sharp`
 *   2. Place your downloaded photos inside `public/images/google/`
 *   3. Run: `node scripts/convert-google-photos.mjs`
 */
import fs from 'node:fs';
import path from 'node:path';

const INPUT_DIR = path.resolve('public/images/google');
const FULL_DIR = path.join(INPUT_DIR, 'webp');
const THUMB_DIR = path.join(INPUT_DIR, 'thumbs');
const SUPPORTED = new Set(['.jpg', '.jpeg', '.png', '.webp', '.avif', '.tif', '.tiff']);

async function main() {
  if (!fs.existsSync(INPUT_DIR)) {
    console.error(`Directory not found: ${INPUT_DIR}`);
    process.exit(1);
  }

  let sharp;
  try {
    sharp = (await import('sharp')).default;
  } catch {
    console.error('Missing dependency "sharp". Install it with: npm install -D sharp');
    process.exit(1);
  }

  fs.mkdirSync(FULL_DIR, { recursive: true });
  fs.mkdirSync(THUMB_DIR, { recursive: true });

  const entries = fs.readdirSync(INPUT_DIR, { withFileTypes: true }).filter((entry) => {
    if (!entry.isFile()) return false;
    return SUPPORTED.has(path.extname(entry.name).toLowerCase());
  });

  if (entries.length === 0) {
    console.log(`No image files found in ${INPUT_DIR}. Originals folder is ready.`);
    return;
  }

  for (const entry of entries) {
    const srcPath = path.join(INPUT_DIR, entry.name);
    const baseName = path
      .parse(entry.name)
      .name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');

    const fullOut = path.join(FULL_DIR, `${baseName}.webp`);
    const thumbOut = path.join(THUMB_DIR, `${baseName}.webp`);

    await sharp(srcPath)
      .rotate()
      .resize({ width: 1600, withoutEnlargement: true })
      .webp({ quality: 80 })
      .toFile(fullOut);

    await sharp(srcPath)
      .rotate()
      .resize({ width: 600, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(thumbOut);

    console.log(`Converted: ${entry.name} -> webp/${baseName}.webp & thumbs/${baseName}.webp`);
  }

  console.log(`\nDone! Processed ${entries.length} photo(s). Originals preserved.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
