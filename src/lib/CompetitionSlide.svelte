<script>
  import { outline } from '$lib/outline';

  export let src;
  export let title;
  export let desc;
</script>

<article class="card lift item" use:outline>
  <div class="media">
    {#if src}
      <img {src} alt="" loading="lazy" decoding="async" />
    {/if}
  </div>
  <div class="body">
    <h3 class="label">{title}</h3>
    <p class="desc">{desc}</p>
  </div>
</article>

<style>
  .item {
    width: 100%;
    display: flex;
    flex-direction: column;
    padding: 12px;
    overflow: hidden;
  }

  .media {
    aspect-ratio: 16 / 10;
    border-radius: var(--radius-md);
    overflow: hidden;
    background: rgba(255, 255, 255, 0.04);
  }

  .media img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    transition: transform 1.2s var(--ease-out);
  }

  @media (hover: hover) {
    .item:hover .media img {
      transform: scale(1.04);
    }
  }

  .body {
    padding: 20px 10px 10px;
  }

  .label {
    margin: 0 0 10px;
  }

  .desc {
    margin: 0;
    font-size: 15px;
    line-height: 1.7;
  }

  /* tablets: image beside the text */
  @media (min-width: 640px) and (max-width: 1023px) {
    .item {
      flex-direction: row;
      align-items: center;
      gap: 8px;
    }

    .media {
      flex: 0 0 38%;
      aspect-ratio: 4 / 3;
    }

    .body {
      padding: 12px 16px;
    }
  }
</style>
