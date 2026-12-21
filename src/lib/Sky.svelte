<script>
  // Night sky behind the landing page. Scrolling tilts the view from the
  // zenith down to the horizon (90 degrees): the stars swing up and away in
  // perspective while the background fades from the landing black to the page
  // navy, and a violet glow rises over the horizon.
  //
  // It is all CSS, so it follows the scroll at once, on the compositor:
  // - the scroll drives the animations through the hero's view timeline
  //   (`--sky`, from the top of the page to the end of the hero), or, where
  //   browsers lack scroll-driven animations, through `--p` set below;
  // - the stars lie on flat panels touching a sphere round the eye, inside a
  //   CSS perspective as wide as the old camera's; turning that sphere about
  //   the eye (rotateX) is the camera's tilt;
  // - the stars twinkle in four groups, each with its own CSS animation;
  // - the sky is sticky inside a track that ends one screen below the hero,
  //   so after the tilt the horizon glow scrolls away with the page.
  // Script only draws the star panels once (and again on resize) and keeps
  // the browser's toolbar colours in step.
  // Devices too slow for this get a light version: the stars do not twinkle
  // and lie on one layer per panel at one pixel per CSS pixel. Out of view,
  // the twinkling stops everywhere.
  import { onMount } from 'svelte';

  let sky = $state();
  // reduced motion: the stars do not twinkle
  let still = $state(false);
  let light = $state(false);
  let away = $state(false);
  let camera = $state();

  const DEG = Math.PI / 180;
  const HALF = 15 * DEG; // each panel spans 30 degrees of the tilt
  const GROUPS = 4; // twinkle groups
  const SLOW_FRAME = 36; // ms on average, so phones held at 30 fps keep the full sky
  const MAX_PIXELS = 16e6; // all star canvases together, in device pixels
  const SKY = [0, 0, 0]; // --section1-bg
  const NAVY = [3, 12, 33]; // --primary-bg

  const clamp01 = (v) => Math.min(1, Math.max(0, v));
  const smooth = (t) => t * t * (3 - 2 * t);
  // the tilt's curve: moving from the first pixel, settling at the horizon
  const tiltCurve = (t) => t + t * t - t * t * t;

  onMount(() => {
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const scrollDriven = CSS.supports('animation-timeline: view()');
    const hero = sky.closest('section') ?? document.body;
    const root = document.documentElement;
    const themeMeta = document.querySelector('meta[name="theme-color"]');

    let w = 0;
    let h = 0;
    let panels = [];

    // Stars are directions on the sky dome (z = up), a few just below the
    // horizon, as many as before for the screen's size.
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
          // dimmer near the horizon, where there is more air
          alpha: (0.45 + Math.random() * 0.55) * clamp01(0.35 + z * 2.5),
          group: Math.floor(Math.random() * GROUPS),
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

    // Lays the stars out on panels. The camera turns about the x axis, so a
    // star's place along the tilt is psi (0 at the zenith, 90 degrees at the
    // horizon) and across it xi = x / |(y, z)|; only stars the camera can
    // ever see are kept. A panel touches the sphere of radius F round the eye
    // at its centre; a star sits where its direction meets the panel, drawn
    // a little larger the further that is, so it looks the same size.
    function build(again = false) {
      const nw = sky.clientWidth;
      const nh = sky.clientHeight;
      // phones resize the viewport when the address bar slides; ignore small height changes
      if (!again && nw === w && Math.abs(nh - h) < 120 && panels.length) return;
      const groups = light ? 1 : GROUPS;
      w = nw;
      h = nh;
      const F = Math.max(w, h) * 0.62;
      sky.style.setProperty('--F', `${F}px`);
      sky.style.setProperty('--h', `${h}px`);

      const xiMax = ((w / 2) * 1.03) / F;
      const fovY = Math.atan(h / 2 / F);
      const psiMin = -fovY - 3 * DEG;
      const psiMax = Math.min(90 * DEG + fovY + 3 * DEG, 99 * DEG);
      const count = Math.round(Math.min(1700, Math.max(900, (w * h) / 900)));
      const n = Math.ceil((psiMax - psiMin) / (2 * HALF));
      panels = Array.from({ length: n }, (_, j) => ({
        psi: psiMin + HALF * (2 * j + 1),
        stars: [],
        box: [Infinity, Infinity, -Infinity, -Infinity],
      }));

      for (const s of makeStars(count)) {
        const psi = Math.atan2(s.y, s.z);
        const ryz = Math.hypot(s.y, s.z);
        if (psi < psiMin || psi > psiMax || Math.abs(s.x) > xiMax * ryz)
          continue;
        const panel =
          panels[Math.min(n - 1, Math.floor((psi - psiMin) / (2 * HALF)))];
        const c = Math.cos(panel.psi);
        const sn = Math.sin(panel.psi);
        const dn = s.y * sn + s.z * c; // cosine to the panel's centre
        const u = (F * s.x) / dn;
        const v = (F * (s.y * c - s.z * sn)) / dn;
        const r = s.size / dn;
        panel.stars.push({ ...s, u, v, r });
        const b = panel.box;
        b[0] = Math.min(b[0], u - r - 2);
        b[1] = Math.min(b[1], v - r - 2);
        b[2] = Math.max(b[2], u + r + 2);
        b[3] = Math.max(b[3], v + r + 2);
      }
      panels = panels.filter((p) => p.stars.length);

      const area = panels.reduce(
        (sum, { box: b }) => sum + (b[2] - b[0]) * (b[3] - b[1]) * groups,
        0
      );
      const scale = Math.min(
        devicePixelRatio || 1,
        light ? 1 : 2,
        Math.sqrt(MAX_PIXELS / Math.max(1, area))
      );

      camera.replaceChildren(
        ...panels.map((panel) => {
          const [u0, v0, u1, v1] = panel.box;
          const pw = u1 - u0;
          const ph = v1 - v0;
          const c = Math.cos(panel.psi);
          const sn = Math.sin(panel.psi);
          // CSS axes: x right, y down, z towards the eye at (w/2, h/2, F).
          // Panel axes: across (x), along the tilt (B), towards the eye (N).
          const tx = w / 2 + u0;
          const ty = h / 2 + F * sn + v0 * c;
          const tz = F - F * c + v0 * sn;
          const el = document.createElement('div');
          el.className = 'panel';
          el.style.width = `${pw}px`;
          el.style.height = `${ph}px`;
          el.style.transform = `matrix3d(1,0,0,0, 0,${c},${sn},0, 0,${-sn},${c},0, ${tx},${ty},${tz},1)`;
          for (let g = 0; g < groups; g++) {
            const canvas = document.createElement('canvas');
            canvas.width = Math.ceil(pw * scale);
            canvas.height = Math.ceil(ph * scale);
            canvas.style.setProperty('--twinkle', `${1.9 + g * 0.9}s`);
            canvas.style.setProperty('--phase', `${-Math.random() * 8}s`);
            const ctx = canvas.getContext('2d');
            ctx.scale(scale, scale);
            ctx.translate(-u0, -v0);
            for (const s of panel.stars) {
              if (s.group % groups !== g) continue;
              ctx.fillStyle = `rgba(${s.color},${s.alpha})`;
              if (s.size < 1) {
                ctx.fillRect(s.u - s.r, s.v - s.r, s.r * 2, s.r * 2);
              } else {
                ctx.beginPath();
                ctx.arc(s.u, s.v, s.r, 0, Math.PI * 2);
                ctx.fill();
              }
            }
            el.append(canvas);
          }
          // seen from the camera between these tilts (and a margin)
          const reach = HALF + fovY + 10 * DEG;
          panel.from = panel.psi - reach;
          panel.to = panel.psi + reach;
          panel.el = el;
          return el;
        })
      );
      update();
    }

    // Scroll progress through the hero, as the view timeline measures it.
    let shownColour = '';
    let heroHeight = 0;
    function update() {
      const end = Math.max(1, hero.offsetHeight);
      if (end !== heroHeight) {
        heroHeight = end;
        sky.style.setProperty('--hero', `${end}px`);
      }
      const p = clamp01(scrollY / end);
      if (!scrollDriven) sky.style.setProperty('--p', p.toFixed(4));

      // Panels behind the eye are hidden: browsers draw those unreliably.
      const tilt = 90 * DEG * tiltCurve(p);
      for (const panel of panels) {
        const on = tilt >= panel.from && tilt <= panel.to;
        panel.el.style.visibility = on ? '' : 'hidden';
      }

      // Phone browsers paint the areas behind their status bar and toolbars
      // with the page background (and theme-color): keep both in step with
      // the sky, so there is no navy band above and below the black landing page.
      const e = smooth(p);
      const colour = `rgb(${SKY.map((v, i) => Math.round(v + (NAVY[i] - v) * e))})`;
      if (colour !== shownColour) {
        shownColour = colour;
        root.style.backgroundColor = colour;
        themeMeta?.setAttribute('content', colour);
      }
    }

    let frame = 0;
    const onScroll = () => {
      if (!frame)
        frame = requestAnimationFrame(() => {
          frame = 0;
          update();
        });
    };
    const ro = new ResizeObserver(() => build());
    ro.observe(sky);
    build();
    still = reduceMotion.matches;

    const io = new IntersectionObserver(([entry]) => {
      away = !entry.isIntersecting;
    });
    io.observe(sky);

    // Times a second of frames, once the page has settled and again when the
    // visitor first scrolls.
    let probe = 0;
    function measure() {
      if (light || away || probe) return;
      let first = 0;
      let last = 0;
      let count = 0;
      const step = (now) => {
        probe = 0;
        // the page was in the background, or the sky left the screen
        if (away || (last && now - last > 1000)) return;
        first ||= now;
        last = now;
        if (now - first < 1000) {
          count++;
          probe = requestAnimationFrame(step);
        } else if ((now - first) / count > SLOW_FRAME) {
          light = true;
          build(true);
        }
      };
      probe = requestAnimationFrame(step);
    }
    const settled = setTimeout(measure, 2500);
    addEventListener('scroll', measure, { passive: true, once: true });
    addEventListener('scroll', onScroll, { passive: true });
    addEventListener('resize', onScroll);
    return () => {
      root.style.backgroundColor = '';
      cancelAnimationFrame(frame);
      cancelAnimationFrame(probe);
      clearTimeout(settled);
      io.disconnect();
      ro.disconnect();
      removeEventListener('scroll', measure);
      removeEventListener('scroll', onScroll);
      removeEventListener('resize', onScroll);
    };
  });
