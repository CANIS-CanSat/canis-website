<script>
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import { NEXUM_LETTERS } from '#lib/sponsorShapes.js';

  // Each logo grows a little under the cursor.
  const sponsors = [
    {
      href: 'https://radnoti-szeged.edu.hu',
      name: 'Szegedi Radnóti Miklós Kísérleti Gimnázium',
      label: 'rmg',
      shape: 'shield',
      image: '/assets/images/Sponsors/rmg.png',
    },
    {
      href: 'https://www.nexum.hu',
      name: 'Nexum',
      label: 'nexum',
      shape: 'wordmark',
      // the wordmark in white, so it stands out on the dark page
      viewBox: '-60 -60 7387 1753',
      letters: NEXUM_LETTERS,
    },
    {
      href: 'https://u-szeged.hu',
      name: 'University of Szeged',
      label: 'uszeged',
      shape: 'stacked',
      // white on transparent, like the Nexum wordmark
      image: '/assets/images/Sponsors/szte.png',
    },
  ];
</script>

<div class="shell section-pad">
  <SectionHeading title={t('sponsorsTitle')} />

  <ul class="sponsors">
    {#each sponsors as s, i}
      <li class={s.label} {@attach reveal(i * 120)}>
        <a
          class="sponsor"
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <span class="inner">
            <span class="logo-box">
              {#if s.letters}
                <svg
                  class="logo {s.shape}"
                  viewBox={s.viewBox}
                  role="img"
                  aria-label={s.name}
                >
                  {#each s.letters as d}
                    <path {d} />
                  {/each}
                </svg>
              {:else}
                <img class="logo {s.shape}" src={s.image} alt={s.name} />
              {/if}
            </span>
            <span class="label">{t(s.label)}</span>
          </span>
        </a>
      </li>
    {/each}
  </ul>
</div>

<style>
  .sponsors {
    list-style: none;
    margin: 0 auto;
    padding: 0;
    max-width: 1040px;
    display: grid;
    gap: clamp(12px, 2vw, 24px);
    grid-template-columns: minmax(0, 1fr);
  }

  /* side by side wherever the three fit */
  @media (min-width: 640px) {
    .sponsors {
      grid-template-columns: repeat(3, minmax(0, 1fr));
    }
  }

  li {
    container-type: inline-size;
    display: flex;
  }

  /* one below the other, the school comes last */
  @media (max-width: 639.98px) {
    li.rmg {
      order: 1;
    }
  }

  .sponsor {
    flex: 1;
    display: block;
    border-radius: var(--radius-lg);
    outline-offset: 4px;
  }

  .inner {
    --widest: min(272px, 100cqi - 32px); /* the padding's 32px off the column */
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 18px;
    padding: clamp(24px, 3vw, 40px) 16px;
    text-align: center;
  }

  .logo-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    transition: transform 0.4s var(--ease-out);
  }

  /* side by side: as high as the tallest logo, so the labels line up */
  @media (min-width: 640px) {
    .logo-box {
      height: calc(var(--widest) * 0.463);
    }
  }

  /* only with a mouse or trackpad: nothing moves on touch screens */
  @media (hover: hover) and (pointer: fine) {
    .sponsor:hover .logo-box,
    .sponsor:focus-visible .logo-box {
      transform: scale(1.08);
    }

    .sponsor:hover .label,
    .sponsor:focus-visible .label {
      color: var(--title-color);
    }
  }

  @media (prefers-reduced-motion: reduce) {
    .logo-box {
      transition: none;
    }
  }

  /* The logos look the same size when they cover the same area, not when they
     are equally wide or high. So each width is a share of the widest one's,
     worked out from the logo's proportions. The wordmark covers a little more:
     its thin letters look smaller than they are. */
  .logo {
    display: block;
    height: auto;
    overflow: visible;
  }

  .logo.wordmark {
    width: var(--widest);
  }

  .logo.wordmark path {
    fill: #fff;
  }

  .logo.stacked {
    width: calc(var(--widest) * 0.668);
  }

  .logo.shield {
    width: calc(var(--widest) * 0.395);
  }

  .label {
    font-size: clamp(12px, 1vw, 14px);
    transition: color 0.4s var(--ease-out);
  }
</style>
