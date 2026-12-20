<script>
  import { reveal } from '#lib/reveal.js';

  let { title, lead = '', children } = $props();
</script>

<header class="heading" {@attach reveal()}>
  <h2 class="section-title">{title}</h2>
  {#if lead}
    <p class="section-lead">{lead}</p>
  {/if}
  {@render children?.()}
</header>

<style>
  .heading {
    margin-bottom: clamp(32px, 6vh, 64px);
  }
</style>
