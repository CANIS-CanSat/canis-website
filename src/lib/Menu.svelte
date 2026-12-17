<script>
  import '../app.css';
  import { Motion } from 'svelte-motion';
  import { fade } from 'svelte/transition';
  import MenuElem from '$lib/MenuElem.svelte';
  import { t, locale } from '$lib/translations';
  import * as animateScroll from 'svelte-scrollto';
  import { triggerAnimation } from '$lib/animationTrigger';

  let left = 0;
  let width = 0;
  let opacity = 0;
  let positionMotion = (node) => {
    let refNode = () => {
      let mint = node.getBoundingClientRect();
      left = node.offsetLeft;
      width = mint.width;
      opacity = 1;
    };
    node.addEventListener('mouseenter', refNode);
    return {
      destroy() {
        node.removeEventListener('mouseenter', refNode);
      },
    };
  };

  let currentLocale = $locale;
  $: currentLocale = $locale;

  function navTo(path) {
    triggerAnimation();
    if (window.location.pathname == '/') {
      animateScroll.scrollTo({ element: path });
    } else {
      window.location.href = '/' + path;
    }
  }
</script>

<ul
  on:mouseleave={() => {
    width = width;
    left = left;
    opacity = 0;
  }}
  class="relative w-full grid grid-cols-2 sm:grid-cols-none sm:grid-none sm:flex rounded-full p-1"
>
  {#key currentLocale}
    <div use:positionMotion in:fade class="icon-hover">
      <MenuElem
        text={$t('common.menuComp')}
        onClick={() => navTo('#competition')}
      />
    </div>
    <div use:positionMotion in:fade class="icon-hover">
      <MenuElem
        text={$t('common.menuMission')}
        onClick={() => navTo('#mission')}
      />
    </div>
    <div use:positionMotion in:fade class="icon-hover">
      <MenuElem text={$t('common.menuSat')} onClick={() => navTo('#cansat')} />
    </div>
    <div use:positionMotion in:fade class="icon-hover">
      <MenuElem text={$t('common.menuTeam')} onClick={() => navTo('#team')} />
    </div>
  {/key}
  <Motion
    animate={{
      left: left,
      width: width,
      opacity: opacity,
    }}
    transition={{
      type: 'spring',
      stiffness: 400,
      damping: 30,
    }}
    let:motion
  >
    <li
      use:motion
      class="absolute z-0 h-7 rounded-full md:h-12"
      style="background-color: var(--accent-color)"
    ></li>
  </Motion>
</ul>

<style lang="stylus">
  :global(.icon-hover p)
    transition:
      color 0.3s ease-in-out

  :global(.icon-hover:hover p)
    color: var(--title-color)
</style>
