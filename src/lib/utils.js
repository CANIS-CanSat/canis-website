import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { FiYoutube, FiGithub, FiInstagram } from 'svelte-icons-pack/fi';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function preventScroll(e) {
  e.preventDefault();
}

// Fills `images` in place with the URLs of the images in `dir`
// (e.g. 'assets/images/GalleryPictures'), listed at build time in vite.config.js.
export function loadImages(images, dir) {
  const files = __IMAGE_LISTS__[dir] ?? [];
  images.splice(0, images.length, ...files.map((file) => `/${dir}/${file}`));
}

export function setCookie(name, value, days) {
  const expires = new Date(Date.now() + days * 864e5).toUTCString(); // Set expiration date
  document.cookie = `${name}=${encodeURIComponent(value)}; expires=${expires}; path=/`;
}

export function getCookie(name) {
  const cookies = document.cookie.split('; '); // Split on '; '
  const cookie = cookies.find((cookie) => cookie.startsWith(name + '='));

  return cookie ? cookie.substring(name.length + 1) : null;
}

export let socialLinks = [
  {
    icon: FiYoutube,
    url: 'https://www.youtube.com/@canisrmg',
    name: 'YouTube',
  },
  { icon: FiGithub, url: 'https://bit.ly/canis-gh', name: 'GitHub' },
  { icon: FiInstagram, url: 'https://bit.ly/canis-ig', name: 'Instagram' },
];

export let isTouchscreen = false;

export function setup() {
  isTouchscreen = window.matchMedia('(pointer: coarse)').matches;
}
