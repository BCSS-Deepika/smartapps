/* The "Prove it" story: one GSAP timeline, 14 s per loop. Tweens run from explicit dim states into the
   HTML's sealed end state, then fade back to dim at 13 s. The Human review marker is pending (orange)
   at both ends of the loop, so it stays visible across the repeat. */
import type { gsap as Gsap } from 'gsap';

const FINAL = { time: '14:27:09', hash: 'a3f9...c21e' };

export function init(root: HTMLElement, g: typeof Gsap) {
  const wires = [...root.querySelectorAll<SVGElement>('[data-wires]')].find((w) => getComputedStyle(w).display !== 'none')!;
  const all = (s: string, r: Element = root) => [...r.querySelectorAll<HTMLElement>(s)];
  const one = (s: string, r: Element = root) => r.querySelector<HTMLElement>(s)!;
  const w = (s: string) => all(s, wires);
  const time = one('[data-val="time"]'), hash = one('[data-val="hash"]');
  const reset = () => {
    time.textContent = '14:27:03';
    hash.textContent = '0000...0000';
  };

  /* autoRound off: dash offsets are fractions of a path, which GSAP would round to whole pixels. */
  const S = g.timeline({ paused: true, repeat: -1, defaults: { ease: 'sine.inOut', autoRound: false }, onRepeat: reset });
  const C = '12 12';
  const show = (t: gsap.TweenTarget, at: number, duration = 0.4, from = 0) => S.fromTo(t, { opacity: from }, { opacity: 1, duration }, at);
  const draw = (t: gsap.TweenTarget, at: number, duration: number, stagger = 0) =>
    S.fromTo(t, { strokeDashoffset: 1.1 }, { strokeDashoffset: 0, duration, stagger }, at);
  /* A short glowing segment (len = share of the path) that enters at the start and leaves at the end. */
  const pulse = (t: gsap.TweenTarget, at: number, duration: number, len: number) => {
    S.fromTo(t, { strokeDasharray: `${len} 3`, strokeDashoffset: len, opacity: 1 }, { strokeDashoffset: -1, duration }, at);
  };
  const ripple = (t: Element, at: number, svgOrigin = C) =>
    S.fromTo(t, { scale: 1, opacity: 0, svgOrigin }, { keyframes: [{ opacity: 0.7, duration: 0.05 }, { scale: 2, opacity: 0, duration: 0.7 }], ease: 'sine.out' }, at);
  const pop = (el: Element, at: number) => {
    S.fromTo(one('[data-chk]', el), { scale: 0.6, opacity: 0, svgOrigin: C }, { scale: 1, opacity: 1, svgOrigin: C, duration: 0.35, ease: 'back.out(1.8)' }, at);
    ripple(one('[data-rip]', el), at + 0.05);
  };

  /* ---------- 0 to 4.5 s: the signal runs through the four nodes, each feeding the bus ---------- */
  const boxes = all('[data-box]'), names = all('[data-name]'), badges = all('[data-badge]');
  const conn = w('[data-conn]'), pconn = w('[data-pconn]'), drop = w('[data-drop]'), pdrop = w('[data-pdrop]'), dots = w('[data-dot]');
  const bus = w('[data-bus]');
  const on = [0, 1.45, 2.75, 3.75];
  const tick = [0.6, 1.95, 3.1, 4.2];
  on.forEach((t, i) => {
    show([boxes[i], names[i]], t, 0.45, 0.4);
    pop(badges[i], tick[i]);
    const d = tick[i] + 0.1;
    draw(drop[i], d, 0.35);
    pulse(pdrop[i], d, 0.45, 0.6);
    const svgOrigin = dots[i].dataset.o;
    S.fromTo(dots[i], { opacity: 0, scale: 0.6, svgOrigin }, { opacity: 1, scale: 1.35, svgOrigin, duration: 0.2 }, d + 0.35);
    S.to(dots[i], { scale: 1, svgOrigin, duration: 0.4 }, d + 0.55);
    pulse(w(`[data-pspread="${i}"]`), d + 0.4, 0.95, 0.14);
  });
  S.fromTo(bus, { opacity: 0 }, { opacity: 0.3, duration: 0.8 }, 1.1);
  [0.55, 0.8, 1].forEach((opacity, i) => S.to(bus, { opacity, duration: 0.8 }, tick[i + 1] + 0.5));
  [0.8, 2.1, 3.15].forEach((t, i) => {
    draw(conn[i], t, 0.65);
    pulse(pconn[i], t, 0.75, 0.35);
  });
  draw(all('[data-draw="0"]'), 0, 0.8);
  S.fromTo(one('[data-lens]'), { x: -5, y: 5 }, { keyframes: [{ x: -1, y: 5, duration: 0.3 }, { x: 0, y: 0, duration: 0.35 }] }, 1.5);
  S.fromTo(one('[data-gear]'), { rotation: -60, svgOrigin: C }, { rotation: 0, svgOrigin: C, duration: 0.9 }, 2.75);
  show(one('[data-glow]'), 3.75, 0.6);
  draw(all('[data-draw="3"]'), 3.8, 0.45, 0.25);

  /* ---------- 4.5 s: the evidence assembles ---------- */
  const [chart, doc, vid, play] = all('[data-tc]');
  [[chart, 4.5], [doc, 4.75], [[vid, play], 5]].forEach(([t, at]) =>
    S.fromTo(t as gsap.TweenTarget, { opacity: 0, x: -10 }, { opacity: 1, x: 0, duration: 0.45, ease: 'sine.out' }, at as number));
  draw(one('[data-tline]'), 4.6, 0.8);
  S.fromTo(one('[data-pk]'), { scale: 0, svgOrigin: '186 14' }, { scale: 1, svgOrigin: '186 14', duration: 0.35 }, 5.25);
  ripple(one('[data-pkr]'), 5.4, '186 14');
  draw(all('[data-dl]'), 4.95, 0.3, 0.1);
  S.fromTo(one('[data-shim]'), { xPercent: -80, opacity: 1 }, { xPercent: 80, duration: 0.7 }, 5.2);
  S.fromTo(one('[data-play]'), { scale: 1, svgOrigin: '32 32' }, { scale: 1.14, svgOrigin: '32 32', duration: 0.25, yoyo: true, repeat: 1 }, 5.8);

  /* ---------- 6 s: checks resolve; Human review waits for a person ---------- */
  const cols = all('[data-chkcol]');
  const resolve = (i: number, at: number, wait = 0.35) => {
    const ring = one('[data-ring]', cols[i]);
    show(all('[data-lbl]', cols[i]), at, 0.35, 0.45);
    S.fromTo(ring, { opacity: 0.6, rotation: 0, svgOrigin: C }, { rotation: 200, svgOrigin: C, duration: wait + 0.2 }, at);
    S.to(ring, { opacity: 0, duration: 0.2 }, at + wait);
    pop(one('[data-mark]', cols[i]), at + wait);
  };
  resolve(0, 6);
  resolve(1, 6.35, 0.6);
  resolve(2, 6.7, 0.7);
  show(time, 6.35, 0.2);
  show(hash, 6.7, 0.2);
  const n = { v: 0 };
  S.fromTo(n, { v: 3 }, { v: 9, duration: 0.6, ease: 'none', onUpdate: () => void (time.textContent = `14:27:0${Math.round(n.v)}`) }, 6.35);
  const h = { v: 0 };
  const hex = () => Math.floor(Math.random() * 65536).toString(16).padStart(4, '0');
  S.fromTo(h, { v: 0 }, { v: 9, duration: 0.6, ease: 'none', snap: 'v', onUpdate: () => void (hash.textContent = h.v < 9 ? `${hex()}...${hex()}` : FINAL.hash) }, 6.7);

  const pend = one('[data-pend]');
  S.fromTo(one('[data-halo]'), { scale: 0.9, opacity: 0.45, svgOrigin: C }, { scale: 1.45, opacity: 0.12, svgOrigin: C, duration: 1, yoyo: true, repeat: 8 }, 0);

  /* ---------- 9 s: a person signs off, then the decision and outcome follow ---------- */
  const tip = one('[data-tip]');
  S.fromTo(tip, { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.25 }, 9);
  S.to(tip, { opacity: 0, duration: 0.25 }, 10.2);
  S.fromTo(pend, { opacity: 1 }, { opacity: 0, duration: 0.3 }, 9.5);
  pop(one('[data-mark]', cols[3]), 9.5);
  resolve(4, 9.95);
  resolve(5, 10.3);

  /* ---------- 11 s: sealed ---------- */
  pulse(w('[data-seal]'), 11, 1.5, 0.16);
  S.fromTo(one('[data-chip]'), { opacity: 0, y: 5 }, { opacity: 1, y: 0, duration: 0.5 }, 11.4);

  /* ---------- 13 s: soft fade back to the start state ---------- */
  const out = { duration: 0.85 };
  S.to([...boxes, ...names], { opacity: 0.4, ...out }, 13);
  S.to(all('[data-lbl]').filter((e) => !cols[3].contains(e)), { opacity: 0.45, ...out }, 13);
  S.to(all('[data-ring]'), { opacity: 0.6, ...out }, 13);
  S.to([...all('[data-chk],[data-draw],[data-glow],[data-tc],[data-val],[data-chip]'), ...conn, ...drop, ...dots, ...bus], { opacity: 0, ...out }, 13);
  S.to(pend, { opacity: 1, ...out }, 13);
  S.to(one('[data-lens]'), { x: -5, y: 5, ...out }, 13);
  S.set({}, {}, 14);

  /* Run through once so every tween records its start, then rewind to the dim state. */
  S.time(13.99, true).time(0, true);
  reset();
  return {
    play(restart: boolean) {
      if (restart) {
        reset();
        S.restart();
      } else S.play();
    },
    pause: () => void S.pause(),
    destroy() {
      S.revert();
      time.textContent = FINAL.time;
      hash.textContent = FINAL.hash;
    },
  };
}
