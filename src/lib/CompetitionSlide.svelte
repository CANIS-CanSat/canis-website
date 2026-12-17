<script>
  import '../app.css';

  export let src;
  export let title;
  export let desc;
</script>

<div
  class="w-[90%] h-fit md:max-w-[60vw] max-w-[80vw] min-h-[50vh] max-h-[90vh] my-auto mx-auto flex items-center justify-center"
>
  <div class="flex flex-col lg:flex-row rounded-lg overflow-hidden">
    <div class="w-full flex items-center justify-center">
      <img
        {src}
        class="w-full object-cover rounded-[50px]"
        alt="CanSat competition"
      />
    </div>
    <div class="p-4 flex flex-col justify-center w-full">
      <p class="uppercase" style="color: var(--accent-color)">{title}</p>
      <p class="desc">{desc}</p>
    </div>
  </div>
</div>

<style lang="stylus">
  @media (max-width: 768px) 
    .desc
      font-size: 0.875rem
</style>
