<script>
  import '../app.css';
  import FadeIn from '$lib/FadeIn.svelte';
  import CardBodyImg from '$lib/CardBodyImg.svelte';
  import { t, locale } from '$lib/translations';
  import { fade } from 'svelte/transition';
  import { loadImages } from '$lib/utils';
  import { onMount } from 'svelte';
  import data from '$lib/lang/en/common.json';

  let missionCards =
    Object.keys(data).filter((key) => key.startsWith('mission')).length / 2;

  const dir = 'assets/images/MissionPictures';
  let loading = true;
  let images = [];

  onMount(async () => {
    await loadImages(images, dir);
    loading = false;
  });
</script>

<div class="relative w-full flex flex-col items-center mt-24">
  <div class="text-center mb-5">
    <FadeIn>
      <h1
        class="uppercase"
        style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
      >
        {$t('common.missionTitle')}
      </h1>
    </FadeIn>
  </div>
  <div class="w-[80vw] grid mx-auto lg:grid-cols-2 grid-cols-1">
    {#key locale}
      {#if !loading}
        {#each Array.from({ length: missionCards }, (_, i) => i + 1) as number}
          <div in:fade class="m-5">
            <FadeIn>
              <CardBodyImg
                img={images[number - 1]}
                title={$t('common.missionCard' + number)}
                desc={$t('common.missionCard' + number + 'Desc')}
              />
            </FadeIn>
          </div>
        {/each}
      {/if}
    {/key}
  </div>
</div>
