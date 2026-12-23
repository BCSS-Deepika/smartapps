/* Live motion for the Understand dashboard. One GSAP master timeline per instance: every loop and
   every scheduled event lives inside it, so pause() freezes the whole dashboard and play() resumes it
   where it stopped (the intro runs once). Events are scheduled on the timeline's own clock instead of
   setInterval, so nothing fires while it is paused.
   lite (phones): only the event feed, the bell and the trend chart move. */
import type { gsap as Gsap } from 'gsap';
import { CX, STEP, chartPaths, dateLabel, TREND } from './chart';

type G = typeof Gsap;
type Anim = gsap.core.Animation;

const POOL: [string, string, string][] = [
  ['Vehicle detected', 'Cam 11', 'Riverside Ave'],
  ['Person detected', 'Cam 04', 'Riverside Ave'],
  ['Plate matched', 'Cam 11', 'Riverside Ave'],
  ['Door access', 'Access', 'HQ - North'],
  ['Document parsed', 'OCR', 'Evidence room'],
  ['Face match suggested', 'Cam 04', 'Market St'],
  ['Person detected', 'Cam 04', 'Market St'],
  ['Vehicle detected', 'Cam 11', 'Ring Rd'],
  ['Door access', 'Access', 'HQ - East'],
];
/* Which Event Types slice an event feeds: Access, Movement, System. */
const CAT: Record<string, number> = { 'Door access': 0, 'Document parsed': 2 };
const T0 = Date.UTC(2025, 0, 14, 8, 26, 31) / 1000;
const iso = (s: number) => new Date(s * 1000).toISOString().slice(0, 19).replace('T', ' ');

