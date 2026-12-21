# CANIS website

The website of CANIS, a CanSat team from Szeged, Hungary, and a finalist of
CanSat Hungary 2025 and 2026. Visitors can take both of our CanSats apart in
3D, part by part, right in the browser, under a night sky that tilts to the
horizon as they scroll. The code was written by the team, partly with AI.

![The landing page: the CANIS title and the dog constellation of the team's logo on a starry night sky](docs/images/landing.jpg)

[![License: MPL 2.0](https://img.shields.io/badge/license-MPL%202.0-brightgreen.svg)](LICENSE)
![SvelteKit](https://img.shields.io/badge/built%20with-SvelteKit-FF3E00)
![three.js](https://img.shields.io/badge/3D-three.js-000000)
![Cloudflare](https://img.shields.io/badge/hosted%20on-Cloudflare-F38020)

Live at [canis.miszori.dev](https://canis.miszori.dev).

## Features

- **Take the CanSats apart in 3D.** Both models open in a viewer where they come apart into labelled parts that can be rotated and zoomed. The models are built from the real CAD files.
- **A sky that follows the scroll.** The landing page's stars tilt from the zenith down to a glowing horizon as the page scrolls, driven by CSS so it follows the finger or wheel at once.
- **Three languages.** English, Hungarian and German. The site opens in the browser's language, and a choice made with the language button is remembered.
- **Photo gallery.** A shuffled collage of the team's photos, with a button that opens a random next one. The collage loads small WebP thumbnails sized to each tile; the full photo loads only when opened.
- **Articles about the team.** The newest three articles about us on other websites, and the rest a click away, each with a picture, the headline and a short summary in the reader's language.
- **The team, the missions and the sponsors.** Who we are, what each CanSat measured or did, and who supported us.

## Quick start

You need Node.js 22.17 or newer (`.node-version` pins 24) and pnpm.

```bash
pnpm install
```

```bash
pnpm dev
```

Open http://localhost:5173. The photo folders are listed when the server
starts, so restart it after adding or removing photos.

There are no unit tests. After changing the models, check that no part
passes through another while they come apart:

```bash
pnpm models:check
```

## How it works

The site is fully static: SvelteKit prerenders it into `build/`, and
Cloudflare serves those files.

```
Browser ─► Cloudflare (static assets + static/_headers) ─► build/ (prerendered SvelteKit)

CAD files (STL, STEP) ─► tools/models/build.mjs ─► static/models/*.glb ─► three.js viewer

Gallery photos ─► tools/thumbs/build.mjs ─► GalleryPictures/thumbs/*.webp ─► collage
```

| Directory | What |
|-----------|------|
| `src/routes/` | The main page and the `/links` page. |
| `src/lib/` | The page sections as Svelte components, the night sky, the article list and the language files (`lang/`). |
| `src/lib/models/` | The 3D viewer (three.js) and each model's camera, labels and take-apart steps (`configs.js`). |
| `tools/models/` | Turns the CAD files in `sources/` into the compressed `.glb` models, and checks the take-apart steps for collisions. |
| `tools/thumbs/` | Makes the gallery's 480 and 960 pixel wide WebP thumbnails. |
| `tools/icons/` | Draws the icons and the link preview from the landing page's logo (`pnpm icons`). |
| `static/` | Photos, models, icons, `robots.txt`, the sitemap and the security headers (`_headers`). |

Rebuild the models after changing a CAD file in `tools/models/sources/`:

```bash
pnpm models
```

After adding or removing photos in `static/assets/images/GalleryPictures/`,
make their thumbnails (the build stops if a photo has none):

```bash
pnpm thumbs
```

## Deploying

Cloudflare Workers Builds deploys `main` automatically: it runs `pnpm build`
and then `npx wrangler deploy`, which uploads `build/` as static assets to the
`canis.miszori.dev` custom domain (see `wrangler.jsonc`). Cloudflare limits
each file to 25 MiB.

To deploy by hand instead, log in with `npx wrangler login` and run:

```bash
pnpm deploy
```

## Security

- **Content Security Policy.** Each page carries a policy that allows everything, fonts included, only from the site itself (inline scripts by hash), apart from Cloudflare's analytics, which limits what injected markup could load or run.
- **No framing.** `frame-ancestors 'none'` and `X-Frame-Options: DENY` stop other sites from embedding the page, against clickjacking.
- **Fewer leaks and permissions.** `Referrer-Policy` sends only the origin to other sites, `Permissions-Policy` turns off the camera, microphone, location and motion sensors, and `Cross-Origin-Opener-Policy` isolates the page from windows it opens.
- **A place to report problems.** `/.well-known/security.txt` gives the contact address and the security policy, so whoever finds a vulnerability knows where to send it.
- **No cookies.** The chosen language is kept in the browser's localStorage, the font is served from the site rather than Google Fonts, and Cloudflare Web Analytics counts visits without cookies.

When adding anything loaded from another site (a font, an embed, a
script), allow its origin in the `csp` directives in `vite.config.js`, or
the browser will block it. The hash of the inline script in `src/app.html` is
computed at build time, so editing that script needs no change there.

`static/.well-known/security.txt` expires on 1 December 2027; move its
`Expires` date forward (at most a year ahead) before then.

## License

The website's code is [MPL 2.0](LICENSE). The photos, the CANIS logo and the
other images are © CANIS, except for sponsor logos and article pictures, which
belong to their owners. The CanSat models and project details are MIT, as in
their archives: [CanSat 2025](https://github.com/CANIS-CanSat/CANIS-CanSat-2025)
and [DroneSat 2026](https://github.com/CANIS-CanSat/CANIS-DroneSat-2026).
