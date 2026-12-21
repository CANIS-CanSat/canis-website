<script>
  import { onMount } from 'svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { outline } from '#lib/outline.js';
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
  class="card lift model"
  {@attach outline}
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
  <div class="meta">
    <div>
      <span class="year">{config.year}</span>
      <h3 class="name">{t(`${config.name}`)}</h3>
    </div>
    {#if status !== 'error'}
      <span class="explore" aria-hidden="true">
        {t('modelExplore')}
      </span>
    {/if}
  </div>
</div>

{#if viewerOpen}
  <ModelViewer {config} assembled={openAssembled} onClose={closed} />
{/if}

<style>
  .model {
    display: flex;
    flex-direction: column;
    padding: 8px 8px 20px;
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

  .meta {
    display: flex;
    flex-wrap: wrap;
    align-items: flex-end;
    justify-content: space-between;
    gap: 12px 16px;
    padding: 0 12px;
  }

  .year {
    display: block;
    font-size: 30px;
    line-height: 1;
    letter-spacing: 0.08em;
    color: var(--title-color);
  }

  .name {
    margin: 8px 0 0;
    font-size: 14px;
    font-weight: 400;
    letter-spacing: 0.08em;
    color: var(--accent-soft);
  }

  /* always visible in the accent colour; underlined while hovered */
  .explore {
    padding-bottom: 3px;
    font-size: 15px;
    letter-spacing: 0.04em;
    color: var(--accent-soft);
    background: linear-gradient(currentColor, currentColor) left bottom / 0 1px
      no-repeat;
    transition:
      color 0.3s var(--ease-out),
      background-size 0.4s var(--ease-out);
  }

  .model:hover .explore,
  .model:focus-visible .explore {
    color: var(--title-color);
    background-size: 100% 1px;
  }

  @media (prefers-reduced-motion: reduce) {
    .skeleton {
      animation: none;
    }
  }
</style>
