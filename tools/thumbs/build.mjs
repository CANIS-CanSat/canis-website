// Makes the gallery's thumbnails: `pnpm thumbs`, after adding or removing
// photos in static/assets/images/GalleryPictures.
//
// Each photo gets two WebP copies in thumbs/, 480 and 960 pixels wide, which
// the collage picks from by tile size and screen sharpness; the full photo
// is loaded only in the viewer. Thumbnails newer than their photo are kept,
// and ones whose photo is gone are removed. The build checks that every photo
// has its thumbnails (see vite.config.js).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';
import { THUMB_WIDTHS, thumbName } from '../../src/lib/thumbs.js';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DIR = path.resolve(HERE, '../../static/assets/images/GalleryPictures');
const OUT = path.join(DIR, 'thumbs');
const QUALITY = 78; // no visible loss at the sizes the tiles show

fs.mkdirSync(OUT, { recursive: true });
const photos = fs.readdirSync(DIR).filter((f) => /\.(jpe?g|png)$/i.test(f));
const wanted = new Set();
let made = 0;

for (const photo of photos) {
  const source = path.join(DIR, photo);
  for (const width of THUMB_WIDTHS) {
    const name = thumbName(photo, width);
    const target = path.join(OUT, name);
    wanted.add(name);
    if (
      fs.existsSync(target) &&
      fs.statSync(target).mtimeMs >= fs.statSync(source).mtimeMs
    )
      continue;
    await sharp(source)
      .rotate() // upright, by the photo's EXIF orientation
      .resize({ width, withoutEnlargement: true })
      .webp({ quality: QUALITY, effort: 6 })
      .toFile(target);
    made++;
  }
}

let removed = 0;
for (const file of fs.readdirSync(OUT)) {
  if (!wanted.has(file)) {
    fs.rmSync(path.join(OUT, file));
    removed++;
  }
}

console.log(
  `${photos.length} photos: ${made} thumbnails made, ${removed} removed`
);
