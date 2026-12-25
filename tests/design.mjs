// design.mjs: do the colours hold, does the stylesheet keep to the tokens, and can every drawing be drawn? No browser needed.
import vm from 'node:vm'; import { suite, load, text } from './lib.mjs';
const is = suite('design'), G = load('js/tokens.js', 'js/icons.js', 'js/signs.js', 'js/iso.js', 'js/cast.js', 'js/cast2.js', 'js/props.js', 'js/places.js', 'js/art.js', 'js/pictures.js'), T = G.Tokens, src = JSON.parse(text('design', 'tokens.json')), css = text('app', 'css', 'app.css'), C = T.color;
const lum = h => { const f = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => (v <= .04045 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4)); return .2126 * f[0] + .7152 * f[1] + .0722 * f[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); }, pair = (what, a, b, min) => is(`${what}: ${a} on ${b} needs ${min} : 1`, ratio(a, b) >= min, ratio(a, b).toFixed(2));

/* text needs 4.5 : 1, big signs and icons 3 : 1 */
for (const g of ['paper', 'board', 'card', 'soft', 'sun', 'sun-soft']) pair('text', C.ink, C[g], 4.5);
for (const g of ['paper', 'board', 'card', 'soft']) pair('secondary text', C.muted, C[g], 4.5);
pair('Any’s speech', C.card, C.ink, 4.5); pair('Right', C.yes, C.card, 4.5); pair('Wrong', C.no, C.card, 4.5); pair('tick', C.card, C.yes, 3); pair('cross', C.card, C.no, 3); pair('stamp', C.stamp, C.card, 4.5);
for (const g of ['paper', 'board', 'card', 'soft']) pair('focus ring', C.sea, C[g], 3);
T.plate.forEach((p, k) => { pair('chapter ' + k, p.fg, p.bg, 4.5); pair('chapter ' + k + ', on it', C.ink, p.pale, 4.5); });
for (const k of Object.keys(src.tile)) if (k[0] !== '$') { const [h, t] = src.tile[k].split('.'); pair('tile ' + k, C.ink, T.ramp[h][t], 4.5); }

/* off-white: every page and every board lies on nearly the same paper, and nobody writes in black */
for (const k of ['paper', 'board', 'card']) is(`${k} is off-white or white`, lum(C[k]) > .9, C[k]); for (const [k, h] of Object.entries(T.ground)) is(`the ground ${k} is the colour of a board`, h === C.board, h);
const plain = css.replace(/\/\*[\s\S]*?\*\//g, ''); is('ink isn’t black', lum(C.ink) > .02 && !/#000\b|#000000|\bblack\b/i.test(plain));

/* the tones of a solid get darker from glow to deep, and its right side is clearly darker than its left */
for (const [k, r] of Object.entries(T.ramp)) { const l = ['glow', 'top', 'left', 'right', 'deep'].map(t => lum(r[t])); is(`${k}: five tones from light to dark`, l.every((v, i) => !i || v <= l[i - 1] + .002), l.map(v => v.toFixed(2)).join(' ')); is(`${k}: the shade shows`, l[2] / l[3] >= 1.12, (l[2] / l[3]).toFixed(2)); }

/* no outlines: nothing in the app has a border or a ring in ink */
is('no border in ink', !/border[\w-]*:[^;}]*var\(--ink\)/.test(plain)); is('no ring in ink', !/0 0 0 \d+(\.\d+)?px var\(--ink\)/.test(plain));

/* green and red stay with the verdict */
const uses = v => [...css.matchAll(new RegExp(`([^{}]+)\\{[^{}]*var\\(--${v}\\)`, 'g'))].map(m => m[1].trim().split('\n').pop()); is('green only in the verdict', uses('yes').every(s => /\.vd/.test(s)), uses('yes')); is('red only in the verdict', uses('no').every(s => /\.vd/.test(s)), uses('no'));

