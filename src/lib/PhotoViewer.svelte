<script>
  import { scale } from 'svelte/transition';
  import { Icon } from 'svelte-icons-pack';
  import { LuX, LuArrowRight } from 'svelte-icons-pack/lu';
  import { t } from '#lib/i18n.svelte.js';

  // A photo over the page, in the browser's own modal dialog: Escape closes
  // it and focus returns to the photo that opened it.
  let { images = [] } = $props();

  let dialog;
  let img = $state(null);
  let upcoming = $state(null);

  // a random other photo; the next one is loaded ahead, so it shows at once
  const randomOther = (current) => {
    const others = images.filter((src) => src !== current);
    return others[Math.floor(Math.random() * others.length)] ?? current;
  };

  $effect(() => {
    if (upcoming && upcoming !== img) new Image().src = upcoming;
  });

  export function open(src) {
    img = src;
    upcoming = randomOther(src);
    dialog.showModal();
  }

  function next() {
    img = upcoming;
    upcoming = randomOther(img);
  }
</script>

<!-- a click on the dialog itself is a click beside the photo; Escape is the browser's -->
<!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_noninteractive_element_interactions -->
<dialog
  class="viewer"
  bind:this={dialog}
  aria-label={t('galleryTitle')}
  onclick={(event) => event.target === dialog && dialog.close()}
>
  {#if img}
    <div class="stack">
      {#key img}
        <img
          class="image"
          src={img}
          alt=""
          in:scale={{ start: 0.96, duration: 300 }}
        />
      {/key}
      {#if images.length > 1}
        <button class="next" type="button" onclick={next}>
          <span>{t('galleryNext')}</span>
          <Icon src={LuArrowRight} size="18" />
        </button>
      {/if}
    </div>
    <button
      class="close"
      onclick={() => dialog.close()}
      aria-label={t('close')}
    >
      <Icon src={LuX} size="22" />
    </button>
  {/if}
</dialog>

<style>
  /* the whole screen, so a click beside the photo lands on the dialog itself */
  .viewer {
    width: 100%;
    height: 100%;
    max-width: none;
    max-height: none;
    margin: 0;
    padding: 24px;
    border: 0;
    background: transparent;
    color: inherit;
  }

  .viewer[open] {
    display: grid;
    place-items: center;
  }

  .viewer::backdrop {
    background: rgba(1, 4, 14, 0.8);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }

  /* fade in and out where the browser can animate a dialog's opening and closing */
  .viewer,
  .viewer::backdrop {
    opacity: 0;
    transition:
      opacity 0.4s var(--ease-out),
      display 0.4s allow-discrete,
      overlay 0.4s allow-discrete;
  }

  .viewer[open],
  .viewer[open]::backdrop {
    opacity: 1;
  }

  @starting-style {
    .viewer[open],
    .viewer[open]::backdrop {
      opacity: 0;
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .viewer,
    .viewer::backdrop {
      transition: none;
    }
  }

  /* the page stays put behind the photo */
  :global(html:has(.viewer[open])) {
    overflow: hidden;
  }

  .stack {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 16px;
  }

  .image {
    max-width: min(92vw, 1400px);
    max-height: calc(86vh - 60px);
    border-radius: var(--radius-md);
    box-shadow:
      0 30px 90px -20px rgba(0, 0, 0, 0.9),
      0 0 0 1px rgba(255, 255, 255, 0.1);
  }

  .next {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 16px 0 20px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    font-size: 15px;
    background: rgba(3, 12, 33, 0.7);
    border: 1px solid rgba(138, 92, 255, 0.35);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition:
      background 0.3s,
      border-color 0.3s;
  }

  .next:hover {
    background: rgba(85, 0, 255, 0.32);
    border-color: rgba(138, 92, 255, 0.8);
  }

  .close {
    position: fixed;
    top: 16px;
    right: 16px;
    width: 44px;
    height: 44px;
    display: grid;
    place-items: center;
    border-radius: var(--radius-md);
    color: #fff;
    background: rgba(3, 12, 33, 0.7);
    border: 1px solid rgba(255, 255, 255, 0.15);
    backdrop-filter: blur(8px);
    -webkit-backdrop-filter: blur(8px);
    transition: background 0.3s;
  }

  .close:hover {
    background: var(--accent-color);
  }
</style>
