<script>
  // ehhez a filehoz soha, de soha nem akarok egy ujjal sem hozzaerni

  import '../app.css';
  import { onMount } from 'svelte';
  import FadeIn from '$lib/FadeIn.svelte';
  import { t, locale } from '$lib/translations';
  import { fade } from 'svelte/transition';
  import CompetitionSlide from '$lib/CompetitionSlide.svelte';
  import Scroll from '$lib/Scroll.svelte';
  import data from '$lib/lang/en/common.json';
  import { loadImages, preventScroll, isTouchscreen, setup } from '$lib/utils';
  import { gsap } from 'gsap';
  import { ScrollTrigger } from 'gsap/dist/ScrollTrigger';
  import { ScrollToPlugin } from 'gsap/dist/ScrollToPlugin';
  import { Draggable } from 'gsap/dist/Draggable';
  import { animationTrigger } from '$lib/animationTrigger';

  gsap.registerPlugin(ScrollTrigger);
  gsap.registerPlugin(ScrollToPlugin);
  gsap.registerPlugin(Draggable);

  let slideCount = Object.keys(data).filter((key) =>
    key.startsWith('competitionDesc')
  ).length;

  const items = Array.from({ length: slideCount }, (_, i) => i + 1);

  let anim;

  let blockerVisible = true;
  let warningVisible = false;
  // fenntartom a lehetoseget ennek hasznalatara
  // warningVisible = true;

  const dir = 'assets/images/CompetitionPictures';
  let images = [];
  let loading = true;

  const enableScroll = () => {
    ScrollTrigger.getById('stop').kill(true);

    document.body.style.pointerEvents = 'auto';
    document.removeEventListener('touchmove', preventScroll);
    document.removeEventListener('wheel', preventScroll);

    warningVisible = false;

    let tiles = gsap.utils.toArray('.item');

    anim = gsap.to(tiles, {
      xPercent: -200,
      ease: 'none',
      scrollTrigger: {
        id: 'st',
        trigger: '#competition',
        start: 'top+=50 top',
        pin: true,
        scrub: 3,
        end: '3000',
        invalidateOnRefresh: true,
        snap: {
          snapTo: [0, 0.5, 1],
          duration: 0.1,
          inertia: false,
          delay: 0.1,
          ease: 'none',
        },
      },
    });

    blockerVisible = false;
  };

  const threshold = 768;
  let isBelowThreshold = false;

  const handleResize = () => {
    const width = window.innerWidth;
    if (width < threshold && !isBelowThreshold) {
      isBelowThreshold = true;
      anim = null;
      ScrollTrigger.killAll();
      document.body.style.pointerEvents = 'auto';
      document.removeEventListener('touchmove', preventScroll);
      document.removeEventListener('wheel', preventScroll);
    } else if (width >= threshold && isBelowThreshold) {
      isBelowThreshold = false;
      gsap.to(window, { scrollTo: '#competition' });
      enableScroll();
    }
  };

  let isDynamic = false;
  onMount(async () => {
    setup();

    isBelowThreshold = window.innerWidth < threshold;
    window.addEventListener('resize', handleResize);

    window.addEventListener('orientationchange', () => {
      ScrollTrigger.refresh();
    });

    isDynamic = !isBelowThreshold && !isTouchscreen;

    // ha ez valami csoda folytan mukodik, egy kibaszott isten vagyok
    // edit: mukodott (kinda)
    anim =
      isBelowThreshold || isTouchscreen
        ? null
        : gsap.to('ul', {
            x: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: '#competition',
              start: 'top top',
              id: 'stop',
              onEnter: () => {
                document.body.style.pointerEvents = 'none';
                document.addEventListener('touchmove', preventScroll, {
                  passive: false,
                });
                document.addEventListener('wheel', preventScroll, {
                  passive: false,
                });

                gsap.to(window, { scrollTo: '#competition' });

                setTimeout(() => {
                  enableScroll();
                }, 1000);
              },
            },
          });

    animationTrigger.subscribe((triggered) => {
      if (triggered && (!isTouchscreen && !isBelowThreshold)) {
        enableScroll();
      }
    });

    await loadImages(images, dir);
    loading = false;
  });

  $: isDynamic = !isBelowThreshold && !isTouchscreen;
</script>

<div class="slides relative mt-24 mb-10">
  <header class="text-center mb-10 w-screen">
    <FadeIn>
      {#key locale}
        <h1
          class="uppercase w-screen"
          style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
        >
          {$t('common.competitionTitle')}
        </h1>
        {#if warningVisible}
          <div transition:fade class="flex w-full items-center justify-center">
            <p class="m-8" style="color: var(--accent-color)">
              {$t('common.competitionWarning')}
            </p>
            <div class="inline-block rotate-[270deg] pb-[30px]">
              <Scroll />
            </div>
          </div>
        {/if}
      {/key}
    </FadeIn>
  </header>
  <FadeIn>
    <section class="relative w-full">
      <ul
        class={`m-0 p-0 flex ${isDynamic ? 'w-[300vw] flex-nowrap' : 'w-screen flex-col'}`}
      >
        {#each items as number}
          {#key locale}
            <li
              in:fade
              class={`item w-screen overflow-hidden p-0 shrink-0 list-none ${isDynamic ? '' : 'mt-10'}`}
            >
              {#if !loading}
                <CompetitionSlide
                  src={images[number - 1]}
                  desc={$t('common.competitionDesc' + number)}
                  title={$t('common.competitionTitle' + number)}
                />
              {/if}
            </li>
          {/key}
        {/each}
      </ul>
    </section>
  </FadeIn>
</div>
{#if blockerVisible && isDynamic}
  <div class="w-screen h-screen" />
{/if}
