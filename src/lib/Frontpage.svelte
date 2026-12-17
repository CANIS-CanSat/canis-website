<script>
  import '/src/app.css';
  import Title from '$lib/Title.svelte';
  import SatPictures from '$lib/SatPictures.svelte';
  import Scroll from '$lib/Scroll.svelte';
  import * as animateScroll from 'svelte-scrollto';
</script>

<div class="absolute w-full text-center">
  <Title />
  <SatPictures />
  <div
    class="relative w-full md:mt-12 mt-20"
    on:click={() => animateScroll.scrollTo({ element: '#competition' })}
  >
    <Scroll />
  </div>
</div>
