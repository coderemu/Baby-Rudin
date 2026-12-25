// speed.mjs: is the app quick enough for a phone? The processor is slowed down four times.
//   node tests/speed.mjs          the three limits
//   node tests/speed.mjs all      and how long every board takes, the slowest one first
// It needs the computer for itself: other work at the same time makes every number bigger. So run.mjs starts it when the others are done.
import { serve, ROOT } from './browser.mjs'; import { suite } from './lib.mjs';
const SLOW = 4, PRESS = 2500, FRAME = 16, FILE = 600 * 1024, is = suite('speed'), say = process.argv[2] === 'all', mid = a => a.slice().sort((x, y) => x - y)[a.length >> 1];
const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright'), server = await serve(ROOT), browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {}), at = `http://localhost:${server.address().port}/app/`;
const open = async (hash, slow) => { const c = await browser.newContext({ viewport: { width: 390, height: 750 }, deviceScaleFactor: 3, hasTouch: true, isMobile: true }), p = await c.newPage(), dev = await c.newCDPSession(p); if (slow) await dev.send('Emulation.setCPUThrottlingRate', { rate: SLOW }); return { c, p, dev, go: () => p.goto(at + '#' + hash) }; };

// 1 from the tap on the icon to the first scene that answers: its button is there, and the frame with it has been drawn
const waits = [], files = new Map();
for (let k = 0; k < 3; k++) {
  const { c, p, go } = await open('letter', true); p.on('response', async r => { const b = await r.body().catch(() => null); if (b) files.set(new URL(r.url()).pathname, b.length); });
  await p.addInitScript(() => { const look = () => { const b = document.querySelector('#main'), t = document.querySelector('#play'); if (b && t && !t.hidden && !b.hidden && !b.disabled && b.offsetWidth) requestAnimationFrame(() => { window.pressable = performance.now(); }); else requestAnimationFrame(look); }; requestAnimationFrame(look); });
  await go(); await p.waitForFunction(() => window.pressable, null, { timeout: 30000 }); waits.push(await p.evaluate(() => window.pressable)); await p.waitForTimeout(300); await c.close();
}
const wait = mid(waits); is('the first scene can be pressed in time', wait < PRESS, `${Math.round(wait)} ms`);
// 2 nothing big is loaded at the start
const big = [...files].sort((a, b) => b[1] - a[1]); is('files were loaded', big.length > 20, big.length); for (const [f, n] of big) is(`${f} is small enough`, n <= FILE, `${Math.round(n / 1024)} KB`);

