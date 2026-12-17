<script>
  import '../app.css';
  import ScrollyVideo from 'scrolly-video/dist/ScrollyVideo.svelte';
  import { t } from '$lib/translations';
  import { onMount } from 'svelte';
  import FadeIn from '$lib/FadeIn.svelte';

  const YEARS = [2025, 2026];
  const ZOOM_WIDE = 1.12;
  const ZOOM_NARROW = 1.0;
  const PROBE_TIMEOUT = 8000; // ms to wait before treating a file as unusable
  const FALLBACK_LANG = 'en';
  const compBase = (lang) => `assets/images/CanSat/CanSat-comp-${lang}-${year}`;


  let year = YEARS[YEARS.length - 1];
  let ext = null;        // preferred alpha format: 'mov' or 'webm'
  let isNarrow = null;
  let videoSrc = null;
  let failed = false;
  let scrollArea;

  function detectExt() {
    const ua = navigator.userAgent;
    const isIOS =
      /iP(hone|ad|od)/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isDesktopSafari =
      /Safari/.test(ua) && !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua);
    if (isIOS || isDesktopSafari) return 'mov';
    const v = document.createElement('video');
    return v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mov';
  }

  // Loads just the metadata in a throwaway <video>. This fails for a missing file
  // (404 or HTML error page), an unsupported codec, or a timeout.
  const probeCache = new Map();
  function probe(url) {
    if (probeCache.has(url)) return probeCache.get(url);

    const result = new Promise((resolve) => {
      const v = document.createElement('video');
      let done = false;
      const finish = (ok) => {
        if (done) return;
        done = true;
        clearTimeout(timer);
        v.removeAttribute('src');
        v.load();
        resolve(ok);
      };
      const timer = setTimeout(() => finish(false), PROBE_TIMEOUT);
      v.preload = 'metadata';
      v.muted = true;
      v.onloadedmetadata = () => finish(v.videoWidth > 0);
      v.onerror = () => finish(false);
      v.src = url;
    });

    probeCache.set(url, result);
    return result;
  }

  async function pickSource(bases) {
      const formats = ext === 'mp4' ? ['mp4'] : [ext, 'mp4'];
      for (const base of bases) {
        for (const e of formats) {
          const url = `${base}.${e}`;
          if (await probe(url)) return url;
        }
      }
      return null;
    }

    let token = 0;
    async function load(bases) {
      const id = ++token;
      const src = await pickSource(bases);
      if (id !== token) return;
      videoSrc = src;
      failed = src === null;
    }

  function go(dir) {
    const i = YEARS.indexOf(year) + dir;
    if (i >= 0 && i < YEARS.length) year = YEARS[i];
  }

  onMount(() => {
    ext = detectExt();

    const updateSize = () => {
      isNarrow = window.innerWidth / window.innerHeight < 7 / 5;
    };
    updateSize();
    window.addEventListener('resize', updateSize);

    let acc = 0;
    let lastWheel = 0;
    let switched = false;

    const onWheel = (e) => {
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 200) {
        acc = 0;
        switched = false;
      }
      lastWheel = now;
      if (switched) return;
      acc += e.deltaX;
      if (Math.abs(acc) > 60) {
        go(acc > 0 ? 1 : -1);
        switched = true;
      }
    };

    let startX = 0;
    let startY = 0;
    const onTouchStart = (e) => {
      startX = e.touches[0].clientX;
      startY = e.touches[0].clientY;
    };
    const onTouchEnd = (e) => {
      const dx = e.changedTouches[0].clientX - startX;
      const dy = e.changedTouches[0].clientY - startY;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? 1 : -1);
    };

    scrollArea.addEventListener('wheel', onWheel, { passive: false });
    scrollArea.addEventListener('touchstart', onTouchStart, { passive: true });
    scrollArea.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      window.removeEventListener('resize', updateSize);
      scrollArea.removeEventListener('wheel', onWheel);
      scrollArea.removeEventListener('touchstart', onTouchStart);
      scrollArea.removeEventListener('touchend', onTouchEnd);
    };
  });

  // Path without extension
  $: bases =
      isNarrow === null
        ? null
        : isNarrow
          ? [`assets/images/CanSat/CanSat-mobile-${year}`]
          : [...new Set([compBase($t('common.lang')), compBase(FALLBACK_LANG)])];

    $: if (ext && bases) load(bases);

  $: usingMp4 = videoSrc?.endsWith('.mp4') ?? false;
  $: zoom = isNarrow ? ZOOM_NARROW : ZOOM_WIDE;
</script>

<div class="relative w-full flex flex-col items-center mt-24">
  <div class="text-center mb-5">
    <FadeIn>
      <h1
        class="uppercase"
        style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
      >
        {$t('common.satTitle')}
      </h1>
    </FadeIn>
  </div>

  <div class="year-selector sticky top-4 z-20 mb-4" role="tablist" aria-label="Year">
    {#each YEARS as y}
      <button
        role="tab"
        aria-selected={year === y}
        class:active={year === y}
        on:click={() => (year = y)}
      >
        {y}
      </button>
    {/each}
  </div>

  <div
    bind:this={scrollArea}
    class="scroll-area w-full"
    style="height: 600vh; --zoom: {zoom};"
  >
    {#if videoSrc}
      {#key videoSrc}
        <ScrollyVideo
          src={videoSrc}
          full={true}
          cover={true}
          useWebCodecs={usingMp4}
          frameThreshold={0.02}
        />
      {/key}
    {:else if failed}
      <p class="sticky top-1/2 text-center">Video unavailable.</p>
    {/if}
  </div>
</div>

<style lang="stylus">
  .year-selector
    display: flex
    gap: 4px
    padding: 4px
    border-radius: 9999px
    background: rgba(0, 0, 0, 0.45)
    backdrop-filter: blur(8px)

  .year-selector button
    padding: 6px 20px
    border-radius: 9999px
    font-weight: 600
    color: #fff
    opacity: 0.7
    transition: background 0.2s, opacity 0.2s

  .year-selector button:hover
    opacity: 1

  .year-selector button.active
    background: #fff
    color: #000
    opacity: 1

  .scroll-area :global(> div)
    overflow: hidden

  .scroll-area :global(video),
  .scroll-area :global(canvas)
    width: 100% !important
    height: 100% !important
    object-fit: cover
    transform: scale(var(--zoom))
    transform-origin: center center
</style>
