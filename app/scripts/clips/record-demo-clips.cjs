/*
 * Record the looping preview clips shown on product pages, from the site's own interactive demos.
 *
 * For each demo: load it at 1200x750, let its entrance animations finish and reveal everything once,
 * then record a slow scroll down and back up (holds at both ends), so the last frame meets the first.
 * Frames come from Chrome's screencast (JPEG q90) and are laid on a fixed 30 fps timeline, then
 * encoded with ffmpeg to H.264 MP4 and VP9 WebM (no audio track) plus a WebP poster.
 * Heavy pages repaint too slowly for a smooth screencast (under 24 frames a second). For
 * those the scroll is stepped instead: each of the 300 frames is set and screenshotted in turn, with
 * the page's CSS animations slowed by the same factor so they still run at their normal speed.
 *
 * Needs: a built site served at BASE (default http://localhost:4400), Chrome, ffmpeg on PATH and
 * playwright-core (NODE_PATH may point at any folder that has it).
 *   node scripts/clips/record-demo-clips.cjs [demo ...]
 * Writes public/media/clips/<demo>.{mp4,webm} and <demo>-poster.webp.
 */
const { chromium } = require('playwright-core');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:4400';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const OUT = path.resolve(__dirname, '../../public/media/clips');
const W = 1200, H = 750, FPS = 30;

// How far each loop scrolls, in viewport heights. The Traffic Analytics dashboard stays near its
// camera wall, whose twelve moving feeds are costly to encode, so it gets a smaller, lighter file.
const DEMOS = {
  'access-genie-retail': 1.4, 'ai-copwriter': 1.4, bluflow: 1.4, 'blura-saga': 1.4, bluvaani: 1.4,
  garuda: 1.4, 'geo-intelligence': 1.4, 'memo-generator': 1.4, smartcop: 1.4,
  'traffic-analytics': 0.55, 'women-safety-portal': 1.4,
};
const LIGHT = { 'traffic-analytics': { w: 960, h: 600, x264: '33', vp9: '47' } };
// Timeline (ms): hold at the top, ease down, hold, ease back up.
const HOLD_TOP = 1600, DOWN = 3400, HOLD_BOTTOM = 1600, UP = 3400;
const TOTAL = HOLD_TOP + DOWN + HOLD_BOTTOM + UP;
const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;

const scrollAt = (dist, t) => {
  if (t < HOLD_TOP) return 0;
  if (t < HOLD_TOP + DOWN) return dist * ease((t - HOLD_TOP) / DOWN);
  if (t < HOLD_TOP + DOWN + HOLD_BOTTOM) return dist;
  if (t < TOTAL) return dist * (1 - ease((t - HOLD_TOP - DOWN - HOLD_BOTTOM) / UP));
  return 0;
};

async function open(browser, slug) {
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  await page.goto(`${BASE}/demos/${slug}/`, { waitUntil: 'networkidle' });
  await page.waitForTimeout(2500);
  const dist = Math.round(H * DEMOS[slug]);
  // Warm-up: reveal everything along the path once, then come back and let it settle.
  // The demos set scroll-behavior: smooth; every scroll here must be instant.
  for (let y = 0; y <= dist + H; y += 120) { await page.evaluate((v) => window.scrollTo({ top: v, behavior: 'instant' }), y); await page.waitForTimeout(40); }
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(1800);
  return { ctx, page, dist };
}

/** Stepped capture for heavy pages: returns frames already on the 30 fps timeline. */
async function recordStepped(browser, slug) {
  const { ctx, page, dist } = await open(browser, slug);
  const cdp = await ctx.newCDPSession(page);
  const n = Math.round((TOTAL / 1000) * FPS);
  // Time one step to find how much slower than real time the capture runs.
  const t0 = Date.now();
  await page.screenshot({ type: 'jpeg', quality: 90 });
  const stepMs = Math.max(1000 / FPS, Date.now() - t0);
  await cdp.send('Animation.enable');
  await cdp.send('Animation.setPlaybackRate', { playbackRate: 1000 / FPS / stepMs });
  const frames = [];
  for (let i = 0; i < n; i++) {
    await page.evaluate((y) => window.scrollTo({ top: y, behavior: 'instant' }), Math.round(scrollAt(dist, (i * 1000) / FPS)));
    const buf = await page.screenshot({ type: 'jpeg', quality: 90 });
    frames.push({ t: (i * 1000) / FPS, data: buf.toString('base64') });
  }
  await ctx.close();
  return frames;
}

