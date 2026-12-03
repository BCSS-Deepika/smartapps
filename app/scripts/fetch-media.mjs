// Fetches licensed sample media for the homepage illustrations from the Pexels and Pixabay APIs.
// Only those two sources: both licenses allow free commercial use without attribution, and every
// asset's photographer, page and license is still recorded.
//
// Run from app/, with PEXELS_API_KEY and PIXABAY_API_KEY in the environment, or in app/.env (git-ignored)
// and passed with --env-file=.env:
//   node scripts/fetch-media.mjs shortlist
//     Searches every slot's terms, keeps landscape results at least 1280px wide (videos also 10s or
//     shorter), and saves preview thumbnails and shortlist.json to .media-cache/ (not committed), plus a
//     contact sheet per slot, for a person to check against the selection rules.
//   node scripts/fetch-media.mjs build
//     Reads .media-cache/selection.json ({ "<slot>": ["<candidate id>", ...] }), downloads the chosen
//     originals, and writes public/media/: photos as WebP (1200px wide max, quality 75); videos as a
//     6-second, muted H.264 MP4 and WebM at 960px wide, plus a WebP poster. Then writes
//     public/media/media-manifest.json and public/media/CREDITS.md.
//   Videos need ffmpeg: on PATH, or its path in FFMPEG.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import sharp from 'sharp';

const CACHE = '.media-cache';
const OUT = 'public/media';
const MIN_W = 1280;
const MAX_CLIP = 10;

/** Each slot: what it shows, the terms from the brief, and whether it wants video. */
const SLOTS = {
  'hero-feed': { kind: 'video', terms: ['traffic cctv intersection', 'city road aerial', 'highway traffic night'] },
  'ag-feed': { kind: 'video', terms: ['retail store aisle', 'warehouse', 'parking lot surveillance'] },
  'saga-posts': { kind: 'photo', terms: ['social media feed phone', 'data analytics screen', 'newsroom'] },
  // The edu terms after the brief's three find screens and empty rooms rather than faces and children.
  'edu-campus': { kind: 'photo', terms: ['students classroom laptop', 'university campus walkway', 'teacher digital board', 'online class laptop screen', 'empty lecture hall', 'school timetable planner'] },
  'garuda-ops': { kind: 'photo', terms: ['control room monitors', 'police patrol vehicle'] },
  'ops-cams': { kind: 'video', terms: ['traffic cctv intersection', 'warehouse', 'city road aerial'] },
};

const LICENSES = {
  pexels: { name: 'Pexels License', url: 'https://www.pexels.com/license/' },
  pixabay: { name: 'Pixabay Content License', url: 'https://pixabay.com/service/license-summary/' },
};

const need = (k) => {
  if (!process.env[k]) throw new Error(`${k} is not set`);
  return process.env[k];
};
const getJson = async (url, headers = {}) => {
  const r = await fetch(url, { headers });
  if (!r.ok) throw new Error(`${r.status} ${url.replace(/key=[^&]+/, 'key=…')}`);
  return r.json();
};
const download = async (url, file) => {
  if (fs.existsSync(file)) return file;
  const r = await fetch(url);
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, Buffer.from(await r.arrayBuffer()));
  return file;
};

