// Builds the logo files drawn for the dark site. Run from app/:
//   node scripts/logos/on-dark.cjs
//   blue-cloud-header.webp   the white Blue Cloud logo (scripts/logos/blue-cloud-artwork.webp: the mark above
//                            the name and the tagline) laid out in a row for the header: the mark, then the
//                            name with the tagline beneath it
//   blue-cloud-white.webp    the same logo as drawn (mark, name, tagline stacked), trimmed, for the footer
//   blura-saga-on-dark.webp  the Blura SAGA logo with its navy (the SAGA wordmark and the microphone
//                            handle) turned near-white, so it reads on the dark surface
const fs = require('fs');
const s = require('sharp');
const out = 'public/logos';

(async () => {
  // Header lockup. The bands of the source (1948x600): the mark, the name, the tagline.
  const src = 'scripts/logos/blue-cloud-artwork.webp';
  const mark = { left: 796, top: 29, width: 356, height: 328 };
  const name = { left: 171, top: 386, width: 1606, height: 85 };
  const tag = { left: 683, top: 498, width: 581, height: 71 };
  const gap = 24; // between the name and the tagline
  const textH = name.height + gap + tag.height;
  const markH = textH + 20;
  const markW = Math.round((mark.width * markH) / mark.height);
  const pad = 44; // between the mark and the text
  const W = markW + pad + name.width, H = markH;
  const top = Math.round((H - textH) / 2);
  await s({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: await s(src).extract(mark).resize(markW, markH).toBuffer(), left: 0, top: 0 },
      { input: await s(src).extract(name).toBuffer(), left: markW + pad, top },
      { input: await s(src).extract(tag).toBuffer(), left: markW + pad + 4, top: top + name.height + gap },
    ])
    .png()
    .toBuffer()
    .then((b) => s(b).resize({ height: 120 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${out}/blue-cloud-header.webp`));

  await s(src).trim().resize({ height: 216 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${out}/blue-cloud-white.webp`);

  // Blura SAGA on dark: navy pixels (blue above red, dark) become near-white; the orange and red stay.
  const saga = await s(`${out}/blura-saga.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = saga.data;
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    if (b > r + 12 && r < 110 && g < 120) [px[i], px[i + 1], px[i + 2]] = [238, 241, 250];
  }
  await s(px, { raw: saga.info }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${out}/blura-saga-on-dark.webp`);

  for (const f of ['blue-cloud-header.webp', 'blue-cloud-white.webp', 'blura-saga-on-dark.webp']) {
    const m = await s(`${out}/${f}`).metadata();
    console.log(f, m.width, m.height, Math.round(fs.statSync(`${out}/${f}`).size / 1024) + ' KB');
  }
})();
