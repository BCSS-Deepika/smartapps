/*
 * Record the short clips on the homepage platform cards (components/home/PlatformCards.astro).
 *
 * A card is only about 260-560px wide, so each clip frames the working part of a real demo rather than
 * the whole page: the page runs at 1280x800 and a "camera" (a transform on <body>) zooms to it.
 *   access-genie  Traffic Analytics demo: camera wall, then a click opens one camera's live detections
 *   blura-saga    Blura SAGA demo: the workspace moving through its four verticals
 *   garuda        SmartCOP demo (a GARUDA product): the beat map, a 112 incident, the nearest unit
 *   edugenie      no demo exists yet, so this one is built from the four workspace screenshots;
 *                 replace it with a screen recording of the live product when there is one
 * Each take runs 0.6 s long; the end crossfades into the start, so the loop has no jump.
 * The poster is the frame that explains the product best (`poster`, in seconds), as idle cards show it.
 *
 * Needs: a built site at BASE (default http://localhost:4400), Chrome, ffmpeg and playwright-core
 * (NODE_PATH may point at any folder that has it).
 *   node scripts/clips/record-card-clips.cjs [slug ...]
 * Writes public/media/clips/<slug>-card.{mp4,webm}, <slug>-card-poster.webp (960w) and -poster-640.webp.
 */
const { chromium } = require('playwright-core');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:4400';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve(__dirname, '../../public/media/clips');
const VW = 1280, VH = 800, W = 960, H = 600, FPS = 30, FADE = 0.6;

/* Runs in the page: the camera, a visible cursor, and no page chrome. */
const setup = () => {
  const css = document.createElement('style');
  css.textContent = `html{scroll-behavior:auto!important;overflow:hidden!important}
    body{transform-origin:0 0!important}
    #__cur{position:fixed;left:0;top:0;z-index:2147483647;width:44px;height:44px;margin:-6px 0 0 -8px;pointer-events:none;opacity:0;filter:drop-shadow(0 3px 5px rgba(0,0,0,.5))}
    #__clk{position:fixed;z-index:2147483646;width:70px;height:70px;margin:-35px 0 0 -35px;border:4px solid #5aa9e6;border-radius:50%;pointer-events:none;opacity:0}`;
  document.head.append(css);
  document.documentElement.insertAdjacentHTML('beforeend', '<svg id="__cur" viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.5 19z" fill="#fff" stroke="#0b1424" stroke-width="1.5" stroke-linejoin="round"/></svg><i id="__clk"></i>');
  const cur = document.getElementById('__cur'), clk = document.getElementById('__clk');
  addEventListener('mousemove', (e) => { cur.style.opacity = 1; cur.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; }, true);
  addEventListener('mousedown', (e) => {
    clk.style.left = `${e.clientX}px`; clk.style.top = `${e.clientY}px`;
    clk.animate([{ transform: 'scale(.3)', opacity: 1 }, { transform: 'scale(1.3)', opacity: 0 }], { duration: 550, easing: 'ease-out' });
  }, true);
  const m = () => new DOMMatrix(getComputedStyle(document.body).transform);
  /* An element's box in unzoomed page coordinates. */
  window.__box = (el) => {
    const t = m(), r = el.getBoundingClientRect();
    return { x: (r.left - t.e) / t.a, y: (r.top - t.f) / t.a, w: r.width / t.a, h: r.height / t.a };
  };
  /* Frame a 16:10 region starting at x,y and w wide. */
  window.__cam = (x, y, w, ms = 0) => {
    const s = innerWidth / w;
    const to = `matrix(${s},0,0,${s},${-x * s},${-y * s})`;
    const from = getComputedStyle(document.body).transform;
    document.body.style.transform = to;
    if (ms) document.body.animate([{ transform: from }, { transform: to }], { duration: ms, easing: 'cubic-bezier(.45,0,.25,1)' });
  };
  window.__hideCursor = () => { cur.style.opacity = 0; };
};

const glide = async (page, x, y, ms) => {
  const from = page.__at || [VW * 0.7, VH * 0.85];
  const t0 = Date.now();
  for (let p = 0; p < 1; ) {
    p = Math.min(1, (Date.now() - t0) / ms);
    const e = p * p * (3 - 2 * p);
    await page.mouse.move(from[0] + (x - from[0]) * e, from[1] + (y - from[1]) * e);
    await page.waitForTimeout(12);
  }
  page.__at = [x, y];
};
const until = (page, t0, s) => page.waitForTimeout(Math.max(0, s * 1000 - (Date.now() - t0)));

