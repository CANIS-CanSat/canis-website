<script>
  import { t } from '#lib/i18n.svelte.js';
</script>

<atropos-component
  class="atropos"
  active-offset="0.1"
  shadow="false"
  highlight="false"
  rotate-x-max="5"
  rotate-y-max="5"
>
  <p class="subtitle" data-atropos-offset="0.1">
    {t('mainSubtitle')}
  </p>
  <h1 class="title" data-atropos-offset="0.1">canis</h1>
</atropos-component>

<style>
  .atropos {
    height: fit-content;
  }

  .title {
    width: 100%;
    height: fit-content;
    padding: 0 2rem;
    font-size: clamp(100px, 12.5vw, 250px);
    line-height: 1;
    text-transform: uppercase;
    color: var(--title-color);
  }

  /* very narrow phones: keep CANIS within the screen */
  @media (max-width: 416px) {
    .title {
      font-size: 24vw;
    }
  }

  .subtitle {
    width: 100%;
    height: fit-content;
    margin: 0;
    padding: 0 2rem;
    font-size: clamp(20px, 1.25vw, 30px);
    line-height: 1;
    text-align: center;
  }

  @media (max-width: 767.98px) {
    .subtitle {
      font-size: clamp(15px, 4.3vw, 20px);
      line-height: 1.35;
      text-wrap: balance;
    }
  }
</style>
