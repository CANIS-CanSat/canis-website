<script>
  import { onMount } from 'svelte';
  import { t } from '#lib/i18n.svelte.js';
  import ModelViewer from './ModelViewer.svelte';

  let { config } = $props();

  let canvas = $state();
  let stage = null;
  let status = $state('idle'); // idle | loading | ready | error
  let wantApart = false; // hovered before the model finished loading
  let opening = false;
  let viewerOpen = $state(false);
  let destroyed = false;

  async function init() {
    if (status !== 'idle') return;
    status = 'loading';
    try {
      const { createStage } = await import('./engine.js');
      const s = await createStage(canvas, { url: config.url, config });
      if (destroyed) return s.dispose();
      stage = s;
      status = 'ready';
      if (wantApart) {
        stage.explode(true);
        stage.spin(true);
      }
    } catch (error) {
      console.error(error);
      status = 'error';
    }
  }

  onMount(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          init();
        }
      },
      { rootMargin: '600px 0px' }
    );
    io.observe(canvas);
    return () => {
      destroyed = true;
      io.disconnect();
      stage?.dispose();
    };
  });

  function enter(event) {
    if (event.pointerType !== 'mouse') return;
    wantApart = true;
    stage?.explode(true);
    stage?.spin(true);
  }

  function leave(event) {
    if (event.pointerType !== 'mouse' || opening) return;
    wantApart = false;
    stage?.spin(false);
    stage?.explode(false);
  }

  function closed() {
    viewerOpen = false;
    opening = false;
    wantApart = false;
    stage?.spin(false);
    stage?.explode(false);
  }

  // With a mouse the model is already coming apart on the card, so the viewer
  // opens taken apart. Otherwise (touch screens, the keyboard) it opens at
  // once, put together, and comes apart in the viewer.
  let openAssembled = $state(false);
  function explore() {
    if (status === 'error' || opening) return;
    opening = true;
    openAssembled = !(stage && wantApart);
    viewerOpen = true;
    stage?.spin(false); // the viewer covers the card
  }

  function key(event) {
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      explore();
    }
  }
</script>

<div
  class="model"
  role="button"
  tabindex="0"
  aria-label="{t('modelExplore')}: {config.year} {t(config.name)}"
  onpointerenter={enter}
  onpointerleave={leave}
  onclick={explore}
  onkeydown={key}
>
  <div class="stage">
    <canvas class={{ ready: status === 'ready' }} bind:this={canvas}></canvas>
    {#if status !== 'ready' && status !== 'error'}
      <div
        class={['skeleton', { loading: status === 'loading' }]}
        aria-hidden="true"
      ></div>
    {/if}
    {#if status === 'error'}
      <p class="error">{t('satUnavailable')}</p>
    {/if}
  </div>
  {#if status !== 'error'}
    <span class="explore" aria-hidden="true">
      <!-- a CanSat whose halves come apart with the model -->
      <svg viewBox="0 0 24 24" width="18" height="18">
        <g class="upper">
          <ellipse cx="12" cy="6" rx="6" ry="2.4" />
          <path d="M6 6v6c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4V6" />
        </g>
        <path
          class="lower"
          d="M6 12c0 1.3 2.7 2.4 6 2.4s6-1.1 6-2.4v6c0 1.3-2.7 2.4-6 2.4S6 19.3 6 18z"
        />
      </svg>
      {t('modelExplore')}
    </span>
  {/if}
</div>

{#if viewerOpen}
  <ModelViewer {config} assembled={openAssembled} onClose={closed} />
{/if}

<style>
  .model {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-bottom: 8px;
    border-radius: var(--radius-md);
    cursor: pointer;
    outline: none;
  }

  .model:focus-visible {
    box-shadow: 0 0 0 2px var(--accent-soft);
  }

  .stage {
    position: relative;
    aspect-ratio: 4 / 5;
    width: 100%;
  }

  canvas {
    display: block;
    width: 100%;
    height: 100%;
    opacity: 0;
    transition: opacity 0.6s var(--ease-out);
  }

  canvas.ready {
    opacity: 1;
  }

  .skeleton {
    position: absolute;
    inset: 12% 30%;
    border-radius: var(--radius-lg);
    background: linear-gradient(
        100deg,
        transparent 30%,
        rgba(255, 255, 255, 0.06) 50%,
        transparent 70%
      ),
      rgba(255, 255, 255, 0.03);
    background-size: 250% 100%;
  }

  .skeleton.loading {
    animation: shimmer 1.6s linear infinite;
  }

  @keyframes shimmer {
    from {
      background-position: 120% 0;
    }
    to {
      background-position: -120% 0;
    }
  }

  .error {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
    padding: 24px;
    text-align: center;
  }

  /* Looks like a button, a slim one like the gallery's shuffle, and fills
     with the accent while hovered; the whole model is what is clicked. */
  .explore {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 40px;
    padding: 0 18px 0 14px;
    border-radius: var(--radius-md);
    border: 1px solid rgba(138, 92, 255, 0.55);
    color: var(--title-color);
    background: rgba(85, 0, 255, 0.16);
    font-size: 14px;
    letter-spacing: 0.03em;
    white-space: nowrap;
    transition:
      background-color 0.35s var(--ease-out),
      border-color 0.35s var(--ease-out),
      transform 0.3s var(--ease-out);
  }

  .explore svg {
    flex: none;
    overflow: visible;
    fill: none;
    stroke: #b79bff;
    stroke-width: 1.4;
    stroke-linejoin: round;
    transition: stroke 0.35s var(--ease-out);
  }

  .upper,
  .lower {
    transition: transform 0.5s var(--ease-out);
  }

  .model:hover .explore,
  .model:focus-visible .explore {
    border-color: var(--accent-soft);
    background: var(--accent-color);
  }

  .model:hover .explore svg,
  .model:focus-visible .explore svg {
    stroke: var(--title-color);
  }

  .model:hover .upper,
  .model:focus-visible .upper {
    transform: translateY(-3px);
  }

  .model:hover .lower,
  .model:focus-visible .lower {
    transform: translateY(3px);
  }

  .model:active .explore {
    transform: scale(0.97);
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }

    .explore,
    .upper,
    .lower {
      transition-duration: 0.01s;
    }
  }
</style>
