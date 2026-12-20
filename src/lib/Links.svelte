<script>
  import { Icon } from 'svelte-icons-pack';
  import { LuArrowUpRight } from 'svelte-icons-pack/lu';
  import { t } from '#lib/i18n.svelte.js';
  import { socialLinks } from '#lib/utils.js';
  import SatPictures from '#lib/SatPictures.svelte';
</script>

<main class="page" id="content" tabindex="-1">
  <div class="card panel">
    <div class="logo"><SatPictures /></div>
    <h1>CANIS</h1>
    <p class="subtitle">{t('mainSubtitle')}</p>

    <ul>
      {#each socialLinks as link}
        <li>
          <a href={link.url} target="_blank" rel="noopener noreferrer">
            <Icon src={link.icon} size="22" />
            <span>{link.name}</span>
            <span class="arrow"><Icon src={LuArrowUpRight} size="18" /></span>
          </a>
        </li>
      {/each}
      <li>
        <a href="/" class="home">
          <span>{t('linksWebsite')}</span>
          <span class="arrow"><Icon src={LuArrowUpRight} size="18" /></span>
        </a>
      </li>
    </ul>
  </div>
</main>

<style>
  .page {
    min-height: 100svh;
    display: grid;
    place-items: center;
    padding: 96px 20px 48px;
    background: radial-gradient(
      80% 60% at 50% 0%,
      rgba(85, 0, 255, 0.16),
      transparent 70%
    );
  }

  .panel {
    width: min(440px, 100%);
    padding: 28px clamp(20px, 5vw, 36px) 32px;
    text-align: center;
  }

  .logo {
    width: min(200px, 60%);
    margin: 0 auto 8px;
  }

  .logo :global(div) {
    margin-top: 0 !important;
  }

  .logo :global(svg) {
    width: 100% !important;
  }

  h1 {
    margin: 0 0 6px;
    color: var(--title-color);
    font-size: 28px;
    font-weight: 300;
    letter-spacing: 0.3em;
    text-indent: 0.3em;
  }

  .subtitle {
    margin: 0 0 24px;
    font-size: 14px;
  }

  ul {
    display: grid;
    gap: 10px;
    margin: 0;
    padding: 0;
    list-style: none;
  }

  a {
    display: flex;
    align-items: center;
    gap: 14px;
    min-height: 54px;
    padding: 0 18px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    background: rgba(255, 255, 255, 0.04);
    border: 1px solid var(--card-border);
    transition:
      background 0.3s,
      border-color 0.3s,
      transform 0.3s var(--ease-out);
  }

  a:hover {
    background: rgba(85, 0, 255, 0.2);
    border-color: var(--card-border-hover);
    transform: translateY(-1px);
  }

  a.home {
    justify-content: center;
    background: var(--accent-color);
    border-color: transparent;
  }

  a.home:hover {
    background: #6a1fff;
  }

  .arrow {
    display: grid;
    margin-left: auto;
    color: var(--font-color);
  }

  .home .arrow {
    margin-left: 0;
    color: inherit;
  }
</style>
