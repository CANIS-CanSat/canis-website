<script>
  import { tweened } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { fade } from 'svelte/transition';
  import { onMount } from 'svelte';

  const offset = tweened(400, { duration: 10000, easing: cubicOut });
  const opacity = tweened(0, { duration: 5000, easing: cubicOut });
  onMount(() => {
    offset.set(0);
    opacity.set(100);
  });
</script>

<div class="w-full flex justify-center flex-wrap md:mt-5 mt-20">
  <svg
    class="md:w-[45vh] w-[30vh]"
    viewBox="-38 36 259.04943 244.24648"
    version="1.1"
    id="svg1"
    xml:space="preserve"
    inkscape:version="1.3.2 (091e20ef0f, 2023-11-25)"
    sodipodi:docname="canis.svg"
    xmlns:inkscape="http://www.inkscape.org/namespaces/inkscape"
    xmlns:sodipodi="http://sodipodi.sourceforge.net/DTD/sodipodi-0.dtd"
    xmlns="http://www.w3.org/2000/svg"
    xmlns:svg="http://www.w3.org/2000/svg"
    ><sodipodi:namedview
      id="namedview1"
      pagecolor="#000000"
      bordercolor="#000000"
      borderopacity="0.25"
      inkscape:showpageshadow="2"
      inkscape:pageopacity="0.0"
      inkscape:pagecheckerboard="true"
      inkscape:deskcolor="#d1d1d1"
      inkscape:document-units="mm"
      inkscape:zoom="0.36970398"
      inkscape:cx="-308.3548"
      inkscape:cy="262.37207"
      inkscape:window-width="1920"
      inkscape:window-height="1024"
      inkscape:window-x="0"
      inkscape:window-y="1080"
      inkscape:window-maximized="1"
      inkscape:current-layer="svg1"
    /><defs id="defs1" /><g
      inkscape:groupmode="layer"
      id="layer2"
      inkscape:label="Layer 2"
      style="display:none;stroke-opacity:1"
      ><rect
        style="stroke-width:3.2;stroke-linecap:round;stroke-linejoin:round;stroke-dasharray:none;stroke-dashoffset:0;stroke-opacity:1;paint-order:normal"
        id="rect7"
        width="308.11618"
        height="335.87494"
        x="-63.288963"
        y="-25.078505"
      /></g
    ><path
      id="path5"
      stroke="var(--accent-color)"
      stroke-width="3.2"
      stroke-dasharray="400"
      stroke-dashoffset={$offset}
      style="display:inline;fill:none;stroke-linecap:round;stroke-linejoin:round;stroke-opacity:1;paint-order:normal"
      d="m 128.19729,184.20515 39.11694,-34.10171 39.275,28.5246 m -177.736697,-22.65686 48.553654,-12.14809 89.995853,6.06783 10.87128,-45.62703 M 29.499853,127.94615 178.26606,104.12082 153.64928,80.968849 153.31176,43.895383 213.70811,42.520208 153.6881,80.823235 M 19.625598,173.68639 73.375654,272.95872 m -103.674102,-156.84525 41.889637,0.86171 18.435344,11.04482 -1.479426,28.24063 -9.010959,17.15371 -20.09996018,50.50147"
    /><path
      id="circle20"
      stroke-opacity={$opacity}
      stroke="var(--accent-color)"
      stroke-width="3.2"
      style="display:inline;stroke-linecap:round;stroke-linejoin:round;fill:var(--section1-bg)"
      d="m 218.97684,43.285431 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -60.99468,2.031086 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 1.41724,35.063877 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 23.59778,24.002536 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5.000003 5,5 0 0 1 5,5.000003 z m 28.71086,73.60824 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -40.21842,-28.19199 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -38.71488,34.29938 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 85.54763,144.81593 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -7.811203,127.80455 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 2.9919252,223.04626 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z M 24.63496,174.71552 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 8.771034,-17.5487 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m 2.972689,-30.15856 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z m -18.259931,-8.46804 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5.0000005,-5 5,5 0 0 1 5.0000005,-5 5,5 0 0 1 5,5 z m -43.716277,-2.27699 a 5,5 0 0 1 -5,5 5,5 0 0 1 -5,-5 5,5 0 0 1 5,-5 5,5 0 0 1 5,5 z"
    /></svg
  >
</div>
