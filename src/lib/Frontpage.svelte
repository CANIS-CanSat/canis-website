<script>
  import { onMount } from 'svelte';
  import Title from '$lib/Title.svelte';
  import SatPictures from '$lib/SatPictures.svelte';
  import Scroll from '$lib/Scroll.svelte';
  import * as animateScroll from 'svelte-scrollto';

  // The hero drifts up a little slower than the page and fades as the sky tilts away.
  let content;

  onMount(() => {
    const reduce = matchMedia('(prefers-reduced-motion: reduce)');
    let frame = 0;
    const update = () => {
      frame = 0;
      const h = innerHeight;
      const p = Math.min(1, Math.max(0, scrollY / (h * 0.9)));
      const lift = reduce.matches ? 0 : scrollY * 0.25;
      content.style.transform = `translate3d(0, ${lift}px, 0)`;
      content.style.opacity = String(1 - p * p);
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
    };
  });
</script>

<div bind:this={content} class="hero-content">
  <div class="pt-[max(100px,11vh)]">
    <Title />
  </div>
  <SatPictures />
  <button
    class="scroll-hint"
    aria-label="Scroll down"
    on:click={() =>
      animateScroll.scrollTo({ element: '#competition', duration: 1400 })}
  >
    <Scroll />
  </button>
</div>

<style>
  .hero-content {
    position: relative;
    z-index: 2;
    min-height: 100vh;
    min-height: 100svh;
    display: flex;
    flex-direction: column;
    align-items: center;
    text-align: center;
    will-change: transform, opacity;
  }

  .scroll-hint {
    position: relative;
    width: 64px;
    height: 72px;
    margin: auto auto max(28px, 5vh);
    padding-top: 8px;
    cursor: pointer;
    opacity: 0.85;
    transition: opacity 0.3s;
  }

  .scroll-hint:hover {
    opacity: 1;
  }
</style>
