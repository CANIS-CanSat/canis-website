<script>
  import { reveal } from '$lib/reveal';

  export let title;
  export let lead = '';
</script>

<header class="heading" use:reveal>
  <h2 class="section-title">{title}</h2>
  {#if lead}
    <p class="section-lead">{lead}</p>
  {/if}
  <slot />
</header>

<style>
  .heading {
    margin-bottom: clamp(32px, 6vh, 64px);
  }
</style>
