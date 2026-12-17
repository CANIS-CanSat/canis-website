<script>
  import '../app.css';
  import SatPictures from '$lib/SatPictures.svelte';
  import { Icon } from 'svelte-icons-pack';
  import { LuLanguages } from 'svelte-icons-pack/lu';
  import { t, locale, locales } from '$lib/translations';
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

<div class="w-full flex items-center justify-center min-h-screen relative">
  <div
    class="p-6 rounded-[50px] text-center w-2/3 mx-auto md:w-1/3 h-1/2 relative z-10 border"
    style="border-color: var(--accent-color)"
  >
    <button on:click={cycleLocale} class="flex mx-auto items-center mb-10">
      {#key currentLocale}
        <p class="uppercase mr-5" in:fade>
          {currentLocale}
        </p>
      {/key}
      <Icon src={LuLanguages} />
    </button>
    <SatPictures />
    <p class="text-2xl uppercase mb-2" style="color: var(--title-color)">
      CANIS
    </p>
    {#key currentLocale}
      <p class="text-sm" in:fade>
        {$t('common.mainSubtitle')}
      </p>
    {/key}
    <div class="flex justify-center mt-4 space-x-4">
      {#each socialLinks as link}
        <a
          href={link.url}
          target="_blank"
          rel="noopener noreferrer"
          class="p-3 icon-hover"
        >
          <Icon src={link.icon} size="32" />
        </a>
      {/each}
    </div>
  </div>
</div>

<style>
  .icon-hover {
    transition: color 0.3s ease-in-out;
  }
  .icon-hover:hover {
    color: var(--title-color);
  }
</style>