async function record(browser, slug) {
  const { ctx, page, dist } = await open(browser, slug);
  const cdp = await ctx.newCDPSession(page);
  const frames = [];
  cdp.on('Page.screencastFrame', async (f) => {
    frames.push({ t: f.metadata.timestamp * 1000, data: f.data });
    cdp.send('Page.screencastFrameAck', { sessionId: f.sessionId }).catch(() => {});
  });
  await cdp.send('Page.startScreencast', { format: 'jpeg', quality: 90, maxWidth: W, maxHeight: H, everyNthFrame: 1 });
  // Drive the scroll from inside the page on requestAnimationFrame, so it is smooth.
  await page.evaluate(({ dist, HOLD_TOP, DOWN, HOLD_BOTTOM, UP }) => new Promise((done) => {
    const ease = (t) => 0.5 - Math.cos(Math.PI * t) / 2;
    const t0 = performance.now();
    const step = (now) => {
      const t = now - t0;
      let y = 0;
      if (t < HOLD_TOP) y = 0;
      else if (t < HOLD_TOP + DOWN) y = dist * ease((t - HOLD_TOP) / DOWN);
      else if (t < HOLD_TOP + DOWN + HOLD_BOTTOM) y = dist;
      else if (t < HOLD_TOP + DOWN + HOLD_BOTTOM + UP) y = dist * (1 - ease((t - HOLD_TOP - DOWN - HOLD_BOTTOM) / UP));
      else { window.scrollTo({ top: 0, behavior: 'instant' }); return setTimeout(done, 120); }
      window.scrollTo({ top: Math.round(y), behavior: 'instant' });
      requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { dist, HOLD_TOP, DOWN, HOLD_BOTTOM, UP });
  await cdp.send('Page.stopScreencast');
  await ctx.close();
  return frames;
}

function encode(slug, frames) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), `clip-${slug}-`));
  // Constant 30 fps: for each tick, the latest frame captured at or before it.
  const t0 = frames[0].t, n = Math.round((TOTAL / 1000) * FPS);
  let j = 0;
  for (let i = 0; i < n; i++) {
    const at = t0 + (i * 1000) / FPS;
    while (j + 1 < frames.length && frames[j + 1].t <= at) j++;
    fs.writeFileSync(path.join(tmp, `f${String(i).padStart(4, '0')}.jpg`), Buffer.from(frames[j].data, 'base64'));
  }
  const input = ['-y', '-hide_banner', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(tmp, 'f%04d.jpg')];
  const o = LIGHT[slug] ?? { w: W, h: H, x264: '27', vp9: '40' };
  // Screenshots are full-range JPEG; convert to the standard (TV) range so every decoder agrees.
  const vf = ['-vf', `scale=${o.w}:${o.h}:flags=lanczos:in_range=pc:out_range=tv,format=yuv420p`, '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709'];
  fs.mkdirSync(OUT, { recursive: true });
  execFileSync('ffmpeg', [...input, ...vf, '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', o.x264, '-profile:v', 'high', '-movflags', '+faststart', path.join(OUT, `${slug}.mp4`)]);
  execFileSync('ffmpeg', [...input, ...vf, '-an', '-c:v', 'libvpx-vp9', '-b:v', '0', '-crf', o.vp9, '-row-mt', '1', '-deadline', 'good', '-cpu-used', '2', path.join(OUT, `${slug}.webm`)]);
  execFileSync('ffmpeg', ['-y', '-hide_banner', '-loglevel', 'error', '-i', path.join(tmp, 'f0000.jpg'), '-vf', `scale=${o.w}:${o.h}:flags=lanczos`, '-c:v', 'libwebp', '-quality', '80', path.join(OUT, `${slug}-poster.webp`)]);
  fs.rmSync(tmp, { recursive: true, force: true });
  const kb = (f) => Math.round(fs.statSync(path.join(OUT, f)).size / 1024);
  return `${slug}: ${frames.length} captured → ${n} frames, mp4 ${kb(`${slug}.mp4`)} KB, webm ${kb(`${slug}.webm`)} KB, poster ${kb(`${slug}-poster.webp`)} KB`;
}

(async () => {
  const want = process.argv.slice(2);
  const browser = await chromium.launch({ executablePath: CHROME });
  for (const slug of want.length ? want : Object.keys(DEMOS)) {
    let frames = await record(browser, slug);
    let how = 'screencast';
    if (frames.length < (TOTAL / 1000) * 24) {
      frames = await recordStepped(browser, slug);
      how = 'stepped';
    }
    console.log(encode(slug, frames) + ` (${how})`);
  }
  await browser.close();
})();
