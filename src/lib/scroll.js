import { cubicInOut } from 'svelte/easing';

// Scrolls smoothly to the element with this id in `duration` ms, or at once
// for visitors who prefer reduced motion. Scrolling by hand stops it.
export function scrollToId(id, duration = 1000) {
  const target = document.getElementById(id);
  if (!target) return;
  const from = scrollY;
  const to = target.getBoundingClientRect().top + scrollY;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
    scrollTo({ top: to, behavior: 'instant' });
    return;
  }

  const inputs = ['wheel', 'touchstart', 'keydown', 'mousedown'];
  let frame;
  const stop = () => {
    cancelAnimationFrame(frame);
    for (const type of inputs) removeEventListener(type, stop);
  };
  for (const type of inputs) addEventListener(type, stop, { passive: true });

  const start = performance.now();
  const step = (now) => {
    const progress = Math.min(1, (now - start) / duration);
    scrollTo({
      top: from + (to - from) * cubicInOut(progress),
      behavior: 'instant',
    });
    if (progress < 1) frame = requestAnimationFrame(step);
    else stop();
  };
  frame = requestAnimationFrame(step);
}
