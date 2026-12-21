<script>
  import { onMount } from 'svelte';
  import PhotoViewer from '#lib/PhotoViewer.svelte';
  import { t } from '#lib/i18n.svelte.js';
  import { listImages } from '#lib/utils.js';
  import { thumbSrcset } from '#lib/thumbs.js';
  import { reveal } from '#lib/reveal.js';
  import SectionHeading from '#lib/SectionHeading.svelte';
  import ReloadButton from '#lib/ReloadButton.svelte';

  const images = listImages('assets/images/GalleryPictures');

  // tune the collage: how many photos at most, and roughly how large a cell is
  const MAX_TILES = 8;
  const CELL_W = 250;
  const CELL_H = 250;

  let rows = $state(2);
  let cols = $state(2);
  let tiles = MAX_TILES;
  // the collage as CSS grid areas, one rectangle of cells per photo
  let areas = $state(null);
  let shown = $state([]);
  // each tile's width in CSS pixels, so the browser picks a thumbnail that is
  // sharp enough without loading a larger one
  let sizes = $state([]);
  const GAP = 16;

  function measure() {
    cols = Math.max(2, Math.floor(innerWidth / CELL_W));
    rows = Math.max(2, Math.floor(innerHeight / CELL_H));
    tiles = Math.min(MAX_TILES, rows * cols);
  }

  // a random selection, every photo at most once
  function pickImages(count) {
    const pool = [...images];
    for (let i = pool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [pool[i], pool[j]] = [pool[j], pool[i]];
    }
    return pool.slice(0, count);
  }

  // Splits a rows x cols grid into `count` rectangles with sane aspect ratios,
  // returned as grid-template-areas ("t1 t1 t2" "t3 t4 t2").
  function generateGrid(n, m, count) {
    const grid = Array.from({ length: n }, () => Array(m).fill(0));
    const rects = [{ x1: 0, y1: 0, x2: n, y2: m }];
    const ratioOk = ({ x1, y1, x2, y2 }) => {
      const r = (x2 - x1) / (y2 - y1);
      return r <= 2 && r >= 0.5;
    };

    function split(rect) {
      const { x1, y1, x2, y2 } = rect;
      const width = x2 - x1;
      const height = y2 - y1;
      const options = [];
      for (let i = 1; i < height; i++) {
        const a = i;
        const b = height - i;
        if (
          width / a <= 2 &&
          a / width <= 2 &&
          width / b <= 2 &&
          b / width <= 2
        ) {
          options.push({ type: 'h', at: y1 + i });
        }
      }
      for (let i = 1; i < width; i++) {
        const a = i;
        const b = width - i;
        if (
          a / height <= 2 &&
          height / a <= 2 &&
          b / height <= 2 &&
          height / b <= 2
        ) {
          options.push({ type: 'v', at: x1 + i });
        }
      }
      if (options.length) {
        const o = options[Math.floor(Math.random() * options.length)];
        return o.type === 'h'
          ? [
              { x1, y1, x2, y2: o.at },
              { x1, y1: o.at, x2, y2 },
            ]
          : [
              { x1, y1, x2: o.at, y2 },
              { x1: o.at, y1, x2, y2 },
            ];
      }
      if (Math.random() < 0.5 && height > 1) {
        const at = Math.floor(Math.random() * (height - 1)) + y1 + 1;
        return [
          { x1, y1, x2, y2: at },
          { x1, y1: at, x2, y2 },
        ];
      }
      if (width > 1) {
        const at = Math.floor(Math.random() * (width - 1)) + x1 + 1;
        return [
          { x1, y1, x2: at, y2 },
          { x1: at, y1, x2, y2 },
        ];
      }
      return [rect];
    }

    const area = ({ x1, y1, x2, y2 }) => (x2 - x1) * (y2 - y1);
    while (rects.length < count) {
      let i = rects.findIndex((r) => !ratioOk(r));
      if (i === -1) {
        const splittable = rects.filter((r) => area(r) > 1);
        if (!splittable.length) break;
        i = rects.indexOf(
          splittable[Math.floor(Math.random() * splittable.length)]
        );
      }
      rects.splice(i, 1, ...split(rects[i]));
    }

    rects.forEach(({ x1, y1, x2, y2 }, i) => {
      for (let x = x1; x < x2; x++)
        for (let y = y1; y < y2; y++) grid[x][y] = i + 1;
    });
    return {
      rects,
      count: rects.length,
      areas: grid
        .map((row) => `"${row.map((i) => 't' + i).join(' ')}"`)
        .join(' '),
    };
  }

  function layout() {
    measure();
    const grid = generateGrid(rows, cols, tiles);
    // x runs down the rows, y across the columns; a photo covers its tile, so
    // a tall tile needs it as wide as the tile is high
    const cell =
      ((frameEl?.clientWidth || innerWidth) - (cols - 1) * GAP) / cols;
    const span = (cells) => cells * cell + (cells - 1) * GAP;
    sizes = grid.rects.map(({ x1, y1, x2, y2 }) =>
      Math.ceil(Math.max(span(y2 - y1), span(x2 - x1)))
    );
    areas = grid.areas;
    shown = pickImages(grid.count);
  }

  // start loading photos only when the gallery comes near the screen
  let near = $state(false);
  let frameEl = $state();

  // photos that finished loading; until then a tile shows a shimmering placeholder
  let loaded = $state({});

  function shuffle() {
    layout();
  }

  let viewer;

  onMount(() => {
    layout();

    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          near = true;
          io.disconnect();
        }
      },
      { rootMargin: '800px 0px' }
    );
    io.observe(frameEl);

    // phones resize the viewport while scrolling (address bar); only re-layout on real width changes
    let lastWidth = innerWidth;
    let timer;
    const onResize = () => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        if (innerWidth !== lastWidth) {
          lastWidth = innerWidth;
          shuffle();
        }
      }, 250);
    };
    addEventListener('resize', onResize);
    return () => {
      clearTimeout(timer);
      removeEventListener('resize', onResize);
      io.disconnect();
    };
  });
