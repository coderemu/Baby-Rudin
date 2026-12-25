// run.mjs: all tests, one after the other.
//   npm test            everything (a few minutes)
//   npm run test:fast   only the tests that need no browser (seconds)
//   node tests/run.mjs maths app      only these
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { ROOT } from '../tools/serve.mjs';
const T = { content: ['content'], design: ['design'], figures: ['figures'], maths: ['maths'], app: ['app'], kit: ['kit'], right: ['play', 'all', 'right', '700', '900'], wrong: ['play', 'all', 'wrong', '390', '750'], wide: ['play', 'all', 'right', '1280', '760'], offline: ['offline'] }, FAST = ['content', 'design', 'figures', 'maths'];
const arg = process.argv.slice(2), want = !arg.length ? Object.keys(T) : arg[0] === 'fast' ? FAST : arg; let bad = 0; const t0 = Date.now();
for (const n of want) { if (!T[n]) { console.error(`There is no test called ${n}. There are: ${Object.keys(T).join(', ')}`); process.exit(2); } const [f, ...a] = T[n], t = Date.now(), r = spawnSync(process.execPath, [path.join(ROOT, 'tests', f + '.mjs'), ...a], { cwd: ROOT, stdio: 'inherit' }); if (r.status) { bad++; console.log(`✗ ${n}`); } else console.log(`✓ ${n}, ${Math.round((Date.now() - t) / 100) / 10} s`); }
console.log(bad ? `\n${bad} of ${want.length} tests found something.` : `\nAll ${want.length} tests are fine (${Math.round((Date.now() - t0) / 1000)} s).`); process.exit(bad ? 1 : 0);
