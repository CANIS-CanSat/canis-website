// Draws a card's outline on hover as two lines that start at the top centre
// and run around both sides to meet at the bottom centre. The lines are SVG
// strokes revealed with stroke-dashoffset (see .card-outline in app.css), which
// animates the same way in every browser. Use: {@attach outline}
//
// Touch screens have no hover: there the card at the centre of the screen is
// outlined, as if a cursor rested there while the page scrolls under it.
const NS = 'http://www.w3.org/2000/svg';

// Marks the card under the screen's centre: the margins shrink the observed
// area to that one point. app.css shows the mark only on touch screens.
let centre;
function getCentre() {
  centre ??= new IntersectionObserver(
    (entries) => {
      for (const { target, isIntersecting } of entries)
        target.classList.toggle('centred', isIntersecting);
    },
    { rootMargin: '-50%' }
  );
  return centre;
}

export function outline(node) {
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('class', 'card-outline');
  svg.setAttribute('aria-hidden', 'true');
  const sides = [
    document.createElementNS(NS, 'path'),
    document.createElementNS(NS, 'path'),
  ];
  svg.append(...sides);
  node.append(svg);

  function update() {
    const w = node.offsetWidth;
    const h = node.offsetHeight;
    if (!w || !h) return;
    const radius = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
    // half the stroke width inset, so the 1px line sits exactly on the edge
    const a = 0.5;
    const r = Math.max(0, Math.min(radius - a, w / 2 - a, h / 2 - a));
    const cx = w / 2;
    const right = `M ${cx} ${a} H ${w - a - r} A ${r} ${r} 0 0 1 ${w - a} ${a + r} V ${h - a - r} A ${r} ${r} 0 0 1 ${w - a - r} ${h - a} H ${cx}`;
    const left = `M ${cx} ${a} H ${a + r} A ${r} ${r} 0 0 0 ${a} ${a + r} V ${h - a - r} A ${r} ${r} 0 0 0 ${a + r} ${h - a} H ${cx}`;
    svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
    [right, left].forEach((d, i) => {
      const path = sides[i];
      path.setAttribute('d', d);
      const length = Math.ceil(path.getTotalLength()) + 1;
      if (path.style.getPropertyValue('--length') === `${length}px`) return;
      // A new length (a new card, or one that resized) applies at once: with
      // the hover transition on, the hidden line would slide to its new
      // offset and show part of itself on the way.
      path.style.transition = 'none';
      path.style.strokeDasharray = `${length} ${length}`;
      path.style.setProperty('--length', `${length}px`);
      getComputedStyle(path).strokeDashoffset; // apply it before the transition returns
      path.style.transition = '';
    });
  }

  const observer = new ResizeObserver(update);
  observer.observe(node);
  getCentre().observe(node);
  update();

  return () => {
    observer.disconnect();
    centre.unobserve(node);
    svg.remove();
  };
}
