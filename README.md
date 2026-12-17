# Running locally

```bash
pnpm i
pnpm dev
```

# Building

The site is fully static ([`@sveltejs/adapter-static`](https://svelte.dev/docs/kit/adapter-static)); `pnpm build` writes it to `build/`.

```bash
pnpm build
pnpm preview
```

Images and videos live in `static/assets/images/` and are served from `/assets/images/...`. The image folders are listed at build time, so restart the dev server after adding or removing images.

# Deploying

Cloudflare Workers Builds deploys `main` automatically with build command `pnpm build` and deploy command `npx wrangler deploy`, which uploads `build/` as static assets (see `wrangler.jsonc`). Each file must be at most 25 MiB.
