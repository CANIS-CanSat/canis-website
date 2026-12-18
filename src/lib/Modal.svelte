<script>
  import { onMount } from 'svelte';
  import { fade, scale } from 'svelte/transition';
  import { closeModal } from 'svelte-modals';
  import { Icon } from 'svelte-icons-pack';
  import { LuX } from 'svelte-icons-pack/lu';
  import { t } from '$lib/translations';

  export let isOpen;
  export let img;

  onMount(() => {
    const onKey = (event) => {
      if (event.key === 'Escape') closeModal();
    };
    const { overflow } = document.documentElement.style;
    document.documentElement.style.overflow = 'hidden';
    document.addEventListener('keydown', onKey);
    return () => {
      document.documentElement.style.overflow = overflow;
      document.removeEventListener('keydown', onKey);
    };
  });
</script>

{#if isOpen}
  <!-- clicking the empty area around the photo closes it; Escape is handled above -->
  <!-- svelte-ignore a11y-no-noninteractive-element-interactions a11y-click-events-have-key-events -->
  <div
    role="dialog"
    aria-modal="true"
    class="modal"
    on:click|self={closeModal}
    tabindex="-1"
  >
    <img
      class="image"
      src={img}
      alt=""
      in:scale={{ start: 0.94, duration: 350 }}
      out:fade={{ duration: 200 }}
    />
    <button class="close" on:click={closeModal} aria-label={$t('common.close')}>
      <Icon src={LuX} size="22" />
    </button>
  </div>
{/if}

<style>
  .modal {
    position: fixed;
    inset: 0;
    z-index: 1000;
    display: grid;
    place-items: center;
    padding: 24px;
  }

  .image {
    max-width: min(92vw, 1400px);
    max-height: 86vh;
    border-radius: var(--radius-md);
    box-shadow:
      0 30px 90px -20px rgba(0, 0, 0, 0.9),
      0 0 0 1px rgba(255, 255, 255, 0.1);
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
