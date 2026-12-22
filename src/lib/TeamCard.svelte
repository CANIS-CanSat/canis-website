<script>
  import DotPattern from '#lib/DotPattern.svelte';

  // svg: the avatar's markup, one of our own drawings (see Team.svelte)
  let { svg, name, desc } = $props();
</script>

<atropos-component
  class="atropos"
  active-offset="2"
  shadow="false"
  highlight="false"
  rotate-x-max="8"
  rotate-y-max="8"
  rotate-touch="false"
>
  <div class="card member">
    <DotPattern />
    <div class="avatar" data-atropos-offset="3" role="img" aria-label={name}>
      {@html svg}
    </div>
    <div class="text" data-atropos-offset="1.5">
      <p class="name">{name}</p>
      {#if desc}
        <p class="role">{desc}</p>
      {/if}
    </div>
  </div>
</atropos-component>

<style>
  .atropos {
    display: block;
    height: 100%;
  }

  .member {
    --dots-mask: radial-gradient(220px circle at 25% 50%, white, transparent);
    display: flex;
    align-items: center;
    gap: clamp(14px, 2vw, 22px);
    height: 100%;
    padding: clamp(14px, 2vw, 20px) clamp(16px, 2vw, 24px)
      clamp(14px, 2vw, 20px) clamp(12px, 1.5vw, 16px);
    overflow: hidden;
  }

  .avatar {
    position: relative;
    flex: none;
    width: clamp(76px, 8vw, 104px);
    aspect-ratio: 1;
    display: grid;
    place-items: center;
  }

  .avatar :global(svg) {
    width: 100%;
    height: auto;
  }

  .avatar :global(svg *) {
    vector-effect: non-scaling-stroke;
    stroke: var(--accent-soft);
    stroke-width: 1.5px;
    fill: none;
    opacity: 1;
  }

  .text {
    position: relative;
    min-width: 0;
  }

  .name {
    margin: 0 0 4px;
    color: var(--title-color);
    font-size: clamp(16px, 1.2vw, 18px);
    letter-spacing: 0.03em;
  }

  .role {
    margin: 0;
    font-size: 14px;
    line-height: 1.45;
  }

  /* phones: the drawing above the name, all centred */
  @media (max-width: 639px) {
    .member {
      flex-direction: column;
      justify-content: center;
      gap: 12px;
      padding: 20px 12px;
      text-align: center;
      --dots-mask: radial-gradient(150px circle at 50% 40%, white, transparent);
    }
  }
</style>
