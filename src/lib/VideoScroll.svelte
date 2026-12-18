<script>
  import ScrollyVideo from 'scrolly-video/dist/ScrollyVideo.svelte';
  import { t } from '$lib/translations';
  import { onMount, tick } from 'svelte';
  import SectionHeading from '$lib/SectionHeading.svelte';

  const YEARS = [2025, 2026];
  const PROBE_TIMEOUT = 8000; // ms to wait before treating a file as unusable
  const FALLBACK_LANG = 'en';
  const BASE = 'assets/images/CanSat';

  let year = YEARS[YEARS.length - 1];
  let ext = null; // preferred alpha format: 'mov' (Safari) or 'webm'
  let isNarrow = null;
  let videoSrc = null;
  let failed = false;
  let loading = true;
  let scrollArea;
  let stage;
  let inAnimation = false;

  const compBase = (lang, y) => `${BASE}/CanSat-comp-${lang}-${y}`;

  function detectExt() {
    const ua = navigator.userAgent;
    const isIOS =
      /iP(hone|ad|od)/.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isDesktopSafari =
      /Safari/.test(ua) &&
      !/Chrome|Chromium|CriOS|FxiOS|Edg|OPR|Android/.test(ua);
    if (isIOS || isDesktopSafari) return 'mov';
    const v = document.createElement('video');
    return v.canPlayType('video/webm; codecs="vp9"') ? 'webm' : 'mov';
  }

  // Loads just the metadata in a throwaway <video>. Fails for a missing file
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
    const formats = [ext, 'mp4'];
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
    loading = true;
    const src = await pickSource(bases);
    if (id !== token) return;
    if (src === videoSrc) {
      loading = false;
      return;
    }
    videoSrc = src;
    failed = src === null;
    if (failed) loading = false;
  }

  // Hide the skeleton once the new video (or its decoded canvas) has a frame to show.
  async function watchReady() {
    await tick();
    const v = stage?.querySelector('video');
    if (!v) return;
    const done = () => (loading = false);
    if (v.readyState >= 2) done();
    else {
      v.addEventListener('loadeddata', done, { once: true });
      v.addEventListener('error', done, { once: true });
    }
  }

  $: if (videoSrc) watchReady();

  function go(dir) {
    const i = YEARS.indexOf(year) + dir;
    if (i >= 0 && i < YEARS.length) year = YEARS[i];
  }

  $: bases =
    isNarrow === null || ext === null
      ? null
      : isNarrow
        ? [`${BASE}/CanSat-mobile-${year}`]
        : [
            ...new Set([
              compBase($t('common.lang'), year),
              compBase(FALLBACK_LANG, year),
            ]),
          ];

  $: if (bases) load(bases);

  $: usingMp4 = videoSrc?.endsWith('.mp4') ?? false;
  // the 2026 render is 16:9; on portrait screens let it fill the stage instead of shrinking
  $: fit = isNarrow && !usingMp4 ? 'cover' : 'contain';

  onMount(() => {
    ext = detectExt();

    const updateSize = () => {
      isNarrow = innerWidth / innerHeight < 7 / 5;
    };

    // the year switcher steps aside while the animation plays
    let frame = 0;
    const updateScroll = () => {
      frame = 0;
      if (!scrollArea) return;
      const r = scrollArea.getBoundingClientRect();
      inAnimation = r.top < -24 && r.bottom > innerHeight * 0.6;
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(updateScroll);
    };

    updateSize();
    updateScroll();
    addEventListener('resize', updateSize);
    addEventListener('scroll', onScroll, { passive: true });

    // horizontal swipe / trackpad gesture switches the year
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
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.5)
        go(dx < 0 ? 1 : -1);
    };
    scrollArea.addEventListener('wheel', onWheel, { passive: false });
    scrollArea.addEventListener('touchstart', onTouchStart, { passive: true });
    scrollArea.addEventListener('touchend', onTouchEnd, { passive: true });

    return () => {
      cancelAnimationFrame(frame);
      removeEventListener('resize', updateSize);
      removeEventListener('scroll', onScroll);
      scrollArea.removeEventListener('wheel', onWheel);
      scrollArea.removeEventListener('touchstart', onTouchStart);
      scrollArea.removeEventListener('touchend', onTouchEnd);
    };
  });
</script>

<div class="shell section-pad">
  <SectionHeading title={$t('common.satTitle')} lead={$t('common.satLead')} />
</div>

<div class="switch-wrap" class:away={inAnimation}>
  <div class="year-selector" role="tablist" aria-label="Year">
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
</div>

<div
  bind:this={scrollArea}
  class="scroll-area"
  class:cover={fit === 'cover'}
  class:soft-edges={isNarrow}
  style="--fit: {fit}"