// 3 drawing one frame. Every step of every scene is drawn once to find the slow boards, then the slowest ten are measured with care.
// The numbers in V move a little before each frame, as they do in a game, so a board can't get away with drawing the same picture again.
// Reading one pixel back makes the browser really paint before the clock stops. This computer paints without a graphics chip, so a phone is quicker at that part.
const HELP = () => {
  const g = Game, B = window.Boards, cv = document.querySelector('#cv'), ctx = cv.getContext('2d'), rest = () => new Promise(r => { const m = new MessageChannel(); m.port1.onmessage = r; m.port2.postMessage(0); });
  window.Speed = {
    // a picture that isn't there yet is left out of the frame, which would make the board look quick
    async ready() { for (let k = 0; k < 200; k++) { g.draw(1000); if (window.Art.ready()) return; await new Promise(r => setTimeout(r, 5)); } throw new Error('a picture never came'); },
    // q: which question of a step; without it the app would pick one, and a slow figure would only be met now and then
    put(id, i, on, q) { const step = g.scenes.find(s => s.id === id).steps[i]; if (q !== undefined) step.gen = (n, r) => window.Duels.question(step.pool[q], r, step.pool[q].id); if (g.debug.sc.id !== id) { history.replaceState(null, '', '#' + id); dispatchEvent(new HashChangeEvent('hashchange')); } g.debug.mount(i); const there = g.debug.sc.id === id && g.debug.i === i; if (on && g.S && g.S.stage) document.querySelector('#main').click(); return there; },
    draw(n) {
      const st = g.debug.st; if (!st || st.k === 'keep' || !g.S) return null; const R = g.S.R, name = st.k === 'talk' ? 'stage' : (R && R.board) || st.board; if (!B[name]) return null;
      const was = { ...g.V }, T = []; for (let k = 0; k < n; k++) { for (const q in was) g.V[q] = typeof was[q] === 'number' && was[q] % 1 ? was[q] * (1 + 1e-4 * k) : was[q]; const t0 = performance.now(); g.draw(1000 + 17 * k); const t1 = performance.now(); ctx.getImageData(0, 0, 1, 1); T.push([performance.now() - t0, t1 - t0]); } Object.assign(g.V, was);
      const own = name === 'fig' && R && R.fig && st.pool ? '#' + st.pool.findIndex(q => q.id === R.id) : '', pic = name === 'fig' ? name + ' ' + g.debug.sc.id + own : name; T.sort((a, b) => a[0] - b[0]); return { name: pic, ms: T[n >> 1][0], all: T };
    },
    async scan() { const top = {}; for (const s of g.scenes) for (let i = 0; i < s.steps.length; i++) for (const [on, q] of s.steps[i].pool ? s.steps[i].pool.flatMap((x, k, l) => (x.fig || k === l.findIndex(y => !y.fig) ? [[false, k]] : [])) : [[false], [true]]) { if (!this.put(s.id, i, on, q)) throw new Error(`can’t get to ${s.id}, step ${i}`); if (on && !(g.S && g.S.stage)) continue; await rest(); await this.ready(); const r = this.draw(3); if (r && (!top[r.name] || top[r.name].ms < r.ms)) top[r.name] = { ms: r.ms, at: [s.id, i, on, q] }; } return Object.entries(top); }
  };
};
const { p, dev, go } = await open('letter', false); await go(); await p.waitForTimeout(400); await p.evaluate(HELP);
const found = await p.evaluate(() => Speed.scan()), rank = found.sort((a, b) => b[1].ms - a[1].ms).slice(0, say ? 40 : 14), out = []; is('every board was drawn', found.length > 30, found.length); await dev.send('Emulation.setCPUThrottlingRate', { rate: SLOW });
// The computer hiccups for a moment now and then. So the frames of a board are spread over five rounds, and the middle one of all of them counts.
// Each round first lets the board run for a moment: what counts is how smoothly it moves, not how long the first picture takes
const all = rank.map(() => []); for (let round = 0; round < 5; round++) for (const [k, [, r]] of rank.entries()) { const m = await p.evaluate(async a => { Speed.put(...a); await new Promise(r => setTimeout(r, 60)); await Speed.ready(); for (let k = 0; k < 3; k++) Speed.draw(5); return Speed.draw(5); }, r.at); all[k].push(...m.all); all[k].name = m.name; }
rank.forEach(([, r], k) => out.push([all[k].name, mid(all[k].map(x => x[0])), r.at, mid(all[k].map(x => x[1]))]));
out.sort((a, b) => b[1] - a[1]); for (const [name, ms, a] of out.slice(0, 10)) is(`${name} (${a.slice(0, 2).join(', step ')}) draws a frame in time`, ms < FRAME, `${ms.toFixed(1)} ms`);
console.log(`first scene after ${Math.round(wait)} ms (limit ${PRESS}) · biggest file ${Math.round(big[0][1] / 1024)} KB (limit ${FILE / 1024}) · slowest frame ${out[0][1].toFixed(1)} ms (limit ${FRAME}): ${out.slice(0, say ? 99 : 5).map(([n, ms, a, j]) => `${n} ${ms.toFixed(1)}${say ? ` (${j.toFixed(1)} before painting)` : ''}${say ? ' in ' + a[0] + '.' + a[1] : ''}`).join(', ')}`);
await browser.close(); server.close(); is.end();
