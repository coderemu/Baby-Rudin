// export.mjs: writes every drawing of the app as its own SVG file into design/svg/. Run it with: npm run svg
// The drawings are made by the same code as in the app (iso.js and everything built on it), so the files are copies:
// change the code, then run this again. Letters are outlines, so the files need no fonts. No browser is needed.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), OUT = path.join(ROOT, 'design', 'svg');
const run = f => vm.runInThisContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), { filename: path.basename(f) });
for (const f of ['tokens', 'icons', 'signs', 'iso', 'cast', 'cast2', 'props', 'places', 'art', 'pictures']) run(`app/js/${f}.js`); run('design/objects.js');
const { Art, Pict, Places, Iso, Icon, Tokens, Objects } = globalThis, MOODS = ['ok', 'talk', 'happy', 'sad', 'wow', 'smug', 'wink'], FILE = { camera: 'flash', worm: 'inch' }, name = k => FILE[k] || k, INK = Tokens.color.ink;
if (fs.existsSync(OUT)) for (const d of fs.readdirSync(OUT)) fs.rmSync(path.join(OUT, d), { recursive: true });
const count = {}; let n = 0, bytes = 0;
// makes a picture stand alone: it gets the gradients it uses, and loses what only the page needs
function save(file, svg, scale = 1) {
  const m = svg.match(/^<svg[^>]*viewBox="([^"]+)"[^>]*>([\s\S]*)<\/svg>$/); if (!m) throw new Error(`${file} is not a picture`);
  const box = m[1].split(' ').map(Number), out = Art.file(m[2].replace(/ class="[^"]*"/g, ''), box, scale), lost = [...out.matchAll(/url\(#([^)]+)\)/g)].map(x => x[1]).find(id => !out.includes(`id="${id}"`));
  if (lost) throw new Error(`${file}: the definition ${lost} is missing`); if (/NaN|undefined|<text/.test(out)) throw new Error(`${file} has a broken number or a letter that is not an outline`);
  const f = path.join(OUT, file); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, out.replace('<defs></defs>', '') + '\n'); n++; bytes += out.length; const dir = path.dirname(file).split('/')[0]; count[dir] = (count[dir] || 0) + 1;
}
// the friends: seven moods, looking to the right front and to the left front, and their heads for name tags
for (const k of Object.keys(Art.CAST)) { for (const m of MOODS) { for (const [d, w] of [['r', 'right'], ['l', 'left']]) save(`characters/${name(k)}/${name(k)}-${m}-${w}.svg`, Art.guy(k, m, '', d).replace(`viewBox="${Art.BOX.join(' ')}"`, `viewBox="${Art.ROOM.join(' ')}"`), 2); } save(`heads/${name(k)}.svg`, Art.bust(k, 'ok'), 2); }
// the islands: 23 places for the scenes, 12 pictures for the chapters
for (const k of Object.keys(Places.PLACE)) save(`places/${k}.svg`, Art.svg(Places.draw(k), [8, 6, 384, 334]), 2);
for (let i = 0; i < 12; i++) { const id = String(i).padStart(2, '0'); save(`chapters/chapter-${id}.svg`, Pict.picture(i), 2); save(`glyphs/chapter-${id}.svg`, Pict.glyph(i).replace(/currentColor/g, INK).replace('>', `><g fill="${INK}">`).replace('</svg>', '</g></svg>'), 2); }
// single objects, for new places
for (const k in Objects) save(`objects/${k}.svg`, Art.svg(Objects[k][1](), Objects[k][0]), 3);
for (const [k, f] of [['notebook', 'notebook'], ['cards', 'cards'], ['star', 'star-on'], ['off', 'star-off'], ['letter', 'letter']]) save(`things/${f}.svg`, Pict.thing(k), 3);
for (const [r, w, f] of [[1, 1, 'rain-wet'], [1, 0, 'rain-dry'], [0, 1, 'sun-wet'], [0, 0, 'sun-dry']]) save(`things/day-${f}.svg`, Art.svg(Pict.day(r, w), Pict.DAY), 3);
// interface icons: lines, or full where the icon is a shape
for (const [k, [, , full]] of Object.entries(Icon.ALL)) save(`icons/${k}.svg`, Icon(k).replace('>', full ? `><g fill="${INK}">` : `><g fill="none" stroke="${INK}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">`).replace('</svg>', '</g></svg>'), 2);
// the name: as a block, flat for one line, and as a cube
save('name/name-block.svg', Art.svg(Pict.sign(), [-122, -54, 220, 160]), 3); save('name/cube.svg', Art.svg(Iso.group(Iso.shadow(31, 31, 46), 0, 0) + Pict.cube(), [-50, -60, 100, 116]), 4);
{ const c = Tokens.color, w = (s, x, col, font, size = 62, y = 57) => Iso.word(s, x, y, size, col, { font, gap: -1 }), chip = (x, wd, col, lip) => `<rect x="${x}" y="10" width="${wd}" height="70" rx="15" fill="${lip}"/><rect x="${x}" y="4" width="${wd}" height="70" rx="15" fill="${col}"/>`; save('name/name-flat.svg', `<svg viewBox="0 0 424 84">${chip(4, 146, c.ink, Tokens.ramp.ink.deep) + w('Any', 77, '#ffffff', 'wide', 56, 58) + w('and', 188, INK, 'and', 40, 53) + chip(226, 194, c.sun, Tokens.ramp.sun.right) + w('Some', 323, INK, 'slim', 56, 58)}</svg>`, 2); }
// the background of the pages, and all colours as swatches
save('paper.svg', `<svg viewBox="0 0 560 280"><rect width="560" height="280" fill="${Tokens.color.paper}"/>${[...Array(10)].map((_, r) => [...Array(10)].map((_, q) => `<path d="M${q * 56} ${r * 28 + 14}l28 -14 28 14 -28 14z" fill="none" stroke="#4a3f63" stroke-opacity=".06"/>`).join('')).join('')}</svg>`);
{ const H = Object.keys(Tokens.ramp), T = ['glow', 'top', 'left', 'right', 'deep']; save('palette.svg', `<svg viewBox="0 0 ${T.length * 60 + 8} ${H.length * 44 + 8}">${H.map((h, r) => T.map((t, q) => `<rect x="${4 + q * 60}" y="${4 + r * 44}" width="56" height="40" rx="8" fill="${Tokens.ramp[h][t]}"><title>${h} ${t} ${Tokens.ramp[h][t]}</title></rect>`).join('')).join('')}</svg>`, 2); }
console.log(`${n} files in design/svg, ${Math.round(bytes / 1024)} KB: ${Object.entries(count).map(([d, c]) => (d === '.' ? `${c} at the top` : `${c} ${d}`)).join(', ')}`);
