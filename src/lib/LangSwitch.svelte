<script>
  import { fade } from 'svelte/transition';
  import { Icon } from 'svelte-icons-pack';
  import { LuLanguages } from 'svelte-icons-pack/lu';
  import { i18n, locales, setLocale, t } from '#lib/i18n.svelte.js';
  import { saveLocale } from '#lib/utils.js';

  const names = { en: 'English', hu: 'Magyar', de: 'Deutsch' };

  const next = $derived(
    locales[(locales.indexOf(i18n.locale) + 1) % locales.length]
  );

  // "Language: English. Switch to Magyar", in the current language
  const label = $derived(
    `${t('langLabel')}: ${names[i18n.locale]}. ${t('langSwitchTo')} ${names[next]}`
  );

  function cycleLocale() {
    const chosen = next;
    setLocale(chosen);
    // remembered only when chosen here, so new visitors get their browser's language
    saveLocale(chosen);
  }
</script>

<button type="button" class="lang" onclick={cycleLocale} aria-label={label}>
  <span class="code">
    {#key i18n.locale}
      <span in:fade={{ duration: 250 }}>{i18n.locale}</span>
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
    background: transparent;
    border: 1px solid transparent;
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
