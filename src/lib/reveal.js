// use:reveal — fades and lifts an element in when it scrolls into view.
// Optional parameter: { delay: ms } to stagger items in a group.
let observer;

function getObserver() {
  if (!observer) {
    observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        }
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.12 }
    );
  }
  return observer;
}

export function reveal(node, { delay = 0 } = {}) {
  node.classList.add('reveal');
  node.style.setProperty('--reveal-delay', `${delay}ms`);
  getObserver().observe(node);
  return {
    update({ delay = 0 } = {}) {
      node.style.setProperty('--reveal-delay', `${delay}ms`);
    },
    destroy() {
      observer?.unobserve(node);
    },
  };
}
