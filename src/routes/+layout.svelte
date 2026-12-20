<script>
  import '../app.css';
  import Nav from '#lib/Nav.svelte';
  import { setLocale, t } from '#lib/i18n.svelte.js';
  import { savedLocale, preferredLocale } from '#lib/utils.js';
  import { onMount } from 'svelte';

  let { children } = $props();

  function skip(event) {
    event.preventDefault();
    document.getElementById('content')?.focus();
  }

  onMount(() => {
    // A language picked with the language button wins, otherwise the
    // browser's.
    setLocale(savedLocale() ?? preferredLocale());
    // The site used to keep the language in a 'locale' cookie, set on every
    // visit; it uses no cookies now, so clear that one.
    document.cookie = 'locale=; max-age=0; path=/';
  });
</script>

<!-- for keyboard users: past the menu, straight to the page -->
<a class="skip" href="#content" onclick={skip}>{t('skipToContent')}</a>
<Nav />
{@render children()}

<style>
  .skip {
    position: fixed;
    top: 12px;
    left: 12px;
    z-index: 200;
    padding: 10px 16px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    background: var(--primary-bg);
    border: 1px solid var(--accent-soft);
    transform: translateY(-200%);
  }

  .skip:focus {
    transform: none;
  }

  /* <main> takes focus from the skip link; it needs no ring of its own */
  :global(main:focus) {
    outline: none;
  }
</style>
