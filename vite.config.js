import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';
import { readdirSync } from 'node:fs';
import path from 'node:path';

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

export default defineConfig({
  plugins: [sveltekit()],
  define: {
    __IMAGE_LISTS__: JSON.stringify(listImageDirs()),
  },
  build: {
    // three.js (about 650 kB) is its own chunk, loaded only when the CanSat
    // models come close to the viewport
    chunkSizeWarningLimit: 700,
  },
});
