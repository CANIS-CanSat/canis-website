<script>
  import { t } from '#lib/i18n.svelte.js';
  import { Icon } from 'svelte-icons-pack';
  import { LuShuffle } from 'svelte-icons-pack/lu';

  let { onclick } = $props();
</script>

<button type="button" class="reload" {onclick}>
  <span class="icon"><Icon src={LuShuffle} size="18" /></span>
  <span>{t('reloadImages')}</span>
</button>

<style>
  .reload {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 20px 0 16px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    font-size: 15px;
    background: rgba(85, 0, 255, 0.14);
    border: 1px solid rgba(138, 92, 255, 0.35);
    transition:
      background 0.3s,
      border-color 0.3s,
      transform 0.3s var(--ease-out);
  }

  .reload:hover {
    background: rgba(85, 0, 255, 0.32);
    border-color: rgba(138, 92, 255, 0.8);
  }

  .reload:active {
    transform: scale(0.97);
  }

  .icon {
    display: grid;
    transition: transform 0.5s var(--ease-out);
  }

  .reload:hover .icon {
    transform: rotate(180deg);
  }
</style>
