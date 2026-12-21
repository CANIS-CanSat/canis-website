// Draws the site's icons and the link preview from the logo as it looks on
// the landing page (violet lines, ring-shaped joints, night sky):
// `pnpm icons`. The lines get thicker as the icons get smaller.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const STATIC = path.resolve(HERE, '../../static');
const VIOLET = '#5500ff';
const LIGHT_VIOLET = '#8a5cff'; // in browser tabs, where the other is too dark

// the drawing itself, from the landing page
const landing = fs.readFileSync(
  path.resolve(HERE, '../../src/lib/SatPictures.svelte'),
  'utf8'
);
const drawing = (id) =>
  landing.match(new RegExp(`id="${id}"[\\s\\S]*?\\sd="([^"]+)"`))[1];
const LINES = drawing('path5');
// each joint is a circle path that starts 5 units right of its centre
const JOINTS = [];
let at = [0, 0];
for (const [, cmd, x, y] of drawing('circle20').matchAll(
  /([mM])\s*(-?[\d.]+),(-?[\d.]+)/g
)) {
  at = cmd === 'M' ? [+x, +y] : [at[0] + +x, at[1] + +y];
  JOINTS.push([at[0] - 5, at[1]]);
}

const logo = ({ line, ring, hole }, colour = VIOLET, centre = '#000014') =>
  `<path d="${LINES}" fill="none" stroke="${colour}" stroke-width="${line}" stroke-linecap="round" stroke-linejoin="round"/>` +
  JOINTS.map(
    ([x, y]) =>
      `<circle cx="${x}" cy="${y}" r="${ring}" fill="${colour}"/>` +
      (hole ? `<circle cx="${x}" cy="${y}" r="${hole}" fill="${centre}"/>` : '')
  ).join('');

// Optical centre: halfway between the middle of the drawing's outline and its
// centre of weight. The head makes the logo top-heavy, so this sets it a
// little lower and further left than its outline alone would.
async function opticalCentre(weights) {
  const [x0, y0, size, px] = [-70, 0, 320, 640];
  const { data } = await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="${x0} ${y0} ${size} ${size}">${logo(weights, '#fff', '#fff')}</svg>`
    )
  )
    .extractChannel('alpha')
    .raw()
    .toBuffer({ resolveWithObject: true });
  let [sum, sx, sy, l, r, t, b] = [0, 0, 0, px, 0, px, 0];
  for (let i = 0; i < data.length; i++) {
    const a = data[i];
    if (!a) continue;
    const x = i % px;
    const y = Math.floor(i / px);
    sum += a;
    sx += a * x;
    sy += a * y;
    if (a > 127) {
      l = Math.min(l, x);
      r = Math.max(r, x);
      t = Math.min(t, y);
      b = Math.max(b, y);
    }
  }
  const unit = size / px;
  const box = [(l + r + 1) / 2, (t + b + 1) / 2];
  const mass = [sx / sum + 0.5, sy / sum + 0.5];
  return [0, 1].map((k) => [x0, y0][k] + ((box[k] + mass[k]) / 2) * unit);
}

// a few of the landing page's stars; the same ones every time
function stars(count, x, y, size) {
  let seed = 7;
  const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  let out = '';
  for (let i = 0; i < count; i++) {
    const [cx, cy] = [x + random() * size, y + random() * size];
    const r = 0.25 + random() ** 3 * 0.75;
    out += `<circle cx="${cx.toFixed(1)}" cy="${cy.toFixed(1)}" r="${r.toFixed(2)}" fill="#dfe3ff" opacity="${(0.3 + random() * 0.6).toFixed(2)}"/>`;
  }
  return out;
}

// span: how many of the drawing's units the square shows (the logo is 255 wide)
async function icon({ span, weights, colour = VIOLET, starCount = 0 }) {
  const [cx, cy] = await opticalCentre(weights);
  const [x, y] = [cx - span / 2, cy - span / 2];
  const square = `x="${x.toFixed(2)}" y="${y.toFixed(2)}" width="${span}" height="${span}"`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${x.toFixed(2)} ${y.toFixed(2)} ${span} ${span}"><defs><radialGradient id="sky"><stop offset="0" stop-color="#000028"/><stop offset="1" stop-color="#000005"/></radialGradient></defs><rect ${square} fill="url(#sky)"/>${stars(starCount, x, y, span)}${logo(weights, colour)}</svg>`;
}

const LARGE = { line: 4.6, ring: 8.2, hole: 4.2 };
const MEDIUM = { line: 7.5, ring: 11.5, hole: 5.2 };
const SMALL = { line: 13, ring: 17, hole: 5.5 };
const TINY = { line: 17, ring: 17, hole: 0 };

const png = (svg, size) =>
  sharp(Buffer.from(svg), { density: 300 })
    .resize(size, size)
    .png({ compressionLevel: 9 })
    .toBuffer();
const save = (name, data) => fs.writeFileSync(path.join(STATIC, name), data);

const preview = await icon({ span: 360, weights: LARGE, starCount: 70 });
const app = await icon({ span: 330, weights: MEDIUM, starCount: 40 });
const tab = await icon({ span: 308, weights: SMALL, colour: LIGHT_VIOLET });
const tiny = await icon({ span: 300, weights: TINY, colour: LIGHT_VIOLET });
// Android crops maskable icons to a circle 80% across
const maskable = await icon({ span: 440, weights: MEDIUM, starCount: 60 });

save('og-image.png', await png(preview, 600));
save('icon-512.png', await png(app, 512));
save('icon-192.png', await png(app, 192));
save('icon-maskable-512.png', await png(maskable, 512));
save('apple-touch-icon.png', await png(app, 180));
save('favicon.svg', tab + '\n');

// favicon.ico: a small header, one directory entry per size, then the PNGs
const sizes = [16, 32, 48];
const images = [];
for (const size of sizes) images.push(await png(size < 32 ? tiny : tab, size));
const head = Buffer.alloc(6 + 16 * sizes.length);
head.writeUInt16LE(1, 2);
head.writeUInt16LE(sizes.length, 4);
let offset = head.length;
sizes.forEach((size, i) => {
  const e = 6 + 16 * i;
  head.writeUInt8(size, e);
  head.writeUInt8(size, e + 1);
  head.writeUInt16LE(1, e + 4);
  head.writeUInt16LE(32, e + 6);
  head.writeUInt32LE(images[i].length, e + 8);
  head.writeUInt32LE(offset, e + 12);
  offset += images[i].length;
});
save('favicon.ico', Buffer.concat([head, ...images]));

const [ox, oy] = await opticalCentre(LARGE);
console.log(`icons drawn, optical centre ${ox.toFixed(1)}, ${oy.toFixed(1)}`);
