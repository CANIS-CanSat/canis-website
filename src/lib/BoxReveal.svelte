<svelte:options accessors />

<script>
  import '../app.css';
  import { inview } from 'svelte-inview';
  import { Motion, useAnimation } from 'svelte-motion';

  export let boxColor = 'var(--accent-color)';
  export let duration = 0.6;

  let mainControls = useAnimation();
  let sideControls = useAnimation();

  export let viewEnter = () => {
    mainControls.start('visible');
    sideControls.start('visible');
  };

  export let viewLeave = () => {
    mainControls.start('hidden');
    sideControls.start('hidden');
  };
</script>

<div
  class="relative overflow-hidden w-full"
  use:inview
  on:inview_enter={viewEnter}
>
  <Motion
    let:motion
    variants={{
      hidden: { opacity: 0, y: 75 },
      visible: { opacity: 1, y: 0 },
    }}
    initial="hidden"
    animate={mainControls}
    transition={{ duration: duration ? duration : 0.5, delay: 0.25 }}
  >
    <div use:motion>
      <slot>Default</slot>
    </div>
  </Motion>
  <Motion
    variants={{
      hidden: { left: 0 },
      visible: { left: '100%' },
    }}
    initial="hidden"
    animate={sideControls}
    transition={{ duration: duration ? duration : 0.5, ease: 'easeIn' }}
    let:motion
  >
    <div
      style="background:{boxColor}"
      class="absolute top-[4px] bottom-[4px] left-0 right-0 z-40"
      use:motion
    ></div>
  </Motion>
</div>
