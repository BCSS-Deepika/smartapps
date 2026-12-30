// Builds the Blue Cloud and Blura SAGA logo files the site needs. Run from app/:
//   node scripts/logos/brand.cjs
//   blue-cloud-header.webp   the Blue Cloud logo (scripts/logos/blue-cloud-artwork.webp: the mark above the
//                            name and the tagline, drawn in white) laid out in a row for the white header: the
//                            mark, then the name with the tagline beneath it, in the official colour logo's
//                            colours (public/logos/blue-cloud.webp): the mark orange and blue, the name dark
//                            grey, the tagline blue
//   blue-cloud-header-dark.webp  the same row for the navy header: the name near-white, the tagline in the
//                            site's light blue (the logo's own blue is only 2.9:1 on the navy)
//   blue-cloud-white.webp    the white logo as drawn (mark, name, tagline stacked), trimmed, for the footer
//   blura-saga-on-dark.webp  the Blura SAGA logo with its navy (the SAGA wordmark and the microphone
//                            handle) turned near-white, so it reads on the dark surface
const fs = require('fs');
const s = require('sharp');
const out = 'public/logos';
const ORANGE = [228, 98, 43], BLUE = [27, 106, 170], NAME = [34, 34, 34];
const NAME_DARK = [239, 239, 239], TAG_DARK = [102, 178, 255];

// Recolours a white-on-transparent cut: every pixel keeps its alpha and takes colourAt(x, y).
const tint = async (buf, colourAt) => {
  const { data, info } = await s(buf).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  for (let y = 0, i = 0; y < info.height; y++)
    for (let x = 0; x < info.width; x++, i += 4) [data[i], data[i + 1], data[i + 2]] = colourAt(x, y);
  return s(data, { raw: info }).png().toBuffer();
};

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

  // The mark's two loops: which is orange and which blue is read from the official colour mark, scaled
  // to the same size; the crisp edges come from the high-resolution artwork.
  const ref = await s('public/logos/blue-cloud-mark.webp').resize(markW, markH, { fit: 'fill' }).ensureAlpha().raw().toBuffer();
  const markCut = await tint(await s(src).extract(mark).resize(markW, markH).toBuffer(), (x, y) => {
    const i = (y * markW + x) * 4;
    return ref[i] > ref[i + 2] ? ORANGE : BLUE;
  });

  const lockup = async (nameColour, tagColour, file, alphaQuality = 100) => s({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } })
    .composite([
      { input: markCut, left: 0, top: 0 },
      { input: await tint(await s(src).extract(name).toBuffer(), () => nameColour), left: markW + pad, top },
      { input: await tint(await s(src).extract(tag).toBuffer(), () => tagColour), left: markW + pad + 4, top: top + name.height + gap },
    ])
    .png()
    .toBuffer()
    .then((b) => s(b).resize({ height: 120 }).webp({ quality: 92, alphaQuality }).toFile(`${out}/${file}`));
  await lockup(NAME, BLUE, 'blue-cloud-header.webp');
  await lockup(NAME_DARK, TAG_DARK, 'blue-cloud-header-dark.webp', 80);

  await s(src).trim().resize({ height: 216 }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${out}/blue-cloud-white.webp`);

  // Blura SAGA on dark: navy pixels (blue above red, dark) become near-white; the orange and red stay.
  const saga = await s(`${out}/blura-saga.webp`).ensureAlpha().raw().toBuffer({ resolveWithObject: true });
  const px = saga.data;
  for (let i = 0; i < px.length; i += 4) {
    const [r, g, b] = [px[i], px[i + 1], px[i + 2]];
    if (b > r + 12 && r < 110 && g < 120) [px[i], px[i + 1], px[i + 2]] = [238, 241, 250];
  }
  await s(px, { raw: saga.info }).webp({ quality: 92, alphaQuality: 100 }).toFile(`${out}/blura-saga-on-dark.webp`);

  for (const f of ['blue-cloud-header.webp', 'blue-cloud-header-dark.webp', 'blue-cloud-white.webp', 'blura-saga-on-dark.webp']) {
    const m = await s(`${out}/${f}`).metadata();
    console.log(f, m.width, m.height, Math.round(fs.statSync(`${out}/${f}`).size / 1024) + ' KB');
  }
})();
