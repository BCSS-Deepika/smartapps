/*
 * Capture the thumbnails on the demos page (src/pages/demos.astro): each demo's opening screen at
 * 1280x800, without the shared SMARTAPPS top bar, once its entrance animations have finished.
 *
 * Needs: a built site at BASE (default http://localhost:4400), Chrome, ffmpeg and playwright-core
 * (NODE_PATH may point at any folder that has it).
 *   node scripts/clips/capture-demo-thumbs.cjs [demo ...]
 * Writes public/images/demos/<demo>-960.webp and -640.webp.
 */
const { chromium } = require('playwright-core');
const { execFileSync } = require('child_process');
const fs = require('fs');
const os = require('os');
const path = require('path');

const BASE = process.env.BASE || 'http://localhost:4400';
const CHROME = process.env.CHROME || 'C:/Program Files/Google/Chrome/Application/chrome.exe';
const ROOT = path.resolve(__dirname, '../../public');
const OUT = path.join(ROOT, 'images/demos');
// Seconds to wait where the opening animation needs longer to fill the screen.
const WAIT = { 'ai-copwriter': 14, 'memo-generator': 9, 'women-safety-portal': 9 };

(async () => {
  const slugs = process.argv.slice(2).length ? process.argv.slice(2)
    : fs.readdirSync(path.join(ROOT, 'demos')).filter((d) => fs.existsSync(path.join(ROOT, 'demos', d, 'index.html')));
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'thumbs-'));
  const browser = await chromium.launch({ executablePath: CHROME });
  const work = async () => {
    for (let slug; (slug = slugs.shift());) {
      const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
      await page.goto(`${BASE}/demos/${slug}/`, { waitUntil: 'load' });
      await page.addStyleTag({ content: '#sa-shell{display:none!important}' });
      await page.waitForTimeout((WAIT[slug] || 6) * 1000);
      const png = path.join(tmp, `${slug}.png`);
      await page.screenshot({ path: png });
      await page.close();
      for (const w of [960, 640]) {
        execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', png, '-vf', `scale=${w}:-2:flags=lanczos`, '-c:v', 'libwebp', '-quality', '80', path.join(OUT, `${slug}-${w}.webp`)]);
      }
      console.log(slug);
    }
  };
  await Promise.all([work(), work(), work()]);
  await browser.close();
  fs.rmSync(tmp, { recursive: true, force: true });
})();