</script>

<div class="track" aria-hidden="true">
  <div class={['sky', { still: still || light, away }]} bind:this={sky}>
    <div class="fill navy scrolled"></div>
    <div class="fill centre-glow scrolled"></div>
    <div class="horizon scrolled">
      <div class="ground scrolled"></div>
      <div class="band scrolled"></div>
    </div>
    <div class="stars scrolled">
      <div class="camera scrolled" bind:this={camera}></div>
    </div>
  </div>
</div>

<style>
  /* From the top of the page to one screen below the hero: the sky stays
     put until the hero has scrolled away, then scrolls off with the page. */
  .track {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: -100lvh;
    z-index: -1;
    pointer-events: none;
  }

  .sky {
    /* the camera's focal length, the sky's height and the hero's (how far
       the tilt scrolls); set exactly by the script */
    --F: calc(0.62 * max(100vw, 100lvh));
    --h: 100lvh;
    --hero: 100svh;
    /* The horizon's place on the page late in the tilt, at each step of
       sky-horizon: never lower than it already was, so once the glow has
       arrived it does not slide back down the page. */
    --y62-5: calc(var(--F) * 0.3752 + var(--hero) * 0.625);
    --y65: min(var(--y62-5), var(--F) * 0.3286 + var(--hero) * 0.65);
    --y67-5: min(var(--y65), var(--F) * 0.2853 + var(--hero) * 0.675);
    --y70: min(var(--y67-5), var(--F) * 0.2451 + var(--hero) * 0.7);
    --y72-5: min(var(--y70), var(--F) * 0.2078 + var(--hero) * 0.725);
    --y75: min(var(--y72-5), var(--F) * 0.1735 + var(--hero) * 0.75);
    --y77-5: min(var(--y75), var(--F) * 0.1421 + var(--hero) * 0.775);
    --y80: min(var(--y77-5), var(--F) * 0.1136 + var(--hero) * 0.8);
    --y82-5: min(var(--y80), var(--F) * 0.088 + var(--hero) * 0.825);
    --y85: min(var(--y82-5), var(--F) * 0.0655 + var(--hero) * 0.85);
    --y87-5: min(var(--y85), var(--F) * 0.0461 + var(--hero) * 0.875);
    --y90: min(var(--y87-5), var(--F) * 0.0299 + var(--hero) * 0.9);
    --y92-5: min(var(--y90), var(--F) * 0.017 + var(--hero) * 0.925);
    --y95: min(var(--y92-5), var(--F) * 0.0077 + var(--hero) * 0.95);
    --y97-5: min(var(--y95), var(--F) * 0.0019 + var(--hero) * 0.975);
    --y100: min(var(--y97-5), var(--F) * 0 + var(--hero) * 1);
    position: sticky;
    top: 0;
    height: 100lvh;
    overflow: hidden;
    background: #000; /* --section1-bg */
  }

  .fill {
    position: absolute;
    inset: 0;
  }

  .navy {
    background: #030c21; /* --primary-bg */
    animation-name: sky-navy;
  }

  /* the landing page's soft centre glow (--section1-bg2) */
  .centre-glow {
    background: radial-gradient(
      circle farthest-corner at 50% 50%,
      rgb(0 0 40),
      rgb(0 0 40 / 0)
    );
    animation-name: sky-centre-glow;
  }

  /* Its top is 0.75 screens above the horizon. */
  .horizon {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: calc(var(--h) * 1.35);
    animation-name: sky-horizon;
  }

  /* the page navy rising softly from just below the horizon */
  .ground {
    position: absolute;
    left: 0;
    right: 0;
    top: calc(var(--h) * 0.7);
    height: calc(var(--h) * 0.65);
    background: linear-gradient(
      rgb(3 12 33 / 0),
      rgb(3 12 33) calc(var(--h) * 0.3)
    );
    animation-name: sky-ground;
  }

  /* violet band round the horizon; one colour, only its opacity changes,
     so it fades out without a visible edge */
  .band {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    /* ends no lower than the bottom of the sky once the tilt is done (the
       horizon box then starts at least a quarter screen above it), so no
       violet edge is left where the sky scrolls away */
    height: calc(var(--h) * 1.25);
    background: linear-gradient(
      rgb(85 0 255 / 0) 0%,
      rgb(85 0 255 / 0.2) 36%,
      rgb(85 0 255 / 0.55) 60%,
      rgb(85 0 255 / 0.18) 76%,
      rgb(85 0 255 / 0) 100%
    );
    animation-name: sky-band;
  }

  .stars {
    position: absolute;
    inset: 0;
    perspective: var(--F);
    perspective-origin: 50% 50%;
    animation-name: sky-stars;
  }

  /* the eye is F in front of the screen's centre: turning about it tilts the view */
  .camera {
    position: absolute;
    inset: 0;
    transform-style: preserve-3d;
    transform-origin: 50% 50% var(--F);
    animation-name: sky-tilt;
  }

  .camera :global(.panel) {
    position: absolute;
    top: 0;
    left: 0;
    transform-origin: 0 0;
  }

  .camera :global(canvas) {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    animation: sky-twinkle var(--twinkle) ease-in-out var(--phase) infinite
      alternate;
  }

  .still .camera :global(canvas) {
    animation: none;
    opacity: 0.78;
  }

  .away .camera :global(canvas) {
    animation-play-state: paused;
  }

  /* Without scroll-driven animations the script sets --p (0 to 1) and the
     animations, paused, show that point. */
  .scrolled {
    animation-duration: 1s;
    animation-timing-function: linear;
    animation-fill-mode: both;
    animation-play-state: paused;
    animation-delay: calc(var(--p, 0) * -1s);
  }

  @supports (animation-timeline: view()) {
    .scrolled {
      animation-duration: auto;
      animation-delay: 0s;
      animation-play-state: running;
      animation-timeline: --sky;
      animation-range: exit-crossing 0% exit-crossing 100%;
    }
  }

  /* each star brightens and dims as before: between 56% and 100% */
  @keyframes sky-twinkle {
    from {
      opacity: 1;
    }
    to {
      opacity: 0.56;
    }
  }

  /* Sampled from the canvas version's formulas (p = scroll progress,
     e = smoothstep(p) for the colours). The tilt is 90 degrees times
     p + p^2 - p^3, which moves from the first pixel scrolled and settles
     at the horizon; the horizon glow follows the same curve until it has
     arrived on the page. */
  @keyframes sky-navy {
    0% {
      opacity: 0;
    }
    5% {
      opacity: 0.0073;
    }
    10% {
      opacity: 0.028;
    }
    15% {
      opacity: 0.0607;
    }
    20% {
      opacity: 0.104;
    }
    25% {
      opacity: 0.1562;
    }
    30% {
      opacity: 0.216;
    }
    35% {
      opacity: 0.2817;
    }
    40% {
      opacity: 0.352;
    }
    45% {
      opacity: 0.4253;
    }
    50% {
      opacity: 0.5;
    }
    55% {
      opacity: 0.5748;
    }
    60% {
      opacity: 0.648;
    }
    65% {
      opacity: 0.7183;
    }
    70% {
      opacity: 0.784;
    }
    75% {
      opacity: 0.8438;
    }
    80% {
      opacity: 0.896;
    }
    85% {
      opacity: 0.9392;
    }
    90% {
      opacity: 0.972;
    }
    95% {
      opacity: 0.9928;
    }
    100% {
      opacity: 1;
    }
  }
  @keyframes sky-centre-glow {
    0% {
      opacity: 1;
    }
    5% {
      opacity: 0.9928;
    }
    10% {
      opacity: 0.972;
    }
    15% {
      opacity: 0.9393;
    }
    20% {
      opacity: 0.896;
    }
    25% {
      opacity: 0.8438;
    }
    30% {
      opacity: 0.784;
    }
    35% {
      opacity: 0.7183;
    }
    40% {
      opacity: 0.648;
    }
    45% {
      opacity: 0.5747;
    }
    50% {
      opacity: 0.5;
    }
    55% {
      opacity: 0.4252;
    }
    60% {
      opacity: 0.352;
    }
    65% {
      opacity: 0.2817;
    }
    70% {
      opacity: 0.216;
    }
    75% {
      opacity: 0.1562;
    }
    80% {
      opacity: 0.104;
    }
    85% {
      opacity: 0.0608;
    }
    90% {
      opacity: 0.028;
    }
    95% {
      opacity: 0.0072;
    }
    100% {
      opacity: 0;
    }
  }
  @keyframes sky-tilt {
    0% {
      transform: rotateX(-0deg);
    }
    2.5% {
      transform: rotateX(-2.3048deg);
    }
    5% {
      transform: rotateX(-4.7138deg);
    }
    7.5% {
      transform: rotateX(-7.2183deg);
    }
    10% {
      transform: rotateX(-9.81deg);
    }
    12.5% {
      transform: rotateX(-12.4805deg);
    }
    15% {
      transform: rotateX(-15.2212deg);
    }
    17.5% {
      transform: rotateX(-18.0239deg);
    }
    20% {
      transform: rotateX(-20.88deg);
    }
    22.5% {
      transform: rotateX(-23.7811deg);
    }
    25% {
      transform: rotateX(-26.7188deg);
    }
    27.5% {
      transform: rotateX(-29.6845deg);
    }
    30% {
      transform: rotateX(-32.67deg);
    }
    32.5% {
      transform: rotateX(-35.6667deg);
    }
    35% {
      transform: rotateX(-38.6662deg);
    }
    37.5% {
      transform: rotateX(-41.6602deg);
    }
    40% {
      transform: rotateX(-44.64deg);
    }
    42.5% {
      transform: rotateX(-47.5973deg);
    }
    45% {
      transform: rotateX(-50.5238deg);
    }
    47.5% {
      transform: rotateX(-53.4108deg);
    }
    50% {
      transform: rotateX(-56.25deg);
    }
    52.5% {
      transform: rotateX(-59.033deg);
    }
    55% {
      transform: rotateX(-61.7512deg);
    }
    57.5% {
      transform: rotateX(-64.3964deg);
    }
    60% {
      transform: rotateX(-66.96deg);
    }
    62.5% {
      transform: rotateX(-69.4336deg);
    }
    65% {
      transform: rotateX(-71.8088deg);
    }
    67.5% {
      transform: rotateX(-74.077deg);
    }
    70% {
      transform: rotateX(-76.23deg);
    }
    72.5% {
      transform: rotateX(-78.2592deg);
    }
    75% {
      transform: rotateX(-80.1562deg);
    }
    77.5% {
      transform: rotateX(-81.9127deg);
    }
    80% {
      transform: rotateX(-83.52deg);
    }
    82.5% {
      transform: rotateX(-84.9698deg);
    }
    85% {
      transform: rotateX(-86.2537deg);
    }
    87.5% {
      transform: rotateX(-87.3633deg);
    }
    90% {
      transform: rotateX(-88.29deg);
    }
    92.5% {
      transform: rotateX(-89.0255deg);
    }
    95% {
      transform: rotateX(-89.5613deg);
    }
    97.5% {
      transform: rotateX(-89.8889deg);
    }
    100% {
      transform: rotateX(-90deg);
    }
  }
  /* The glow comes up the page until it no longer gains on it, and from there
     on stays at that place on the page: the --y values above. */
  @keyframes sky-horizon {
    0% {
      transform: translate3d(0, calc(var(--F) * 6 - var(--h) * 0.25), 0);
    }
    7.5% {
      transform: translate3d(0, calc(var(--F) * 6 - var(--h) * 0.25), 0);
    }
    10% {
      transform: translate3d(0, calc(var(--F) * 5.7834 - var(--h) * 0.25), 0);
    }
    12.5% {
      transform: translate3d(0, calc(var(--F) * 4.518 - var(--h) * 0.25), 0);
    }
    15% {
      transform: translate3d(0, calc(var(--F) * 3.6752 - var(--h) * 0.25), 0);
    }
    17.5% {
      transform: translate3d(0, calc(var(--F) * 3.0733 - var(--h) * 0.25), 0);
    }
    20% {
      transform: translate3d(0, calc(var(--F) * 2.6215 - var(--h) * 0.25), 0);
    }
    22.5% {
      transform: translate3d(0, calc(var(--F) * 2.2693 - var(--h) * 0.25), 0);
    }
    25% {
      transform: translate3d(0, calc(var(--F) * 1.9867 - var(--h) * 0.25), 0);
    }
    27.5% {
      transform: translate3d(0, calc(var(--F) * 1.7543 - var(--h) * 0.25), 0);
    }
    30% {
      transform: translate3d(0, calc(var(--F) * 1.5595 - var(--h) * 0.25), 0);
    }
    32.5% {
      transform: translate3d(0, calc(var(--F) * 1.3934 - var(--h) * 0.25), 0);
    }
    35% {
      transform: translate3d(0, calc(var(--F) * 1.2497 - var(--h) * 0.25), 0);
    }
    37.5% {
      transform: translate3d(0, calc(var(--F) * 1.1239 - var(--h) * 0.25), 0);
    }
    40% {
      transform: translate3d(0, calc(var(--F) * 1.0126 - var(--h) * 0.25), 0);
    }
    42.5% {
      transform: translate3d(0, calc(var(--F) * 0.9132 - var(--h) * 0.25), 0);
    }
    45% {
      transform: translate3d(0, calc(var(--F) * 0.8236 - var(--h) * 0.25), 0);
    }
    47.5% {
      transform: translate3d(0, calc(var(--F) * 0.7424 - var(--h) * 0.25), 0);
    }
    50% {
      transform: translate3d(0, calc(var(--F) * 0.6682 - var(--h) * 0.25), 0);
    }
    52.5% {
      transform: translate3d(0, calc(var(--F) * 0.6001 - var(--h) * 0.25), 0);
    }
    55% {
      transform: translate3d(0, calc(var(--F) * 0.5373 - var(--h) * 0.25), 0);
    }
    57.5% {
      transform: translate3d(0, calc(var(--F) * 0.4792 - var(--h) * 0.25), 0);
    }
    60% {
      transform: translate3d(0, calc(var(--F) * 0.4253 - var(--h) * 0.25), 0);
    }
    62.5% {
      transform: translate3d(
        0,
        calc(var(--y62-5) - var(--hero) * 0.625 - var(--h) * 0.25),
        0
      );
    }
    65% {
      transform: translate3d(
        0,
        calc(var(--y65) - var(--hero) * 0.65 - var(--h) * 0.25),
        0
      );
    }
    67.5% {
      transform: translate3d(
        0,
        calc(var(--y67-5) - var(--hero) * 0.675 - var(--h) * 0.25),
        0
      );
    }
    70% {
      transform: translate3d(
        0,
        calc(var(--y70) - var(--hero) * 0.7 - var(--h) * 0.25),
        0
      );
    }
    72.5% {
      transform: translate3d(
        0,
        calc(var(--y72-5) - var(--hero) * 0.725 - var(--h) * 0.25),
        0
      );
    }
    75% {
      transform: translate3d(
        0,
        calc(var(--y75) - var(--hero) * 0.75 - var(--h) * 0.25),
        0
      );
    }
    77.5% {
      transform: translate3d(
        0,
        calc(var(--y77-5) - var(--hero) * 0.775 - var(--h) * 0.25),
        0
      );
    }
    80% {
      transform: translate3d(
        0,
        calc(var(--y80) - var(--hero) * 0.8 - var(--h) * 0.25),
        0
      );
    }
    82.5% {
      transform: translate3d(
        0,
        calc(var(--y82-5) - var(--hero) * 0.825 - var(--h) * 0.25),
        0
      );
    }
    85% {
      transform: translate3d(
        0,
        calc(var(--y85) - var(--hero) * 0.85 - var(--h) * 0.25),
        0
      );
    }
    87.5% {
      transform: translate3d(
        0,
        calc(var(--y87-5) - var(--hero) * 0.875 - var(--h) * 0.25),
        0
      );
    }
    90% {
      transform: translate3d(
        0,
        calc(var(--y90) - var(--hero) * 0.9 - var(--h) * 0.25),
        0
      );
    }
    92.5% {
      transform: translate3d(
        0,
        calc(var(--y92-5) - var(--hero) * 0.925 - var(--h) * 0.25),
        0
      );
    }
    95% {
      transform: translate3d(
        0,
        calc(var(--y95) - var(--hero) * 0.95 - var(--h) * 0.25),
        0
      );
    }
    97.5% {
      transform: translate3d(
        0,
        calc(var(--y97-5) - var(--hero) * 0.975 - var(--h) * 0.25),
        0
      );
    }
    100% {
      transform: translate3d(
        0,
        calc(var(--y100) - var(--hero) * 1 - var(--h) * 0.25),
        0
      );
    }
  }
  @keyframes sky-band {
    0% {
      opacity: 0;
    }
    15% {
      opacity: 0;
    }
    17.5% {
      opacity: 0.0049;
    }
    20% {
      opacity: 0.0189;
    }
    22.5% {
      opacity: 0.0407;
    }
    25% {
      opacity: 0.0694;
    }
    27.5% {
      opacity: 0.1037;
    }
    30% {
      opacity: 0.1426;
    }
    32.5% {
      opacity: 0.1848;
    }
    35% {
      opacity: 0.2294;
    }
    37.5% {
      opacity: 0.275;
    }
    40% {
      opacity: 0.3206;
    }
    42.5% {
      opacity: 0.3652;
    }
    45% {
      opacity: 0.4074;
    }
    47.5% {
      opacity: 0.4463;
    }
    50% {
      opacity: 0.4806;
    }
    52.5% {
      opacity: 0.5093;
    }
    55% {
      opacity: 0.5311;
    }
    57.5% {
      opacity: 0.5451;
    }
    60% {
      opacity: 0.55;
    }
    62.5% {
      opacity: 0.5483;
    }
    65% {
      opacity: 0.5436;
    }
    67.5% {
      opacity: 0.5362;
    }
    70% {
      opacity: 0.5266;
    }
    72.5% {
      opacity: 0.5152;
    }
    75% {
      opacity: 0.5025;
    }
    77.5% {
      opacity: 0.489;
    }
    80% {
      opacity: 0.475;
    }
    82.5% {
      opacity: 0.461;
    }
    85% {
      opacity: 0.4475;
    }
    87.5% {
      opacity: 0.4348;
    }
    90% {
      opacity: 0.4234;
    }
    92.5% {
      opacity: 0.4138;
    }
    95% {
      opacity: 0.4064;
    }
    97.5% {
      opacity: 0.4017;
    }
    100% {
      opacity: 0.4;
    }
  }
  @keyframes sky-ground {
    0% {
      opacity: 0.7;
    }
    5% {
      opacity: 0.7022;
    }
    10% {
      opacity: 0.7084;
    }
    15% {
      opacity: 0.7182;
    }
    20% {
      opacity: 0.7312;
    }
    25% {
      opacity: 0.7469;
    }
    30% {
      opacity: 0.7648;
    }
    35% {
      opacity: 0.7845;
    }
    40% {
      opacity: 0.8056;
    }
    45% {
      opacity: 0.8276;
    }
    50% {
      opacity: 0.85;
    }
    55% {
      opacity: 0.8724;
    }
    60% {
      opacity: 0.8944;
    }
    65% {
      opacity: 0.9155;
    }
    70% {
      opacity: 0.9352;
    }
    75% {
      opacity: 0.9531;
    }
    80% {
      opacity: 0.9688;
    }
    85% {
      opacity: 0.9818;
    }
    90% {
      opacity: 0.9916;
    }
    95% {
      opacity: 0.9978;
    }
    100% {
      opacity: 1;
    }
  }
  @keyframes sky-stars {
    0% {
      opacity: 1;
    }
    50% {
      opacity: 1;
    }
    55% {
      opacity: 0.972;
    }
    60% {
      opacity: 0.896;
    }
    65% {
      opacity: 0.784;
    }
    70% {
      opacity: 0.648;
    }
    75% {
      opacity: 0.5;
    }
    80% {
      opacity: 0.352;
    }
    85% {
      opacity: 0.216;
    }
    90% {
      opacity: 0.104;
    }
    95% {
      opacity: 0.028;
    }
    100% {
      opacity: 0;
    }
  }
</style>