// ---------- search: one normalised shape for both sources ----------
async function pexels(term, kind) {
  const key = need('PEXELS_API_KEY');
  const q = encodeURIComponent(term);
  if (kind === 'photo') {
    const j = await getJson(`https://api.pexels.com/v1/search?query=${q}&orientation=landscape&per_page=12`, { Authorization: key });
    return j.photos.map((p) => ({
      id: `pexels-${p.id}`, source: 'pexels', kind, term, width: p.width, height: p.height,
      thumb: p.src.medium, original: p.src.large2x, page: p.url, author: p.photographer, alt: p.alt || '',
    }));
  }
  const j = await getJson(`https://api.pexels.com/videos/search?query=${q}&orientation=landscape&per_page=12`, { Authorization: key });
  return j.videos.map((v) => {
    const file = v.video_files.filter((f) => f.file_type === 'video/mp4' && f.width >= MIN_W).sort((a, b) => a.width - b.width)[0];
    return {
      id: `pexels-v${v.id}`, source: 'pexels', kind, term, width: file?.width ?? v.width, height: file?.height ?? v.height,
      duration: v.duration, thumb: v.image, original: file?.link, page: v.url, author: v.user?.name ?? '', alt: '',
    };
  });
}
async function pixabay(term, kind) {
  const key = need('PIXABAY_API_KEY');
  const q = encodeURIComponent(term);
  if (kind === 'photo') {
    const j = await getJson(`https://pixabay.com/api/?key=${key}&q=${q}&image_type=photo&orientation=horizontal&min_width=${MIN_W}&safesearch=true&per_page=12`);
    return j.hits.map((h) => ({
      id: `pixabay-${h.id}`, source: 'pixabay', kind, term, width: h.imageWidth, height: h.imageHeight,
      thumb: h.webformatURL, original: h.largeImageURL, page: h.pageURL, author: h.user, alt: h.tags,
    }));
  }
  const j = await getJson(`https://pixabay.com/api/videos/?key=${key}&q=${q}&min_width=${MIN_W}&safesearch=true&per_page=12`);
  return j.hits.map((h) => {
    const file = h.videos.medium?.width >= MIN_W ? h.videos.medium : h.videos.large;
    return {
      id: `pixabay-v${h.id}`, source: 'pixabay', kind, term, width: file?.width, height: file?.height, duration: h.duration,
      thumb: file?.thumbnail || h.videos.tiny?.thumbnail, original: file?.url, page: h.pageURL, author: h.user, alt: h.tags,
    };
  });
}

// Automatic filters; faces, plates, insignia, watermarks and buildings are checked by eye on the sheet.
const BLOCK = /\b(police badge|insignia|army|military|soldier|logo|brand|watermark|child|kid|baby|building|architecture|skyscraper|apartment)\b/i;
const keep = (c) =>
  c.original && c.width >= MIN_W && c.width > c.height && !BLOCK.test(c.alt) && (c.kind === 'photo' || c.duration <= MAX_CLIP);

async function shortlist() {
  // Searches only the sources whose key is set.
  const sources = [process.env.PEXELS_API_KEY && pexels, process.env.PIXABAY_API_KEY && pixabay].filter(Boolean);
  if (!sources.length) throw new Error('set PEXELS_API_KEY or PIXABAY_API_KEY');
  console.log('searching', sources.map((f) => f.name).join(' and '));
  const all = {};
  for (const [slot, { kind, terms }] of Object.entries(SLOTS)) {
    const found = [];
    for (const term of terms) {
      for (const search of sources) {
        try {
          found.push(...(await search(term, kind)));
        } catch (e) {
          console.warn(`  ${slot} · ${search.name} "${term}": ${e.message}`);
        }
      }
    }
    const seen = new Set();
    all[slot] = found.filter((c) => keep(c) && !seen.has(c.id) && seen.add(c.id)).slice(0, 24);
    for (const c of all[slot]) c.thumbFile = await download(c.thumb, `${CACHE}/thumbs/${c.id}.jpg`).catch(() => null);
    await sheet(slot, all[slot].filter((c) => c.thumbFile));
    console.log(`${slot}: ${all[slot].length} candidates`);
  }
  fs.writeFileSync(`${CACHE}/shortlist.json`, JSON.stringify(all, null, 2));
  console.log(`wrote ${CACHE}/shortlist.json and ${CACHE}/sheet-<slot>.png`);
}

// A contact sheet per slot: each thumbnail captioned with its id, source and (for video) length.
async function sheet(slot, list) {
  if (!list.length) return;
  const W = 320, H = 180, cols = 4;
  const comps = [];
  for (const [i, c] of list.entries()) {
    const x = (i % cols) * W, y = Math.floor(i / cols) * (H + 26);
    comps.push({ input: await sharp(c.thumbFile).resize(W, H, { fit: 'cover' }).toBuffer(), left: x, top: y });
    const label = `${c.id}${c.duration ? ` · ${c.duration}s` : ''} · ${c.width}w`;
    comps.push({ input: Buffer.from(`<svg width="${W}" height="26"><text x="6" y="18" font-family="monospace" font-size="13" fill="#fff">${label}</text></svg>`), left: x, top: y + H });
  }
  const rows = Math.ceil(list.length / cols);
  await sharp({ create: { width: W * cols, height: rows * (H + 26), channels: 3, background: '#101d2c' } })
    .composite(comps).png().toFile(`${CACHE}/sheet-${slot}.png`);
}

