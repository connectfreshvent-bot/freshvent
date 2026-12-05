/** Adds `.is-in` to `.reveal` elements as they scroll into view. */
export function initReveal() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal'));
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-in');
          io.unobserve(entry.target);
        }
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  items.forEach((el) => io.observe(el));
}

/** Toggle `data-inview` on elements while they're on screen (used to start/stop animations). */
export function observeInView(selector: string, threshold = 0.2) {
  const els = Array.from(document.querySelectorAll<HTMLElement>(selector));
  if (!('IntersectionObserver' in window)) {
    els.forEach((el) => (el.dataset.inview = 'true'));
    return;
  }
  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) (e.target as HTMLElement).dataset.inview = String(e.isIntersecting);
    },
    { threshold },
  );
  els.forEach((el) => io.observe(el));
}
