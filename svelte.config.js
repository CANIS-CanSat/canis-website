import adapter from '@sveltejs/adapter-static';
import sveltePreprocess from 'svelte-preprocess';
import { vitePreprocess } from '@sveltejs/vite-plugin-svelte';

/** @type {import('@sveltejs/kit').Config} */
const config = {
  kit: {
    // Fully static build in build/, served by Cloudflare as static assets (see wrangler.jsonc).
    adapter: adapter(),
  },
  preprocess: [
    sveltePreprocess({
      postcss: true,
      stylus: true,
    }),
    vitePreprocess(),
  ],
};

export default config;
