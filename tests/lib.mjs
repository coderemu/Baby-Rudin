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