>
  <div class="overlay" aria-hidden={!loading}>
    {#if loading && !failed}
      <div class="skeleton" class:wide={!isNarrow}>
        <div class="sk-body" />
        <div class="sk-line one" />
        <div class="sk-line two" />
      </div>
    {:else if failed}
      <p class="unavailable">{$t('common.satUnavailable')}</p>
    {/if}
  </div>

  <div bind:this={stage} class="stage" class:hidden={loading}>
    {#if videoSrc}
      {#key videoSrc}
        <ScrollyVideo
          src={videoSrc}
          full={true}
          cover={false}
          useWebCodecs={usingMp4}
          frameThreshold={0.02}
        />
      {/key}
    {/if}
  </div>
</div>

<style>
  .switch-wrap {
    position: sticky;
    top: 16px;
    z-index: 20;
    display: flex;
    justify-content: center;
    margin: -8px 0 12px;
    transition:
      opacity 0.45s var(--ease-out),
      transform 0.6s var(--ease-out);
  }

  .switch-wrap.away {
    opacity: 0;
    transform: translateY(-24px);
    pointer-events: none;
  }

  .year-selector {
    display: flex;
    gap: 4px;
    padding: 4px;
    border-radius: var(--radius-lg);
    background: rgba(3, 12, 33, 0.6);
    border: 1px solid var(--card-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .year-selector button {
    min-width: 84px;
    min-height: 40px;
    padding: 6px 20px;
    border-radius: var(--radius-sm);
    font-weight: 600;
    color: #fff;
    opacity: 0.7;
    transition:
      background 0.25s,
      color 0.25s,
      opacity 0.25s;
  }

  .year-selector button:hover {
    opacity: 1;
  }

  .year-selector button.active {
    background: #fff;
    color: #000;
    opacity: 1;
  }

  .scroll-area {
    position: relative;
    width: 100%;
    height: 600vh;
  }

  /* sticky layer above the video for the skeleton and messages */
  .overlay {
    position: sticky;
    top: 0;
    height: 100vh;
    margin-bottom: -100vh;
    z-index: 2;
    display: grid;
    place-items: center;
    padding: 9vh 4vw 5vh;
    pointer-events: none;
  }

  /* the library makes its container sticky inside its parent and reads progress from it */
  .stage {
    height: 100%;
    transition: opacity 0.6s var(--ease-out);
  }

  .stage.hidden {
    opacity: 0;
  }

  /* the video area keeps headroom above and below */
  .stage :global([data-scrolly-container]) {
    box-sizing: border-box;
    padding: 9vh 4vw 5vh;
  }

  /* portrait screens crop the 16:9 render: give it more air instead */
  .cover .stage :global([data-scrolly-container]) {
    padding: 23vh 0 24vh;
  }

  @media (max-aspect-ratio: 7/5) {
    .stage :global([data-scrolly-container]) {
      padding: 17vh 15vw 13vh;
    }
  }

  /* tablets: the same narrow videos, with more room around them */
  @media (max-aspect-ratio: 7/5) and (min-width: 600px) {
    .stage :global([data-scrolly-container]) {
      padding: 18vh 16vw 14vh;
    }

    .cover .stage :global([data-scrolly-container]) {
      padding: 22vh 0 24vh;
    }
  }

  .stage :global(video),
  .stage :global(canvas) {
    display: block;
    width: 100% !important;
    height: 100% !important;
    object-fit: var(--fit);
  }

  /* the phone videos have no text labels, but parts of the 2026 drone leave the
     frame: fade the top and bottom edges so they are not cut off hard */
  .soft-edges .stage :global(video),
  .soft-edges .stage :global(canvas) {
    -webkit-mask-image: linear-gradient(
      to bottom,
      transparent,
      #000 8%,
      #000 92%,
      transparent
    );
    mask-image: linear-gradient(
      to bottom,
      transparent,
      #000 8%,
      #000 92%,
      transparent
    );
  }

  .skeleton {
    position: relative;
    width: min(42vh, 64vw);
    height: min(74vh, 120vw);
    display: grid;
    place-items: center;
  }

  .skeleton.wide {
    width: min(48vh, 34vw);
  }

  .sk-body {
    width: 62%;
    height: 82%;
    border-radius: var(--radius-lg);
    background:
      linear-gradient(
          100deg,
          rgba(255, 255, 255, 0) 30%,
          rgba(255, 255, 255, 0.08) 50%,
          rgba(255, 255, 255, 0) 70%
        )
        0 0 / 300% 100%,
      rgba(255, 255, 255, 0.045);
    border: 1px solid var(--card-border);
    animation: shimmer 1.6s linear infinite;
  }

  .sk-line {
    position: absolute;
    height: 10px;
    border-radius: 2px;
    background: rgba(255, 255, 255, 0.06);
    animation: pulse 1.6s ease-in-out infinite;
  }

  .sk-line.one {
    width: 46%;
    left: -40%;
    top: 22%;
  }

  .sk-line.two {
    width: 38%;
    right: -34%;
    top: 64%;
    animation-delay: 0.4s;
  }

  @keyframes shimmer {
    from {
      background-position:
        100% 0,
        0 0;
    }
    to {
      background-position:
        0% 0,
        0 0;
    }
  }

  @keyframes pulse {
    50% {
      opacity: 0.4;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .sk-body,
    .sk-line {
      animation: none;
    }
  }

  .unavailable {
    text-align: center;
  }
</style>
