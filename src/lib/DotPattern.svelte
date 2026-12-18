<script>
  import { cn } from '$lib/utils';
  export let width = 16;
  export let height = 16;
  export let x = 0;
  export let y = 0;
  export let cx = 1;
  export let cy = 1;
  export let cr = 1;
  export let fillColor = 'rgb(163 163 163 / 0.8)';

  let className = '';
  export { className as class };
  // crypto.randomUUID needs a secure context (fails on http://<LAN IP> while testing)
  let id = 'dots-' + Math.random().toString(36).slice(2, 10);
</script>

<svg
  aria-hidden="true"
  class={cn('pointer-events-none absolute inset-0 h-full w-full ', className)}
  {...$$restProps}
  fill={fillColor}
>
  <defs>
    <pattern
      {id}
      {width}
      {height}
      patternUnits="userSpaceOnUse"
      patternContentUnits="userSpaceOnUse"
      {x}
      {y}
    >
      <circle id="pattern-circle" {cx} {cy} r={cr} />
    </pattern>
  </defs>
  <rect width="100%" height="100%" stroke-width={0} fill={`url(#${id})`} />
</svg>
