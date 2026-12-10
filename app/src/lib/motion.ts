/*
 * Motion helpers, shared by every page. Declarative: mark up the HTML, call initMotion() once.
 *
 *   data-reveal                 fade + rise when scrolled into view
 *   data-reveal="scale"         scroll-in scale for mockups (0.9 → 1, fade in)
 *   data-split                  split the text into words and reveal them one by one
 *   data-stagger                reveal the direct children one after another (80–120 ms apart)
 *   data-threshold="0.2"          trigger when this share of the element is in view (default 0.08)
 *   data-count="1250"           count from 0 to the value when in view; keeps any prefix/suffix
 *                               in data-prefix / data-suffix, and decimals from the value
 *
 * Safe on SSR markup: nothing is hidden unless the inline head script set html.motion (only when the
 * user has not asked for reduced motion), and a 4s fallback in that script shows everything if this
 * module never runs. Under reduced motion every helper jumps straight to the final state.
 * Only transform and opacity animate (see the [data-reveal] rules in global.css).
 */

export const prefersReduced = (): boolean =>
  typeof window === 'undefined' || matchMedia('(prefers-reduced-motion: reduce)').matches;

const STAGGER = 90;

/** Split an element's text into word spans with a --i index, once. Screen readers get the whole text. */
export function splitWords(el: HTMLElement): HTMLElement[] {
  if (el.dataset.splitDone) return [...el.querySelectorAll<HTMLElement>('.m-w')];
  const text = el.textContent ?? '';
  el.setAttribute('aria-label', text.trim().replace(/\s+/g, ' '));
  const words = text.trim().split(/\s+/);
  el.textContent = '';
  const spans = words.map((w, i) => {
    const s = document.createElement('span');
    s.className = 'm-w';
    s.setAttribute('aria-hidden', 'true');
    s.style.setProperty('--i', String(i));
    s.textContent = w;
    el.append(s, i < words.length - 1 ? ' ' : '');
    return s;
  });
  el.dataset.splitDone = '1';
  return spans;
}

/** Give each direct child of a container its stagger index. */
export function stagger(container: HTMLElement, step = STAGGER): void {
  [...container.children].forEach((c, i) => (c as HTMLElement).style.setProperty('--d', `${i * step}ms`));
}

/** Count from 0 to the element's data-count, formatted for en-IN, over `ms`. */
export function counter(el: HTMLElement, ms = 1400): void {
  const raw = el.dataset.count ?? el.textContent ?? '0';
  const target = parseFloat(raw.replace(/[^\d.]/g, '')) || 0;
  const decimals = (raw.split('.')[1] ?? '').replace(/\D/g, '').length;
  const fmt = (n: number) =>
    (el.dataset.prefix ?? '') +
    n.toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals }) +
    (el.dataset.suffix ?? '');
  if (prefersReduced()) {
    el.textContent = fmt(target);
    return;
  }
  const t0 = performance.now();
  const ease = (t: number) => 1 - Math.pow(1 - t, 4);
  const step = (now: number) => {
    const t = Math.min((now - t0) / ms, 1);
    el.textContent = fmt(target * ease(t));
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

/** Watch elements and call `fn` once each enters the viewport. */
export function once(els: Iterable<Element>, fn: (el: HTMLElement) => void, threshold = 0.08, margin = '0px 0px -8% 0px'): void {
  const list = [...els] as HTMLElement[];
  if (!list.length) return;
  if (prefersReduced() || !('IntersectionObserver' in window)) {
    list.forEach(fn);
    return;
  }
  const io = new IntersectionObserver(
    (entries) =>
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        io.unobserve(e.target);
        fn(e.target as HTMLElement);
      }),
    { rootMargin: margin, threshold },
  );
  list.forEach((el) => io.observe(el));
}

/** Reveal everything marked up under `root`. Idempotent: safe to call again after adding content. */
export function initMotion(root: ParentNode = document): void {
  if (typeof window === 'undefined') return;
  root.querySelectorAll<HTMLElement>('[data-split]').forEach((el) => splitWords(el));
  root.querySelectorAll<HTMLElement>('[data-stagger]').forEach((el) => stagger(el, Number(el.dataset.stagger) || STAGGER));
  // Each target can set its own trigger point with data-threshold (share of it in view), e.g. 0.2.
  const groups = new Map<number, HTMLElement[]>();
  root
    .querySelectorAll<HTMLElement>('[data-reveal]:not(.is-in), [data-split]:not(.is-in), [data-stagger]:not(.is-in)')
    .forEach((el) => {
      const t = Number(el.dataset.threshold) || 0.08;
      groups.set(t, [...(groups.get(t) ?? []), el]);
    });
  groups.forEach((els, t) => once(els, (el) => el.classList.add('is-in'), t));
  const counts = root.querySelectorAll<HTMLElement>('[data-count]:not([data-counted])');
  if (!prefersReduced()) counts.forEach((el) => (el.textContent = (el.dataset.prefix ?? '') + '0' + (el.dataset.suffix ?? '')));
  once(
    counts,
    (el) => {
      el.dataset.counted = '1';
      counter(el);
    },
    0.3,
  );
  (window as unknown as { __motion?: boolean }).__motion = true;
}
