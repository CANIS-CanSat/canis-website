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
      <li {@attach reveal(i * 120)}>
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
    display: flex;
  }

  .sponsor {
    flex: 1;
    display: block;
    border-radius: var(--radius-lg);
    outline-offset: 4px;
  }

  .inner {
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 18px;
    padding: clamp(24px, 3vw, 40px) 16px;
    text-align: center;
  }

  /* same logo height in every column, so the labels line up */
  .logo-box {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: clamp(84px, 10vw, 128px);
    transition: transform 0.4s var(--ease-out);
  }

  @media (hover: hover) {
    .sponsor:hover .logo-box {
      transform: scale(1.08);
    }
  }

  .sponsor:focus-visible .logo-box {
    transform: scale(1.08);
  }

  @media (prefers-reduced-motion: reduce) {
    .logo-box {
      transition: none;
    }
  }

  .logo {
    display: block;
    max-width: 100%;
    max-height: 100%;
    overflow: visible;
  }

  .logo.shield {
    height: 100%;
    width: auto;
  }

  .logo.wordmark {
    width: min(260px, 90%);
    height: auto;
  }

  .logo.wordmark path {
    fill: #fff;
  }

  /* narrow enough that its height stays within the box */
  .logo.stacked {
    width: min(200px, 85%);
    height: auto;
  }

  .label {
    font-size: clamp(12px, 1vw, 14px);
    transition: color 0.4s var(--ease-out);
  }

  .sponsor:hover .label,
  .sponsor:focus-visible .label {
    color: var(--title-color);
  }
</style>
