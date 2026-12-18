<script>
  import { t, locale } from '$lib/translations';
</script>

<atropos-component
  class="atropos"
  active-offset="0.1"
  shadow="false"
  highlight="false"
  rotate-x-max="5"
  rotate-y-max="5"
>
  <p class="subtitle m-0 w-full" data-atropos-offset="0.1">
    {#key locale}
      {$t('common.mainSubtitle')}
    {/key}
  </p>
  <h1 class="title leading-none w-full uppercase" data-atropos-offset="0.1">
    canis
  </h1>
</atropos-component>

<style lang="stylus">
  .atropos
    height: fit-content

  .title
    font-size: clamp(100px, 12.5vw, 250px)
    height: fit-content
    padding: 0 2rem
    color: var(--title-color)

  // very narrow phones: keep CANIS within the screen
  @media (max-width: 416px)
    .title
      font-size: 24vw

  .subtitle
    font-size: clamp(20px, 1.25vw, 30px)
    text-align: center
    height: fit-content
    padding: 0 2rem
    line-height: 1
</style>