/* every variable exists, and there are no raw colours */
const made = text('app', 'css', 'tokens.css'), have = new Set([...(made + css + text('app', 'js', 'app.js') + text('app', 'js', 'home.js') + text('app', 'js', 'exercises.js')).matchAll(/--([\w-]+)\s*:/g)].map(m => m[1]).concat([...text('app', 'js', 'app.js').matchAll(/setProperty\('--([\w-]+)'/g)].map(m => m[1])));
for (const v of new Set([...css.matchAll(/var\(--([\w-]+)[,)]/g)].map(m => m[1]))) is(`--${v} is defined`, have.has(v));
for (const h of new Set(plain.match(/#(?:[0-9a-f]{6}|[0-9a-f]{3})\b/gi) || [])) is(`${h} comes from the tokens`, false);

/* every drawing can be drawn, stands alone, and has only letters that are outlines */
vm.runInThisContext(text('design', 'objects.js'), { filename: 'objects.js' }); const { Cast, Places, Pict, Objects, Art, Iso } = G;
const draw = (what, f, max = 90) => { let s = ''; try { s = f(); } catch (e) { is(`${what} can be drawn`, false, e.message); return; } is(`${what}: no broken number`, !/NaN|undefined|Infinity/.test(s)); is(`${what}: letters are outlines`, !/<text/.test(s)); is(`${what}: no black`, !/#000\b|#000000|"black"/.test(s)); const ids = [...s.matchAll(/url\(#([^)]+)\)/g)].map(m => m[1]), d = Iso.need(s); is(`${what}: all its gradients exist`, ids.every(i => d.includes(`id="${i}"`) || s.includes(`id="${i}"`))); is(`${what} is at most ${max} KB`, s.length < max * 1024, Math.round(s.length / 1024)); };
for (const k of Object.keys(Cast.CAST)) for (const m of ['ok', 'talk', 'happy', 'sad', 'wow', 'smug', 'wink']) for (const d of ['l', 'r']) draw(`${k} ${m} ${d}`, () => Cast.draw(k, m, d), 40);
for (const k of Object.keys(Places.PLACE)) { draw(`the place ${k}`, () => Places.draw(k)); is(`${k}: back and front make the whole`, Places.draw(k, 'back').length + Places.draw(k, 'front').length >= Places.draw(k).length - 40); }
for (let i = 0; i < 12; i++) { draw(`chapter ${i}`, () => Pict.picture(i)); draw(`chapter ${i} with Emu`, () => Pict.picture(i, { emu: 1 })); draw(`glyph ${i}`, () => Pict.glyph(i), 2); } for (const r of [-1, 0, 1]) for (const w of [-1, 0, 1]) draw(`a day, rain ${r}, wet ${w}`, () => Pict.day(r, w), 12); for (const k of Object.keys(Pict.THING)) draw(k, () => Pict.thing(k), 20); draw('the name', () => Pict.logo(), 20); draw('the cube', () => Pict.cube(), 5); draw('the small cubes', () => Pict.confetti(), 20);
for (const [k, [box, f]] of Object.entries(Objects)) { draw(k, f, 30); is(`${k} has a box`, box.length === 4 && box.every(Number.isFinite) && box[2] > 0 && box[3] > 0); }
is('every object of props.js is on the list', Object.keys(G.Props).filter(k => !['floor', 'pool', 'sh', 'text', 'rnd', 'dot', 'fill', 'clip', 'sprout'].includes(k)).every(k => Objects[k]), Object.keys(G.Props).filter(k => !Objects[k]).join(' '));
// anybody new needs a head that fits its frame
for (const [k, [x, y, s]] of Object.entries(Art.BUST)) is(`the head of ${k} lies inside the drawing`, x >= -6 && y >= -8 && x + s <= 206 && y + s <= 226);

/* the design system page only shows classes that exist */
const kit = text('design', 'ui-kit.js'), names = new Set([...kit.matchAll(/class="([^"$]+)"/g)].flatMap(m => m[1].split(/\s+/)).filter(c => /^[a-z][\w-]*$/.test(c))), own = text('design', 'ui-kit.css'); for (const c of names) is(`.${c} is a class of the app or of the page`, css.includes('.' + c) || own.includes('.' + c) || ['guy', 'x', 'q', 'n', 'c', 'r', 'a', 'b', 's', 't', 'p', 'im', 'big', 'pic', 'mk', 'khop', 'today'].includes(c));
for (const f of ['ui-kit.html', 'ui-kit.js', 'ui-kit.css', 'objects.js']) is(`design/${f} has no outside address`, !/https?:\/\/(?!www\.w3\.org)/.test(text('design', f)));
is('the app asks nobody else for anything', !/https?:\/\/(?!www\.w3\.org)/.test(['index.html', 'css/app.css', 'js/app.js', 'js/home.js', 'js/start.js', 'js/sound.js', 'js/exercises.js', 'js/letters.js'].map(f => text('app', f)).join('')));
is.end();
