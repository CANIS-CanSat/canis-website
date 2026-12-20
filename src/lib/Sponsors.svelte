<script>
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import { NEXUM_LETTERS } from '#lib/sponsorShapes.js';

  // Each card tilts towards the cursor like the team cards (Atropos), the
  // logo standing a little in front of its label.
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
      shape: 'round',
      image: '/assets/images/Sponsors/szte.jpg',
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
          <atropos-component
            class="atropos"
            active-offset="2"
            shadow="false"
            highlight="false"
            rotate-x-max="8"
            rotate-y-max="8"
            rotate-touch="false"
          >
            <span class="inner">
              <span class="logo-box" data-atropos-offset="3">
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
              <span class="label" data-atropos-offset="1.5">{t(s.label)}</span>
            </span>
          </atropos-component>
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

  .atropos {
    display: block;
    height: 100%;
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
  }

  .logo {
    display: block;
    max-width: 100%;
    max-height: 100%;
    overflow: visible;
  }

  .logo.shield,
  .logo.round {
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

  /* clip-path, not border-radius: the tilted layer ignores the latter */
  .logo.round {
    clip-path: circle(50%);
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
