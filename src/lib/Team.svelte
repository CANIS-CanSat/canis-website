<script>
  import TeamCard from '$lib/TeamCard.svelte';
  import { t, locale } from '$lib/translations';
  import { loadImages } from '$lib/utils';
  import { onMount } from 'svelte';
  import data from '$lib/lang/en/common.json';
  import FadeIn from '$lib/FadeIn.svelte';

  // Count only keys like "teamMember3", not "teamMember3Desc" or other prefixed keys
  const members = Object.keys(data)
    .filter((key) => /^teamMember\d+$/.test(key))
    .map((key) => Number(key.replace('teamMember', '')))
    .sort((a, b) => a - b);

  const dir = 'assets/images/TeamPictures';
  let images = [];

  onMount(async () => {
    await loadImages(images, dir);

    // Fetch in parallel; one failed image shouldn't break the others
    images = await Promise.all(
      images.map(async (path) => {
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

<div class="relative w-full flex flex-col items-center mt-24">
  <div class="text-center mb-5">
    <FadeIn>
      <h1
        class="uppercase"
        style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
      >
        {$t('common.teamTitle')}
      </h1>
    </FadeIn>
    <FadeIn>
      <p class="m-5">
        {$t('common.teamDesc')}
      </p>
    </FadeIn>
  </div>

  <!-- Flex + justify-center: the odd 7th card ends up centered in its row -->
  <ul class="w-11/12 max-w-6xl mx-auto flex flex-wrap justify-center gap-8 p-4">
    {#each members as number (number)}
      <li class="w-full xl:w-[calc(50%-1rem)]">
        <FadeIn>
          <TeamCard
            src={images[number - 1]}
            name={$t('common.teamMember' + number)}
            desc={$t('common.teamMember' + number + 'Desc')}
          />
        </FadeIn>
      </li>
    {/each}
  </ul>
</div>
