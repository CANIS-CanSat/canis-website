<script>
  import '/src/app.css';
  import Menu from '$lib/Menu.svelte';
  import { Icon } from 'svelte-icons-pack';
  import { LuLanguages } from 'svelte-icons-pack/lu';
  import { locale, locales } from '$lib/translations';
  import { fade } from 'svelte/transition';
  import { socialLinks } from '$lib/utils';

  let currentLocale = $locale;
  let index = 0;
  function cycleLocale() {
    const nextIndex = (index + 1) % $locales.length;
    locale.set($locales[nextIndex]);
    index++;
  }

  $: currentLocale = $locale;
</script>

<header class="absolute t-0 w-full z-[100]">
  <nav
    class="grid grid-cols-1 lg:grid-cols-2 items-center justify-center lg:justify-between p-5"
  >
    <div class="hidden lg:block">
      <Menu />
    </div>
    <button
      on:click={cycleLocale}
      class="flex h-full items-center lg:justify-end justify-center icon-hover"
    >
      {#key currentLocale}
        <p class="uppercase mr-5" in:fade>
          {currentLocale}
        </p>
      {/key}
      <Icon src={LuLanguages} />
    </button>
  </nav>
</header>

<style lang="stylus">
  .icon-hover
    transition:
      color 0.3s ease-in-out

  .icon-hover:hover
    color: var(--title-color)
</style>