// ---------- build: the chosen assets, optimised, with the manifest and credits ----------
const ffmpeg = (args) => execFileSync(process.env.FFMPEG || 'ffmpeg', ['-y', '-loglevel', 'error', ...args]);

async function build() {
  const list = JSON.parse(fs.readFileSync(`${CACHE}/shortlist.json`, 'utf8'));
  const chosen = JSON.parse(fs.readFileSync(`${CACHE}/selection.json`, 'utf8'));
  fs.mkdirSync(OUT, { recursive: true });
  const manifest = [];
  for (const [slot, ids] of Object.entries(chosen)) {
    for (const [n, id] of ids.entries()) {
      const c = list[slot]?.find((x) => x.id === id);
      if (!c) throw new Error(`${slot}: ${id} is not in the shortlist`);
      const base = `${slot}-${n + 1}`;
      const raw = await download(c.original, `${CACHE}/originals/${id}${c.kind === 'video' ? '.mp4' : '.jpg'}`);
      const entry = { slot, file: base, kind: c.kind, source: c.source, id: c.id, author: c.author, page: c.page, license: LICENSES[c.source] };
      if (c.kind === 'photo') {
        const info = await sharp(raw).rotate().resize({ width: 1200, withoutEnlargement: true }).webp({ quality: 75 }).toFile(`${OUT}/${base}.webp`);
        Object.assign(entry, { webp: `/media/${base}.webp`, width: info.width, height: info.height });
      } else {
        // 6 seconds from the start, no audio, 960px wide, sized for a small feed tile.
        const common = ['-ss', '0', '-t', '6', '-i', raw, '-an', '-vf', 'scale=960:-2,fps=24'];
        ffmpeg([...common, '-c:v', 'libx264', '-profile:v', 'main', '-pix_fmt', 'yuv420p', '-crf', '28', '-movflags', '+faststart', `${OUT}/${base}.mp4`]);
        ffmpeg([...common, '-c:v', 'libvpx-vp9', '-crf', '40', '-b:v', '0', `${OUT}/${base}.webm`]);
        ffmpeg(['-i', `${OUT}/${base}.mp4`, '-frames:v', '1', `${CACHE}/${base}-poster.png`]);
        const info = await sharp(`${CACHE}/${base}-poster.png`).webp({ quality: 70 }).toFile(`${OUT}/${base}-poster.webp`);
        Object.assign(entry, { mp4: `/media/${base}.mp4`, webm: `/media/${base}.webm`, poster: `/media/${base}-poster.webp`, width: info.width, height: info.height });
        for (const f of [`${base}.mp4`, `${base}.webm`]) {
          const kb = Math.round(fs.statSync(`${OUT}/${f}`).size / 1024);
          if (kb > 1536) console.warn(`  ${f} is ${kb} KB, over the 1.5 MB budget`);
        }
      }
      manifest.push(entry);
      console.log(`${base}: ${c.source} ${c.id} by ${c.author}`);
    }
  }
  fs.writeFileSync(`${OUT}/media-manifest.json`, JSON.stringify(manifest, null, 2) + '\n');
  const rows = manifest.map((m) => `| \`${m.file}\` | ${m.slot} | ${m.kind} | ${m.author} | ${m.page} | [${m.license.name}](${m.license.url}) |`);
  fs.writeFileSync(
    `${OUT}/CREDITS.md`,
    `# Sample imagery on the homepage\n\nSample photos and video loops shown inside the homepage illustrations as feed content. All come from\nPexels or Pixabay under their licenses (free commercial use, no attribution required); credit is\nrecorded anyway. Built by \`scripts/fetch-media.mjs\`.\n\n| File | Slot | Kind | Author | Source | License |\n| --- | --- | --- | --- | --- | --- |\n${rows.join('\n')}\n`,
  );
  const total = fs.readdirSync(OUT).reduce((s, f) => s + fs.statSync(`${OUT}/${f}`).size, 0);
  console.log(`wrote ${manifest.length} assets, ${(total / 1048576).toFixed(2)} MB in ${OUT}`);
}

const mode = process.argv[2];
fs.mkdirSync(CACHE, { recursive: true });
if (mode === 'shortlist') await shortlist();
else if (mode === 'build') await build();
else console.log('usage: node scripts/fetch-media.mjs shortlist | build');
