// run.mjs: all tests. The ones that don't depend on each other run side by side; what they say comes out one after the other.
//   npm test            everything (a few minutes)
//   npm run test:fast   only the tests that need no browser (seconds)
//   node tests/run.mjs maths app      only these
//   JOBS=1 npm test     strictly one at a time
import { spawn } from 'node:child_process'; import os from 'node:os'; import path from 'node:path'; import { ROOT } from '../tools/serve.mjs';
const T = { content: ['content'], design: ['design'], figures: ['figures'], maths: ['maths'], app: ['app'], kit: ['kit'], right: ['play', 'all', 'right', '700', '900'], wrong: ['play', 'all', 'wrong', '390', '750'], wide: ['play', 'all', 'right', '1280', '760'], offline: ['offline'], speed: ['speed'] }, FAST = ['content', 'design', 'figures', 'maths'];
// the long ones start first, so nobody waits for them at the end; one processor stays free, because the pages need time to draw
const LONG = ['wrong', 'right', 'wide', 'app', 'kit', 'offline', 'maths'], jobs = Math.max(1, +process.env.JOBS || Math.min(4, os.cpus().length - 1));
const arg = process.argv.slice(2), want = !arg.length ? Object.keys(T) : arg[0] === 'fast' ? FAST : arg; let bad = 0; const t0 = Date.now(), secs = t => Math.round((Date.now() - t) / 100) / 10;
for (const n of want) if (!T[n]) { console.error(`There is no test called ${n}. There are: ${Object.keys(T).join(', ')}`); process.exit(2); }
const one = n => new Promise(done => { const [f, ...a] = T[n], t = Date.now(), p = spawn(process.execPath, [path.join(ROOT, 'tests', f + '.mjs'), ...a], { cwd: ROOT }); let said = ''; for (const s of [p.stdout, p.stderr]) s.on('data', d => { said += d; }); p.on('close', code => { if (code) bad++; process.stdout.write(`${said}${code ? `✗ ${n}` : `✓ ${n}, ${secs(t)} s`}\n`); done(); }); });
const rank = n => (LONG.includes(n) ? LONG.indexOf(n) : 99), queue = want.filter(n => n !== 'speed').sort((a, b) => rank(a) - rank(b)); await Promise.all([...Array(jobs)].map(async () => { while (queue.length) await one(queue.shift()); }));
if (want.includes('speed')) await one('speed'); // it measures time, so nothing else may run next to it
console.log(bad ? `\n${bad} of ${want.length} tests found something.` : `\nAll ${want.length} tests are fine (${Math.round(secs(t0))} s).`); process.exit(bad ? 1 : 0);
