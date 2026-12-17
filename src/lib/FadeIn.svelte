<svelte:options accessors />

<script>
  import '../app.css';
  import { inview } from 'svelte-inview';
  import { Motion, useAnimation } from 'svelte-motion';

  export let duration = 1.2;
  let controls = useAnimation();

  export let viewEnter = () => {
    controls.start('visible');
  };

  export let viewLeave = () => {
    controls.start('hidden');
  };
</script>

<div class="relative w-full" use:inview on:inview_enter={viewEnter}>
  <Motion
    let:motion
    variants={{
      hidden: { opacity: 0, y: 50 },
      visible: { opacity: 1, y: 0 },
    }}
    initial="hidden"
    animate={controls}
    transition={{
      duration: duration,
      ease: [0.23, 1, 0.32, 1],
      type: 'spring',
      stiffness: 60,
      damping: 20,
    }}
  >
    <div use:motion>
      <slot />
    </div>
  </Motion>
</div>
