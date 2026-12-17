<script>
  import Nav from '$lib/Nav.svelte';
  import { Modals, closeModal } from 'svelte-modals';
  import { fade } from 'svelte/transition';
  import { locale } from '$lib/translations';
  import { setup, getCookie, setCookie } from '$lib/utils';
  import { onMount } from 'svelte';

  onMount(() => {
    setup();

    let unsubscribe;
    setTimeout(() => {
      unsubscribe = locale.subscribe((val) => {
        setCookie('locale', val, 365);
      });
      // ↓ ne kerdezd, miert mukodik
    }, 0);

    const loc = getCookie('locale');
    if (loc) {
      locale.set(loc);
    }

    return () => unsubscribe();
  });
</script>

<Nav />
<Modals>
  <div transition:fade on:click={closeModal} slot="backdrop" class="backdrop" />
</Modals>
<slot />

<style lang="stylus">
  .backdrop
    position: fixed
    top: 0
    bottom: 0
    left: 0
    right: 0
    background: rgba(0, 0, 0, 0.5)
    filter: blur(2px)
</style>
