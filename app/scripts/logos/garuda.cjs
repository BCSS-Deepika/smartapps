// Builds the GARUDA logo files from the GARUDA Ecosystem artwork (1672x941, drawn on navy).
// The artwork is kept losslessly beside this script. Run from app/:
//   node scripts/logos/garuda.cjs scripts/logos/garuda-artwork.webp public/logos
//   garuda.webp           the lockup (wings, eagle, globe, wordmark), its navy fading to transparent at
//                         the edges so it sits on any dark surface without a box; the icon row is left out
//   garuda-ecosystem.webp the full artwork, for the GARUDA page
const fs = require('fs');
const s = require('sharp');
const [src, outDir] = process.argv.slice(2);

(async () => {
  // The lockup, down to just below the ECOSYSTEM rule (the icon row starts at about y = 685).
  const box = { left: 40, top: 30, width: 1592, height: 650 };
  const W = 1000, H = Math.round((box.height * W) / box.width);
  const rgb = await s(src).extract(box).resize(W, H).raw().toBuffer();

  // Fade widths per edge: wide at the sides and over the glowing globe, thin under the wordmark.
  const left = W * 0.1, right = W * 0.1, top = H * 0.22, bottom = H * 0.04;
  const ease = (t) => (t >= 1 ? 1 : t <= 0 ? 0 : t * t * (3 - 2 * t));
  const rgba = Buffer.alloc(W * H * 4);
  for (let y = 0; y < H; y++) {
    const ay = ease(y / top) * ease((H - 1 - y) / bottom);
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      rgba[i * 4] = rgb[i * 3];
      rgba[i * 4 + 1] = rgb[i * 3 + 1];
      rgba[i * 4 + 2] = rgb[i * 3 + 2];
      rgba[i * 4 + 3] = Math.round(255 * ay * ease(x / left) * ease((W - 1 - x) / right));
    }
  }
  await s(rgba, { raw: { width: W, height: H, channels: 4 } })
    .webp({ quality: 88, alphaQuality: 90 })
    .toFile(`${outDir}/garuda.webp`);

  await s(src).resize(1600).webp({ quality: 86 }).toFile(`${outDir}/garuda-ecosystem.webp`);

  for (const f of ['garuda.webp', 'garuda-ecosystem.webp']) {
    const m = await s(`${outDir}/${f}`).metadata();
    console.log(f, m.width, m.height, m.hasAlpha ? 'alpha' : '', Math.round(fs.statSync(`${outDir}/${f}`).size / 1024) + ' KB');
  }
})();
