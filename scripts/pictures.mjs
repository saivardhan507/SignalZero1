// Turns the big renders and photos into the files the site serves. Run it again after a picture changes:  node scripts/pictures.mjs <folder with renders> <folder with photos>
// The 3D rooms are built by the Blender scripts in art/ (see art/README.md). The photos are free ones from Pexels, credited in content/site.js.
import { mkdir } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import sharp from 'sharp';

const [rooms = 'art/out', photos = 'art/photos'] = process.argv.slice(2), kb = o => `${Math.round(o.size / 1024)} KB`;
await mkdir('public/views', { recursive: true }); await mkdir('public/photos', { recursive: true });

// [name on the site, picture, map of distances, where the phone's crop begins (0 to 1), colour strength, brightness]
const VIEWS = [
  ['agents', `${rooms}/r9`, .405, 1.18], ['data', `${rooms}/r8`, .41, 1.12], ['automation', `${rooms}/r7`, .425, 1.16], ['finance', `${rooms}/r6`, .415, 1.14], ['web', `${rooms}/r5`, .385, 1.12], ['spatial', `${rooms}/r4`, .41, 1.16], ['street', `${rooms}/r0`, .42, 1.1],
  ['window', `${photos}/window`, .43, 1], ['tunnel', `${photos}/tunnel`, .40, 1],
];
// Near things grow by a few points in the map, so that the soft rim of an object always moves with the object.
async function near(file) {
  const { data, info: { width: w, height: h } } = await sharp(file).toColourspace('b-w').resize(1600, 800, { fit: 'cover' }).raw().toBuffer({ resolveWithObject: true }), pass = (from, step, count) => { const to = Buffer.alloc(from.length); for (let i = 0; i < from.length; i++) { let v = 255; for (let k = -count; k <= count; k++) { const j = i + k * step; if (j >= 0 && j < from.length && from[j] < v) v = from[j]; } to[i] = v; } return to; };
  return sharp(pass(pass(data, 1, 2), w, 2), { raw: { width: w, height: h, channels: 1 } }).png().toBuffer();
}
for (const [name, file, from, colour] of VIEWS) {
  if (!existsSync(`${file}.png`)) { console.log('missing', file); continue; }
  const wide = await sharp(`${file}.png`).resize(2400, 1200, { fit: 'cover' }).modulate({ saturation: colour }).png().toBuffer(), far = await near(`${file}-depth.png`);
  const sizes = []; for (const w of [2400, 1600]) sizes.push(kb(await sharp(wide).resize(w).webp({ quality: w === 2400 ? 80 : 82, effort: 6, smartSubsample: true }).toFile(`public/views/${name}-${w}.webp`)));
  const x = Math.min(2400 - 1344, Math.round(from * 2400)); sizes.push(kb(await sharp(wide).extract({ left: x, top: 0, width: 1344, height: 1200 }).resize(1120).webp({ quality: 80, effort: 6, smartSubsample: true }).toFile(`public/views/${name}-tall.webp`)));
  await sharp(far).webp({ lossless: true, effort: 6 }).toFile(`public/views/${name}-far.webp`); await sharp(far).extract({ left: Math.round(x / 1.5), top: 0, width: 896, height: 800 }).webp({ lossless: true, effort: 6 }).toFile(`public/views/${name}-tall-far.webp`);
  console.log(name, sizes.join(', '));
}
const out = async (file, o) => console.log(file, kb(await o.toFile(`public/photos/${file}.webp`)));
await out('roof-2400', sharp(`${rooms}/roof.png`).modulate({ saturation: 1.12 }).webp({ quality: 80, alphaQuality: 90, effort: 6, smartSubsample: true })); await out('roof-1600', sharp(`${rooms}/roof.png`).modulate({ saturation: 1.12 }).resize(1600).webp({ quality: 80, alphaQuality: 90, effort: 6, smartSubsample: true })); await out('roof-glow', sharp(`${rooms}/roof-glow.png`).webp({ quality: 70, alphaQuality: 80, effort: 6 })); await out('roof-off', sharp(`${rooms}/roof-off.png`).resize(1000).webp({ quality: 62, alphaQuality: 70, effort: 6 }));
await out('city', sharp(`${photos}/city-soft.png`).webp({ quality: 74, effort: 6 })); await out('city-tall', sharp(`${photos}/city-soft.png`).extract({ left: 560, top: 0, width: 760, height: 1240 }).webp({ quality: 72, effort: 6 }));
for (const n of ['trader', 'stock', 'doctor']) await out(n, sharp(`${photos}/${n}.png`).webp({ quality: 80, effort: 6 })); await out('founder', sharp(`${photos}/founder.png`).webp({ quality: 86, alphaQuality: 95, effort: 6 }));
