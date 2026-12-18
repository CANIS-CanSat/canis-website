<script>
  import DotPattern from '$lib/DotPattern.svelte';

  export let src = null;
  export let name;
  export let desc;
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
    <DotPattern
      class="dots [mask-image:radial-gradient(220px_circle_at_25%_50%,white,transparent)] opacity-40"
    />
    <div class="avatar" data-atropos-offset="3" role="img" aria-label={name}>
      {#if src}
        {@html src}
      {:else}
        <!-- placeholder while the drawing loads, avoids layout shift -->
        <div class="placeholder" />
      {/if}
    </div>
    <div class="text" data-atropos-offset="1.5">
      <p class="name">{name}</p>
      <p class="role">{desc}</p>
    </div>
  </div>
</atropos-component>

<style>
  .atropos {
    display: block;
    height: 100%;
  }

  .member {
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

  .placeholder {
    width: 80%;
    aspect-ratio: 1;
    border-radius: 50%;
    background: rgba(255, 255, 255, 0.05);
    animation: pulse 1.6s ease-in-out infinite;
  }

  @keyframes pulse {
    50% {
      opacity: 0.4;
    }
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
    }

    .member :global(.dots) {
      mask-image: radial-gradient(150px circle at 50% 40%, white, transparent);
    }
  }
</style>
