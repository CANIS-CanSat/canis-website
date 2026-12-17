<script>
  import { Motion } from 'svelte-motion';
  import { t, locale } from '$lib/translations';
  import { Icon } from 'svelte-icons-pack';
  import { AiOutlineReload } from 'svelte-icons-pack/ai';
  import { fade } from 'svelte/transition';

  let expanded = false;
</script>

<button
  on:mouseenter={() => (expanded = true)}
  on:mouseleave={() => (expanded = false)}
  class="relative overflow-hidden flex items-center justify-center rounded-[50px] px-4 py-2"
>
  <Motion
    animate={{
      scaleX: expanded ? 1 : 0,
    }}
    transition={{
      type: 'spring',
      stiffness: 400,
      damping: 30,
    }}
    let:motion
  >
    <div
      use:motion
      class="absolute inset-0 transform origin-center rounded-[50px] z-0"
      style="background-color: var(--accent-color)"
    />
  </Motion>

  <span class="relative z-10">
    {#if expanded}
      <span style="color: var(--title-color)" in:fade>
        {$t('common.reloadImages')}
      </span>
    {:else}
      <Icon src={AiOutlineReload} size="30" />
    {/if}
  </span>
</button>
