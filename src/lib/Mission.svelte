<script>
  import { t } from '$lib/translations';
  import { reveal } from '$lib/reveal';
  import { outline } from '$lib/outline';
  import SectionHeading from '$lib/SectionHeading.svelte';
  import { Icon } from 'svelte-icons-pack';
  import {
    LuThermometer,
    LuGauge,
    LuRadioTower,
    LuGithub,
    LuArrowUpRight,
  } from 'svelte-icons-pack/lu';

  const years = [
    {
      year: 2025,
      key: 'mission2025',
      img: '/assets/images/MissionPictures/cansat-2025.jpg',
      repo: 'https://github.com/CANIS-CanSat/CANIS-CanSat-2025',
      note: false,
    },
    {
      year: 2026,
      key: 'mission2026',
      img: '/assets/images/MissionPictures/dronesat-2026.jpg',
      repo: 'https://github.com/CANIS-CanSat/CANIS-DroneSat-2026',
      note: true,
    },
  ];

  const primaryIcons = [LuThermometer, LuGauge, LuRadioTower];
</script>

<div class="shell section-pad">
  <SectionHeading
    title={$t('common.missionTitle')}
    lead={$t('common.missionLead')}
  />

  <div class="card lift primary" use:reveal use:outline>
    <img
      class="primary-img"
      src="/assets/images/MissionPictures/primary.jpg"
      alt=""
      loading="lazy"
      decoding="async"
    />
    <div class="primary-text">
      <p class="tag">{$t('common.missionPrimaryTag')}</p>
      <h3 class="label">{$t('common.missionPrimaryTitle')}</h3>
      <p class="primary-desc">{$t('common.missionPrimaryDesc')}</p>
    </div>
    <div class="primary-icons" aria-hidden="true">
      {#each primaryIcons as icon}
        <span><Icon src={icon} size="22" /></span>
      {/each}
    </div>
  </div>

  <div class="years">
    {#each years as item, i}
      <article
        class="card lift year"
        use:reveal={{ delay: i * 140 }}
        use:outline
      >
        <header class="year-head">
          <img
            class="thumb"
            src={item.img}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div>
            <p class="year-num">{item.year}</p>
            <h3 class="name">{$t(`common.${item.key}Name`)}</h3>
            <p class="status">{$t(`common.${item.key}Status`)}</p>
          </div>
        </header>

        <p class="label">{$t('common.missionSecondary')}</p>
        <p class="desc">{$t(`common.${item.key}Desc`)}</p>

        <ul class="points">
          {#each [1, 2, 3, 4] as n}
            <li>{$t(`common.${item.key}Point${n}`)}</li>
          {/each}
        </ul>

        {#if item.note}
          <p class="note">{$t(`common.${item.key}Note`)}</p>
        {/if}

        <a
          class="repo"
          href={item.repo}
          target="_blank"
          rel="noopener noreferrer"
        >
          <Icon src={LuGithub} size="18" />
          <span>{$t('common.missionRepo')}</span>
          <Icon src={LuArrowUpRight} size="16" />
        </a>
      </article>
    {/each}
  </div>
</div>

<style>
  .primary {
    display: grid;
    grid-template-columns: auto minmax(0, 1fr) auto;
    align-items: center;
    gap: clamp(16px, 2.5vw, 28px);
    padding: 14px clamp(14px, 2vw, 28px) 14px 14px;
    margin-bottom: clamp(16px, 2vw, 28px);
  }

  .primary-img {
    width: clamp(72px, 9vw, 104px);
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius-md);
  }

  .tag {
    margin: 0 0 4px;
    font-size: 13px;
    color: var(--font-color);
    opacity: 0.8;
  }

  .primary .label {
    margin: 0 0 6px;
  }

  .primary-desc {
    margin: 0;
    color: #d6d9e2;
    font-size: clamp(15px, 0.4vw + 13px, 17px);
    line-height: 1.6;
  }

  .primary-icons {
    display: flex;
    gap: 8px;
  }

  .primary-icons span {
    display: grid;
    place-items: center;
    width: 44px;
    height: 44px;
    border-radius: 50%;
    color: var(--accent-soft);
    background: rgba(85, 0, 255, 0.12);
    border: 1px solid rgba(138, 92, 255, 0.25);
  }

  .years {
    display: grid;
    gap: clamp(16px, 2vw, 28px);
    grid-template-columns: minmax(0, 1fr);
  }

  @media (min-width: 900px) {
    .years {
      grid-template-columns: repeat(2, minmax(0, 1fr));
    }
  }

  .year {
    display: flex;
    flex-direction: column;
    padding: clamp(18px, 2.4vw, 30px);
  }

  .year-head {
    display: flex;
    align-items: center;
    gap: 20px;
    margin-bottom: 24px;
  }

  .thumb {
    flex: none;
    width: clamp(88px, 10vw, 120px);
    aspect-ratio: 1;
    object-fit: cover;
    border-radius: var(--radius-md);
    border: 1px solid var(--card-border);
  }

  .year-num {
    margin: 0;
    font-size: clamp(34px, 3.4vw, 48px);
    font-weight: 200;
    line-height: 1;
    letter-spacing: 0.02em;
    background: linear-gradient(90deg, #fff, var(--accent-soft));
    -webkit-background-clip: text;
    background-clip: text;
    color: transparent;
  }

  .name {
    margin: 6px 0 4px;
    color: var(--title-color);
    font-size: clamp(18px, 1.4vw, 22px);
    font-weight: 400;
    letter-spacing: 0.04em;
    text-transform: uppercase;
  }

  .status {
    margin: 0;
    font-size: 14px;
    line-height: 1.4;
  }

  .year .label {
    margin: 0 0 8px;
  }

  .desc {
    margin: 0 0 18px;
    color: #d6d9e2;
    font-size: 16px;
    line-height: 1.65;
  }

  .points {
    list-style: none;
    margin: 0 0 18px;
    padding: 0;
    display: grid;
    gap: 10px;
    font-size: 15px;
    line-height: 1.5;
  }

  .points li {
    position: relative;
    padding-left: 22px;
  }

  .points li::before {
    content: '';
    position: absolute;
    left: 2px;
    top: 0.55em;
    width: 8px;
    height: 8px;
    border-radius: 50%;
    background: var(--accent-color);
    box-shadow: 0 0 10px rgba(85, 0, 255, 0.8);
  }

  .note {
    margin: 0 0 18px;
    padding: 2px 0 2px 14px;
    border-left: 2px solid var(--card-border-hover);
    font-size: 14px;
    line-height: 1.55;
  }

  .repo {
    margin-top: auto;
    align-self: flex-start;
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 16px;
    border-radius: var(--radius-md);
    border: 1px solid var(--card-border);
    color: var(--title-color);
    font-size: 14px;
    transition:
      border-color 0.3s,
      background 0.3s;
  }

  .repo:hover {
    border-color: var(--card-border-hover);
    background: rgba(85, 0, 255, 0.12);
  }

  @media (max-width: 640px) {
    .primary {
      grid-template-columns: auto minmax(0, 1fr);
      align-items: start;
    }

    .primary-icons {
      display: none;
    }

    .year-head {
      gap: 16px;
    }
  }
</style>
