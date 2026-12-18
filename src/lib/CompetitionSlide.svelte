<script>
  import { outline } from '$lib/outline';
  import DotPattern from '$lib/DotPattern.svelte';

  export let icon;
  export let title;
  export let desc;
</script>

<article class="card lift item" use:outline>
  <div class="media" aria-hidden="true">
    <DotPattern
      class="[mask-image:radial-gradient(150px_circle_at_50%_50%,white,transparent)] opacity-40"
    />
    <!-- line drawings in the style of the team's avatars -->
    {#if icon === 'logo'}
      <!-- the CANIS logo (static/assets/images/canis.svg), drawn in the same lines -->
      <svg viewBox="-42 32 267 252" class="icon logo">
        <path
          d="m 128.19729,184.20515 39.11694,-34.10171 39.275,28.5246 m -177.736697,-22.65686 48.553654,-12.14809 89.995853,6.06783 10.87128,-45.62703 M 29.499853,127.94615 178.26606,104.12082 153.64928,80.968849 153.31176,43.895383 213.70811,42.520208 153.6881,80.823235 M 19.625598,173.68639 73.375654,272.95872 m -103.674102,-156.84525 41.889637,0.86171 18.435344,11.04482 -1.479426,28.24063 -9.010959,17.15371 -20.09996018,50.50147"
        />
        <path
          class="dot"
          d="m 218.97684,43.285431 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -60.99468,2.031086 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 1.41724,35.063877 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 23.59778,24.002536 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5.000003 5,5 0 0 1 5,5.000003 z m 28.71086,73.60824 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -40.21842,-28.19199 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -38.71488,34.29938 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 85.54763,144.81593 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -7.811203,127.80455 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 2.9919252,223.04626 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 24.63496,174.71552 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 8.771034,-17.5487 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 2.972689,-30.15856 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -18.259931,-8.46804 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5.0000005,-5 5,5 0 0 1 5.0000005,-5 5,5 0 0 1 5,5 z m -43.716277,-2.27699 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z"
        />
      </svg>
    {:else}
      <!-- line drawings in the style of the team's avatars -->
      <svg viewBox="0 0 64 64" class="icon">
        {#if icon === 'cansat'}
          <!-- a CanSat coming down under its parachute -->
          <path d="M7 25 L13 15 L23 10 L32 9 L41 10 L51 15 L57 25" />
          <path
            d="M7 25 L13 23 L20 25 L26 23 L32 25 L38 23 L44 25 L51 23 L57 25"
          />
          <path
            d="M23 10 L20 25 M32 9 L32 25 M41 10 L44 25 M13 15 L13 23 M51 15 L51 23"
          />
          <path d="M7 25 L27 42 M20 25 L29 41 M44 25 L35 41 M57 25 L37 42" />
          <path d="M27 42 L27 57 L37 57 L37 42" />
          <path d="M27 42 L29 40 L35 40 L37 42 L35 44 L29 44 Z" />
          <path d="M27 50 L37 50" />
        {:else if icon === 'rocket'}
          <!-- the rocket that carries the CanSats up -->
          <path d="M32 5 L40 17 L40 41 L24 41 L24 17 Z" />
          <path d="M24 17 L40 17 M32 5 L32 17" />
          <path d="M29 26 L32 23 L35 26 L32 29 Z" />
          <path d="M24 31 L16 45 L24 41 M40 31 L48 45 L40 41" />
          <path d="M27 41 L32 55 L37 41 M30 45 L32 50 L34 45" />
          <path
            d="M11 13 L11 17 M9 15 L13 15 M53 25 L53 29 M51 27 L55 27 M50 51 L50 54 M48.5 52.5 L51.5 52.5"
          />
        {/if}
      </svg>
    {/if}
  </div>
  <div class="body">
    <h3 class="label">{title}</h3>
    <p class="desc">{desc}</p>
  </div>
</article>

<style>
  .item {
    width: 100%;
    display: flex;
    flex-direction: column;
    padding: 12px;
    overflow: hidden;
  }

  .media {
    position: relative;
    display: grid;
    place-items: center;
    height: clamp(140px, 11vw, 165px);
    border-radius: var(--radius-md);
    overflow: hidden;
    background: rgba(255, 255, 255, 0.025);
  }

  .icon {
    position: relative;
    width: clamp(104px, 9vw, 132px);
    height: auto;
    overflow: visible;
    transition: transform 1.2s var(--ease-out);
  }

  .logo {
    width: clamp(120px, 10.5vw, 150px);
  }

  .icon :global(path.dot) {
    fill: var(--accent-soft);
    stroke: none;
  }

  .icon :global(path) {
    fill: none;
    stroke: var(--accent-soft);
    stroke-width: 1.5px;
    stroke-linejoin: round;
    stroke-linecap: round;
    vector-effect: non-scaling-stroke;
  }

  @media (hover: hover) {
    .item:hover .icon {
      transform: scale(1.06);
    }
  }

  .body {
    padding: 20px 10px 10px;
  }

  .label {
    margin: 0 0 10px;
  }

  .desc {
    margin: 0;
    font-size: 15px;
    line-height: 1.7;
  }

  /* tablets: drawing beside the text */
  @media (min-width: 640px) and (max-width: 1023px) {
    .item {
      flex-direction: row;
      align-items: stretch;
      gap: 8px;
    }

    .media {
      flex: 0 0 32%;
      height: auto;
      min-height: 150px;
    }

    .body {
      align-self: center;
      padding: 12px 16px;
    }
  }
</style>
