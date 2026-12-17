<script>
  import FadeIn from '$lib/FadeIn.svelte';
  import { t, locale } from '$lib/translations';
  import { Icon } from 'svelte-icons-pack';
  import { socialLinks } from '$lib/utils';
</script>

<div class="w-[80vw] mx-auto mt-10">
  <FadeIn>
    {#key locale}
      <h1
        class="uppercase w-full text-center"
        style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
      >
        {$t('common.sponsorsTitle')}
      </h1>
    {/key}
  </FadeIn>

  <FadeIn>
    <div class="flex flex-col items-center gap-4 w-full mt-12">
      <a href="https://www.nexum.hu" class="flex flex-col items-center">
        <img src="assets/images/Sponsors/nxm.png" class="main-sponsor" />
        <p
          class="uppercase w-full text-center mt-7 mb-7"
          style="color: var(--accent-color)"
        >
          {$t('common.nexum')}
        </p>
      </a>
      <div class="grid grid-cols-1 md:grid-cols-2 md:gap-48">
        <a
          href="https://radnoti-szeged.edu.hu"
          class="flex flex-col items-center"
        >
          <img
            src="assets/images/Sponsors/rmg.png"
            class="sponsor rounded-[50px]"
          />
          <p
            class="uppercase w-full text-center mt-7 mb-9"
            style="color: var(--accent-color)"
          >
            {$t('common.rmg')}
          </p>
        </a>
        <a href="https://u-szeged.hu" class="flex flex-col items-center">
          <img
            src="assets/images/Sponsors/szte.jpg"
            class="sponsor rounded-[50%]"
          />
          <p
            class="uppercase w-full text-center mt-7"
            style="color: var(--accent-color)"
          >
            {$t('common.uszeged')}
          </p>
        </a>
      </div>
    </div></FadeIn
  >
</div>

<style lang="stylus">
  .sponsor
    height: clamp(150px, 12vw, 250px)

  .main-sponsor
    height: clamp(65px, 10vw, 110px)
    width: auto
</style>
