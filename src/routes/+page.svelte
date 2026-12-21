<script>
  import Sky from '#lib/Sky.svelte';
  import Frontpage from '#lib/Frontpage.svelte';
  import Competition from '#lib/Competition.svelte';
  import CanSats from '#lib/CanSats.svelte';
  import Team from '#lib/Team.svelte';
  import Gallery from '#lib/Gallery.svelte';
  import Articles from '#lib/Articles.svelte';
  import FollowUs from '#lib/FollowUs.svelte';
  import Sponsors from '#lib/Sponsors.svelte';
  import Footer from '#lib/Footer.svelte';
  import { onMount } from 'svelte';

  onMount(async () => {
    const { default: AtroposComponent } = await import('atropos/element');
    if (!customElements.get('atropos-component')) {
      customElements.define('atropos-component', AtroposComponent);
    }
  });
</script>

<main id="content" tabindex="-1">
  <section class="hero" id="top">
    <Sky />
    <Frontpage />
  </section>
  <section class="section" id="competition">
    <Competition />
  </section>
  <section class="section" id="cansat">
    <!-- links to the former mission section still lead here -->
    <span class="old-anchor" id="mission"></span>
    <CanSats />
  </section>
  <section class="section" id="team">
    <Team />
  </section>
  <section class="section" id="articles">
    <Articles />
  </section>
  <section class="section" id="gallery">
    <Gallery />
  </section>
  <section class="section" id="sponsors">
    <Sponsors />
  </section>
  <section class="section" id="promo">
    <FollowUs />
  </section>
</main>

<Footer />

<style>
  main {
    position: relative;
    z-index: 1;
  }

  /* its scroll progress drives the sky and the hero's fade (see Sky.svelte) */
  .hero {
    view-timeline: --sky block;
    position: relative;
    min-height: 100vh;
    min-height: 100svh;
  }

  .section {
    position: relative;
    scroll-margin-top: 24px;
  }

  .old-anchor {
    position: absolute;
    top: 0;
    scroll-margin-top: 24px;
  }
</style>
