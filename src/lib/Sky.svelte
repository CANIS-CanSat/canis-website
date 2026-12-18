<script>
  // Night sky behind the landing page. Scrolling tilts the view from the zenith
  // down to the horizon (about 90 degrees): the stars swing up and away in
  // perspective while the background fades from the landing black to the page navy.
  import { onMount } from 'svelte';

  // id of the element whose top marks the end of the effect
  export let until = 'competition';

  let canvas;

  onMount(() => {
    const ctx = canvas.getContext('2d', { alpha: false });
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');

    const SKY = [0, 0, 0]; // --section1-bg
    const GLOW = [0, 0, 40]; // --section1-bg2
    const NAVY = [3, 12, 33]; // --primary-bg
    const HORIZON = [85, 0, 255]; // --accent-color

    // Phone browsers paint the areas behind their status bar and toolbars with
    // the page background (and theme-color): keep both in step with the sky,
    // so there is no navy band above and below the black landing page.
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    let pageColour = '';
    function syncPageColour(colour) {
      if (colour === pageColour) return;
      pageColour = colour;
      root.style.backgroundColor = colour;
      themeMeta?.setAttribute('content', colour);
    }

    let w = 0;
    let h = 0;
    let dpr = 1;
    let stars = [];

    // Stars are directions on the sky dome (z = up), a few just below the horizon.
    function makeStars(count) {
      return Array.from({ length: count }, () => {
        const z = Math.random() * 1.15 - 0.15;
        const a = Math.random() * Math.PI * 2;
        const r = Math.sqrt(Math.max(0, 1 - z * z));
        const bright = Math.random() < 0.05;
        const tint = Math.random();
        return {
          x: r * Math.cos(a),
          y: r * Math.sin(a),
          z,
          size: bright
            ? 1.4 + Math.random() * 0.9
            : 0.45 + Math.random() * 0.75,
          alpha: 0.45 + Math.random() * 0.55,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.2,
          // mostly white, some faintly blue or violet
          color:
            tint < 0.75
              ? '255,255,255'
              : tint < 0.9
                ? '200,215,255'
                : '205,185,255',
        };
      });
    }

    function resize() {
      const nw = innerWidth;
      const nh = innerHeight;
      // mobile browsers resize the viewport when the address bar slides; ignore small height changes
      if (nw === w && Math.abs(nh - h) < 120 && stars.length) return;
      w = nw;
      h = nh;
      dpr = Math.min(devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const count = Math.round(Math.min(1700, Math.max(900, (w * h) / 900)));
      if (stars.length !== count) stars = makeStars(count);
      dirty = true;
    }

    const clamp01 = (v) => Math.min(1, Math.max(0, v));
    const mix = (a, b, t) => a + (b - a) * t;
    const mixRgb = (a, b, t) => a.map((v, i) => Math.round(mix(v, b[i], t)));
    const smooth = (t) => t * t * (3 - 2 * t);

    // after the tilt, the horizon glow scrolls up with the page by this much
    let extra = 0;
    let drawnExtra = -1;

    function target() {
      const el = document.getElementById(until);
      const end = el ? el.getBoundingClientRect().top + scrollY : h * 1.2;
      extra = Math.max(0, scrollY - end);
      return clamp01(scrollY / Math.max(1, end));
    }

    let goal = 0;
    let shown = 0;
    let last = 0;
    let frame = 0;
    let dirty = true;
    let visible = true;

    function draw(time) {
      const p = shown;
      const e = smooth(p);

      // background: landing black (with its soft centre glow) -> page navy
      const base = mixRgb(SKY, NAVY, e);
      ctx.fillStyle = `rgb(${base})`;
      syncPageColour(`rgb(${base})`);
      ctx.fillRect(0, 0, w, h);
      const glowA = 1 - e;
      if (glowA > 0.01) {
        const g = ctx.createRadialGradient(
          w / 2,
          h / 2,
          0,
          w / 2,
          h / 2,
          Math.hypot(w, h) / 2
        );
        g.addColorStop(0, `rgba(${GLOW},${glowA})`);
        g.addColorStop(1, `rgba(${GLOW},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, w, h);
      }

      // camera: elevation goes from 90 degrees (zenith) to 0 (horizon)
      const th = (Math.PI / 2) * e;
      const el = Math.PI / 2 - th;
      const fy = Math.cos(el);
      const fz = Math.sin(el);
      const uy = -Math.sin(el);
      const uz = Math.cos(el);
      const F = Math.max(w, h) * 0.62;
      const cx = w / 2;
      const cy = h / 2;

      // violet glow above the horizon: rises as it comes into view, then settles
      // into a soft glow that stays behind the next section and scrolls away with it
      const horizonY =
        (Math.abs(fy) > 1e-3 ? cy + (F * -uy) / fy : Infinity) - extra;
      const glow =
        0.55 * smooth(clamp01((p - 0.15) / 0.45)) -
        0.15 * smooth(clamp01((p - 0.6) / 0.4));
      if (glow > 0.01 && horizonY < h * 3) {
        // ground: the page navy rises softly from just below the horizon
        const groundA = 0.7 + 0.3 * e;
        const g0 = horizonY - h * 0.05;
        const gg = ctx.createLinearGradient(0, g0, 0, horizonY + h * 0.25);
        gg.addColorStop(0, `rgba(${NAVY},0)`);
        gg.addColorStop(1, `rgba(${NAVY},${groundA})`);
        ctx.fillStyle = gg;
        if (g0 < h) ctx.fillRect(0, Math.max(0, g0), w, h - Math.max(0, g0));

        // violet band around the horizon; one colour, only its opacity changes,
        // so it fades out without a visible edge
        const top = horizonY - h * 0.75;
        const bottom = horizonY + h * 0.6;
        const at = (y) => (y - top) / (bottom - top);
        const g = ctx.createLinearGradient(0, top, 0, bottom);
        g.addColorStop(0, `rgba(${HORIZON},0)`);
        g.addColorStop(
          at(horizonY - h * 0.3),
          `rgba(${HORIZON},${glow * 0.2})`
        );
        g.addColorStop(at(horizonY), `rgba(${HORIZON},${glow * 0.55})`);
        g.addColorStop(
          at(horizonY + h * 0.25),
          `rgba(${HORIZON},${glow * 0.18})`
        );
        g.addColorStop(1, `rgba(${HORIZON},0)`);
        ctx.fillStyle = g;
        const y0 = Math.max(0, top);
        const y1 = Math.min(h, bottom);
        if (y1 > y0) ctx.fillRect(0, y0, w, y1 - y0);
      }

      // stars fade out over the last part of the tilt
      const fade = 1 - smooth(clamp01((p - 0.5) / 0.5));
      if (fade <= 0.002) return;
      const t = time / 1000;
      const twinkle = !reduceMotion.matches;

      for (const s of stars) {
        const zc = s.y * fy + s.z * fz;
        if (zc < 0.06) continue;
        const yc = s.y * uy + s.z * uz;
        const sx = cx + (F * s.x) / zc;
        const sy = cy - (F * yc) / zc;
        if (sx < -4 || sx > w + 4 || sy < -4 || sy > h + 4) continue;
        // dim stars near the horizon, where there is more air
        const air = clamp01((zc - 0.06) * 5) * clamp01(0.35 + s.z * 2.5);
        const tw = twinkle ? 0.78 + 0.22 * Math.sin(t * s.speed + s.phase) : 1;
        const a = s.alpha * tw * air * fade;
        if (a < 0.02) continue;
        ctx.fillStyle = `rgba(${s.color},${a})`;
        if (s.size < 1) {
          ctx.fillRect(sx - s.size, sy - s.size, s.size * 2, s.size * 2);
        } else {
          ctx.beginPath();
          ctx.arc(sx, sy, s.size, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function tick(time) {
      frame = 0;
      const dt = Math.min(0.1, (time - (last || time)) / 1000);
      last = time;
      // exponential smoothing towards the scroll position (frame-rate independent)
      const k = reduceMotion.matches ? 1 : 1 - Math.exp(-dt / 0.14);
      const prev = shown;
      shown += (goal - shown) * k;
      if (Math.abs(goal - shown) < 0.0004) shown = goal;
      const moving = shown !== prev;

      // hidden once the glow has scrolled off the top of the screen
      const done = shown >= 1 && goal >= 1 && extra > h;
      // stars are gone at the end of the tilt: nothing left to twinkle
      const twinkling = shown < 1 && !reduceMotion.matches;
      canvas.style.visibility = done ? 'hidden' : 'visible';
      if (!done && (moving || dirty || twinkling || extra !== drawnExtra)) {
        draw(time);
        drawnExtra = extra;
        dirty = false;
      }
      // keep animating while stars twinkle or the view is still catching up
      if (visible && !done && (twinkling || shown !== goal))
        frame = requestAnimationFrame(tick);
    }

    function wake() {
      goal = target();
      if (!frame && visible) {
        last = 0;
        frame = requestAnimationFrame(tick);
      }
    }

    function onVisibility() {
      visible = document.visibilityState === 'visible';
      if (visible) wake();
    }

    resize();
    goal = shown = target();
    wake();

    const onResize = () => {
      resize();
      wake();
    };
    addEventListener('scroll', wake, { passive: true });
    addEventListener('resize', onResize);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      root.style.backgroundColor = '';
      cancelAnimationFrame(frame);
      removeEventListener('scroll', wake);
      removeEventListener('resize', onResize);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  });
</script>

<canvas bind:this={canvas} class="sky" aria-hidden="true" />

<style>
  .sky {
    position: fixed;
    inset: 0;
    width: 100vw;
    height: 100vh;
    z-index: 0;
    pointer-events: none;
    background: #000;
  }
</style>
