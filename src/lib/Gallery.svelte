<script>
  import '../app.css';
  import { onMount } from 'svelte';
  import { fade } from 'svelte/transition';
  import { openModal, closeModal } from 'svelte-modals';
  import Modal from '$lib/Modal.svelte';
  import { FrameGrid } from '@egjs/svelte-grid';
  import FadeIn from '$lib/FadeIn.svelte';
  import { t, locale } from '$lib/translations';
  import { loadImages } from '$lib/utils';
  import ReloadButton from '$lib/ReloadButton.svelte';

  const dir = 'assets/images/GalleryPictures';
  let images = [];

  const gap = 20;
  const defaultDirection = 'end';
  const rectSize = 0;
  const useFrameFill = true;
  const transitionTime = 600;

  // jatszadozz veluk
  const originalSplitCount = 8;
  const widthDivisor = 250;
  const heightDivisor = 250;

  let splitCount = originalSplitCount;
  let defaultX;
  let defaultY;

  let imageIndex = 0;

  function generateImages(imageList, count) {
    let result = [];
    let totalImages = imageList.length;
    for (let i = 0; i < count; i++) {
      result.push(imageList[imageIndex % totalImages]);
      imageIndex++;
    }
    return result;
  }

  function calculateGridDimensions() {
    defaultY = Math.max(2, Math.floor(window.innerWidth / widthDivisor));
    defaultX = Math.max(2, Math.floor(window.innerHeight / heightDivisor));

    splitCount = originalSplitCount;
    if (splitCount > defaultX * defaultY) {
      splitCount = defaultX * defaultY;
    }
  }

  function generateGrid(n, m, k) {
    const grid = Array.from({ length: n }, () => Array(m).fill(0));
    const rectangles = [{ x1: 0, y1: 0, x2: n, y2: m }];

    function aspectRatio(rect) {
      const { x1, y1, x2, y2 } = rect;
      const width = x2 - x1;
      const height = y2 - y1;
      return width / height;
    }

    function isAspectRatioValid(rect) {
      const ratio = aspectRatio(rect);
      return ratio <= 2 && ratio >= 0.5;
    }

    function splitRect(rect) {
      const { x1, y1, x2, y2 } = rect;
      const width = x2 - x1;
      const height = y2 - y1;
      const possibleSplits = [];

      if (height > 1) {
        for (let i = 1; i < height; i++) {
          const newHeight1 = i;
          const newHeight2 = height - i;
          if (
            width / newHeight1 <= 2 &&
            newHeight1 / width <= 2 &&
            width / newHeight2 <= 2 &&
            newHeight2 / width <= 2
          ) {
            possibleSplits.push({ type: 'horizontal', splitY: y1 + i });
          }
        }
      }

      if (width > 1) {
        for (let i = 1; i < width; i++) {
          const newWidth1 = i;
          const newWidth2 = width - i;
          if (
            newWidth1 / height <= 2 &&
            height / newWidth1 <= 2 &&
            newWidth2 / height <= 2 &&
            height / newWidth2 <= 2
          ) {
            possibleSplits.push({ type: 'vertical', splitX: x1 + i });
          }
        }
      }

      if (possibleSplits.length > 0) {
        const chosenSplit =
          possibleSplits[Math.floor(Math.random() * possibleSplits.length)];
        if (chosenSplit.type === 'horizontal') {
          const splitY = chosenSplit.splitY;
          return [
            { x1, y1, x2, y2: splitY },
            { x1, y1: splitY, x2, y2 },
          ];
        } else if (chosenSplit.type === 'vertical') {
          const splitX = chosenSplit.splitX;
          return [
            { x1, y1, x2: splitX, y2 },
            { x1: splitX, y1, x2, y2 },
          ];
        }
      }

      const splitHorizontally = Math.random() < 0.5;

      if (splitHorizontally && height > 1) {
        const splitY = Math.floor(Math.random() * (height - 1)) + y1 + 1;
        return [
          { x1, y1, x2, y2: splitY },
          { x1, y1: splitY, x2, y2 },
        ];
      } else if (width > 1) {
        const splitX = Math.floor(Math.random() * (width - 1)) + x1 + 1;
        return [
          { x1, y1, x2: splitX, y2 },
          { x1: splitX, y1, x2, y2 },
        ];
      }

      return [rect];
    }

    while (rectangles.length < k) {
      let invalidRectIndex = rectangles.findIndex(
        (rect) => !isAspectRatioValid(rect)
      );

      if (invalidRectIndex === -1) {
        invalidRectIndex = Math.floor(Math.random() * rectangles.length);
      }

      const rect = rectangles[invalidRectIndex];
      const newRects = splitRect(rect);

      rectangles.splice(invalidRectIndex, 1, ...newRects);
    }

    rectangles.forEach((rect, i) => {
      const { x1, y1, x2, y2 } = rect;
      for (let x = x1; x < x2; x++) {
        for (let y = y1; y < y2; y++) {
          grid[x][y] = i + 1;
        }
      }
    });

    return grid;
  }

  let frame;
  let showImages = generateImages(images, splitCount);
  let hideImages = false;
  let grid;
  let reveal;

  function newLayout() {
    calculateGridDimensions();

    reveal.viewLeave();
    setTimeout(() => {
      hideImages = true;
      frame = generateGrid(defaultX, defaultY, splitCount);
      showImages = generateImages(images, splitCount);
    }, transitionTime - 100);

    setTimeout(() => {
      hideImages = false;
      reveal.viewEnter();
    }, transitionTime + 100);
  }

  onMount(async () => {
    await loadImages(images, dir);
    loading = false;

    newLayout();

    window.addEventListener('resize', newLayout);
  });

  let loading = true;
  let hoverInd = null;
</script>

<div class="relative w-3/4 mx-auto flex flex-col items-center mt-24">
  <div class="text-center mb-10">
    <FadeIn>
      {#key locale}
        <h1
          class="uppercase"
          style="font-size: clamp(30px, 6vw, 65px); color: var(--subtitle-color)"
        >
          {$t('common.galleryTitle')}
        </h1>
      {/key}
      <div
        class="w-full justify-center items-center flex mt-4"
        on:click={newLayout}
      >
        <ReloadButton />
      </div>
    </FadeIn>
  </div>
  <FadeIn duration={transitionTime / 1000} bind:this={reveal}>
    {#if !loading}
      <FrameGrid
        class="overflow-hidden w-full gallery"
        {defaultDirection}
        {gap}
        {frame}
        {rectSize}
        {useFrameFill}
        bind:this={grid}
      >
        {#key showImages}
          {#each showImages as img, ind}
            <div
              class="relative w-full transition-opacity duration-600"
              transition:fade={{ duration: transitionTime }}
              on:mouseenter={() => (hoverInd = ind)}
              on:mouseleave={() => (hoverInd = null)}
              class:opacity-60={hoverInd !== null && hoverInd !== ind}
              class:opacity-100={hoverInd === null || hoverInd === ind}
              on:click={() => {
                closeModal(Modal);
                openModal(Modal, { img: img });
              }}
            >
              {#if !hideImages}
                <img
                  class="w-full h-full object-cover rounded-[10px]"
                  src={img}
                />
              {/if}
              <div
                class="absolute inset-0 bg-gradient-to-r rounded-[10px] mix-blend-multiply opacity-60 hover:opacity-0 transition-opacity duration-600"
                style="background-image: linear-gradient(to right, var(--font-color), var(--accent-color))"
              />
            </div>
          {/each}
        {/key}
      </FrameGrid>
    {/if}
  </FadeIn>
</div>
