/* The "Decide on it" story, ~18 s per loop. One GSAP master timeline (S) tells it; a second, small
   timeline (A) runs the ambient loops (telemetry wave, the stepper's pulsing dot, the list feed).
   Every story change is a fromTo tween into the HTML's end state, so when S repeats it rewinds to the
   start states by itself; the few text counters are reset in onRepeat. */
import type { gsap as Gsap } from 'gsap';

type G = typeof Gsap;

export function init(root: HTMLElement, g: G) {
  const $ = <T extends Element = HTMLElement>(s: string) => root.querySelector<T>(s)!;
  const $$ = <T extends Element = HTMLElement>(s: string) => [...root.querySelectorAll<T>(s)];
  const dd = $('[data-dd]');
  const pct = $('[data-pct]'), vt = $('[data-vt]'), atime = $('[data-atime]');
  const reset = () => {
    pct.textContent = '+0%';
    vt.textContent = '0:00';
    atime.textContent = 'Today, 14:27';
  };
  const counter = (at: number, dur: number, from: number, to: number, write: (n: number) => void, ease = 'power1.out') => {
    const o = { n: from };
    S.fromTo(o, { n: from }, { n: to, duration: dur, ease, onUpdate: () => write(o.n) }, at);
  };

  const S = g.timeline({ paused: true, repeat: -1, defaults: { ease: 'power2.out' }, onRepeat: reset });
  const A = g.timeline({ paused: true });

  /* ---------- Ambient ---------- */
  A.fromTo($('[data-wave]'), { x: 0 }, { x: -340, duration: 9, ease: 'none', repeat: -1 }, 0);
  A.fromTo($('[data-oring]'), { scale: 0.7, opacity: 0.8 }, { scale: 1.7, opacity: 0, duration: 1.8, ease: 'power1.out', repeat: -1, repeatDelay: 0.4 }, 0);
  const feed = $('[data-feed]'), feedT = $('[data-feedt]');
  const older = ['14:52', '14:18', '13:41', '12:57', '12:20', '11:36'];
  let k = 0;
  A.add(g.timeline({ repeat: -1 })
    .to({}, { duration: 4.4 })
    .to(feed, { opacity: 0, y: 10, duration: 0.35, ease: 'power1.in' })
    .call(() => void (feedT.innerHTML = `Jan 15<br>${older[++k % older.length]}`))
    .fromTo(feed, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' }), 0);

  /* ---------- 0 s: the exception arrives ---------- */
  const fadeSet = [$('[data-centre]'), $('[data-right]'), $('.dd-listview')];
  S.fromTo(fadeSet, { opacity: 0 }, { opacity: 1, duration: 0.6 }, 0);
  S.fromTo($('[data-list]'), { y: -75 }, { y: 0, duration: 0.8, ease: 'power3.out' }, 0.3);
  S.fromTo($('[data-item="new"]'), { opacity: 0 }, { opacity: 1, duration: 0.5 }, 0.3);
  S.fromTo($('[data-flash]'), { opacity: 0.9 }, { opacity: 0, duration: 1.4, ease: 'power1.out' }, 0.7);

  /* ---------- 1.2 s: evidence populates ---------- */
  S.fromTo($$('[data-badge]'), { opacity: 0, scale: 0.85 }, { opacity: 1, scale: 1, duration: 0.35, stagger: 0.06 }, 1.2);
  S.fromTo($$('[data-card]'), { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: 0.5, stagger: 0.06 }, 1.35);

  // Sensor telemetry: the spike grows, the threshold flashes as it is crossed, the readout counts up.
  S.fromTo($$('[data-spike]'), { scaleY: 0, opacity: 0, svgOrigin: '220 108' }, { scaleY: 1, opacity: 1, svgOrigin: '220 108', duration: 0.7, ease: 'power3.out' }, 2.5);
  S.fromTo($('[data-thresh]'), { opacity: 0.75 }, { opacity: 1, duration: 0.15, yoyo: true, repeat: 1 }, 2.85);
  S.fromTo($('[data-peak]'), { opacity: 0, scale: 0, svgOrigin: '220 22' }, { opacity: 1, scale: 1, svgOrigin: '220 22', duration: 0.3 }, 3.1);
  S.fromTo($('[data-peakring]'), { opacity: 0.8, scale: 1, svgOrigin: '220 22' }, { opacity: 0, scale: 3, svgOrigin: '220 22', duration: 1.2, repeat: 2 }, 3.2);
  S.fromTo($('[data-readout]'), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.3 }, 3.0);
  counter(3.0, 1, 0, 38, (n) => (pct.textContent = `+${Math.round(n)}%`));

  // Video: slow pan, the scrubber plays 0:00 → 0:12, a detection box appears over the doors.
  const scrub = $('[data-scrub]');
  const sw = scrub.parentElement!.offsetWidth;
  S.fromTo($('[data-still]'), { scale: 1, xPercent: 0 }, { scale: 1.06, xPercent: -1.5, duration: 14, ease: 'sine.inOut' }, 1.3);
  S.fromTo(scrub, { scaleX: 0 }, { scaleX: 1, duration: 12, ease: 'none' }, 1.8);
  S.fromTo($('[data-knob]'), { x: -sw }, { x: 0, duration: 12, ease: 'none' }, 1.8);
  counter(1.8, 12, 0, 12, (n) => (vt.textContent = `0:${String(Math.floor(n)).padStart(2, '0')}`), 'none');
  S.fromTo($('[data-det]'), { opacity: 0, scale: 1.04 }, { opacity: 1, scale: 1, duration: 0.4 }, 3.4);

  // Device health: the check draws, the text bars shimmer once.
  S.fromTo($('[data-gcheck]'), { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.5 }, 2.0);
  S.fromTo($('[data-shim]'), { x: -60, opacity: 1 }, { x: 300, duration: 0.9, ease: 'power1.inOut' }, 2.4);

  // Location: slow pan, the pin drops and sends out two rings.
  S.fromTo($('[data-mapg]'), { x: 0, y: 0 }, { x: -14, y: -4, duration: 15, ease: 'sine.inOut' }, 1.3);
  S.fromTo($('[data-pin]'), { y: -26, opacity: 0 }, { y: 0, opacity: 1, duration: 0.7, ease: 'back.out(1.6)' }, 2.3);
  $$('[data-pring]').forEach((r, i) =>
    S.fromTo(r, { scale: 1, opacity: 0.8, svgOrigin: '178 48' }, { scale: 3.2, opacity: 0, svgOrigin: '178 48', duration: 1.6 }, 2.9 + i * 0.6));

  // Trend: bars rise left to right; the last one pulses gently.
  const bars = $$('[data-tbar]');
  S.fromTo(bars, { scaleY: 0 }, { scaleY: 1, duration: 0.5, stagger: 0.025 }, 2.1);
  S.fromTo(bars[bars.length - 1], { opacity: 1 }, { opacity: 0.55, duration: 0.6, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 3.4);

  // Service record: the row slides in, the document's lines draw, the chevron nudges.
  const docl = $('[data-docl]');
  g.set(docl, { strokeDasharray: 1 });
  S.fromTo($('[data-recrow]'), { x: -16, opacity: 0 }, { x: 0, opacity: 1, duration: 0.5 }, 2.6);
  S.fromTo(docl, { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 0.6 }, 2.9);
  S.fromTo($('[data-chev]'), { x: 0 }, { x: 5, duration: 0.25, yoyo: true, repeat: 1, ease: 'sine.inOut' }, 3.5);

  /* ---------- 6 s: the evidence pack checks off ---------- */
  const chips = $$('[data-chip]');
  S.fromTo(chips.map((c) => c.querySelector('svg')), { scale: 0, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.3, stagger: 0.08, ease: 'back.out(2)' }, 6.0);
  S.fromTo(chips.map((c) => c.querySelector('.dd-chipglow')), { opacity: 0 }, { opacity: 1, duration: 0.2, yoyo: true, repeat: 1, stagger: 0.08 }, 6.05);

  /* ---------- 8 s: routed, owner confirmed, next action resolved ---------- */
  S.fromTo($('[data-rpend]'), { opacity: 1 }, { opacity: 0, duration: 0.4 }, 8.0);
  S.fromTo($('[data-rtick]'), { scale: 0.4 }, { scale: 1, duration: 0.4, ease: 'back.out(2)' }, 8.1);
  S.fromTo($('[data-rripple]'), { scale: 0.4, opacity: 0.8 }, { scale: 2.6, opacity: 0, duration: 0.9 }, 8.1);
  const menu = $('[data-menu]');
  S.fromTo(menu, { opacity: 0, scaleY: 0.9 }, { opacity: 1, scaleY: 1, duration: 0.25 }, 8.7);
  S.fromTo($('[data-menuhl]'), { '--hl': 0 }, { '--hl': 1, duration: 0.2 }, 9.1);
  S.to(menu, { opacity: 0, scaleY: 0.95, duration: 0.25 }, 9.7);
  const skel = $('[data-skel]');
  S.fromTo($('[data-skelshim]'), { x: -60, opacity: 1 }, { x: 320, duration: 0.9, repeat: 1, ease: 'power1.inOut' }, 9.6);
  S.fromTo(skel, { opacity: 1 }, { opacity: 0, duration: 0.35 }, 10.6);
  S.fromTo($('[data-ntick]'), { scale: 0 }, { scale: 1, duration: 0.35, ease: 'back.out(2)' }, 10.7);
  counter(11.0, 0.8, 27, 31, (n) => (atime.textContent = `Today, 14:${Math.round(n)}`));
  S.fromTo($$('[data-rowbar]'), { scaleX: 0 }, { scaleX: 1, duration: 0.6, stagger: 0.15 }, 11.2);

  /* ---------- 12 s: the decision is recorded ---------- */
  const btn = $('[data-btn]'), cur = $('[data-cursor]');
  let bx = btn.offsetWidth / 2, by = btn.offsetHeight / 2;
  for (let e: HTMLElement | null = btn; e && e !== dd; e = e.offsetParent as HTMLElement | null) {
    bx += e.offsetLeft;
    by += e.offsetTop;
  }
  S.fromTo(cur, { x: 1000, y: 830, opacity: 0 }, { opacity: 1, duration: 0.3 }, 12.0);
  S.to(cur, { x: bx + 30, y: by + 4, duration: 1, ease: 'power2.inOut' }, 12.0);
  S.fromTo(btn, { scale: 1 }, { scale: 0.98, duration: 0.12, yoyo: true, repeat: 1, ease: 'power1.inOut' }, 13.05);
  S.fromTo($('[data-btnb]'), { opacity: 1 }, { opacity: 0, duration: 0.35 }, 13.3);
  S.fromTo($('[data-audit]'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.4 }, 13.6);
  S.to(cur, { opacity: 0, duration: 0.4 }, 14.6);
  // The list follows: the exception resolves and the count drops.
  S.fromTo($('[data-ldot-o]'), { opacity: 1 }, { opacity: 0, duration: 0.4 }, 13.8);
  S.fromTo($('[data-ldot-g]'), { opacity: 0 }, { opacity: 1, duration: 0.4 }, 13.8);
  S.fromTo($('[data-resolved]'), { opacity: 0, y: 4 }, { opacity: 1, y: 0, duration: 0.4 }, 13.9);
  S.fromTo($('[data-c24]'), { opacity: 1 }, { opacity: 0, y: -6, duration: 0.35 }, 13.9);
  S.fromTo($('[data-c23]'), { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: 0.35 }, 13.95);

  /* ---------- 16 s: hold, then a soft fade before the loop restarts ---------- */
  S.to(fadeSet, { opacity: 0, duration: 0.7, ease: 'power1.in' }, 17.3);
  S.set({}, {}, 18);

  reset();
  return {
    play(restart: boolean) {
      if (restart) {
        reset();
        S.restart();
      } else S.play();
      A.play();
    },
    pause() {
      S.pause();
      A.pause();
    },
  };
}
