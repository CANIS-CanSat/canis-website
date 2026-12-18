<script>
  import { onMount } from 'svelte';
  import TeamCard from '$lib/TeamCard.svelte';
  import { t } from '$lib/translations';
  import { loadImages } from '$lib/utils';
  import { reveal } from '$lib/reveal';
  import SectionHeading from '$lib/SectionHeading.svelte';
  import data from '$lib/lang/en/common.json';

  // Count only keys like "teamMember3", not "teamMember3Desc"
  const members = Object.keys(data)
    .filter((key) => /^teamMember\d+$/.test(key))
    .map((key) => Number(key.replace('teamMember', '')))
    .sort((a, b) => a - b);

  const paths = [];
  loadImages(paths, 'assets/images/TeamPictures');
  let avatars = [];

  // The avatars are inlined so their strokes can take the accent colour.
  onMount(async () => {
    avatars = await Promise.all(
      paths.map(async (path) => {
        try {
          const res = await fetch(path);
          return res.ok ? await res.text() : null;
        } catch {
          return null;
        }
      })
    );
  });
</script>

<div class="shell section-pad">
  <SectionHeading title={$t('common.teamTitle')} lead={$t('common.teamDesc')} />

  <ul class="grid">
    {#each members as number, i (number)}
      <li use:reveal={{ delay: (i % 3) * 120 }}>
        <TeamCard
          src={avatars[number - 1]}
          name={$t('common.teamMember' + number)}
          desc={$t('common.teamMember' + number + 'Desc')}
        />
      </li>
    {/each}
  </ul>
</div>

<style>
  .grid {
    list-style: none;
    margin: 0;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: clamp(12px, 2vw, 24px);
  }

  /* flex + wrap keeps the odd last card centred */
  .grid > li {
    flex: 0 1 100%;
    min-width: 0;
  }

  /* phones: two centred cards a row */
  @media (min-width: 340px) and (max-width: 639px) {
    .grid > li {
      flex-basis: calc((100% - clamp(12px, 2vw, 24px)) / 2);
    }
  }

  @media (min-width: 640px) {
    .grid > li {
      flex-basis: calc((100% - clamp(12px, 2vw, 24px)) / 2);
    }
  }

  @media (min-width: 1024px) {
    .grid > li {
      flex-basis: calc((100% - 2 * clamp(12px, 2vw, 24px)) / 3);
    }
  }
</style>
