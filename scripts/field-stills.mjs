// Makes every picture the site needs: the board (public/field), the 3D models (public/work), the share picture and the icons.
// Run it again whenever the board, its framing, a model or the headline changes. First: npm run build && npm start
// Then, in a second window: node scripts/field-stills.mjs http://localhost:3000   (it uses the Chrome already on the computer)
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright';
import sharp from 'sharp';

const site = process.argv[2] || 'http://localhost:3000', names = ['zero', 'agents', 'data', 'automation', 'finance', 'web', 'spatial', 'calm'];
await mkdir('public/field', { recursive: true }); await mkdir('public/work', { recursive: true });
const browser = await chromium.launch({ channel: 'chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const open = async (width, height, deviceScaleFactor, css = '') => {
  const page = await browser.newPage({ viewport: { width, height }, deviceScaleFactor });
  await page.goto(`${site}/?field`); await page.waitForFunction(() => window.zeroField, null, { timeout: 60000 });
  await page.addStyleTag({ content: `.zero-field canvas { opacity: 1 !important; transition: none !important } ${css}` }); return page;
};
for (const [size, width, height, scale] of [['wide', 1440, 760, 1.4], ['tall', 390, 760, 2]]) {
  const page = await open(width, height, scale, '.zero-field { z-index: 99 !important }');
  for (const name of names) {
    await page.evaluate(n => window.zeroField.show(n), name);
    const out = await sharp(await page.screenshot()).webp({ quality: 72, effort: 6 }).toFile(`public/field/${name}-${size}.webp`); console.log(name, size, `${Math.round(out.size / 1024)} KB`);
  }
  await page.close();
}
const stage = await open(1672, 1000, 1, '.stage .tabs, .stage .button { opacity: 0 !important } .stage { width: 1600px !important; height: 900px !important }');
await stage.locator('.stage .button').click(); const tabs = stage.locator('.tabs button');
for (let i = 0; i < await tabs.count(); i++) {                                              // same angle as the live model, so the swap is invisible
  await tabs.nth(i).click(); await stage.evaluate(() => document.querySelector('model-viewer').setAttribute('interaction-prompt', 'none'));
  await stage.waitForFunction(() => document.querySelector('model-viewer')?.loaded, null, { timeout: 60000 }); await stage.waitForTimeout(2500);
  const file = await stage.evaluate(() => document.querySelector('model-viewer').poster), out = await sharp(await stage.locator('.stage').screenshot()).webp({ quality: 78, effort: 6 }).toFile(`public${file}`); console.log(file, `${Math.round(out.size / 1024)} KB`);
}
const { work } = await import('../content/site.js').catch(() => ({ work: { live: [] } }));     // client websites, if any are listed
for (const s of work.live) { const page = await browser.newPage({ viewport: { width: 1440, height: 900 } }); await page.goto(s.url); await page.waitForTimeout(4000); await sharp(await page.screenshot()).resize(1400).webp({ quality: 78 }).toFile(`public${s.image}`); console.log(s.image); }
const share = await open(1200, 630, 1, '.top nav, .top .button, .hero .link { display: none !important }');
await share.evaluate(() => window.zeroField.show('zero')); await share.screenshot({ path: 'public/share.png' }); await browser.close();
for (const [size, file] of [[180, 'app/apple-icon.png'], [512, 'public/icon-512.png']]) await sharp('app/icon.svg', { density: 900 }).resize(size).png().toFile(file);
