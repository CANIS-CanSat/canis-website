<script>
  import { onMount } from 'svelte';
  import { Icon } from 'svelte-icons-pack';
  import { t } from '$lib/translations';
  import { socialLinks } from '$lib/utils';
  import { reveal } from '$lib/reveal';

  // The pill morphs into the social links: on hover (mouse), on tap (touch)
  // and on keyboard focus.
  let open = false;
  let root;
  let canHover = true;

  onMount(() => {
    canHover = matchMedia('(hover: hover)').matches;
    const onDown = (event) => {
      if (open && !root.contains(event.target)) open = false;
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  });
</script>

<div class="wrap" use:reveal>
  <div
    bind:this={root}
    class="morph"
    class:open
    role="group"
    on:mouseenter={() => canHover && (open = true)}
    on:mouseleave={() => canHover && (open = false)}
    on:focusin={() => (open = true)}
    on:focusout={(e) =>
      // relatedTarget is null when the hidden pill drops focus: stay open then
      e.relatedTarget && !root.contains(e.relatedTarget) && (open = false)}
  >
    <button
      type="button"
      class="pill"
      aria-expanded={open}
      tabindex={open ? -1 : 0}
      on:click={() => (open = true)}
    >
      {$t('common.follow')}
    </button>

    <ul class="links" aria-hidden={!open}>
      {#each socialLinks as link, i}
        <li style="--i: {i}">
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            tabindex={open ? 0 : -1}
          >
            <Icon src={link.icon} size="28" />
            <span>{link.name}</span>
          </a>
        </li>
      {/each}
    </ul>
  </div>
</div>

<style>
  .wrap {
    display: flex;
    justify-content: center;
    padding-top: clamp(72px, 12vh, 140px);
    padding-inline: 20px;
  }

  .morph {
    --w: min(400px, 100%);
    --h: 64px;
    position: relative;
    width: var(--w);
    height: var(--h);
    /* keep the outer box the same height so the page below does not jump */
    margin-block: calc((128px - var(--h)) / 2);
    border-radius: var(--radius-md);
    border: 1.5px solid transparent;
    background: var(--accent-color);
    box-shadow: 0 14px 44px -16px rgba(85, 0, 255, 0.95);
    transition:
      width 0.55s var(--ease-out),
      height 0.55s var(--ease-out),
      margin 0.55s var(--ease-out),
      border-radius 0.55s var(--ease-out),
      background 0.45s,
      border-color 0.45s,
      box-shadow 0.45s;
  }

  .morph.open {
    --w: min(480px, 100%);
    --h: 128px;
    border-radius: var(--radius-lg);
    background: rgba(85, 0, 255, 0.08);
    border-color: var(--accent-color);
    box-shadow: 0 20px 60px -24px rgba(85, 0, 255, 0.9);
  }

  .pill {
    position: absolute;
    inset: 0;
    display: grid;
    place-items: center;
    padding: 0 24px;
    border-radius: inherit;
    color: var(--title-color);
    font-size: clamp(15px, 1.2vw, 17px);
    letter-spacing: 0.02em;
    transition:
      opacity 0.3s,
      visibility 0s 0s;
  }

  .open .pill {
    opacity: 0;
    visibility: hidden;
    transition:
      opacity 0.2s,
      visibility 0s 0.2s;
  }

  .links {
    position: absolute;
    inset: 0;
    list-style: none;
    margin: 0;
    padding: 0 12px;
    display: flex;
    align-items: center;
    justify-content: space-evenly;
    visibility: hidden;
  }

  .open .links {
    visibility: visible;
  }

  .links li {
    opacity: 0;
    transform: translateY(8px);
    transition:
      opacity 0.25s,
      transform 0.25s var(--ease-out);
  }

  .open .links li {
    opacity: 1;
    transform: none;
    transition:
      opacity 0.45s calc(0.25s + var(--i) * 0.07s),
      transform 0.45s var(--ease-out) calc(0.25s + var(--i) * 0.07s);
  }

  a {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8px;
    padding: 10px 16px;
    border-radius: var(--radius-md);
    font-size: 14px;
    color: var(--font-color);
    transition:
      color 0.3s,
      background 0.3s;
  }

  a:hover,
  a:focus-visible {
    color: var(--title-color);
    background: rgba(255, 255, 255, 0.06);
  }

  @media (prefers-reduced-motion: reduce) {
    .morph,
    .links li {
      transition-duration: 0.01s !important;
    }
  }
</style>
