/**
 * Freshvent motion engine.
 *
 * One requestAnimationFrame loop drives everything that follows the scroll, so smooth scrolling,
 * parallax, pinned sections and marquees never drift a frame apart:
 *
 *  - Lenis smooth scrolling (wheel only; touch keeps native momentum)
 *  - [data-scrub]     writes scroll progress to --p (modes: through | exit | pin | enter)
 *  - [data-parallax]  same as data-scrub="through"; CSS moves the image inside
 *  - [data-scrub-steps] on a pinned element: marks children [data-step-i] as .is-on / .is-current
 *  - [data-marquee]   rows that drift, speed up with scroll velocity and reverse with direction
 *  - [data-split]     headings split into masked words (or letters) that rise into place
 *  - [data-magnetic]  and large/primary buttons lean toward the pointer
 *  - [data-tilt]      cards tilt in 3D with a moving glare
 *  - [data-cursor]    the cursor follower turns into a labelled disc ("View", "Read")
 *  - [data-fit]       text sized to fill its container's width
 *
 * Everything except text fitting is skipped when the visitor prefers reduced motion.
 */
import Lenis from 'lenis';

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

const HEADER_OFFSET = 100;
const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

const reduceMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const finePointer = () => matchMedia('(hover: hover) and (pointer: fine)').matches;

/* -------------------------------------------------------------------------- */
/* Split text                                                                  */
/* -------------------------------------------------------------------------- */

const SPLIT_SELECTOR = [
  '[data-split]',
  'h1.reveal',
  '.section-head h2.reveal',
  'h2.h2.reveal',
  '.cta__title',
  '.case__title',
  '.svc__title',
].join(',');

function splitText(el: HTMLElement) {
  if (el.classList.contains('is-split')) return;
  const chars = el.dataset.split === 'chars';
  let n = 0;

  const makeUnit = (text: string) => {
    const w = document.createElement('span');
    w.className = 'w';
    const wi = document.createElement('span');
    wi.className = 'wi';
    wi.style.setProperty('--wi', String(n++));
    wi.textContent = text;
    w.append(wi);
    return w;
  };

  const walk = (node: Node) => {
    for (const child of Array.from(node.childNodes)) {
      if (child.nodeType === Node.TEXT_NODE) {
        const text = child.textContent ?? '';
        if (!text.trim()) continue;
        const frag = document.createDocumentFragment();
        for (const part of text.split(/(\s+)/)) {
          if (!part) continue;
          if (/^\s+$/.test(part)) frag.append(document.createTextNode(' '));
          else if (chars) for (const ch of part) frag.append(makeUnit(ch));
          else frag.append(makeUnit(part));
        }
        child.replaceWith(frag);
      } else if (child.nodeType === Node.ELEMENT_NODE && !(child as Element).matches('br, svg')) {
        walk(child);
      }
    }
  };

  // Keep the heading's full text for assistive tech; the pieces are presentational.
  if (chars) el.setAttribute('aria-label', el.textContent?.trim() ?? '');
  walk(el);
  el.style.setProperty('--wn', String(Math.max(1, n)));
  el.classList.add('is-split');
}

/* -------------------------------------------------------------------------- */
/* Text fitting                                                                */
/* -------------------------------------------------------------------------- */

function fitText() {
  const els = Array.from(document.querySelectorAll<HTMLElement>('[data-fit]'));
  if (!els.length) return;
  const fit = () =>
    els.forEach((el) => {
      const parent = el.parentElement;
      if (!parent) return;
      el.style.fontSize = '100px';
      const width = el.scrollWidth;
      const target = parent.clientWidth - parseFloat(getComputedStyle(parent).paddingLeft) - parseFloat(getComputedStyle(parent).paddingRight);
      if (width > 0) el.style.fontSize = `${Math.floor((100 * target) / width * 100) / 100}px`;
    });
  fit();
  document.fonts?.ready.then(fit);
  let t = 0;
  addEventListener('resize', () => {
    clearTimeout(t);
    t = window.setTimeout(fit, 120);
  });
}

/* -------------------------------------------------------------------------- */
/* Scroll-linked progress                                                      */
/* -------------------------------------------------------------------------- */

type Mode = 'through' | 'exit' | 'pin' | 'enter';
interface ScrubItem {
  el: HTMLElement;
  mode: Mode;
  visible: boolean;
  /** Document-space top and height, measured only when layout changes */
  top: number;
  height: number;
  last: number;
  steps: number;
  stepEls: HTMLElement[];
  step: number;
}

