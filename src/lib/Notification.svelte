<script>
  import { tweened } from 'svelte/motion';
  import { cubicOut } from 'svelte/easing';
  import { t, locale } from '$lib/translations';
  import { Icon } from 'svelte-icons-pack';
  import { AiOutlineCloseCircle } from 'svelte-icons-pack/ai';

  let height = tweened(50, { duration: 500, easing: cubicOut });
  let showMessage = true;

  function hideMessage() {
    showMessage = false;
    height.set(0);
  }
</script>

{#if showMessage}
  <div class="h-fit w-full flex justify-center items-center mb-5">
    <div
      class="relative w-[90%] sm:w-[70%] md:w-[40%] xl:w-[30%] rounded-[50px] overflow-hidden transition-all duration-1000 flex flex-row justify-between items-center text-center"
      style="background-color: var(--accent-color)"
    >
      {#key locale}
        <a
          class="p-4 text-center underline break-words w-full"
          style="color: var(--subtitle-color)"
          href="https://bit.ly/canis-rajz"
        >
          {$t('common.notification')}
        </a>
      {/key}
      <div
        class="p-4"
        style="color: var(--subtitle-color)"
        on:click={hideMessage}
      >
        <Icon src={AiOutlineCloseCircle} size="28" />
      </div>
    </div>
  </div>
{:else}
  <div style="height: {$height}px" />
{/if}
