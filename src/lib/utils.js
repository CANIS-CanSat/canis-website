import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
import { Icon } from 'svelte-icons-pack';
import { FiYoutube, FiGithub, FiInstagram } from 'svelte-icons-pack/fi';
import { onMount } from 'svelte';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function preventScroll(e) {
  e.preventDefault();
}

export async function loadImages(images, dir) {
  try {
    const response = await fetch(`/api/images?dir=${dir}`);
    const data = await response.json();

    if (Array.isArray(data)) {
      images.splice(
        0,
        images.length,
        ...data.map((image) => `/${dir}/${image}`)
      );
    } else if (data.error) {
      console.error('API error:', data.error);
      images.length = 0;
    } else {
      console.error('Unexpected response format:', data);
      images.length = 0;
    }
  } catch (error) {
    console.error('error:', error);
  }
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
  console.log(isTouchscreen);
};
