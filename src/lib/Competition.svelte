<script>
  import { t } from '$lib/translations';
  import { loadImages } from '$lib/utils';
  import { reveal } from '$lib/reveal';
  import SectionHeading from '$lib/SectionHeading.svelte';
  import CompetitionSlide from '$lib/CompetitionSlide.svelte';
  import data from '$lib/lang/en/common.json';

  const count = Object.keys(data).filter((key) =>
    /^competitionDesc\d+$/.test(key)
  ).length;
  const items = Array.from({ length: count }, (_, i) => i + 1);

  const images = [];
  loadImages(images, 'assets/images/CompetitionPictures');
</script>

<div class="shell section-pad">
  <SectionHeading title={$t('common.competitionTitle')} />

  <ul class="grid">
    {#each items as number, i}
      <li use:reveal={{ delay: i * 140 }}>
        <CompetitionSlide
          src={images[number - 1]}
          title={$t('common.competitionTitle' + number)}
          desc={$t('common.competitionDesc' + number)}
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
