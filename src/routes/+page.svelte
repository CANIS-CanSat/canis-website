<script>
  import '../app.css';
  import Stars from '$lib/Stars.svelte';
  import Frontpage from '$lib/Frontpage.svelte';
  import Competition from '$lib/Competition.svelte';
  import Mission from '$lib/Mission.svelte';
  import VideoScroll from '$lib/VideoScroll.svelte';
  import Team from '$lib/Team.svelte';
  import Gallery from '$lib/Gallery.svelte';
  import FollowUs from '$lib/FollowUs.svelte';
  import Sponsors from '$lib/Sponsors.svelte';
  import Footer from '$lib/Footer.svelte';
  import { onMount } from 'svelte';

  let AtroposComponent;

  onMount(async () => {
    const module = await import('atropos/element');
    AtroposComponent = module.default;
    customElements.define('atropos-component', AtroposComponent);

    const ip = await fetch('https://api64.ipify.org?format=json');
    const ipData = await ip.json();

    await fetch('/api/visitor-count', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ip: ipData.ip }),
    });
  });
</script>

<div class="bg-gradient w-screen overflow-x-hidden">
  <div class="section section1 h-fit min-h-[110vh]">
    <div class="section1-color w-full h-full t-0 l-0" />
    <div class="pt-[10vh] z-[10]">
      <Stars />
      <Frontpage />
    </div>
  </div>
</div>
<div class="section overflow-hidden" id="competition">
  <Competition />
</div>
<div class="section" id="mission">
  <Mission />
</div>
<div class="section" id="cansat">
  <VideoScroll />
</div>
<div class="section" id="team">
  <Team />
</div>
<div class="section" id="gallery">
  <Gallery />
</div>
<div class="section" id="sponsors">
  <Sponsors />
</div>
<div class="section" id="promo">
  <FollowUs />
</div>

<Footer />

<style lang="stylus">
  .section
    display: flex
    box-sizing: border-box
    position: relative

  .section1-color
    position: absolute
    z-index: 0
    background: radial-gradient(circle, var(--section1-bg2), var(--section1-bg))

  .section1
    overflow: hidden

  .bg-gradient::before
    content: ''
    position: absolute
    left: 50%
    top: 110%
    width: 100%
    height: 10%
    border-radius: 50%
    background-color: var(--accent-color)
    filter: blur(30px)
    transform: translate(-50%, -100%)
    z-index: 0
</style>
