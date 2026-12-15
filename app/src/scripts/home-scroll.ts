/*
 * Homepage-only scroll libraries. GSAP (with ScrollTrigger only) and Lenis are loaded on demand from
 * the homepage, never from MainLayout, so no other page pays for them.
 *
 * - loadGsap(): one shared, lazily imported GSAP + ScrollTrigger.
 * - startLenis(): smooth scrolling on desktop only — 1024px and wider, a fine pointer with no touch
 *   points, and no reduced-motion preference. Destroyed if that stops being true. Lenis drives the
 *   real window scroll, and the header reads its position from window.__lenis while it runs.
 */
type Lib = { gsap: typeof import('gsap').gsap; ScrollTrigger: typeof import('gsap/ScrollTrigger').ScrollTrigger };
type LenisT = import('lenis').default;
declare global {
  interface Window { __lenis?: LenisT }
}

export const DESKTOP_MOTION = '(min-width: 1024px) and (prefers-reduced-motion: no-preference)';

let gsapP: Promise<Lib> | undefined;
export function loadGsap(): Promise<Lib> {
  return (gsapP ??= Promise.all([import('gsap'), import('gsap/ScrollTrigger')]).then(([g, s]) => {
    g.gsap.registerPlugin(s.ScrollTrigger);
    return { gsap: g.gsap, ScrollTrigger: s.ScrollTrigger };
  }));
}

/** Run `fn` once the media query matches (now or after a resize). */
export function whenMatches(query: string, fn: () => void): void {
  const mq = matchMedia(query);
  if (mq.matches) return fn();
  const on = (e: MediaQueryListEvent) => {
    if (!e.matches) return;
    mq.removeEventListener('change', on);
    fn();
  };
  mq.addEventListener('change', on);
}

const canSmooth = () =>
  matchMedia(DESKTOP_MOTION).matches && matchMedia('(pointer: fine)').matches && navigator.maxTouchPoints === 0;

export function startLenis(): void {
  whenMatches(DESKTOP_MOTION, async () => {
    if (!canSmooth() || window.__lenis) return;
    const [{ default: Lenis }, { gsap, ScrollTrigger }] = await Promise.all([import('lenis'), loadGsap()]);
    const navH = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 58;
    const lenis = new Lenis({ autoRaf: false, anchors: { offset: -(navH + 12) } });
    window.__lenis = lenis;
    lenis.on('scroll', ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    const mq = matchMedia(DESKTOP_MOTION);
    const stop = () => {
      if (mq.matches) return;
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
      mq.removeEventListener('change', stop);
      startLenis();
    };
    mq.addEventListener('change', stop);
  });
}