const CLIPS = {
  'access-genie': {
    dur: 9, poster: 0, crf: 30, vp9: 43, url: '/demos/traffic-analytics/',
    async prep(page) {
      await page.evaluate(() => {
        const tile = [...document.querySelectorAll('*')].find((e) => !e.children.length && /CAM-05/.test(e.textContent));
        const wall = [...document.querySelectorAll('h3')].find((e) => /Camera Wall/.test(e.textContent)).closest('div:has(video),section');
        const b = __box(wall);
        window.__target = tile;
        __cam(b.x, b.y, b.w);
      });
      await page.waitForTimeout(4000);
    },
    async play(page, t0) {
      const at = await page.evaluate(() => { const r = __target.getBoundingClientRect(); return [r.left + 90, r.top - 90]; });
      await until(page, t0, 1.2);
      await glide(page, at[0], at[1], 1300);
      await until(page, t0, 3);
      await page.mouse.click(at[0], at[1]);
      await page.evaluate(() => {
        const h = [...document.querySelectorAll('h3')].find((e) => /Live Feed/.test(e.textContent));
        let c = h; while (c && !c.querySelector('video,canvas')) c = c.parentElement;
        const v = c.querySelector('video,canvas').getBoundingClientRect(), t = new DOMMatrix(getComputedStyle(document.body).transform);
        scrollTo(0, 0);
        const b = { x: (v.left - t.e) / t.a, y: (v.top - t.f) / t.a, w: v.width / t.a, h: v.height / t.a };
        const w = Math.min(b.w, b.h * 1.6);
        __cam(b.x + (b.w - w) / 2, b.y, w);
        __cam(b.x + (b.w - w * 0.85) / 2, b.y + b.h * 0.14, w * 0.85, 5500);
        __hideCursor();
      });
    },
  },
  'blura-saga': {
    dur: 12, poster: 6, crf: 24, vp9: 36, url: '/demos/blura-saga/',
    async prep(page) {
      await page.evaluate(() => {
        const b = __box(document.querySelector('.win-main'));
        window.__b = b;
        __cam(b.x, b.y, b.w);
      });
      await page.waitForTimeout(2500);
    },
    async play(page, t0) {
      await until(page, t0, 3.5);
      await page.evaluate(() => { const b = __b; __cam(b.x + b.w * 0.225, b.y + b.h * 0.985 - b.w * 0.76 / 1.6, b.w * 0.76, 1600); });
      await until(page, t0, 9.5);
      await page.evaluate(() => { const b = __b; __cam(b.x, b.y, b.w, 1600); });
    },
  },
  garuda: {
    dur: 11, poster: 7, crf: 24, vp9: 35, url: '/demos/smartcop/',
    async prep(page) {
      await page.evaluate(() => {
        const b = __box(document.querySelector('#patrol .map-frame'));
        window.__b = b;
        /* Wide first: the demo starts its loop only once the unit list has been on screen. */
        const p = __box(document.querySelector('#patrol .patrol'));
        __cam(p.x, p.y, p.w);
      });
      /* The map shows a 112 call about 10.4 s into its cycle; start 4 s before it. */
      await page.waitForFunction(() => document.querySelector('#incident').style.opacity === '1', null, { timeout: 30000 });
      await page.waitForFunction(() => document.querySelector('#incident').style.opacity === '0', null, { timeout: 30000 });
      await page.evaluate(() => __cam(__b.x, __b.y, __b.w));
      await page.waitForTimeout(2200 + 10400 - 4000);
    },
    async play(page, t0) {
      await until(page, t0, 4.2);
      await page.evaluate(() => {
        /* The incident on the left, the unit list (nearest unit "Responding") on the right. */
        const b = __b, l = __box(document.querySelector('#unitList')), w = l.x + l.w + 14 - (b.x + b.w * 0.6);
        __cam(b.x + b.w * 0.6, b.y + b.h * 0.12, w, 1500);
      });
      await until(page, t0, 9.7);
      await page.evaluate(() => { const b = __b; __cam(b.x, b.y, b.w, 1500); });
    },
  },
  edugenie: {
    dur: 12, poster: 1.4, crf: 28, vp9: 41,
    async prep(page) {
      const ws = ['education', 'healthcare', 'government', 'enterprise'];
      await page.setContent(`<style>body{margin:0;background:#111}img{position:absolute;left:0;top:0;width:1684px;transform-origin:25% 20%;visibility:hidden}img.on,img.was{visibility:visible}img.was{z-index:1}img.on{z-index:2}</style>${ws.map((w) => `<img src="${BASE}/images/products/edugenie-ws-${w}-1200.webp">`).join('')}`, { waitUntil: 'networkidle' });
      await page.evaluate(setup);
      await page.evaluate(() => {
        const im = [...document.images];
        window.__show = (i) => {
          im.forEach((e) => { e.classList.toggle('was', e.classList.contains('on')); e.classList.remove('on'); });
          im[i].classList.add('on');
          im[i].animate([{ opacity: 0 }, { opacity: 1 }], { duration: 600, easing: 'ease-in-out' });
          im[i].animate([{ transform: 'scale(1)' }, { transform: 'scale(1.04)' }], { duration: 3800, fill: 'forwards' });
        };
        __show(0);
      });
      await page.waitForTimeout(700);
    },
    async play(page, t0) {
      /* Click the shared record in each workspace (positions in the 1684px-wide screenshots). */
      const at = [[500, 165], [455, 220], [480, 235], [455, 360]];
      for (let i = 0; i < 4; i++) {
        await until(page, t0, i * 3 + 0.5);
        await glide(page, at[i][0], at[i][1], 900);
        await page.mouse.down();
        await page.mouse.up();
        await until(page, t0, i * 3 + 2.7);
        await page.evaluate((n) => __show(n), (i + 1) % 4);
      }
    },
  },
};

