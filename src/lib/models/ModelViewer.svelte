<script>
  import { onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';
  import { Icon } from 'svelte-icons-pack';
  import { LuX } from 'svelte-icons-pack/lu';
  import { t } from '$lib/translations';

  export let config;
  export let onClose = () => {};

  // Render at the end of <body>, out of the page's stacking and transforms.
  function portal(node) {
    document.body.appendChild(node);
    return { destroy: () => node.remove() };
  }

  const LABEL_W = 300;
  const GAP = 56;

  let canvas;
  let wrap;
  let stage = null;
  let status = 'loading';
  let exploded = true;
  let touch = false;
  let W = 0;
  let H = 0;

  // the selected part and the point on it the label points at
  let selected = null;
  let dot = null;
  let labelEl;
  let labelH = 0;

  $: textKey = selected ? config.labels[selected.id] : null;
  $: group = config.year === 2025 ? 'parts2025' : 'parts2026';

  function updateCallout() {
    if (!selected || !stage) {
      dot = null;
      return;
    }
    const p = stage.project(selected.id, selected.local);
    dot = p && !p.behind ? p : null;
  }

  async function select(hit) {
    if ((hit?.id ?? null) === (selected?.id ?? null) && hit) {
      selected = hit; // same part, follow the pointer to the new spot
    } else {
      selected = hit;
    }
    stage?.highlight(hit?.id ?? null);
    stage?.hold(!!hit);
    updateCallout();
    await tick();
    labelH = labelEl?.offsetHeight ?? 0;
  }

  onMount(() => {
    touch = !matchMedia('(hover: hover) and (pointer: fine)').matches;
    const onKey = (event) => {
      if (event.key === 'Escape') onClose();
    };
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);

    let disposed = false;
    (async () => {
      try {
        const { createStage } = await import('./engine.js');
        const s = await createStage(canvas, {
          url: config.url,
          config,
          interactive: true,
          onChange: updateCallout,
        });
        if (disposed) return s.dispose();
        stage = s;
        status = 'ready';
      } catch (error) {
        console.error(error);
        status = 'error';
      }
    })();

    return () => {
      disposed = true;
      stage?.dispose();
      document.documentElement.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
      cancelAnimationFrame(pickFrame);
    };
  });

  // ---- pointer handling: hover with a mouse, tap on touch screens ----
  let down = null;
  let moved = false;
  let pickFrame = 0;
  let pointer = null;

  // at most one raycast per frame, however fast the pointer moves
  function pickSoon(x, y) {
    pointer = { x, y };
    if (pickFrame) return;
    pickFrame = requestAnimationFrame(() => {
      pickFrame = 0;
      if (stage && pointer && !down) select(stage.pick(pointer.x, pointer.y));
    });
  }

  function pointerMove(event) {
    if (!stage) return;
    if (down && Math.hypot(event.clientX - down.x, event.clientY - down.y) > 6)
      moved = true;
    if (event.pointerType === 'mouse' && !down)
      pickSoon(event.clientX, event.clientY);
  }

  function pointerDown(event) {
    down = { x: event.clientX, y: event.clientY };
    moved = false;
    if (event.pointerType === 'mouse') select(null);
  }

  function pointerUp(event) {
    const wasTap = down && !moved;
    down = null;
    if (!stage) return;
    if (wasTap || event.pointerType === 'mouse') {
      select(stage.pick(event.clientX, event.clientY));
    }
  }

  function pointerLeave(event) {
    pointer = null;
    if (event.pointerType === 'mouse' && !down) select(null);
  }

  function toggle() {
    exploded = !exploded;
    select(null);
    stage?.explode(exploded);
  }

  // ---- callout geometry ----
  $: narrow = W < 720;
  $: right = dot ? dot.x < W / 2 : true;
  $: labelX = dot
    ? right
      ? Math.min(W - LABEL_W - 16, dot.x + GAP + 40)
      : Math.max(16, dot.x - GAP - 40 - LABEL_W)
    : 0;
  $: labelY = dot ? Math.max(88, Math.min(H - labelH - 96, dot.y - 46)) : 0;
  $: elbowX = dot ? (right ? labelX - 16 : labelX + LABEL_W + 16) : 0;
  $: anchorY = labelY + 22;
  $: sheetTop = H - labelH - 124;
  $: path = !dot
    ? ''
    : narrow
      ? `M ${dot.x} ${dot.y} L ${dot.x} ${sheetTop}`
      : `M ${dot.x} ${dot.y} L ${elbowX} ${anchorY} L ${right ? labelX : labelX + LABEL_W} ${anchorY}`;
</script>

