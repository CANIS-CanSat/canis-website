import { FiYoutube, FiGithub, FiInstagram } from 'svelte-icons-pack/fi';
import { locales } from '#lib/i18n.svelte.js';

// The URLs of the images in `dir` (e.g. 'assets/images/GalleryPictures'),
// listed at build time in vite.config.js.
export function listImages(dir) {
  return (__IMAGE_LISTS__[dir] ?? []).map((file) => `/${dir}/${file}`);
}

// The language picked with the language button, kept in localStorage.
// Storage can be blocked (private modes, strict settings): then nothing is kept.
const SAVED_LOCALE = 'lang';

export function savedLocale() {
  try {
    const saved = localStorage.getItem(SAVED_LOCALE);
    return locales.includes(saved) ? saved : null;
  } catch {
    return null;
  }
}

export function saveLocale(locale) {
  try {
    localStorage.setItem(SAVED_LOCALE, locale);
  } catch {
    // not remembered; the page still switches
  }
}

// The first of the browser's languages the site has, else English.
export function preferredLocale() {
  for (const tag of navigator.languages ?? [navigator.language]) {
    const base = tag?.toLowerCase().split('-')[0];
    if (locales.includes(base)) return base;
  }
  return 'en';
}

export const socialLinks = [
  {
    icon: FiYoutube,
    url: 'https://www.youtube.com/@canisrmg',
    name: 'YouTube',
  },
  { icon: FiGithub, url: 'https://github.com/CANIS-CanSat', name: 'GitHub' },
  {
    icon: FiInstagram,
    url: 'https://www.instagram.com/canisrmg/',
    name: 'Instagram',
  },
];
