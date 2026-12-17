<script>
  import '../app.css';
  import DotPattern from '$lib/DotPattern.svelte';

  export let src = null;
  export let name;
  export let desc;
</script>

<atropos-component
  class="atropos"
  active-offset="3"
  shadow="false"
  highlight="false"
  rotate-x-max="10"
  rotate-y-max="10"
  rotate-touch="false"
>
  <div
    class="z-10 flex flex-col sm:flex-row items-center w-[90%] mx-auto rounded-[50px]"
    data-atropos-offset="1"
  >
    <div
      class="avatar flex-none z-10"
      style="width: clamp(100px, 40vw, 200px); stroke: var(--accent-color); fill: none; stroke-width: 0.2"
    >
      <div
        class="rounded-[50%] w-full p-5 flex justify-center items-center"
        data-atropos-offset="3"
        role="img"
        aria-label={name}
      >
        {#if src}
          {@html src}
        {:else}
          <!-- placeholder while the image loads, avoids layout shift -->
          <div class="aspect-square w-full rounded-full bg-current opacity-10 animate-pulse"></div>
        {/if}
      </div>
    </div>

    <div class="p-6 text-center grow">
      <p class="uppercase" style="color: var(--accent-color)" data-atropos-offset="3">
        {name}
      </p>
      <p class="break-words text-base" data-atropos-offset="2.5">
        {desc}
      </p>
    </div>

    <DotPattern
      class="[mask-image:radial-gradient(350px_circle_at_center,white,transparent)] z-0 rounded-[50px]"
      data-atropos-offset="1"
    />
  </div>
</atropos-component>

<style lang="stylus">
  .atropos
    display: block
    height: fit-content

  .avatar :global(svg)
    width: 100%
    height: auto

  .avatar :global(svg *)
    vector-effect: non-scaling-stroke
    stroke: var(--accent-color)
    stroke-width: 1.5px
    fill: none
    opacity: 1
</style>
