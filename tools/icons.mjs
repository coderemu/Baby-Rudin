// Draws the app icons (app/icons/*) from the cube in pictures.js. Run it with: npm run icons. It needs a browser, like the tests.
import fs from 'node:fs'; import path from 'node:path'; import { open, shut, ROOT } from '../tests/browser.mjs';
const p = await open({ w: 600, h: 600 }), out = path.join(ROOT, 'app', 'icons'); fs.mkdirSync(out, { recursive: true });
// r: how round the corners of the tile are, z: how big the cube stands on it
const icon = (r, z) => p.evaluate(([r, z]) => {
  const I = Iso, cube = I.group(I.shadow(31, 31, 62, 62, .34) + Pict.cube(), 256, 256 + 5 * 3.1 * z, 3.1 * z), grid = [...Array(9)].map((_, i) => [...Array(5)].map((_, j) => `M${j * 128} ${i * 64 - 32}l64 -32 64 32 -64 32z`).join('')).join('');
  const s = `<rect width="512" height="512" fill="${Tokens.color.paper}"/><path d="${grid}" fill="none" stroke="#4a3f63" stroke-opacity=".07" stroke-width="2"/>${cube}`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><defs>${I.need(s)}<clipPath id="c"><rect width="512" height="512" rx="${r}"/></clipPath></defs><g clip-path="url(#c)">${s}</g></svg>`;
}, [r, z]);
fs.writeFileSync(path.join(out, 'icon.svg'), await icon(112, 1.3) + '\n');
for (const [name, size, r, z] of [['icon-192.png', 192, 112, 1.3], ['icon-512.png', 512, 112, 1.3], ['maskable-512.png', 512, 0, 1.05], ['apple-touch-icon.png', 180, 0, 1.3]]) { const svg = await icon(r, z), q = await p.context().newPage(); await q.setViewportSize({ width: size, height: size }); await q.setContent(`<style>*{margin:0}svg{display:block;width:${size}px;height:${size}px}</style>${svg}`); await q.screenshot({ path: path.join(out, name), omitBackground: true }); await q.close(); }
console.log(fs.readdirSync(out).join(' ')); await shut();
