import { writable } from 'svelte/store';

export const animationTrigger = writable(false);

export function triggerAnimation() {
  animationTrigger.set(true);
}