<div use:portal>
  <div
    class="viewer"
    role="dialog"
    aria-modal="true"
    aria-label="{config.year} {$t(`common.${config.name}`)}"
    bind:this={wrap}
    bind:clientWidth={W}
    bind:clientHeight={H}
    transition:fade|global={{ duration: 250 }}
  >
    <canvas
      bind:this={canvas}
      class:ready={status === 'ready'}
      on:pointermove={pointerMove}
      on:pointerdown={pointerDown}
      on:pointerup={pointerUp}
      on:pointerleave={pointerLeave}
    />

    {#if status === 'loading'}
      <div class="loading" aria-hidden="true" />
    {:else if status === 'error'}
      <p class="error">{$t('common.satUnavailable')}</p>
    {/if}

    <header class="top">
      <div class="title">
        <span class="year">{config.year}</span>
        <span class="name">{$t(`common.${config.name}`)}</span>
      </div>
      <button class="close" on:click={onClose} aria-label={$t('common.close')}>
        <Icon src={LuX} size="22" />
      </button>
    </header>

    {#if dot && textKey}
      <svg class="lines" width={W} height={H} aria-hidden="true">
        <path d={path} />
        <circle cx={dot.x} cy={dot.y} r="9" class="halo" />
        <circle cx={dot.x} cy={dot.y} r="4" class="dot" />
      </svg>
    {/if}

    {#if textKey}
      {#key textKey}
        <div
          class="callout"
          class:sheet={narrow}
          class:hidden={!dot}
          bind:this={labelEl}
          style={narrow
            ? ''
            : `left:${labelX}px;top:${labelY}px;width:${LABEL_W}px`}
          in:fade={{ duration: 180 }}
        >
          <h3>{$t(`common.${group}.${textKey}.name`)}</h3>
          <p>{$t(`common.${group}.${textKey}.desc`)}</p>
        </div>
      {/key}
    {/if}

    <footer class="bottom">
      <button class="toggle" on:click={toggle} disabled={status !== 'ready'}>
        {exploded ? $t('common.modelAssemble') : $t('common.modelExplode')}
      </button>
      <p class="hint">
        {touch ? $t('common.modelHintTouch') : $t('common.modelHintMouse')}
      </p>
    </footer>
  </div>
</div>

<style>
  .viewer {
    position: fixed;
    inset: 0;
    z-index: 1000;
    background: #01040e;
    overflow: hidden;
    user-select: none;
    -webkit-user-select: none;
  }

  canvas {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    touch-action: none;
    cursor: grab;
    opacity: 0;
    transition: opacity 0.6s var(--ease-out);
  }

  canvas:active {
    cursor: grabbing;
  }

  canvas.ready {
    opacity: 1;
  }

  .loading {
    position: absolute;
    left: 50%;
    top: 50%;
    width: 44px;
    height: 44px;
    margin: -22px 0 0 -22px;
    border-radius: 50%;
    border: 2px solid rgba(255, 255, 255, 0.12);
    border-top-color: var(--accent-soft);
    animation: spin 0.9s linear infinite;
  }

  @keyframes spin {
    to {
      transform: rotate(360deg);
    }
  }

  .error {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    margin: 0;
  }

  .top {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 20px clamp(16px, 3vw, 32px);
    pointer-events: none;
  }

  .title {
    display: flex;
    align-items: baseline;
    gap: 14px;
  }

  .year {
    font-size: 26px;
    letter-spacing: 0.08em;
    color: var(--title-color);
  }

  .name {
    font-size: 13px;
    letter-spacing: 0.08em;
    color: var(--accent-soft);
  }

  .close {
    pointer-events: auto;
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    background: rgba(255, 255, 255, 0.06);
    transition: background-color 0.3s;
  }

  .close:hover {
    background: rgba(85, 0, 255, 0.3);
  }

  .lines {
    position: absolute;
    inset: 0;
    pointer-events: none;
    overflow: visible;
  }

  .lines path {
    fill: none;
    stroke: var(--accent-soft);
    stroke-width: 1;
  }

  .dot {
    fill: #fff;
  }

  .halo {
    fill: rgba(138, 92, 255, 0.3);
    stroke: var(--accent-soft);
    stroke-width: 1;
  }

  .callout {
    position: absolute;
    padding: 14px 16px 16px;
    border-radius: var(--radius-md);
    border: 1px solid var(--card-border-hover);
    background: rgba(3, 12, 33, 0.94);
    pointer-events: none;
  }

  .callout.sheet {
    left: 16px;
    right: 16px;
    bottom: 124px;
  }

  .callout.hidden {
    opacity: 0;
  }

  .callout h3 {
    margin: 0 0 6px;
    font-size: 14px;
    font-weight: 400;
    letter-spacing: 0.08em;
    text-transform: uppercase;
    color: var(--title-color);
  }

  .callout p {
    margin: 0;
    font-size: 13px;
    line-height: 1.55;
  }

  .bottom {
    position: absolute;
    left: 0;
    right: 0;
    bottom: 0;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 10px;
    padding: 0 16px 20px;
    pointer-events: none;
  }

  .toggle {
    pointer-events: auto;
    height: 40px;
    padding: 0 18px;
    border-radius: var(--radius-md);
    border: 1px solid var(--card-border-hover);
    color: var(--title-color);
    background: rgba(3, 12, 33, 0.6);
    font-size: 13px;
    letter-spacing: 0.04em;
    transition: background-color 0.3s;
  }

  .toggle:hover {
    background: rgba(85, 0, 255, 0.25);
  }

  .hint {
    margin: 0;
    font-size: 12px;
    text-align: center;
    opacity: 0.8;
  }
</style>
