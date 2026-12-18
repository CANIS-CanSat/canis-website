<script>
  import '../app.css';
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
  <div
    transition:fade
    on:click={closeModal}
    slot="backdrop"
    class="backdrop"
    role="presentation"
  />
</Modals>
<slot />

<style>
  .backdrop {
    position: fixed;
    inset: 0;
    z-index: 999;
    background: rgba(1, 4, 14, 0.8);
    backdrop-filter: blur(12px);
    -webkit-backdrop-filter: blur(12px);
  }
</style>
