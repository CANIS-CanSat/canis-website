<script>
  import '/src/app.css';

  export let onClick;
  export let text;
</script>

<li
  class="relative z-10 block cursor-pointer px-3 py-1.5 text-xs uppercase md:px-5 md:py-3 md:text-base"
  style="color: var(--font-color)"
>
  <p on:click={onClick} class="whitespace-nowrap">{text}</p>
</li>
