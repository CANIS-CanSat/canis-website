<script>
  import { t } from '$lib/translations';
  import { reveal } from '$lib/reveal';
  import SectionHeading from '$lib/SectionHeading.svelte';
  import ModelCard from '$lib/models/ModelCard.svelte';
  import { MODELS } from '$lib/models/configs';
</script>

<div class="shell section-pad">
  <SectionHeading title={$t('common.satTitle')} lead={$t('common.satLead')} />
  <ul class="models">
    {#each MODELS as config, i (config.id)}
      <li use:reveal={{ delay: i * 120 }}>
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
