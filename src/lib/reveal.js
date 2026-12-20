// {@attach reveal()} fades and lifts an element in when it scrolls into view;
// reveal(ms) delays it, to stagger the items of a group.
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

export function reveal(delay = 0) {
  return (node) => {
    node.classList.add('reveal');
    node.style.setProperty('--reveal-delay', `${delay}ms`);
    getObserver().observe(node);
    return () => observer?.unobserve(node);
  };
}
