<script>
  import { t } from '$lib/translations';
  import { reveal } from '$lib/reveal';
  import { outline } from '$lib/outline';
  import SectionHeading from '$lib/SectionHeading.svelte';

  const sponsors = [
    {
      href: 'https://radnoti-szeged.edu.hu',
      img: '/assets/images/Sponsors/rmg.png',
      name: 'Szegedi Radnóti Miklós Kísérleti Gimnázium',
      label: 'rmg',
      shape: 'shield',
    },
    {
      href: 'https://www.nexum.hu',
      img: '/assets/images/Sponsors/nxm.svg',
      name: 'Nexum',
      label: 'nexum',
      shape: 'wordmark',
    },
    {
      href: 'https://u-szeged.hu',
      img: '/assets/images/Sponsors/szte.jpg',
      name: 'University of Szeged',
      label: 'uszeged',
      shape: 'round',
    },
  ];
</script>

<div class="shell section-pad">
  <SectionHeading title={$t('common.sponsorsTitle')} />

  <ul class="sponsors">
    {#each sponsors as s, i}
      <li use:reveal={{ delay: i * 120 }}>
        <a
          class="card lift sponsor"
          href={s.href}
          target="_blank"
          rel="noopener noreferrer"
          use:outline
        >
          <span class="logo-box">
            <img
              class="logo {s.shape}"
              src={s.img}
              alt={s.name}
              loading="lazy"
            />
          </span>
          <span class="label">{$t('common.' + s.label)}</span>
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
    max-width: 100%;
    max-height: 100%;
    width: auto;
    height: auto;
  }

  .logo.shield,
  .logo.round {
    height: 100%;
  }

  .logo.wordmark {
    width: min(260px, 90%);
  }

  .logo.round {
    border-radius: 50%;
  }

  .label {
    font-size: clamp(12px, 1vw, 14px);
  }
</style>