async function record(browser, slug) {
  const c = CLIPS[slug];
  const ctx = await browser.newContext({ viewport: { width: VW, height: VH }, deviceScaleFactor: W / VW });
  const page = await ctx.newPage();
  if (c.url) {
    await page.goto(BASE + c.url, { waitUntil: 'load' });
    await page.waitForTimeout(1500);
    await page.evaluate(setup);
  }
  await c.prep(page);
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 92, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  const t0 = Date.now();
  await c.play(page, t0);
  await until(page, t0, c.dur + FADE + 0.2);
  await cdp.send('Page.stopScreencast');
  await ctx.close();
  return frames;
}

function encode(slug, frames) {
  const { dur, poster, crf, vp9 } = CLIPS[slug];
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `card-${slug}-`));
  const n = Math.round((dur + FADE) * FPS), t0 = frames[0].t;
  for (let i = 0, j = 0; i < n; i++) {
    while (j + 1 < frames.length && frames[j + 1].t <= t0 + (i * 1000) / FPS) j++;
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(frames[j].data, 'base64'));
  }
  const ff = (...a) => execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', ...a]);
  const out = (s) => path.join(OUT, `${slug}-card${s}`);
  const master = path.join(tmp, 'm.mkv');
  /* The take from 0.6 s on, its end dissolving into the first 0.6 s: last frame = first frame. */
  ff('-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg'), '-filter_complex',
    `[0]scale=${W}:${H}:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p,split[a][b];[a]trim=${FADE}:${dur + FADE},setpts=PTS-STARTPTS,fps=${FPS}[x];[b]trim=0:${FADE},setpts=PTS-STARTPTS,fps=${FPS}[y];[x][y]xfade=transition=fade:duration=${FADE}:offset=${dur - FADE},format=yuv420p`,
    '-c:v', 'libx264', '-preset', 'ultrafast', '-qp', '8', master);
  const tag = ['-an', '-pix_fmt', 'yuv420p', '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  ff('-i', master, ...tag, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(crf), '-profile:v', 'high', '-movflags', '+faststart', out('.mp4'));
  ff('-i', master, ...tag, '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', String(vp9), '-row-mt', '1', '-deadline', 'good', '-cpu-used', '5', out('.webm'));
  for (const [w, s] of [[960, '-poster.webp'], [640, '-poster-640.webp']])
    ff('-ss', String(poster), '-i', master, '-frames:v', '1', '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '80', out(s));
  fs.rmSync(tmp, { recursive: true, force: true });
  const kb = (s) => Math.round(fs.statSync(out(s)).size / 1024);
  return `${slug}: ${(frames.length / (dur + FADE)).toFixed(0)} fps captured, ${dur}s, mp4 ${kb('.mp4')} KB, webm ${kb('.webm')} KB, posters ${kb('-poster.webp')}/${kb('-poster-640.webp')} KB`;
}

(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: CHROME });
  for (const slug of want.length ? want : Object.keys(CLIPS)) console.log(encode(slug, await record(browser, slug)));
  await browser.close();
})();
