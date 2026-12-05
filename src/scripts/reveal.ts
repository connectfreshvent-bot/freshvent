/**
 * Adds `.is-in` to `.reveal` (fade-up), `.wipe` (image wipe) and `.draw` (line drawing) elements
 * as they scroll into view.
 *
 * Some elements can't be observed directly:
 *  - `.wipe` starts fully clipped, and Chrome treats a clipped-away target as never intersecting,
 *    so its parent is watched instead.
 *  - `.draw` duct runs are 1×1px anchors whose lines spill far outside them, so their section is watched.
 */
export function initReveal() {
  const items = Array.from(document.querySelectorAll<HTMLElement>('.reveal, .wipe, .draw'));
  if (!items.length) return;

  if (!('IntersectionObserver' in window) || matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }

  const targets = new Map<Element, Element[]>();
  for (const el of items) {
    let target: Element = el;
    if (el.classList.contains('wipe') && el.parentElement) target = el.parentElement;
    else if (el.classList.contains('draw')) target = el.closest('section, header, footer') ?? el.parentElement ?? el;
    const list = targets.get(target);
    if (list) list.push(el);
    else targets.set(target, [el]);
  }

  const io = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        targets.get(entry.target)?.forEach((el) => el.classList.add('is-in'));
        io.unobserve(entry.target);
      }
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.12 },
  );

  targets.forEach((_, target) => io.observe(target));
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