/** Top of an element in document space, ignoring transforms (so parallax never feeds back into itself). */
function docTop(el: HTMLElement) {
  let top = 0;
  let node: HTMLElement | null = el;
  while (node) {
    top += node.offsetTop;
    node = node.offsetParent as HTMLElement | null;
  }
  return top;
}

/**
 * Scroll progress without per-frame layout reads: positions are cached and refreshed only when
 * the page resizes (fonts, images, opened FAQs), so each frame is pure arithmetic plus style writes.
 */
function createScrubber() {
  const items: ScrubItem[] = Array.from(document.querySelectorAll<HTMLElement>('[data-scrub], [data-parallax]')).map((el) => {
    const steps = Number(el.dataset.scrubSteps || 0);
    return {
      el,
      mode: (el.dataset.scrub || 'through') as Mode,
      visible: false,
      top: 0,
      height: 0,
      last: -1,
      steps,
      stepEls: steps ? Array.from(el.querySelectorAll<HTMLElement>('[data-step-i]')) : [],
      step: -2,
    };
  });
  if (!items.length) return () => {};

  let vh = window.innerHeight;
  let dirty = true;
  const measure = () => {
    vh = window.innerHeight;
    for (const item of items) {
      item.top = docTop(item.el);
      item.height = item.el.offsetHeight;
    }
  };
  new ResizeObserver(() => (dirty = true)).observe(document.body);
  addEventListener('resize', () => (dirty = true));

  const io = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        const item = items.find((i) => i.el === e.target);
        if (item) item.visible = e.isIntersecting;
      }
      dirty = true;
    },
    { rootMargin: '20% 0px 20% 0px' },
  );
  items.forEach((i) => io.observe(i.el));

  let lastY = -1;

  return (y: number) => {
    if (dirty) {
      measure();
      dirty = false;
      lastY = -1;
    }
    if (y === lastY) return;
    lastY = y;

    for (const item of items) {
      if (!item.visible) continue;
      const top = item.top - y;
      const h = item.height;
      let p: number;
      switch (item.mode) {
        case 'exit':
          p = clamp(-top / Math.max(1, h));
          break;
        case 'pin':
          p = clamp(-top / Math.max(1, h - vh));
          break;
        case 'enter':
          p = clamp((vh - top) / Math.max(1, Math.min(h, vh)));
          break;
        default:
          p = clamp((vh - top) / (vh + h));
      }
      if (Math.abs(p - item.last) > 0.0005) {
        item.el.style.setProperty('--p', p.toFixed(4));
        item.last = p;
      }
      if (item.steps) {
        const step = Math.min(item.steps - 1, Math.floor((p - 0.02) * item.steps));
        if (step !== item.step) {
          item.step = step;
          item.el.dataset.step = String(step);
          item.el.style.setProperty('--step', String(Math.max(0, step)));
          item.stepEls.forEach((s) => {
            const i = Number(s.dataset.stepI);
            s.classList.toggle('is-on', i <= step);
            s.classList.toggle('is-current', i === step);
          });
        }
      }
    }
  };
}

/* -------------------------------------------------------------------------- */
/* Marquees                                                                    */
/* -------------------------------------------------------------------------- */

function createMarquees() {
  const rows = Array.from(document.querySelectorAll<HTMLElement>('[data-marquee]')).map((row) => ({
    row,
    track: row.querySelector<HTMLElement>('.mq__track')!,
    dir: Number(row.dataset.marquee) || 1,
    speed: Number(row.dataset.speed) || 0.6,
    x: 0,
    width: 0,
    visible: false,
  }));
  if (!rows.length) return null;

  const measure = () => rows.forEach((r) => (r.width = r.track.scrollWidth / 2));
  measure();
  document.fonts?.ready.then(measure);
  addEventListener('resize', measure);

  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const r = rows.find((x) => x.row === e.target);
      if (r) r.visible = e.isIntersecting;
    }
  });
  rows.forEach((r) => io.observe(r.row));

  const roots = Array.from(document.querySelectorAll<HTMLElement>('[data-marquee-root]'));
  let skew = 0;
  let lastSkew = 0;

  return (velocity: number, direction: number) => {
    const boost = Math.min(Math.abs(velocity) * 0.35, 40);
    for (const r of rows) {
      if (!r.visible || !r.width) continue;
      r.x -= (r.speed + boost) * r.dir * direction;
      if (r.x <= -r.width) r.x += r.width;
      if (r.x > 0) r.x -= r.width;
      r.track.style.transform = `translate3d(${r.x.toFixed(2)}px,0,0)`;
    }
    const targetSkew = clamp(velocity * -0.18, -7, 7);
    skew += (targetSkew - skew) * 0.12;
    if (Math.abs(skew - lastSkew) > 0.02) {
      lastSkew = skew;
      roots.forEach((el) => el.style.setProperty('--skew', `${skew.toFixed(2)}deg`));
    }
  };
}

