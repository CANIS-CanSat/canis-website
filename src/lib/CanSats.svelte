<script>
  import { t } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import { outline } from '#lib/outline.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import ModelCard from '#lib/models/ModelCard.svelte';
  import { MODELS } from '#lib/models/configs.js';
  import { Icon } from 'svelte-icons-pack';
  import {
    LuThermometer,
    LuGauge,
    LuRadioTower,
    LuGithub,
    LuArrowUpRight,
  } from 'svelte-icons-pack/lu';

  // each model's mission: its text keys, photo and archive
  const missions = {
    'cansat-2025': {
      key: 'mission2025',
      img: '/assets/images/MissionPictures/cansat-2025.jpg',
      repo: 'https://github.com/CANIS-CanSat/CANIS-CanSat-2025',
      note: false,
    },
    'dronesat-2026': {
      key: 'mission2026',
      img: '/assets/images/MissionPictures/dronesat-2026.jpg',
      repo: 'https://github.com/CANIS-CanSat/CANIS-DroneSat-2026',
      note: true,
    },
  };

  const primaryIcons = [LuThermometer, LuGauge, LuRadioTower];
</script>

<div class="shell section-pad">
  <SectionHeading title={t('satTitle')} lead={t('satLead')} />

  <div class="card lift primary" {@attach reveal()} {@attach outline}>
    <img
      class="primary-img"
      src="/assets/images/MissionPictures/primary.jpg"
      alt=""
      loading="lazy"
      decoding="async"
    />
    <div class="primary-text">
      <p class="tag">{t('missionPrimaryTag')}</p>
      <h3 class="label">{t('missionPrimaryTitle')}</h3>
      <p class="primary-desc">{t('missionPrimaryDesc')}</p>
    </div>
    <div class="primary-icons" aria-hidden="true">
      {#each primaryIcons as icon}
        <span><Icon src={icon} size="22" /></span>
      {/each}
    </div>
  </div>

  <div class="years">
    {#each MODELS as config (config.id)}
      {@const mission = missions[config.id]}
      <article class="card lift year" {@attach reveal()} {@attach outline}>
        <header class="year-head">
          <img
            class="thumb"
            src={mission.img}
            alt=""
            loading="lazy"
            decoding="async"
          />
          <div>
            <p class="year-num">{config.year}</p>
            <h3 class="name">{t(config.name)}</h3>
            <p class="status">{t(`${mission.key}Status`)}</p>
          </div>
        </header>

        <div class="year-model">
          <ModelCard {config} />
        </div>

        <div class="year-text">
          <p class="label">{t('missionSecondary')}</p>
          <p class="desc">{t(`${mission.key}Desc`)}</p>

          <ul class="points">
            {#each [1, 2, 3, 4] as n}
              <li>{t(`${mission.key}Point${n}`)}</li>
            {/each}
          </ul>

          {#if mission.note}
            <p class="note">{t(`${mission.key}Note`)}</p>
          {/if}

          <a
            class="repo"
            href={mission.repo}
            target="_blank"
            rel="noopener noreferrer"
          >
            <Icon src={LuGithub} size="18" />
            <span>{t('missionRepo')}</span>
            <Icon src={LuArrowUpRight} size="16" />
          </a>
        </div>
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

  /* phones: the name, the model, then its mission */
  .year {
    display: grid;
    gap: 24px;
    grid-template-columns: minmax(0, 1fr);
    padding: clamp(18px, 2.4vw, 30px);
  }

  .year-model {
    width: 100%;
    max-width: 460px;
    margin-inline: auto;
  }

  /* wide: the model on the left, everything about it on the right */
  @media (min-width: 900px) {
    .year {
      column-gap: clamp(28px, 4vw, 56px);
      grid-template-columns: minmax(0, 5fr) minmax(0, 6fr);
      grid-template-rows: 1fr auto auto 1fr;
      grid-template-areas:
        'model .'
        'model head'
        'model text'
        'model .';
      row-gap: 0;
    }

    .year-model {
      grid-area: model;
      align-self: center;
    }

    .year-head {
      grid-area: head;
      margin-bottom: 24px;
    }

    .year-text {
      grid-area: text;
    }
  }

  .year-head {
    display: flex;
    align-items: center;
    gap: 20px;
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
