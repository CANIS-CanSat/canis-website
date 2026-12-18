<script>
  import * as animateScroll from 'svelte-scrollto';
  import { t } from '$lib/translations';

  const items = [
    { key: 'menuComp', id: 'competition' },
    { key: 'menuMission', id: 'mission' },
    { key: 'menuSat', id: 'cansat' },
    { key: 'menuTeam', id: 'team' },
  ];

  // a highlight pill slides under the hovered item
  let left = 0;
  let width = 0;
  let visible = false;
  let instant = false;

  function track(event) {
    const el = event.currentTarget;
    // appear in place instead of sliding in from the last position
    instant = !visible;
    left = el.offsetLeft;
    width = el.offsetWidth;
    visible = true;
    if (instant) requestAnimationFrame(() => (instant = false));
  }

  function go(event, id) {
    if (location.pathname !== '/') return; // the link takes us to the home page
    event.preventDefault();
    animateScroll.scrollTo({ element: '#' + id, duration: 1000 });
  }
</script>

<ul on:mouseleave={() => (visible = false)}>
  <li
    class="pill"
    class:visible
    class:instant
    style="transform: translateX({left}px); width: {width}px"
    aria-hidden="true"
  />
  {#each items as item}
    <li>
      <a
        href="/#{item.id}"
        on:mouseenter={track}
        on:focus={track}
        on:blur={() => (visible = false)}
        on:click={(e) => go(e, item.id)}
      >
        {$t('common.' + item.key)}
      </a>
    </li>
  {/each}
</ul>

<style>
  ul {
    position: relative;
    display: flex;
    margin: 0;
    padding: 4px;
    list-style: none;
    border-radius: var(--radius-lg);
    background: rgba(3, 12, 33, 0.35);
    border: 1px solid var(--card-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }

  .pill {
    position: absolute;
    top: 4px;
    bottom: 4px;
    left: 0;
    border-radius: var(--radius-sm);
    background: var(--accent-color);
    box-shadow: 0 6px 24px -6px rgba(85, 0, 255, 0.9);
    opacity: 0;
    transition:
      transform 0.45s cubic-bezier(0.34, 1.4, 0.5, 1),
      width 0.45s cubic-bezier(0.34, 1.4, 0.5, 1),
      opacity 0.25s;
  }

  .pill.instant {
    transition: opacity 0.25s;
  }

  .pill.visible {
    opacity: 1;
  }

  a {
    position: relative;
    display: block;
    padding: 10px 20px;
    border-radius: var(--radius-sm);
    color: var(--font-color);
    font-size: 14px;
    letter-spacing: 0.1em;
    text-transform: uppercase;
    white-space: nowrap;
    transition: color 0.3s;
  }

  a:hover,
  a:focus-visible {
    color: var(--title-color);
    outline: none;
  }
</style>
