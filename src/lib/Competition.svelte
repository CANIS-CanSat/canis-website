<script>
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import CompetitionSlide from '#lib/CompetitionSlide.svelte';
  import data from '#lib/lang/en/common.json';

  const count = Object.keys(data).filter((key) =>
    /^competitionDesc\d+$/.test(key)
  ).length;
  const items = Array.from({ length: count }, (_, i) => i + 1);

  // one drawing per card, in the order of the texts
  const icons = ['cansat', 'rocket', 'logo'];
</script>

<div class="shell section-pad">
  <SectionHeading title={t('competitionTitle')} />

  <ul class="grid">
    {#each items as number, i}
      <li {@attach reveal(i * 140)}>
        <CompetitionSlide
          icon={icons[i]}
          title={t('competitionTitle' + number)}
          desc={t('competitionDesc' + number)}
        />
      </li>
    {/each}
  </ul>
</div>

<style>
  .grid {
    display: grid;
    gap: clamp(16px, 2vw, 28px);
    grid-template-columns: minmax(0, 1fr);
    list-style: none;
    margin: 0;
    padding: 0;
  }

  .grid > li {
    display: flex;
  }

  @media (min-width: 1024px) {
    .grid {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }
</style>
