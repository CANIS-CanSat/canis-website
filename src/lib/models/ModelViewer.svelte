<script>
  import { onMount, tick } from 'svelte';
  import { fade } from 'svelte/transition';
  import { Icon } from 'svelte-icons-pack';
  import { LuX } from 'svelte-icons-pack/lu';
  import { t } from '#lib/i18n.svelte.js';

  // assembled: open put together and come apart in view (touch screens, the keyboard)
  let { config, assembled = false, onClose = () => {} } = $props();

  // Render at the end of <body>, out of the page's stacking and transforms,
  // and behave as a modal dialog: the page behind is inert (out of reach of
  // Tab and screen readers) while it is open, focus starts on the close
  // button and returns to the model that opened it.
  function portal(node) {
    const opener = document.activeElement;
    document.body.appendChild(node);
    const behind = [...document.body.children].filter(
      (el) => el !== node && !el.inert
    );
    for (const el of behind) el.inert = true;
    node.querySelector('.close')?.focus({ preventScroll: true });
    return () => {
      for (const el of behind) el.inert = false;
      node.remove();
      opener?.focus?.({ preventScroll: true });
    };
  }

  const LABEL_W = 300;
  const GAP = 56;

  let canvas = $state();
  let viewerEl = $state();
  let stage = null;
  let status = $state('loading');
  let exploded = $state(true);

  // The controls hint shows only if nobody has touched the model three
  // seconds after it appears, and goes as soon as someone does.
  const HINT_DELAY = 3000;
  let hint = $state(false);
  let interacted = false;
  let hintTimer = 0;
  function interact() {
    interacted = true;
    hint = false;
    clearTimeout(hintTimer);
  }
  let touch = $state(false);
  let W = $state(0);
  let H = $state(0);

  // the selected part and the point on it the label points at
  let selected = $state(null);
  let dot = $state(null);
  let labelEl = $state();
  let labelH = $state(0);

  let textKey = $derived(selected ? config.labels[selected.id] : null);
  let group = $derived(config.year === 2025 ? 'parts2025' : 'parts2026');

  function updateCallout() {
    if (!selected || !stage) {
      dot = null;
      return;
    }
    const p = stage.project(selected.id, selected.local);
    dot = p && !p.behind ? p : null;
  }

  async function select(hit) {
    selected = hit;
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
      else if (event.key === 'Tab') cycleFocus(event);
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
          assembled,
          onChange: updateCallout,
        });
        if (disposed) return s.dispose();
        stage = s;
        status = 'ready';
        if (assembled) stage.explode(true);
        hintTimer = setTimeout(() => (hint = !interacted), HINT_DELAY);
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
      clearTimeout(hintTimer);
    };
  });

  // Tab and Shift+Tab go round the viewer's buttons and never leave it. This
  // is done here, not by the browser: browsers move on to their own toolbar
  // after the last button, and Safari skips buttons unless set not to.
  function cycleFocus(event) {
    const items = [...viewerEl.querySelectorAll('button:not(:disabled)')];
    if (!items.length) return;
    event.preventDefault();
    const i = items.indexOf(document.activeElement);
    const back = event.shiftKey;
    const next =
      i === -1
        ? back
          ? items.length - 1
          : 0
        : (i + (back ? -1 : 1) + items.length) % items.length;
    items[next].focus();
  }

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
    interact();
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
    interact();
    exploded = !exploded;
    select(null);
    stage?.explode(exploded);
  }

  // ---- callout geometry ----
  let narrow = $derived(W < 720);
  let right = $derived(dot ? dot.x < W / 2 : true);
  let labelX = $derived(
    dot
      ? right
        ? Math.min(W - LABEL_W - 16, dot.x + GAP + 40)
        : Math.max(16, dot.x - GAP - 40 - LABEL_W)
      : 0
  );
  let labelY = $derived(
    dot ? Math.max(88, Math.min(H - labelH - 96, dot.y - 46)) : 0
  );
  let elbowX = $derived(
    dot ? (right ? labelX - 16 : labelX + LABEL_W + 16) : 0
  );
  let anchorY = $derived(labelY + 22);
  let sheetTop = $derived(H - labelH - 124);
  let path = $derived(
    !dot
      ? ''
      : narrow
        ? `M ${dot.x} ${dot.y} L ${dot.x} ${sheetTop}`
        : `M ${dot.x} ${dot.y} L ${elbowX} ${anchorY} L ${right ? labelX : labelX + LABEL_W} ${anchorY}`
  );
</script>

<div {@attach portal}>
  <div
    class="viewer"
    role="dialog"
    aria-modal="true"
    aria-label="{config.year} {t(config.name)}"
    bind:this={viewerEl}
    bind:clientWidth={W}
    bind:clientHeight={H}
    transition:fade|global={{ duration: 250 }}
  >
    <canvas
      class={{ ready: status === 'ready' }}
      bind:this={canvas}
      onpointermove={pointerMove}
      onpointerdown={pointerDown}
      onpointerup={pointerUp}
      onpointerleave={pointerLeave}
      onwheel={interact}
    ></canvas>

    {#if status === 'loading'}
      <div class="loading" aria-hidden="true"></div>
    {:else if status === 'error'}
      <p class="error">{t('satUnavailable')}</p>
    {/if}

    <header class="top">
      <div class="title">
        <span class="year">{config.year}</span>
        <span class="name">{t(config.name)}</span>
      </div>
      <button class="close" onclick={onClose} aria-label={t('close')}>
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
          class={['callout', { sheet: narrow, hidden: !dot }]}
          bind:this={labelEl}
          style={narrow
            ? ''
            : `left:${labelX}px;top:${labelY}px;width:${LABEL_W}px`}
          in:fade={{ duration: 180 }}
        >
          <h3>{t(`${group}.${textKey}.name`)}</h3>
          <p>{t(`${group}.${textKey}.desc`)}</p>
        </div>
      {/key}
    {/if}

    <footer class="bottom">
      <p class={['hint', { shown: hint }]} aria-hidden={!hint}>
        {touch ? t('modelHintTouch') : t('modelHintMouse')}
      </p>
      <button class="toggle" onclick={toggle} disabled={status !== 'ready'}>
        {exploded ? t('modelAssemble') : t('modelExplode')}
      </button>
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
    display: none;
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
    opacity: 0;
    transition: opacity 0.4s;
  }

  .hint.shown {
    opacity: 0.8;
    transition: opacity 1.2s;
  }
</style>
