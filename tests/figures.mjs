// figures.mjs: draws every figure of the scenes at five sizes, without a browser, and looks at its names.
// Is each one written? Does it stand on the board? Does it lie on a curve, a marble or another name?
import { suite, load } from './lib.mjs';
const is = suite('figures');
// a canvas that only remembers what is written on it
const pen = () => { const out = [], o = { font: '16px', out, measureText: s => ({ width: [...s].length * parseFloat(o.font.match(/([\d.]+)px/)[1]) * .56 }), fillText: (s, x, y) => out.push([s, x, y, o.measureText(s).width]) }; return new Proxy(o, { get: (q, k) => (k in q ? q[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'createPattern' ? () => ({ setTransform() {} }) : () => {}), set: (q, k, v) => { q[k] = v; return true; } }); };
globalThis.document = { createElement: () => ({ style: {}, getContext: pen }) }; globalThis.DOMMatrix = class { scale() { return this; } };
const { Boards: B, SceneData } = load('js/tokens.js', 'js/icons.js', 'js/core.js', 'js/expr.js', 'js/signs.js', 'js/iso.js', 'js/cast.js', 'js/cast2.js', 'js/props.js', 'js/places.js', 'js/art.js', 'js/boards.js', 'js/boards0.js', 'js/boards1.js', 'js/figs.js', 'js/boards2.js', 'data/scenes.js');
const figs = new Set(); JSON.stringify(SceneData, (k, v) => { if (typeof v === 'string' && /^(plot|seq|line|plane|map|table|cantor|bars|tiles|cover) /.test(v) && /;|^tiles/.test(v)) figs.add(v); return v; }); is('there are more than 150 figures', figs.size > 150, figs.size);

/* where the names stand in the language of the figures: the words before them, and whether a colour may come in between */
const COL = /^(yellow|pink|sky|orange|lilac|cream|green|coral|blue|white|ink|tan|purple)$/, NAME = { plot: { f: [1, 1], fill: [3, 1], band: [2], win: [2], v: [1], h: [1], at: [2], x: [1] }, seq: { s: [1], band: [2], h: [1] }, line: { iv: [1, 1], ball: [2], pts: [2], mark: [1], pt: [1] }, plane: { arrow: [2, 1], txt: [1] }, bars: { h: [1] }, cantor: { pt: [1] } };
const bare = s => s.replace(/[_~^\s]/g, '').replace(/-/g, '−'), names = src => { const [head, ...rest] = src.split(';').map(s => s.trim()), [kind, ...h] = head.split(/\s+/); if (h.length) rest.unshift(h.join(' ')); return rest.flatMap(r => { const w = r.split(/\s+/), n = (NAME[kind] || {})[w[0]]; if (!n) return []; let a = w.slice(1 + n[0]); if (n[1] && COL.test(a[0])) a = a.slice(1); return a.length ? [bare(a.join(' '))] : []; }); };

const tight = [], low = []; for (const [W, H] of [[330, 190], [355, 285], [390, 420], [560, 520], [640, 300]]) for (const src of figs) {
  const c = pen(); B.fig.labels.tight = t => (H < 250 ? low : tight).push(`${src} · ${t} · ${W} × ${H}`); try { B.fig(c, W, H, {}, { fig: src }, 0); } catch (e) { is(`${src} can be drawn`, false, e.message); continue; }
  const said = bare(c.out.map(q => q[0]).join('')); for (const n of names(src)) is(`${src}: “${n}” is written at ${W} × ${H}`, said.includes(n), said);
  is(`${src}: everything stands on the board at ${W} × ${H}`, c.out.every(([, x, y, w]) => x > -1 && x + w < W + 4 && y > 4 && y < H + 2), c.out.filter(([, x, y, w]) => !(x > -1 && x + w < W + 4 && y > 4 && y < H + 2)));
}
// the speed camera: wherever your point is, the label lies on neither end of the line. That happened on phones
for (const [W, H] of [[300, 300], [355, 240], [370, 290], [370, 420], [590, 380], [660, 480]]) for (const [a, b, f] of [[0, 2, x => x ** 3 - 3 * x], [-2, 2, x => x ** 3 - 3 * x], [-2, 1, x => x ** 3 - 3 * x], [-1, 2, Math.abs]]) {
  let hit = 0; const ys = [...Array(81)].map((_, i) => f(-2.2 + 4.4 * i / 80)), lo = Math.min(...ys), hi = Math.max(...ys), z = (hi - lo) * .16;
  for (let i = 1; i < 30; i++) { const c = pen(), x = a + (b - a) * i / 30, S = { r: { a, b, f }, on: [-2.2, 2.2], m: (f(b) - f(a)) / (b - a), max: 9, slope: t => (f(t + 1e-5) - f(t - 1e-5)) / 2e-5, all: [], x }; B.spot(c, W, H, { y0: lo - z, y1: hi + z, x }, S);
    const q = c.out.filter(([s]) => /mean slope/.test(s)); for (const [, lx, ly, w] of q) for (const e of [a, b]) if (S.fr.X(e) > lx - 14 && S.fr.X(e) < lx + w + 14 && Math.abs(S.fr.Y(f(e)) - ly) < 18) hit++; if (H > 270 && !q.length) hit++; }
  is(`the speed camera from ${a} to ${b}: the label keeps off both ends at ${W} × ${H}`, !hit, hit);
}
is('every name finds room', !tight.length, tight.slice(0, 12)); is('even on the lowest board nearly every one does', low.length < 4, low); is.end();
