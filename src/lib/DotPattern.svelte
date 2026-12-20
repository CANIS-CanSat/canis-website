<script>
  // A dotted background, faded out by the mask the parent sets in --dots-mask.
  // crypto.randomUUID needs a secure context (fails on http://<LAN IP> while testing)
  const id = 'dots-' + Math.random().toString(36).slice(2, 10);
</script>

<svg class="dots" aria-hidden="true" fill="rgb(163 163 163 / 0.8)">
  <defs>
    <pattern
      {id}
      width="16"
      height="16"
      patternUnits="userSpaceOnUse"
      patternContentUnits="userSpaceOnUse"
    >
      <circle cx="1" cy="1" r="1" />
    </pattern>
  </defs>
  <rect width="100%" height="100%" fill="url(#{id})" />
</svg>

<style>
  .dots {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    pointer-events: none;
    opacity: 0.4;
    mask-image: var(--dots-mask, none);
  }
</style>
