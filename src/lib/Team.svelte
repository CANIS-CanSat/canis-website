<script>
  import { onMount } from 'svelte';
  import TeamCard from '#lib/TeamCard.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';

  // In page order; the drawings are named after the old member numbers.
  // Of the students only the first two have a position: everyone did a bit of
  // everything. The last two are our mentors.
  const members = [
    { avatar: 'img1.svg', role: true },
    { avatar: 'img2.svg', role: true },
    { avatar: 'img4.svg' },
    { avatar: 'img6.svg' },
    { avatar: 'img5.svg' },
    { avatar: 'img7.svg' },
    { avatar: 'img3.svg' },
    { avatar: 'img8.svg', role: true },
    { avatar: 'img9.svg', role: true },
  ].map((m, i) => ({ ...m, key: 'teamMember' + (i + 1) }));

  let avatars = $state({});

  // The avatars are inlined so their strokes can take the accent colour.
  onMount(() => {
    for (const { avatar } of members) {
      fetch('/assets/images/TeamPictures/' + avatar)
        .then((res) => (res.ok ? res.text() : null))
        .then((svg) => svg && (avatars = { ...avatars, [avatar]: svg }))
        .catch(() => {});
    }
  });
</script>

<div class="shell section-pad">
  <SectionHeading title={t('teamTitle')} lead={t('teamDesc')} />

  <ul class="grid">
    {#each members as member, i (member.key)}
      <li {@attach reveal((i % 3) * 120)}>
        <TeamCard
          src={avatars[member.avatar]}
          name={t(member.key)}
          desc={member.role ? t(member.key + 'Desc') : ''}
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
