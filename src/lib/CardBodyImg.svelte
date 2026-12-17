<script>
  import '../app.css';
  import DotPattern from '$lib/DotPattern.svelte';

  export let title, desc, img;
</script>

<div
  class="rounded-[50px] relative aspect-[1/2] min-[400px]:aspect-[2/3] sm:aspect-[1/1] max-w-[80vw] mx-auto overflow-hidden group"
>
  <img src={img} placeholder="blur" class="w-full h-full object-cover m-0" />
  <div
    class="absolute inset-0 from-black/95 via-black/20 to-black/10 bg-gradient-to-t"
  ></div>

  <slot>
    <div
      class="px-2 text-gray-100 sm:px-4 py-0 sm:pb-3 text-left sm:pb-2 px-4 pb-2 rounded-2xl backdrop-blur-sm absolute mx-2 inset-x-0 bottom-2 flex flex-col justify-end"
    >
      <DotPattern
        class="[mask-image:radial-gradient(350px_circle_at_center,white,transparent)] z-0 rounded-[50px]"
      />
      <p class="mt-3 mb-1 uppercase" style="color: var(--accent-color)">
        {title}
      </p>
      <p class="break-words text-sm leading-5">{desc}</p>
    </div>
  </slot>
</div>