</script>

<div class="shell section-pad">
  <SectionHeading title={t('galleryTitle')}>
    <div class="actions">
      <ReloadButton onclick={shuffle} />
    </div>
  </SectionHeading>

  <div class="frame" {@attach reveal()} bind:this={frameEl}>
    {#if areas}
      <div
        class="collage"
        style:--cols={cols}
        style:--rows={rows}
        style:grid-template-areas={areas}
      >
        {#key shown}
          {#each shown as img, i (img)}
            <button
              class={['tile', { loading: !loaded[img], near }]}
              style:grid-area="t{i + 1}"
              type="button"
              aria-label={t('galleryOpen')}
              onclick={() => viewer.open(img)}
            >
              {#if near}
                <img
                  class={['photo', { loaded: loaded[img] }]}
                  src={img}
                  srcset={thumbSrcset(img)}
                  sizes="{sizes[i]}px"
                  alt=""
                  decoding="async"
                  onload={() => (loaded[img] = true)}
                />
              {/if}
            </button>
          {/each}
        {/key}
      </div>
    {/if}
  </div>
</div>

<PhotoViewer bind:this={viewer} {images} />

<style>
  .actions {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }

  /* square cells, as wide as a column: (width - gaps) / columns */
  .frame {
    container-type: inline-size;
  }

  .collage {
    --gap: 16px; /* GAP in the script */
    display: grid;
    gap: var(--gap);
    grid-template-columns: repeat(var(--cols), minmax(0, 1fr));
    grid-template-rows: repeat(
      var(--rows),
      calc((100cqi - (var(--cols) - 1) * var(--gap)) / var(--cols))
    );
  }

  .tile {
    position: relative;
    display: block;
    width: 100%;
    height: 100%;
    padding: 0;
    border-radius: var(--radius-md);
    overflow: hidden;
    cursor: zoom-in;
    background: rgba(255, 255, 255, 0.04);
    outline-offset: 3px;
    transition:
      transform 0.5s var(--ease-out),
      box-shadow 0.5s var(--ease-out);
  }

  .tile::after {
    content: '';
    position: absolute;
    inset: 0;
    border-radius: inherit;
    border: 1px solid rgba(255, 255, 255, 0.08);
    transition:
      border-color 0.4s var(--ease-out),
      box-shadow 0.4s var(--ease-out);
    pointer-events: none;
  }

  .tile.loading {
    background:
      linear-gradient(
          100deg,
          rgba(255, 255, 255, 0) 30%,
          rgba(255, 255, 255, 0.07) 50%,
          rgba(255, 255, 255, 0) 70%
        )
        0 0 / 300% 100%,
      rgba(255, 255, 255, 0.04);
  }

  .tile.loading.near {
    animation: shimmer 1.4s linear infinite;
  }

  @keyframes shimmer {
    from {
      background-position: 100% 0;
    }
    to {
      background-position: 0 0;
    }
  }

  .photo {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
    opacity: 0;
    transition:
      opacity 0.5s var(--ease-out),
      transform 0.8s var(--ease-out),
      filter 0.5s var(--ease-out);
  }

  .photo.loaded {
    opacity: 1;
  }

  @media (prefers-reduced-motion: reduce) {
    .tile.loading.near {
      animation: none;
    }
  }

  @media (hover: hover) {
    .tile:hover {
      z-index: 2;
      transform: translateY(-3px);
      box-shadow:
        0 22px 50px -20px rgba(0, 0, 0, 0.8),
        0 0 40px -6px rgba(85, 0, 255, 0.55);
    }

    .tile:hover::after {
      border-color: rgba(138, 92, 255, 0.9);
      box-shadow: inset 0 0 0 1px rgba(138, 92, 255, 0.5);
    }

    .tile:hover .photo {
      transform: scale(1.05);
      filter: brightness(1.08) saturate(1.06);
    }
  }
</style>
