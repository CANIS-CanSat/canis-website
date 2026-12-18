<script>
  import { fade } from 'svelte/transition';
  import { Icon } from 'svelte-icons-pack';
  import { LuLanguages } from 'svelte-icons-pack/lu';
  import { locale, locales } from '$lib/translations';

  const names = { en: 'English', hu: 'Magyar', de: 'Deutsch' };

  function cycleLocale() {
    const i = $locales.indexOf($locale);
    locale.set($locales[(i + 1) % $locales.length]);
  }

  $: next = $locales[($locales.indexOf($locale) + 1) % $locales.length];
</script>

<button
  type="button"
  class="lang"
  on:click={cycleLocale}
  aria-label="Language: {names[$locale] ?? $locale}. Switch to {names[next] ??
    next}"
>
  <span class="code">
    {#key $locale}
      <span in:fade={{ duration: 250 }}>{$locale}</span>
    {/key}
  </span>
  <Icon src={LuLanguages} size="18" />
</button>

<style>
  .lang {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    height: 44px;
    padding: 0 16px 0 18px;
    border-radius: var(--radius-lg);
    color: var(--font-color);
    background: rgba(3, 12, 33, 0.35);
    border: 1px solid var(--card-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    transition:
      color 0.3s,
      border-color 0.3s,
      background 0.3s;
  }

  .lang:hover {
    color: var(--title-color);
    border-color: var(--card-border-hover);
    background: rgba(85, 0, 255, 0.18);
  }

  .code {
    display: grid;
    min-width: 2ch;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    font-size: 15px;
  }

  .code > span {
    grid-area: 1 / 1;
  }
</style>
