<script>
  import { spring } from 'svelte/motion';
  import { writable } from 'svelte/store';
  import { fade } from 'svelte/transition';
  import '../app.css';
  import { Icon } from 'svelte-icons-pack';
  import { socialLinks, isTouchscreen } from '$lib/utils';
  import { onMount } from 'svelte';
  import { t } from '$lib/translations';

  let width = spring(350);
  let height = spring(70);
  let rounded = spring(50);
  let background = writable('var(--accent-color)');
  let border = writable('transparent');
  let isChanged = false;
  let linkActive = false;

  let onCooldown = false;
  const cooldown = 100;

  let animationElement = (node) => {
    let changeSize = () => {
      if (onCooldown) return;

      onCooldown = true;
      setTimeout(() => {
        onCooldown = false;
      }, cooldown);

      width.set(450);
      height.set(120);
      rounded.set(20);
      background.set('transparent');
      border.set('var(--accent-color)');

      isChanged = true;

      setTimeout(() => {
        linkActive = true;
      }, 300);
    };
    let originalSize = () => {
      if (onCooldown) return;

      onCooldown = true;
      setTimeout(() => {
        onCooldown = false;
      }, cooldown);

      linkActive = false;
      setTimeout(() => {
        width.set(350);
        height.set(70);
        rounded.set(50);
        background.set('var(--accent-color)');
        border.set('transparent');
        isChanged = false;
      }, 100);
    };
    let toggleSize = () => {
      if (isChanged && isTouchscreen) return; // Prevent changeSize from running again on touchscreen
      if (isChanged) {
        originalSize();
      } else changeSize();
    };

    if (!isTouchscreen) {
      node.addEventListener('mouseenter', changeSize);
      node.addEventListener('mouseleave', originalSize);
    }
    node.addEventListener('touchstart', toggleSize);
    return {
      destroy() {
        node.addEventListener('touchstart', toggleSize);
        node.removeEventListener('mouseenter', changeSize);
        node.removeEventListener('mouseleave', originalSize);
      },
    };
  };
</script>

<div class="flex w-full justify-center items-center scale-[80%] sm:scale-100">
  <div
    id="animationElement"
    use:animationElement
    class="flex border-2 rounded-[50px] flex-col justify-center items-center"
    style="width: {$width}px; height:{$height}px; margin-top: {60 -
      $height / 2}px; margin-bottom: {60 -
      $height /
        2}px; border-radius: {$rounded}px; background-color: {$background}; border-color: {$border}"
  >
    {#if isChanged}
      <div
        class="relative flex flex-row w-full justify-around"
        in:fade={{ duration: 600 }}
      >
        {#each socialLinks as link}
          <a
            href={link.url}
            target="_blank"
            rel="noopener noreferrer"
            class="{linkActive
              ? ''
              : 'disabled'} social-elem py-1 px-5 my-5 rounded-full border-2 flex flex-col-reverse gap-3 items-center justify-between"
          >
            <p>{link.name}</p>
            <Icon src={link.icon} size="32" />
          </a>
        {/each}
      </div>
    {:else}
      <div
        in:fade={{
          duration: 500,
          delay: 200,
        }}
        class="h-full flex justify-center items-center text-center p-5"
        style="color: var(--title-color)"
      >
        {$t('common.follow')}
      </div>
    {/if}
  </div>
</div>

<style lang="stylus">
  .social-elem
    border-color: var(--font-color)
    color: var(--font-color)
    transition:
      border-color 0.3s ease-in-out,
      color 0.3s ease-in-out

  .social-elem:hover
    border-color: var(--title-color)
    color: var(--title-color)

  .disabled
    pointer-events: none;
</style>
