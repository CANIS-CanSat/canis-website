<script>
  import { Tween } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { onMount } from 'svelte';

  // The joints fade in, then the lines trace themselves in between them, all
  // at once and at a steady pace. The dash is as long as the longest line
  // (353.1 units; the others are 100 to 187), so the tracing ends exactly when
  // that line is complete.
  const LINE = 354;
  const offset = new Tween(LINE, { duration: 4000 });
  // stroke-opacity runs from 0 to 1 (higher values count as 1)
  const opacity = new Tween(0, { duration: 5000, easing: cubicOut });
  // ms before the lines start: by then the joints are half faded in
  const LINE_DELAY = 1000;
  onMount(() => {
    opacity.target = 1;
    offset.set(0, { delay: LINE_DELAY });
  });
</script>

<div class="pictures">
  <svg
    class="drawing"
    viewBox="-38 36 259.04943 244.24648"
    xmlns="http://www.w3.org/2000/svg"
  >
    <!-- tools/icons/build.mjs reads the drawing by these two ids -->
    <path
      id="path5"
      stroke="var(--accent-color)"
      stroke-width="3.2"
      stroke-dasharray={LINE}
      stroke-dashoffset={offset.current}
      style="display:inline;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-opacity:1;paint-order:normal"
      d="m 128.19729,184.20515 39.11694,-34.10171 39.275,28.5246 m -177.736697,-22.65686 48.553654,-12.14809 89.995853,6.06783 10.87128,-45.62703 M 29.499853,127.94615 178.26606,104.12082 153.64928,80.968849 153.31176,43.895383 213.70811,42.520208 153.6881,80.823235 M 19.625598,173.68639 73.375654,272.95872 m -103.674102,-156.84525 41.889637,0.86171 18.435344,11.04482 -1.479426,28.24063 -9.010959,17.15371 -20.09996018,50.50147"
    /><path
      id="circle20"
      stroke-opacity={opacity.current}
      stroke="var(--accent-color)"
      stroke-width="3.2"
      style="display:inline;stroke-linecap:round;stroke-linejoin:round;fill:var(--section1-bg)"
      d="m 218.97684,43.285431 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -60.99468,2.031086 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 1.41724,35.063877 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 23.59778,24.002536 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5.000003 5,5 0 0 1 5,5.000003 z m 28.71086,73.60824 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -40.21842,-28.19199 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -38.71488,34.29938 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 85.54763,144.81593 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -7.811203,127.80455 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 2.9919252,223.04626 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 24.63496,174.71552 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 8.771034,-17.5487 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 2.972689,-30.15856 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -18.259931,-8.46804 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5.0000005,-5 5,5 0 0 1 5.0000005,-5 5,5 0 0 1 5,5 z m -43.716277,-2.27699 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z"
    />
  </svg>
</div>

<style>
  .pictures {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    width: 100%;
    margin-top: clamp(20px, 5vh, 48px);
  }

  .drawing {
    width: min(76vw, 40vh);
    width: min(76vw, 40svh);
  }

  @media (min-width: 768px) {
    .pictures {
      margin-top: 1.25rem;
    }

    .drawing {
      width: 45vh;
    }
  }
</style>
