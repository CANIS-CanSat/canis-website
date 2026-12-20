import { sveltekit } from '@sveltejs/kit/vite';
import adapter from '@sveltejs/adapter-static';
import { defineConfig } from 'vite';
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { THUMB_WIDTHS, thumbName } from './src/lib/thumbs.js';

const IMAGE_ROOT = 'static/assets/images';
const IMAGE_EXTENSIONS = ['.jpg', '.jpeg', '.png', '.svg'];

// The site is static, so the image folders are listed once at build time
// (restart the dev server after adding or removing images).
function listImageDirs() {
  const lists = {};
  for (const entry of readdirSync(IMAGE_ROOT, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    lists[`assets/images/${entry.name}`] = readdirSync(
      path.join(IMAGE_ROOT, entry.name)
    )
      .filter((file) =>
        IMAGE_EXTENSIONS.includes(path.extname(file).toLowerCase())
      )
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));
  }
  return lists;
}

// Every gallery photo needs its thumbnails, or its tile would stay empty.
function checkThumbs(photos) {
  const dir = path.join(IMAGE_ROOT, 'GalleryPictures', 'thumbs');
  const missing = photos.filter((photo) =>
    THUMB_WIDTHS.some(
      (width) => !existsSync(path.join(dir, thumbName(photo, width)))
    )
  );
  if (missing.length)
    throw new Error(
      `Gallery photos without thumbnails (run pnpm thumbs): ${missing.join(', ')}`
    );
}

const imageLists = listImageDirs();
checkThumbs(imageLists['assets/images/GalleryPictures']);

// The inline script in src/app.html (it marks the page as running JS),
// hashed here so the CSP allows exactly that script, whatever its formatting.
const appScript = readFileSync('src/app.html', 'utf8').match(
  /<script>([\s\S]*?)<\/script>/
)[1];
const appScriptHash = `sha256-${createHash('sha256').update(appScript).digest('base64')}`;

export default defineConfig({
  plugins: [
    sveltekit({
      // Fully static build in build/, served by Cloudflare as static assets (see wrangler.jsonc).
      adapter: adapter(),
      // Content Security Policy, as a <meta> tag with the hashes of SvelteKit's
      // own inline scripts. What a <meta> tag cannot carry (frame-ancestors) and
      // the other security headers are in static/_headers. Everything, fonts
      // included, comes from this site, except Cloudflare's analytics.
      csp: {
        mode: 'hash',
        directives: {
          'default-src': ['self'],
          // wasm-unsafe-eval: the 3D models' mesh decoder is WebAssembly
          'script-src': [
            'self',
            appScriptHash,
            'wasm-unsafe-eval',
            'https://static.cloudflareinsights.com',
          ],
          // unsafe-inline: Svelte's transitions and style attributes
          'style-src': ['self', 'unsafe-inline'],
          'font-src': ['self'],
          'img-src': ['self', 'data:', 'blob:'],
          // blob:: the model loader fetches its textures from blob URLs
          'connect-src': ['self', 'blob:', 'https://cloudflareinsights.com'],
          'worker-src': ['self', 'blob:'],
          'manifest-src': ['self'],
          'object-src': ['none'],
          'base-uri': ['self'],
          'form-action': ['self'],
        },
      },
    }),
  ],
  define: {
    __IMAGE_LISTS__: JSON.stringify(imageLists),
  },
  build: {
    // three.js (about 650 kB) is its own chunk, loaded only when the CanSat
    // models come close to the viewport
    chunkSizeWarningLimit: 700,
  },
});
