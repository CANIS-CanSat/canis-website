<script>
  import { onMount, tick, untrack } from 'svelte';
  import { fly } from 'svelte/transition';
  import { cubicOut } from 'svelte/easing';
  import { Icon } from 'svelte-icons-pack';
  import { LuArrowUpRight, LuChevronDown } from 'svelte-icons-pack/lu';
  import { t, i18n } from '#lib/i18n.svelte.js';
  import { reveal } from '#lib/reveal.js';
  import { outline } from '#lib/outline.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import { articles } from '#lib/articles.js';

  // The newest three articles, until "Show more" adds the older ones below.
  const FIRST = 3;
  let expanded = $state(false);
  // the articles "Show more" added: they fly in instead of the scroll reveal
  let added = $state(new Set());
  let list = $state();
  let motion = $state(true);

  onMount(() => {
    motion = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  async function showMore() {
    added = new Set(sorted.slice(FIRST).map((a) => a.key));
    expanded = true;
    await tick();
    // keyboard and screen reader users carry on at the first new article
    [...list.querySelectorAll('a.article')]
      .find((el) => added.has(el.dataset.key))
      ?.focus({ preventScroll: true });
  }

  // The scroll reveal for the cards shown from the start only: a card added
  // by "Show more" would otherwise be drawn once before the reveal hides it.
  function revealUnlessAdded(delay, key) {
    return (node) => {
      if (untrack(() => added.has(key))) return;
      return reveal(delay)(node);
    };
  }

  // The button fades out while the space it took closes.
  function collapse(node, { duration }) {
    const height = node.offsetHeight;
    const margin = parseFloat(getComputedStyle(node).marginTop);
    return {
      duration,
      easing: cubicOut,
      css: (t) =>
        `opacity: ${t}; height: ${t * height}px; margin-top: ${t * margin}px; overflow: hidden;`,
    };
  }

  // Month and year, in the reader's language ("April 2025", "2025. április").
  function month(date, lang) {
    const [y, m] = date.split('-').map(Number);
    return new Intl.DateTimeFormat(lang || 'en', {
      year: 'numeric',
      month: 'long',
      timeZone: 'UTC',
    }).format(Date.UTC(y, m - 1, 1));
  }
  // English and German readers get an article's English version (and its
  // date), if it has one.
  // Newest first, by the date the reader sees.
  let sorted = $derived(
    articles
      .map((a) => {
        const version =
          i18n.locale !== 'hu' && a.en ? { ...a, ...a.en, lang: 'en' } : a;
        return { ...version, when: month(version.date, i18n.locale) };
      })
      .sort((a, b) =>
        (b.sortDate ?? b.date).localeCompare(a.sortDate ?? a.date)
      )
  );
  let shown = $derived(expanded ? sorted : sorted.slice(0, FIRST));
  // the new cards' order among themselves, for the stagger
  let addedOrder = $derived(
    shown.map((a) => a.key).filter((key) => added.has(key))
  );
</script>

<div class="shell section-pad">
  <SectionHeading title={t('articlesTitle')} lead={t('articlesLead')} />

  <ul class="articles" id="article-list" bind:this={list}>
    {#each shown as a, i (a.key)}
      <li
        {@attach revealUnlessAdded((i % 3) * 120, a.key)}
        in:fly={{
          y: 28,
          duration: motion && added.has(a.key) ? 650 : 0,
          delay:
            motion && added.has(a.key) ? addedOrder.indexOf(a.key) * 70 : 0,
          easing: cubicOut,
        }}
      >
        <a
          class="card lift article"
          data-key={a.key}
          href={a.href}
          hreflang={a.lang}
          target="_blank"
          rel="noopener noreferrer"
          {@attach outline}
        >
          <span class="media">
            <img
              src={a.image}
              alt=""
              loading="lazy"
              decoding="async"
              width="800"
              height="500"
            />
          </span>
          <span class="body">
            <span class="meta label">
              <span class="source">{a.source}</span>
              <time datetime={a.date}>{a.when}</time>
            </span>
            <span class="title" lang={a.lang}>{a.title}</span>
            <span class="summary">
              {t('article' + a.key)}
              <!-- the summaries are ours, not quotes from the articles -->
              <span class="note">{t('articlesSummaryNote')}</span>
            </span>
            <span class="more">
              {t('articlesRead')}
              <Icon src={LuArrowUpRight} size="16" />
              {#if a.lang !== i18n.locale}
                <span class="lang">
                  {t(a.lang === 'en' ? 'articlesInEn' : 'articlesInHu')}
                </span>
              {/if}
            </span>
          </span>
        </a>
      </li>
    {/each}
  </ul>

  {#if !expanded && articles.length > FIRST}
    <div class="actions" out:collapse={{ duration: motion ? 350 : 0 }}>
      <button
        type="button"
        class="show-more"
        aria-controls="article-list"
        aria-expanded="false"
        onclick={showMore}
      >
        <span>{t('articlesMore')}</span>
        <span class="icon"><Icon src={LuChevronDown} size="18" /></span>
      </button>
    </div>
  {/if}
</div>

<style>
  /* the same button as the gallery's shuffle */
  .actions {
    display: flex;
    justify-content: center;
    margin-top: clamp(28px, 4vw, 44px);
  }

  .show-more {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-height: 44px;
    padding: 0 16px 0 20px;
    border-radius: var(--radius-md);
    color: var(--title-color);
    font-size: 15px;
    background: rgba(85, 0, 255, 0.14);
    border: 1px solid rgba(138, 92, 255, 0.35);
    transition:
      background 0.3s,
      border-color 0.3s,
      transform 0.3s var(--ease-out);
  }

  .show-more:hover {
    background: rgba(85, 0, 255, 0.32);
    border-color: rgba(138, 92, 255, 0.8);
  }

  .show-more:active {
    transform: scale(0.97);
  }

  .show-more .icon {
    display: grid;
    transition: transform 0.5s var(--ease-out);
  }

  .show-more:hover .icon {
    transform: translateY(2px);
  }

  .articles {
    list-style: none;
    margin: 0 auto;
    padding: 0;
    display: flex;
    flex-wrap: wrap;
    justify-content: center; /* the last, shorter row sits in the middle */
    gap: clamp(16px, 2vw, 28px);
  }

  li {
    display: flex;
    flex: 0 1 100%;
  }

  @media (min-width: 640px) {
    li {
      flex-basis: calc((100% - clamp(16px, 2vw, 28px)) / 2);
    }
  }

  @media (min-width: 1024px) {
    li {
      flex-basis: calc((100% - 2 * clamp(16px, 2vw, 28px)) / 3);
    }
  }

  .article {
    flex: 1;
    display: flex;
    flex-direction: column;
    padding: 12px;
    color: inherit;
    text-decoration: none;
  }

  .media {
    display: block;
    aspect-ratio: 16 / 10;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: rgba(255, 255, 255, 0.025);
  }

  img {
    display: block;
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: 50% 35%;
    filter: saturate(0.85) brightness(0.9);
    transition:
      transform 1.2s var(--ease-out),
      filter 0.6s var(--ease-out);
  }

  .body {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 10px;
    padding: 18px 8px 6px;
  }

  .meta {
    display: flex;
    flex-wrap: wrap;
    justify-content: space-between;
    gap: 2px 12px;
    font-size: 12px;
  }

  .source {
    min-width: 0;
  }

  time {
    color: var(--font-color);
    letter-spacing: 0.04em;
  }

  .title {
    color: var(--title-color);
    font-size: 17px;
    line-height: 1.45;
    font-weight: 400;
  }

  .summary {
    font-size: 15px;
    line-height: 1.7;
  }

  .more {
    margin-top: auto;
    padding-top: 6px;
    display: flex;
    align-items: center;
    gap: 6px;
    color: var(--accent-soft);
    font-size: 14px;
  }

  .more :global(svg) {
    transition: transform 0.5s var(--ease-out);
  }

  .note {
    display: block;
    margin-top: 6px;
    font-size: 12px;
    font-style: italic;
    /* dimmer than the summary, still 4.5:1 against the card */
    opacity: 0.78;
  }

  .lang {
    margin-left: auto;
    color: var(--font-color);
    opacity: 0.7;
    font-size: 12px;
  }

  @media (hover: hover) {
    .article:hover img {
      transform: scale(1.04);
      filter: none;
    }

    .article:hover .more :global(svg) {
      transform: translate(2px, -2px);
    }
  }

  .article:focus-visible img {
    filter: none;
  }
</style>
