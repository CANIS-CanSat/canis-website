<script>
  import '../app.css';
  import { preventScroll } from '$lib/utils';
  import { onMount, onDestroy } from 'svelte';
  import { closeModal } from 'svelte-modals';

  export let isOpen;
  export let img;

  onMount(() => {
    document.addEventListener('touchmove', preventScroll, {
      passive: false,
    });
    document.addEventListener('wheel', preventScroll, {
      passive: false,
    });
    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape') {
        closeModal();
      }
    });
  });

  onDestroy(() => {
    document.removeEventListener('touchmove', preventScroll);
    document.removeEventListener('wheel', preventScroll);
  });
</script>

{#if isOpen}
  <div class="backdrop" />
  <div role="dialog" class="modal">
    <img
      class="z-[9] max-w-[90vw] max-h-[90vh] rounded-[25px] image"
      src={img}
    />
    <button
      class="flex z-[10] actions aspect-square items-center justify-center text-center"
      on:click={closeModal}
    >
      X
    </button>
  </div>
{/if}

<style lang="stylus">
  .modal
    position: fixed
    top: 50%
    left: 50%
    transform: translate(-50%, -50%)
    display: flex
    justify-content: center
    align-items: center
    z-index: 1000

  .image
    border: 2px solid var(--accent-color)

  .actions
    width: 40px
    height: 40px
    position: absolute
    top: 0
    left: 0
    padding: 7.5px
    margin: 20px
    border-radius: 50%
    background-color: var(--primary-bg)
    color: var(--accent-color)
    transition: transform 0.3s ease
    &:hover
      transform: scale(1.1)
</style>