export function init(root: HTMLElement, g: G, lite: boolean) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const R = g.utils.random;
  const tl = g.timeline({ paused: true, autoRemoveChildren: true });
  tl.to({}, { duration: 1e5 });
  const at = (d: number, fn: () => void) => void tl.call(fn, undefined, tl.time() + d);
  const add = <T extends Anim>(a: T, d = 0): T => (tl.add(a, tl.time() + d), a);
  const every = (min: number, max: number, fn: () => void, first = R(min, max)) => {
    const loop = () => (fn(), at(R(min, max), loop));
    at(first, loop);
  };
  const count = (el: Element, from: number, to: number, dur: number) => {
    const o = { n: from };
    add(g.to(o, { n: to, duration: dur, ease: 'sine.inOut', onUpdate: () => void (el.textContent = `${Math.round(o.n)}%`) }));
  };

  /* ---------- Clock ---------- */
  let sec = 0;
  const clocks = $$('[data-clock]');
  every(1, 1, () => {
    sec++;
    clocks.forEach((c) => (c.textContent = iso(T0 + Number(c.dataset.clock) + sec)));
  }, 1);

  /* ---------- Bell, toast ---------- */
  const bell = $('[data-bell]'), badge = $('[data-badge]');
  let unread = 0;
  const ring = () => {
    badge.textContent = String(++unread);
    add(g.fromTo(badge, { scale: 0.4, opacity: unread > 1 ? 1 : 0 }, { scale: 1, opacity: 1, duration: 0.3, ease: 'back.out(3)' }));
    add(g.to(bell, { keyframes: { rotation: [0, 16, -12, 7, -3, 0] }, duration: 0.4, transformOrigin: '50% 15%' }));
  };
  const toast = $('[data-toast]'), toastT = $('[data-toast-t]');
  let toastTl: Anim | undefined;
  const showToast = (t: string) => {
    toastTl?.kill();
    toastT.textContent = t;
    toastTl = add(
      g.timeline()
        .fromTo(toast, { x: 40, opacity: 0 }, { x: 0, opacity: 1, duration: 0.3, ease: 'power2.out' })
        .to(toast, { x: 40, opacity: 0, duration: 0.3, ease: 'power2.in' }, '+=2.5'),
    );
  };

  /* ---------- Trend chart ---------- */
  const cg = $$('[data-cg]'), line = $('[data-line]'), area = $('[data-area]'), dots = $('[data-dots]'), xl = $('[data-xl]');
  const lastRing = $('[data-lastring]'), read = $('[data-read]'), readT = $('[data-readt]');
  let vals = [...TREND], day = 0;
  const draw = (vs: number[]) => {
    const c = chartPaths(vs);
    line.setAttribute('d', c.line);
    area.setAttribute('d', c.area);
    dots.innerHTML = c.pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.5"/>`).join('');
    xl.innerHTML = vs.map((_, i) => `<text x="${CX + i * STEP}" y="161">${dateLabel(day + i)}</text>`).join('');
    return c.pts;
  };
  const markLast = () => {
    /* The ring sits at the readout group's origin, so it follows the latest point with it. */
    const [x, y] = chartPaths(vals).pts[6];
    readT.textContent = `${dateLabel(day + 6)} · ${vals[6]}`;
    add(g.to(read, { attr: { transform: `translate(${x} ${y})` }, duration: 0.3 }));
    add(g.fromTo(lastRing, { scale: 0.6, opacity: 0.9 }, { scale: 2.6, opacity: 0, duration: 1.3, ease: 'power2.out', svgOrigin: '0 0' }), 0.3);
  };
  add(g.fromTo(line, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.2, ease: 'power2.out' }), 0.2);
  add(g.from([area, dots], { opacity: 0, duration: 0.8 }), 0.6);
  add(g.from(read, { opacity: 0, duration: 0.4 }), 1.3);
  at(1.4, markLast);
  every(3.6, 4.4, () => {
    /* Mean-reverting, so the line keeps moving instead of pinning to the top or bottom. */
    const nv = Math.round(g.utils.clamp(120, 980, vals[6] * 0.35 + R(160, 880) * 0.65));
    line.style.strokeDasharray = 'none';
    draw([...vals, nv]);
    add(g.fromTo(cg, { x: 0 }, {
      x: -STEP,
      duration: 0.9,
      ease: 'power2.inOut',
      onComplete: () => {
        vals = [...vals.slice(1), nv];
        day++;
        draw(vals);
        g.set(cg, { x: 0 });
        markLast();
      },
    }));
  }, 4.5);

  /* ---------- Event feed ---------- */
  const feed = $('[data-feed]');
  const tpl = feed.firstElementChild!.cloneNode(true) as HTMLElement;
  const tiles = new Map($$('[data-tile]').map((t) => [t.dataset.tile!, t]));
  const setChip = (chip: HTMLElement, k: 'rev' | 'ok') =>
    add(g.timeline()
      .to(chip, { opacity: 0, duration: 0.1 })
      .call(() => {
        chip.className = `ud-chip ud-chip--${k}`;
        chip.textContent = k === 'rev' ? 'In Review' : 'Reviewed';
      })
      .to(chip, { opacity: 1, duration: 0.1 }));
  let lastPick = -1;
  const alert = () => {
    let i = lastPick;
    while (i === lastPick) i = R(0, POOL.length - 1, 1);
    lastPick = i;
    const [ev, src, loc] = POOL[i];
    /* Clone a server-rendered row so the copy keeps Astro's scoped-style attribute. */
    const row = tpl.cloneNode(true) as HTMLElement;
    const cells = row.querySelectorAll('span');
    [iso(T0 + 32 + sec).slice(11), src, ev, loc].forEach((t, k) => (cells[k].textContent = t));
    const chip = row.querySelector<HTMLElement>('b')!;
    chip.className = 'ud-chip ud-chip--new';
    chip.textContent = 'New';
    feed.prepend(row);
    add(g.fromTo(row, { height: 0, opacity: 0 }, { height: 37, opacity: 1, duration: 0.35, ease: 'power2.out' }));
    add(g.fromTo(row.firstElementChild, { opacity: 1 }, { opacity: 0, duration: 1.6, ease: 'power1.out' }), 0.35);
    at(R(3, 5), () => setChip(chip, 'rev'));
    at(R(8, 12), () => setChip(chip, 'ok'));
    while (feed.children.length > 5) feed.lastElementChild!.remove();
    ring();
    if (lite) return;
    showToast(`${ev} · ${src}`);
    const rip = tiles.get(src)?.querySelector('[data-rip]');
    if (rip) add(g.fromTo(rip, { scale: 0.2, opacity: 0.6 }, { scale: 1.7, opacity: 0, duration: 0.9, ease: 'power2.out' }));
    if (ev === 'Plate matched') plate();
    bump(CAT[ev] ?? 1);
    ping();
    add(g.fromTo(spillB, { opacity: 0.55 }, { opacity: 0, duration: 1.6, ease: 'power2.out' }));
  };
  every(3, 5, alert, R(1.5, 2.5));

  if (lite) return { play: () => void tl.play(), pause: () => void tl.pause() };

  /* ---------- Light spill, cursor ---------- */
  const spill = $('[data-spill]'), spillB = $('[data-spill-b]');
  add(g.to(spill, { opacity: 0.55, duration: 2.4, ease: 'sine.inOut', yoyo: true, repeat: -1 }));
  const ud = $('[data-ud]'), cur = $('[data-cursor]'), click = $('[data-click]');
  const pos = (el: HTMLElement) => {
    let x = el.offsetWidth / 2, y = el.offsetHeight / 2;
    for (let e: HTMLElement | null = el; e && e !== ud; e = e.offsetParent as HTMLElement | null) {
      x += e.offsetLeft;
      y += e.offsetTop;
    }
    return { x, y };
  };
  const stops = [$('[data-feedcard]'), tiles.get('Cam 04')!, $('[data-evcard]')];
  g.set(cur, { x: 980, y: 520 });
  g.set(click, { x: 980, y: 520 });
  add(g.to(cur, { opacity: 1, duration: 0.6 }), 1.5);
  let stop = 0;
  every(7.5, 8.5, () => {
    const card = stops[stop++ % stops.length];
    const p = pos(card);
    const t = { x: p.x + R(-40, 40), y: p.y + R(-10, 20) };
    add(g.timeline()
      .to(cur, { ...t, duration: 1.1, ease: 'power2.inOut' })
      .set(click, t)
      .to(cur, { scale: 0.85, duration: 0.08, yoyo: true, repeat: 1 })
      .fromTo(click, { scale: 0.3, opacity: 0.9 }, { scale: 1.4, opacity: 0, duration: 0.5, ease: 'power2.out' }, '<')
      .fromTo(card.querySelector('.ud-hl'), { opacity: 0 }, { opacity: 1, duration: 0.25, yoyo: true, repeat: 1, repeatDelay: 0.9 }, '<'));
  }, 5);

  /* ---------- CCTV ---------- */
  $$('[data-kb]').forEach((el) =>
    add(g.fromTo(el, { scale: 1 }, { scale: 1.03, xPercent: R(-1, 1), yPercent: R(-0.8, 0.8), duration: R(12, 16), ease: 'sine.inOut', yoyo: true, repeat: -1 })));
  $$('[data-rec]').forEach((el) => add(g.to(el, { opacity: 0.25, duration: 0.7, ease: 'steps(1)', yoyo: true, repeat: -1 })));
  $$('[data-band]').forEach((el, i) =>
    add(g.fromTo(el, { yPercent: -100, opacity: 1 }, { yPercent: 340, duration: 6.5 + i, ease: 'none', repeat: -1 })));
  $$('[data-box]').forEach((b) =>
    every(1, 1.6, () => void add(g.to(b, { x: R(-3, 3), y: R(-2, 2), duration: 1, ease: 'sine.inOut' }))));
  $$('[data-conf]').forEach((c) => {
    const base = Number(c.dataset.conf);
    every(1.2, 2.2, () => void (c.textContent = (base + R(-1, 1, 1) / 100).toFixed(2)));
  });
  const plateBox = $('[data-plate]'), plateL = $('[data-plabel]');
  const plate = () => {
    plateBox.classList.add('amb');
    plateL.textContent = 'Plate matched';
    at(1.2, () => {
      plateBox.classList.remove('amb');
      plateL.textContent = 'Vehicle · SUV';
    });
  };

  /* ---------- Document ---------- */
  const scan = $('[data-docscan]'), ocr = $$('[data-ocr] i'), parsed = $('[data-parsed]');
  add(g.timeline({ repeat: -1, repeatDelay: 1.5 })
    .set([...ocr, parsed], { opacity: 0 })
    .fromTo(scan, { yPercent: -2, opacity: 1 }, { yPercent: 100, duration: 1.8, ease: 'none' })
    .set(scan, { opacity: 0 })
    .fromTo(ocr, { opacity: 0 }, { opacity: 1, duration: 0.25, stagger: 0.18 })
    .fromTo(parsed, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.3 })
    .to([...ocr, parsed], { opacity: 0, duration: 0.4 }, '+=3'), 0.6);

  /* ---------- Event types ---------- */
  const segs = $$('[data-seg]'), pcts = $$('[data-pct]');
  const base = [47, 28, 15, 10];
  let dv = [...base];
  const donut = (vs: number[], dur: number, from?: number[]) => {
    let off = 0;
    vs.forEach((v, i) => {
      add(g.to(segs[i], { attr: { 'stroke-dasharray': `${v - 0.6} ${100.6 - v}`, 'stroke-dashoffset': -off }, duration: dur, ease: 'power2.inOut' }));
      count(pcts[i], from ? from[i] : dv[i], v, dur);
      off += v;
    });
    dv = vs;
  };
  g.set(segs, { attr: { 'stroke-dasharray': '0 100' } });
  donut(base, 1.1, [0, 0, 0, 0]);
  const bump = (c: number) => {
    const d = R(1, 2, 1);
    if (dv[c] + d - base[c] > 4) return;
    let j = -1;
    dv.forEach((v, k) => { if (k !== c && v - base[k] > -4 && (j < 0 || v > dv[j])) j = k; });
    if (j < 0) return;
    const next = [...dv];
    next[c] += d;
    next[j] -= d;
    donut(next, 0.8);
  };

  /* ---------- Evidence ---------- */
  const thumbs = $$('[data-thumb]'), ecount = $('[data-ecount]'), more = $('[data-more]'), tag = $('[data-newtag]');
  add(g.from([...thumbs, more], { opacity: 0, scale: 0.9, duration: 0.4, stagger: 0.06, ease: 'power2.out' }), 0.3);
  let n = 12, lastT = -1;
  every(6.5, 7.5, () => {
    ecount.textContent = String(++n);
    more.textContent = `+${n - 7}`;
    let k = lastT;
    while (k === lastT) k = R(0, thumbs.length - 1, 1);
    lastT = k;
    thumbs[k].append(tag);
    add(g.fromTo(tag, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.3, ease: 'back.out(2)' }));
    add(g.fromTo(thumbs[k].querySelector('.ud-ol'), { opacity: 0 }, { opacity: 1, duration: 0.35, yoyo: true, repeat: 3, ease: 'sine.inOut' }));
  }, 6);

  /* ---------- Map ---------- */
  add(g.from($('[data-pin]'), { y: -34, opacity: 0, duration: 0.9, ease: 'bounce.out' }), 0.4);
  $$('[data-mring]').forEach((r, i) =>
    add(g.fromTo(r, { scale: 0.4, opacity: 0.7 }, { scale: 3.4, opacity: 0, duration: 2.4, ease: 'power1.out', repeat: -1, svgOrigin: '150 62' }), 1.2 + i * 1.2));
  const pingR = $('[data-ping]'), pingD = $('[data-pingdot]');
  const ping = () => {
    const x = Math.round(R(30, 270)), y = Math.round(R(20, 104));
    [pingR, pingD].forEach((el) => { el.setAttribute('cx', String(x)); el.setAttribute('cy', String(y)); });
    add(g.fromTo(pingR, { scale: 0.4, opacity: 0.9 }, { scale: 3, opacity: 0, duration: 1.6, ease: 'power2.out', svgOrigin: `${x} ${y}` }));
    add(g.timeline().fromTo(pingD, { opacity: 0 }, { opacity: 1, duration: 0.2 }).to(pingD, { opacity: 0, duration: 0.8 }, '+=1.4'));
  };

  /* ---------- System health ---------- */
  const bars = $$('[data-hb]'), hvs = $$('[data-hv]');
  const hb = [100, 92, 96, 98];
  const hv = [...hb];
  const setH = (i: number, v: number, dur: number) => {
    add(g.to(bars[i], { scaleX: v / 100, duration: dur, ease: 'sine.inOut' }));
    count(hvs[i], hv[i], v, dur);
    hv[i] = v;
  };
  add(g.from(bars, { scaleX: 0, duration: 1, stagger: 0.1, ease: 'power2.out' }), 0.2);
  let dip = false;
  every(2, 3, () => {
    const i = R(0, 3, 1);
    if (i !== 2 || !dip) setH(i, Math.min(100, hb[i] + R(-3, 1, 1)), 0.8);
  }, 3);
  every(18, 24, () => {
    dip = true;
    setH(2, 81, 0.6);
    at(2.5, () => (setH(2, 96, 1.6), at(1.7, () => (dip = false))));
  }, 9);

  /* ---------- Rail sync ---------- */
  const sbar = $('[data-sbar]'), spct = $('[data-spct]'), slabel = $('[data-slabel]');
  add(g.timeline({ repeat: -1 })
    .call(() => void (slabel.textContent = 'Syncing evidence…'))
    .fromTo(sbar, { scaleX: 0 }, {
      scaleX: 1,
      duration: 12,
      ease: 'none',
      onUpdate: () => void (spct.textContent = `${Math.round(Number(g.getProperty(sbar, 'scaleX')) * 100)}%`),
    })
    .call(() => void ((slabel.textContent = 'Synced just now'), (spct.textContent = '100%')))
    .to({}, { duration: 3 }));

  return { play: () => void tl.play(), pause: () => void tl.pause() };
}
