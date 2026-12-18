<script>
  import { onMount } from 'svelte';
  import { openModal } from 'svelte-modals';
  import { FrameGrid } from '@egjs/svelte-grid';
  import Modal from '$lib/Modal.svelte';
  import { t } from '$lib/translations';
  import { loadImages } from '$lib/utils';
  import { reveal } from '$lib/reveal';
  import SectionHeading from '$lib/SectionHeading.svelte';
  import ReloadButton from '$lib/ReloadButton.svelte';

  const images = [];
  loadImages(images, 'assets/images/GalleryPictures');

  const gap = 16;
  const defaultDirection = 'end';
  const rectSize = 0;
  const useFrameFill = true;

  // tune the collage: how many photos at most, and roughly how large a cell is
  const MAX_TILES = 8;
  const CELL_W = 250;
  const CELL_H = 250;

  let rows = 2;
  let cols = 2;
  let tiles = MAX_TILES;
  let frame = null;
  let shown = [];
  let next = Math.floor(Math.random() * Math.max(1, images.length));

  function measure() {
    cols = Math.max(2, Math.floor(innerWidth / CELL_W));
    rows = Math.max(2, Math.floor(innerHeight / CELL_H));
    tiles = Math.min(MAX_TILES, rows * cols);
  }

  function pickImages(count) {
    const out = [];
    for (let i = 0; i < count && images.length; i++) {
      out.push(images[next % images.length]);
      next++;
    }
    return out;
  }

  // Splits a rows x cols grid into `count` rectangles with sane aspect ratios.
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

    let guard = 0;
    while (rects.length < count && guard++ < 200) {
      let i = rects.findIndex((r) => !ratioOk(r));
      if (i === -1) i = Math.floor(Math.random() * rects.length);
      rects.splice(i, 1, ...split(rects[i]));
    }

    rects.forEach(({ x1, y1, x2, y2 }, i) => {
      for (let x = x1; x < x2; x++)
        for (let y = y1; y < y2; y++) grid[x][y] = i + 1;
    });
    return grid;
  }

  function layout() {
    measure();
    frame = generateGrid(rows, cols, tiles);
    shown = pickImages(tiles);
  }

  // start loading photos only when the gallery comes near the screen
  let near = false;
  let frameEl;

  // photos that finished loading; until then a tile shows a shimmering placeholder
  let loaded = {};

  function shuffle() {
    layout();
  }

  function open(img) {
    openModal(Modal, { img });
  }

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
  <SectionHeading title={$t('common.galleryTitle')}>
    <div class="actions">
      <ReloadButton on:click={shuffle} />
    </div>
  </SectionHeading>

  <div class="frame" use:reveal bind:this={frameEl}>
    {#if frame}
      <FrameGrid
        class="gallery"
        {defaultDirection}
        {gap}
        {frame}
        {rectSize}
        {useFrameFill}
      >
        {#key shown}
          {#each shown as img}
            <button
              class="tile"
              class:loading={!loaded[img]}
              type="button"
              aria-label={$t('common.galleryOpen')}
              on:click={() => open(img)}
            >
              {#if near}
                <!-- data-grid-skip: tile sizes come from the layout, so the grid need not wait for photos -->
                <img
                  class="photo"
                  class:loaded={loaded[img]}
                  src={img}
                  alt=""
                  decoding="async"
                  data-grid-skip="true"
                  on:load={() => (loaded[img] = true)}
                />
              {/if}
            </button>
          {/each}
        {/key}
      </FrameGrid>
    {/if}
  </div>
</div>

<style>
  .actions {
    display: flex;
    justify-content: center;
    margin-top: 20px;
  }

  .frame :global(.gallery) {
    width: 100%;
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
    .tile.loading {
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
