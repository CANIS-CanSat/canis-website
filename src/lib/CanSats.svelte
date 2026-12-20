<script>
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import ModelCard from '#lib/models/ModelCard.svelte';
  import { MODELS } from '#lib/models/configs.js';
</script>

<div class="shell section-pad">
  <SectionHeading title={t('satTitle')} lead={t('satLead')} />
  <ul class="models">
    {#each MODELS as config, i (config.id)}
      <li {@attach reveal(i * 120)}>
        <ModelCard {config} />
      </li>
    {/each}
  </ul>
</div>

<style>
  .models {
    display: grid;
    grid-template-columns: 1fr;
    gap: clamp(16px, 3vw, 32px);
    max-width: 1040px;
    margin: 0 auto;
    padding: 0;
    list-style: none;
  }

  .models > li {
    min-width: 0;
  }

  @media (min-width: 680px) {
    .models {
      grid-template-columns: 1fr 1fr;
    }
  }
</style>
