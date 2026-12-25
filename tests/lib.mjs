// lib.mjs: what the tests share. A counter, and a way to run the app's plain scripts in Node.
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { ROOT } from '../tools/serve.mjs';
export { ROOT };
export const text = (...p) => fs.readFileSync(path.join(ROOT, ...p), 'utf8');
export function suite(name) {
  let ok = 0, bad = 0;
  const is = (what, yes, more = '') => { if (yes) ok++; else { bad++; if (bad <= 25) console.log('  WRONG:', what, more === '' ? '' : '→ ' + (typeof more === 'string' ? more : JSON.stringify(more))); } };
  is.end = () => { console.log(`${name}: ${ok} checks${bad ? `, ${bad} WRONG` : ', all right'}`); if (bad) process.exitCode = 1; };
  return is;
}
// load('js/core.js', 'data/scenes.js'): the scripts hang their parts on globalThis, as in the browser
export function load(...files) { globalThis.window = globalThis; for (const f of files) vm.runInThisContext(text('app', f), { filename: f }); return globalThis; }
export const plain = s => String(s).replace(/<[^>]+>/g, '').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
// games(): the duels without a page. The board is a canvas that draws nothing, and Game is only what duels.js touches
export function games() {
  const pen = () => new Proxy({ measureText: t => ({ width: t.length * 8 }) }, { get: (q, k) => (k in q ? q[k] : /Gradient$/.test(String(k)) ? () => ({ addColorStop() {} }) : k === 'createPattern' ? () => ({ setTransform() {} }) : () => {}), set: (q, k, v) => { q[k] = v; return true; } });
  globalThis.document = { createElement: () => ({ style: {}, getContext: pen }) }; globalThis.DOMMatrix = class { scale() { return this; } };
  const V = {}, no = () => {}; globalThis.Game = { S: {}, v: V, u: { set: (k, v) => { V[k] = v; }, rng: no, step: no, seg: no, btn: no, tiles: no }, to: (k, v) => { V[k] = v; }, small: t => t, later: no, kick: no, render: no, tick: no, next: no, round: no };
  return load('js/tokens.js', 'js/icons.js', 'js/core.js', 'js/expr.js', 'js/signs.js', 'js/iso.js', 'js/cast.js', 'js/cast2.js', 'js/props.js', 'js/places.js', 'js/art.js', 'js/boards.js', 'js/boards0.js', 'js/boards1.js', 'js/figs.js', 'js/boards2.js', 'js/duels.js', 'js/duels2.js', 'data/scenes.js');
}
