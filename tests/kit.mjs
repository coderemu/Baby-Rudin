// kit.mjs: the design system page opens, from a server and straight from the disk, on a phone and on a computer,
// and so does the app itself.
import fs from 'node:fs'; import path from 'node:path'; import { pathToFileURL } from 'node:url'; import { open, shut, ROOT } from './browser.mjs'; import { suite } from './lib.mjs';
const is = suite('kit'), file = f => pathToFileURL(path.join(ROOT, f)).href;
for (const [w, h] of [[1440, 900], [390, 844]]) {
  const p = await open({ w, h, touch: w < 500, page: 'design/ui-kit.html', rm: true }); const s = await p.evaluate(async () => {
    const wait = ms => new Promise(r => setTimeout(r, ms)), z = new OffscreenCanvas(24, 24).getContext('2d', { willReadFrequently: true }), empty = () => [...document.querySelectorAll('canvas')].filter(c => { z.clearRect(0, 0, 24, 24); if (c.width && c.height) z.drawImage(c, 0, 0, 24, 24); return !z.getImageData(0, 0, 24, 24).data.some((v, i) => i % 4 === 3 && v); });
    // boards are drawn when they come into view, so go down the page, and once more to those that were passed too fast
    for (let y = 0; y < document.documentElement.scrollHeight; y += 700) { scrollTo(0, y); await wait(25); } await wait(500); for (let k = 0; k < 6 && empty().length; k++) for (const c of empty()) { c.scrollIntoView({ block: 'center' }); await wait(250); }
    return { n: document.querySelectorAll('#km>section').length, wide: document.documentElement.scrollWidth - innerWidth, blank: empty().length };
  });
  is(`${w} px: all parts are there`, s.n >= 20, s.n); is(`${w} px: nothing sticks out`, s.wide <= 0, s.wide); is(`${w} px: every board is drawn`, s.blank === 0, s.blank); is(`${w} px: no errors`, !p.errs.length, p.errs.slice(0, 3)); await p.context().close();
}
{ const p = await open({ rm: true }); await p.goto(file('app/index.html') + '#settle'); await p.waitForTimeout(500); is('the app opens with a double click, without a server', await p.evaluate(() => Game.debug.sc && Game.debug.sc.id === 'settle')); await p.goto(file('design/ui-kit.html')); await p.waitForTimeout(700); is('so does the design system', await p.evaluate(() => document.querySelectorAll('#km>section').length >= 20)); is('no errors from the disk', !p.errs.length, p.errs.slice(0, 3)); }
// the files for Figma and print: nothing may be cut off at the edge (heads are cut on purpose, the paper has no edge)
{ const top = path.join(ROOT, 'design', 'svg'), list = d => fs.readdirSync(path.join(top, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? list(path.join(d, e.name)) : [path.join(d, e.name)])), files = list('').map(f => f.split(path.sep).join('/')).filter(f => /\.svg$/.test(f) && !/^heads|^paper|-(talk|happy|sad|smug|wink)-/.test(f));
  const p = await open({ page: 'design/ui-kit.html', rm: true }), cut = await p.evaluate(async files => { const bad = []; for (const f of files) { const im = new Image(); im.src = 'svg/' + f; await im.decode(); const k = Math.min(1, 400 / Math.max(im.naturalWidth, im.naturalHeight)), W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k), c = new OffscreenCanvas(W, H).getContext('2d'); c.drawImage(im, 0, 0, W, H); const d = c.getImageData(0, 0, W, H).data; let v = 0; for (let i = 0; i < W * H; i++) { const x = i % W, y = (i - x) / W; if (!x || !y || x === W - 1 || y === H - 1) v = Math.max(v, d[i * 4 + 3]); } if (v > 12) bad.push(f); } return bad; }, files);
  is(`${files.length} drawings as files`, files.length > 150); is('no drawing is cut off at its edge', !cut.length, cut); }
await shut(); is.end();