/* -------------------------------------------------------------------------- */
/* Pointer effects                                                             */
/* -------------------------------------------------------------------------- */

/** Coalesce high-frequency pointer events to at most one handler call per frame. */
function perFrame<E extends Event>(fn: (e: E) => void) {
  let queued = false;
  let last: E;
  return (e: E) => {
    last = e;
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => {
      queued = false;
      fn(last);
    });
  };
}

function initMagnetic() {
  const els = document.querySelectorAll<HTMLElement>('.btn--primary, .btn--lg, [data-magnetic]');
  els.forEach((el) => {
    const strength = Number(el.dataset.magnetic) || 0.28;
    el.addEventListener(
      'pointermove',
      perFrame((e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const x = e.clientX - (r.left + r.width / 2);
        const y = e.clientY - (r.top + r.height / 2);
        el.style.translate = `${(x * strength).toFixed(1)}px ${(y * strength * 1.2).toFixed(1)}px`;
      }),
    );
    el.addEventListener('pointerleave', () => (el.style.translate = ''));
  });

  // Fill sweep starts from wherever the pointer entered the button
  document.querySelectorAll<HTMLElement>('.btn').forEach((el) => {
    el.addEventListener('pointerenter', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
    el.addEventListener('pointerleave', (e) => {
      const r = el.getBoundingClientRect();
      el.style.setProperty('--mx', `${e.clientX - r.left}px`);
      el.style.setProperty('--my', `${e.clientY - r.top}px`);
    });
  });
}

function initTilt() {
  document.querySelectorAll<HTMLElement>('[data-tilt]').forEach((el) => {
    const max = Number(el.dataset.tilt) || 6;
    const glare = document.createElement('span');
    glare.className = 'tilt-glare';
    glare.setAttribute('aria-hidden', 'true');
    el.append(glare);
    el.addEventListener(
      'pointermove',
      perFrame((e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        const px = (e.clientX - r.left) / r.width;
        const py = (e.clientY - r.top) / r.height;
        el.style.setProperty('--rx', `${((0.5 - py) * max).toFixed(2)}deg`);
        el.style.setProperty('--ry', `${((px - 0.5) * max * 1.3).toFixed(2)}deg`);
        glare.style.setProperty('--gx', `${(px * 100).toFixed(1)}%`);
        glare.style.setProperty('--gy', `${(py * 100).toFixed(1)}%`);
        el.classList.add('is-tilting');
      }),
    );
    el.addEventListener('pointerleave', () => {
      el.style.setProperty('--rx', '0deg');
      el.style.setProperty('--ry', '0deg');
      el.classList.remove('is-tilting');
    });
  });
}

function initSpotlight() {
  document.querySelectorAll<HTMLElement>('[data-spotlight]').forEach((el) => {
    // A dedicated layer: pointer moves restyle this one element, not the whole section.
    const spot = document.createElement('span');
    spot.className = 'spotlight';
    spot.setAttribute('aria-hidden', 'true');
    el.prepend(spot);
    el.addEventListener(
      'pointermove',
      perFrame((e: PointerEvent) => {
        if (e.pointerType !== 'mouse') return;
        const r = el.getBoundingClientRect();
        spot.style.setProperty('--sx', `${(e.clientX - r.left).toFixed(0)}px`);
        spot.style.setProperty('--sy', `${(e.clientY - r.top).toFixed(0)}px`);
        spot.classList.add('is-lit');
      }),
    );
    el.addEventListener('pointerleave', () => spot.classList.remove('is-lit'));
  });
}

function createCursor() {
  const cursor = document.createElement('div');
  cursor.className = 'cursor';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<span class="cursor__ring"></span><span class="cursor__label"></span>';
  document.body.append(cursor);
  const label = cursor.querySelector<HTMLElement>('.cursor__label')!;

  let tx = -100;
  let ty = -100;
  let x = -100;
  let y = -100;
  let shown = false;

  addEventListener(
    'pointermove',
    (e) => {
      if (e.pointerType !== 'mouse') return;
      tx = e.clientX;
      ty = e.clientY;
      if (!shown) {
        x = tx;
        y = ty;
        shown = true;
        cursor.dataset.visible = 'true';
      }
    },
    { passive: true },
  );
  document.documentElement.addEventListener('pointerleave', () => {
    shown = false;
    cursor.dataset.visible = 'false';
  });
  addEventListener('pointerdown', () => (cursor.dataset.down = 'true'));
  addEventListener('pointerup', () => (cursor.dataset.down = 'false'));

  document.addEventListener('pointerover', (e) => {
    const t = e.target as Element | null;
    if (!t?.closest) return;
    const labelled = t.closest<HTMLElement>('[data-cursor]');
    if (labelled) {
      label.textContent = labelled.dataset.cursor || '';
      cursor.dataset.mode = 'label';
    } else if (t.closest('input, textarea, select, [contenteditable]')) {
      cursor.dataset.mode = 'text';
    } else if (t.closest('a, button, [role="tab"], label, summary, [role="button"]')) {
      cursor.dataset.mode = 'link';
    } else {
      cursor.dataset.mode = '';
    }
  });

  return () => {
    if (!shown || (Math.abs(tx - x) < 0.1 && Math.abs(ty - y) < 0.1)) return;
    x += (tx - x) * 0.2;
    y += (ty - y) * 0.2;
    cursor.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
  };
}

/* -------------------------------------------------------------------------- */
/* Smooth scrolling                                                            */
/* -------------------------------------------------------------------------- */

function createLenis() {
  const lenis = new Lenis({
    lerp: 0.09,
    smoothWheel: true,
    syncTouch: false,
    allowNestedScroll: true,
    autoRaf: false,
  });
  window.__lenis = lenis;

  // Menus and the lightbox lock the page with body.is-locked: pause smoothing with them.
  const sync = () => (document.body.classList.contains('is-locked') ? lenis.stop() : lenis.start());
  new MutationObserver(sync).observe(document.body, { attributes: true, attributeFilter: ['class'] });

  // In-page anchors: glide there, then move focus for keyboard and screen-reader users.
  document.addEventListener('click', (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = (e.target as Element | null)?.closest?.<HTMLAnchorElement>('a[href*="#"]');
    if (!a || a.classList.contains('skip-link') || a.target) return;
    const url = new URL(a.href, location.href);
    if (url.pathname !== location.pathname || url.search !== location.search || !url.hash) return;
    const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
    if (!target) return;
    e.preventDefault();
    history.pushState(null, '', url.hash);
    lenis.scrollTo(target, {
      offset: -HEADER_OFFSET,
      duration: 1.4,
      onComplete: () => {
        if (!target.matches('a, button, input, textarea, select, [tabindex]')) target.setAttribute('tabindex', '-1');
        target.focus({ preventScroll: true });
      },
    });
  });

  return lenis;
}

/* -------------------------------------------------------------------------- */
/* Boot                                                                        */
/* -------------------------------------------------------------------------- */

/** Run after the browser has painted once, so measurements read an existing layout instead of forcing one. */
const afterFirstPaint = (fn: () => void) => requestAnimationFrame(() => setTimeout(fn, 0));

export function initMotion() {
  if (reduceMotion()) {
    afterFirstPaint(fitText);
    return;
  }

  // Before first paint: DOM writes only (no layout reads), so headings never flash unsplit.
  document.querySelectorAll<HTMLElement>(SPLIT_SELECTOR).forEach(splitText);

  afterFirstPaint(start);
}

function start() {
  fitText();
  const lenis = createLenis();
  const scrub = createScrubber();
  const marquee = createMarquees();
  const cursor = finePointer() ? createCursor() : null;
  if (finePointer()) {
    initMagnetic();
    initTilt();
    initSpotlight();
  }

  let lastY = window.scrollY;
  let velocity = 0;
  let direction = 1;

  const frame = (time: number) => {
    lenis.raf(time);
    const y = window.scrollY;
    const dy = y - lastY;
    lastY = y;
    velocity += (dy - velocity) * 0.18;
    if (Math.abs(dy) > 0.5) direction = dy > 0 ? 1 : -1;

    scrub(y);
    marquee?.(velocity, direction);
    cursor?.();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);

  // Intro overlay: remove it from the tree once it has played.
  const intro = document.querySelector<HTMLElement>('[data-intro]');
  if (intro) {
    if (document.documentElement.classList.contains('intro')) setTimeout(() => intro.remove(), 2600);
    else intro.remove();
  }
}
