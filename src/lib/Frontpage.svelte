<script>
  import { onMount } from 'svelte';
  import Title from '#lib/Title.svelte';
  import SatPictures from '#lib/SatPictures.svelte';
  import Scroll from '#lib/Scroll.svelte';
  import { scrollToId } from '#lib/scroll.js';
  import { t } from '#lib/i18n.svelte.js';

  // The hero drifts up a little slower than the page and fades as the sky tilts away.
  let content = $state();

  // The arrows only appear if nobody has scrolled within three seconds, and
  // fade out as soon as someone does.
  const HINT_DELAY = 3000;
  let hint = $state(false);

  onMount(() => {
    let scrolled = scrollY > 0;
    const hintTimer = setTimeout(() => (hint = !scrolled), HINT_DELAY);
    const onFirstScroll = () => {
      scrolled = true;
      hint = false;
      removeEventListener('scroll', onFirstScroll);
    };
    addEventListener('scroll', onFirstScroll, { passive: true });

    // Browsers with scroll-driven animations do this in CSS (below).
    const scrollDriven = CSS.supports('animation-timeline: scroll()');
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
    if (!scrollDriven) {
      update();
      addEventListener('scroll', onScroll, { passive: true });
    }
    return () => {
      clearTimeout(hintTimer);
      removeEventListener('scroll', onFirstScroll);
      cancelAnimationFrame(frame);
      removeEventListener('scroll', onScroll);
    };
  });
</script>

<div bind:this={content} class="hero-content">
  <div class="title">
    <Title />
  </div>
  <SatPictures />
  <button
    class={['scroll-hint', { shown: hint }]}
    tabindex={hint ? 0 : -1}
    aria-hidden={!hint}
    aria-label={t('scrollDown')}
    onclick={() => scrollToId('competition', 1400)}
  >
    <Scroll />
  </button>
</div>

<style>
  .title {
    padding-top: max(100px, 11vh);
  }

  /* phones: the title and the drawing sit in the middle of the space between
     the language button and the arrows */
  @media (max-width: 767.98px) {
    .title {
      margin-top: auto;
      padding-top: 72px;
    }
  }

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

  /* Over the first 90% of a screen of scrolling: drifts down a quarter of
     the scroll (so it moves up slower than the page) and fades as 1 - p^2. */
  @supports (animation-timeline: scroll()) {
    .hero-content {
      animation: hero-drift linear both;
      animation-timeline: scroll(root block);
      animation-range: 0 90lvh;
    }

    @media (prefers-reduced-motion: reduce) {
      .hero-content {
        animation-name: hero-fade;
      }
    }
  }

  @keyframes hero-drift {
    0% {
      transform: translate3d(0, calc(22.5lvh * 0), 0);
      opacity: 1;
    }
    10% {
      transform: translate3d(0, calc(22.5lvh * 0.1), 0);
      opacity: 0.99;
    }
    20% {
      transform: translate3d(0, calc(22.5lvh * 0.2), 0);
      opacity: 0.96;
    }
    30% {
      transform: translate3d(0, calc(22.5lvh * 0.3), 0);
      opacity: 0.91;
    }
    40% {
      transform: translate3d(0, calc(22.5lvh * 0.4), 0);
      opacity: 0.84;
    }
    50% {
      transform: translate3d(0, calc(22.5lvh * 0.5), 0);
      opacity: 0.75;
    }
    60% {
      transform: translate3d(0, calc(22.5lvh * 0.6), 0);
      opacity: 0.64;
    }
    70% {
      transform: translate3d(0, calc(22.5lvh * 0.7), 0);
      opacity: 0.51;
    }
    80% {
      transform: translate3d(0, calc(22.5lvh * 0.8), 0);
      opacity: 0.36;
    }
    90% {
      transform: translate3d(0, calc(22.5lvh * 0.9), 0);
      opacity: 0.19;
    }
    100% {
      transform: translate3d(0, calc(22.5lvh * 1), 0);
      opacity: 0;
    }
  }

  @keyframes hero-fade {
    0% {
      opacity: 1;
    }
    10% {
      opacity: 0.99;
    }
    20% {
      opacity: 0.96;
    }
    30% {
      opacity: 0.91;
    }
    40% {
      opacity: 0.84;
    }
    50% {
      opacity: 0.75;
    }
    60% {
      opacity: 0.64;
    }
    70% {
      opacity: 0.51;
    }
    80% {
      opacity: 0.36;
    }
    90% {
      opacity: 0.19;
    }
    100% {
      opacity: 0;
    }
  }

  .scroll-hint {
    position: relative;
    width: 64px;
    height: 72px;
    margin: auto auto max(28px, 5vh);
    padding-top: 8px;
    cursor: pointer;
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.35s,
      visibility 0s 0.35s;
  }

  .scroll-hint.shown {
    opacity: 0.85;
    visibility: visible;
    transition:
      opacity 1.2s,
      visibility 0s;
  }

  .scroll-hint.shown:hover {
    opacity: 1;
  }
</style>
