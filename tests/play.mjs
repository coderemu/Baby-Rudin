// play.mjs: plays scenes the way a person would and complains about anything odd.
//   node tests/play.mjs                       every scene, right answers, 700 × 900
//   node tests/play.mjs all wrong 390 750     every scene, a wrong answer first wherever there is one, on a phone
//   node tests/play.mjs ch2,digits right 390 750 pics    one chapter and one scene, with a picture of every state
import { open, shut, shot } from './browser.mjs';
const [ids = 'all', mode = 'right', w = '700', h = '900', pics = ''] = process.argv.slice(2), WR = mode === 'wrong', log = (...a) => console.log(...a);
const p = await open({ w: +w, h: +h, touch: +w < 500, rm: true }); const all = await p.evaluate(() => Game.scenes.map(s => [s.id, s.ch, !!s.fromData, !!s.gate]));
const want = ids.split(',').flatMap(x => x === 'all' ? all : x === 'data' ? all.filter(s => s[2]) : /^ch\d+$/.test(x) ? all.filter(s => s[1] === +x.slice(2)) : all.filter(s => s[0] === x)).map(s => s[0]);
let bad = 0, n = 0; const fit = {}, seen = new Set(), oops = (...a) => { bad++; log('  !!', ...a); };
const look = () => p.evaluate(() => { const d = Game.debug, s = Game.S, st = d.st; if (!st) return { k: 'map' }; const K = d.K, R = K.quiz.R; return { id: d.sc.id, i: d.i, k: st.k, type: st.data && (st.data.type || 'walk'), stage: s && s.stage, laid: s && s.laid, vd: d.vd && { ok: d.vd.ok, word: d.vd.word }, beat: s && s.beat, busy: !!(s && s.busy), line: s && s.line, k2: s && s.k, round: s && s.i, score: { ...d.score }, over: K.quiz.over, q: st.k === 'quiz' ? { type: R.type, n: K.quiz.n } : null, main: document.querySelector('#main').hidden ? null : document.querySelector('#main').textContent, text: document.querySelector('#card').innerText, wide: document.documentElement.scrollWidth - innerWidth, tall: document.documentElement.scrollHeight - innerHeight }; });
const main = async () => { await p.click('#main', { timeout: 3000 }); await p.waitForTimeout(12); };
// one move in a hand-made scene of levels.js or story.js
const HAND = ([wr, id]) => {
  const g = Game, S = g.S, V = g.V, d = g.debug, st = d.st, live = () => g.tick(), c = t => { const b = [...document.querySelectorAll('#ctl button')].find(b => b.textContent.includes(t) && !b.disabled); if (b) b.click(); return !!b; }, m = () => { const b = document.querySelector('#main'); if (!b.hidden && !b.disabled) { b.click(); return 'main'; } return 'none'; };
  if (id === 'bigger') { if (S.beat === 'play') { S.n = wr ? S.y : S.y + 2; live(); } if (S.beat === 'swap') { S.y = wr ? 3 : 700; live(); } return m(); }
  if (id === 'hole') { if (S.beat === 'hand') { const F = wr ? [[1, 1], [3, 2], [1, 1]][S.k] : [[7, 5], [24, 17], [41, 29]][S.k]; S.a = F[0]; S.b = F[1]; S.val = S.q = F[0] / F[1]; live(); } return m(); }
  if (id === 'gap') { if (st.board === 'strides') { if (S.beat === 'play') { S.n = wr ? (S.k ? 5000 : 12) : (S.k ? 5001 : 13); live(); } return m(); } if (S.beat === 'play') { S.cuts = wr ? 1 : [7, 50, 60000][S.k]; S.show = false; live(); return m(); } if (S.beat === 'rule' || S.beat === 'broken') { S.rule.length = 0; const r = wr || !S.tr ? ['1', '÷', 'w'] : ['1', '÷', 'w', '+', '1']; S.tr = (S.tr || 0) + 1; S.rule.push(...r); st.edited(); live(); } return m(); }
  if (id === 'bed') { if (S.beat === 'play') { V.r = wr ? 1.5 : .6; st.rows(); live(); } return m(); }
  if (id === 'digits') { const D = S.n ? [3, 3] : [4, 1, 4]; S.pick = wr ? D[S.k - 1] + 1 : D[S.k - 1]; live(); return m(); }
  if (id === 'umbrellas') { if (S.beat === 'play') { if (wr) { S.zero = false; S.N = 4; } else { S.zero = true; S.N = S.k ? 30 : 5; } live(); return m(); } if (S.beat === 'cut') { if (!S.seen.half) c('Remove the point 0'); else if (!S.seen.unbounded) c('Remove the right end'); else return m(); return 'c'; } if (S.beat === 'half') { if (S.lost) { c('Put the point 0'); return 'c'; } S.N = 40; live(); return m(); } if (S.beat === 'unbounded' && S.lost) { c('Put the right'); return 'c'; } return m(); }
  if (id === 'steer') { if (S.beat === 'hand') { if (S.hand.length >= 7) return m(); const t = S.hand.reduce((a, h) => a + h.v, 0); c(t < 1.2 ? 'Up' : 'Down'); return 'c'; } if (S.beat === 'rule') { S.below = wr ? '−' : '+'; S.above = wr ? '+' : '−'; live(); return m(); } if (S.beat === 'drag') { S.lo = S.hi = wr ? -1 : 2; S.moved = true; st.calc(); live(); } return m(); }
  if (id === 'first') { if (S.beat === 'play') { const e = S.pos.e, x = S.pos.x, w = e * x * x / (1 + e * x); S.pos.d = wr ? w * 2 : w * .8; live(); } if (S.beat === 'hole') { S.h = S.compact ? (wr ? '0.1' : 'a') : (S.tries ? '0.01' : '0.1'); if (S.compact && wr) S.h = '1'; if (!S.compact && S.tries >= 2) { c('Give up'); return 'c'; } live(); } return m(); }
  return m();
};
// one move in a duel or a proof that comes from a script; says what it expects: true (win), false (lose) or null (can't tell)
const DUEL = wr => {
  const g = Game, S = g.S, st = g.debug.st, sp = st.data, T = sp.type || 'walk', go = v => { g.tick(); document.querySelector('#main').click(); return v; }, pick = k => { document.querySelectorAll('#ctl .pick')[k].click(); };
  if (T === 'walk') { if (S.laid >= S.n) { document.querySelector('#main').click(); return null; } const vis = S.opts.map((o, k) => k).filter(k => !S.out.includes(k)), k = vis.findIndex(k => (S.opts[k].k === S.laid) !== wr); if (k < 0) return DUEL_FALL(); pick(k); return !wr; }
  function DUEL_FALL() { const vis = S.opts.map((o, k) => k).filter(k => !S.out.includes(k)); pick(vis.findIndex(k => S.opts[k].k === S.laid)); return true; }
  if (S.stage === 'intro') { document.querySelector('#main').click(); return null; }
  if (S.stage === 'rule') { const vis = sp.rules.map((r, k) => k).filter(k => !S.out.includes(k)); let k = vis.findIndex(k => !!sp.rules[k].ok !== wr); if (k < 0) { wr = false; k = vis.findIndex(k => !!sp.rules[k].ok); } pick(k); return !wr; }
  if (T === 'band') { if (wr && S.N0 > 1) { S.N = S.N0 - 1; return go(false); } S.N = S.N0; return go(true); }
  if (T === 'win') { if (wr && S.d0 * 1.3 < S.max) { S.d = S.d0 * 1.3; return go(false); } S.d = S.d0 * .95; return go(true); }
  if (T === 'unif') { if (S.best == null) return go(false); if (wr && S.best > 1) { S.n = 1; return go(false); } S.n = S.best; return go(true); }
  if (T === 'cuts') { if (wr && S.best > 1) { S.n = 1; return go(false); } S.n = S.best; return go(true); }
  if (T === 'nb') { if (S.room <= 0) return go(false); if (wr && S.max > S.room) { S.q = S.max; return go(false); } S.q = S.room * .9; return go(true); }
  if (T === 'lin' && S.r.back) { const [a, b, c, d] = S.r.back, D = a * d - b * c; if (!D) return go(false); if (wr) { S.m = [1, 0, 0, 1]; return go(false); } S.m = [d, -b, -c, a].map(v => v / D); return go(true); }
  if (T === 'lin' && !S.r.w) { const D = S.r.det; if (wr && D !== 1) { S.m = [1, 0, 0, 1]; return go(false); } for (let a = -4; a <= 4; a++) for (let e = 0; e <= 4; e++) if (a * e === D) S.m = [a, 1, 0, e]; return go(true); }
  if (T === 'lin') { const id = S.r.w.join() === '1,0,0,1'; if (wr && !id) { S.m = [1, 0, 0, 1]; return go(false); } S.m = S.r.w.slice(); return go(true); }
  if (T === 'mix') { if (wr) { S.c = S.r.c.map((v, i) => v + (i ? 0 : 1)); return go(false); } S.c = S.r.c.slice(); return go(true); }
  if (T === 'turn') { const f = S.r.form; if (f === 'twist') return go(false); if (wr) { S.turns = S.turns.map((_, i) => (i % 2 ? 1 : -1)); return go(false); } S.turns = S.turns.map(() => -1); return go(true); }
  if (T === 'cover') { if (wr) { S.a = 0; S.q = 3; return go(false); } S.a = 1; S.q = 3; return go(true); }
  if (T === 'spot') { const { a, b, R } = S.r, put = x => { S.x = x; g.V.x = x; }; if (!R.all.length) return go(false); if (wr) { put((a + b) / 2 + (S.i === 1 ? .1 : 0)); return go(false); } put(R.all[0] + .01); return go(true); }
  if (T === 'fire') { const R = S.r.R, put = v => { S.rad = g.V.rad = v; }; if (S.r.edge) { if (!wr) S.w = 0; S.is = wr ? 'warm' : 'cold'; return go(!wr); } if (wr) { put(R === 1 && S.i ? .5 : 2.2); return go(false); } put(R === Infinity ? 2.55 : R); return go(true); }
  if (T === 'dust') { const P = g.debug.st.probe, t = P.third(S.y); if (wr) { g.debug.st.steer(t === 'gap' ? 'l' : 'gap'); return false; } if (t === 'gap') { g.debug.st.steer(t); return true; } if (S.dig.length >= 5 && !S.r.out) return go(true); g.debug.st.steer(t); return null; }
  if (T === 'pin') { const F = S.r.fix; if (!F) return go(false); if (!wr) { S.at = F.slice(); g.V.px = F[0]; g.V.py = F[1]; } return go(!wr); }
  if (T === 'lamps') { if (S.r.hand) { S.me = wr ? [.5, .5, .5, .5, .5] : S.r.dim.map(v => +(1 - v).toFixed(2)); return go(!wr); } S.lit = S.r.lamps.map((_, i) => ({ i, how: wr ? 'all' : 'left' })); S.sel = -1; g.render(); return go(!wr && !S.r.hole); }
  if (T === 'diag') { if (wr) { S.you = S.rows[0].slice(); return go(false); } S.you = S.rows.map((r, i) => (r[i] === '0' ? '1' : '0')); return go(true); }
  return null;
};
for (const id of want) {
  await p.evaluate(x => { location.hash = x; }, id); await p.waitForTimeout(90); let guard = 0, idle = 0, kept = false; const once = {}, t0 = Date.now();
  while (guard++ < 420) {
    const s = await look(); if (s.k === 'map' || s.id !== id) break; const key = [id, s.i, s.k, s.type || '', s.stage || '', s.round ?? '', s.laid ?? '', s.over ? 'over' : '', s.beat || '', s.vd ? s.vd.word : '', s.k === 'talk' ? s.line : '', s.q ? s.q.n : '', s.k2 ?? ''].join('.');
    if (s.wide > 0) oops('too wide by', s.wide, key); if (s.tall > 0) { const z = key.replace(/\.(Right|Wrong|Any wins)/, '.vd'); if (!fit[z] || fit[z] < s.tall) fit[z] = s.tall; }
    const junk = s.text.match(/undefined|NaN|\[object|Infinity|\w_\w|~\w|\^\w|\*\*|  \?|&\w+;/); if (junk && !(junk[0] === '\n')) oops('odd text', JSON.stringify(junk[0]), key, s.text.slice(Math.max(0, junk.index - 40), junk.index + 40).replace(/\n/g, ' '));
    if (pics && !seen.has(key)) { seen.add(key); await p.waitForTimeout(120); await shot(p, `${pics}-${String(n++).padStart(3, '0')}-${key.replace(/[^\w.-]+/g, '-').replace(/\.{2,}/g, '.').replace(/[.-]+$/, '')}`); }
    if (s.vd) { await main(); continue; } if (s.busy) { await p.waitForTimeout(120); continue; } if (s.k === 'keep') { kept = true; break; } if (s.k === 'talk') { await main(); continue; }
    if (s.k === 'toy') {
      await p.evaluate(() => { const g = Game, d = g.debug, S = g.S, V = g.V, id = d.sc.id, i = d.i, click = t => { const b = [...document.querySelectorAll('#ctl button')].find(b => b.textContent.includes(t) && !b.disabled); if (b) b.click(); return !!b; };
        if (id === 'letter') click('Take') || click('Divide'); else if (id === 'parts') { S.p = 4; S.q = 8; g.tick(); } else if (id === 'claw') { if (S.seen) click(['Add 3', 'Multiply by 2', 'Multiply by −1', 'Calculate 1'][S.seen.length]); else click('Multiply'); } else if (id === 'far') { if (S.band) { S.c = 2; S.r = 3; } else if (S.near) S.b = S.b < 7 ? 7 : 1; else { S.a = -1; S.b = 4; } g.tick(); } else if (id === 'root') { S.s = S.target ? 1.414 : 4; g.tick(); } else if (id === 'jar') { const n = S.cur; if (n != null) click(n % 6 === 0 ? 'Both' : n % 2 === 0 ? 'Only A' : n % 3 === 0 ? 'Only B' : 'Outside'); } else if (id === 'post') click('Post it'); else if (id === 'cloud') click('Rain, dry road'); else if (id === 'domino') { if (S.sq) click('Add'); else if (!S.push) click('Push'); else if (!S.reach) click('Stand'); else if (S.tried !== 'all' && !V.fall) click('Let go'); } else if (id === 'fence') { V.u = [0, 3, 3, 0, 0, 2][i] || 3; g.tick(); } });
      await p.waitForTimeout(id === 'domino' ? 400 : 40); const t = await look(); if (t.k === 'toy' && /^Next/.test(t.main || '')) await main(); continue;
    }
    if (s.k === 'quiz') {
      if (s.over) { await main(); continue; } const wr = WR && !once[s.i + '.' + s.q.n]; once[s.i + '.' + s.q.n] = 1;
      await p.evaluate(wr => { const K = Game.debug.K.quiz, R = K.R; if (R.type === 'pick') { const o = R.opts.findIndex(x => (wr ? x[1] !== R.right : x[1] === R.right)); document.querySelectorAll('#ctl .pick')[o].click(); return; } let a; if (R.type === 'num') a = wr ? (R.right + 1 <= R.max ? R.right + 1 : R.right - 1) : R.right; else if (R.type === 'frac') { outer: for (let q = 1; q <= 24; q++) for (let x = 0; x <= q; x++) if (R.check(x, q) !== wr) { a = [x, q]; break outer; } } else if (R.type === 'band') { out2: for (let c = -4; c <= 8; c++) for (let r = 1; r <= 5; r++) if (R.check(c, r) !== wr) { a = [c, r]; break out2; } } else a = wr ? 1.39 : 1.414; K.a = a; K.live(); Game.tick(); document.querySelector('#main').click(); }, wr);
      await p.waitForTimeout(20); const v = await look(); if (v.vd && v.vd.ok === wr) oops('the quiz disagrees', key); continue;
    }
    if (s.k === 'play') {
      const kk = [s.i, s.stage || s.beat, s.round ?? s.laid ?? '', s.k2 ?? ''].join('.'), wr = WR && !once[kk]; once[kk] = 1; let act; try { act = s.type ? await p.evaluate(DUEL, wr) : await p.evaluate(HAND, [wr, id]); } catch (e) { oops('could not move', key, e.message.split('\n')[0]); break; } await p.waitForTimeout(s.type ? 12 : 60);
      if (s.type && act !== null) { const v = await look(); if (!v.vd) oops('no verdict after a move', key); else if (v.vd.ok !== act) oops('expected', act, 'got', v.vd.word, key, v.text.slice(-260).replace(/\n/g, ' ')); }
      idle += act === 'none' ? 1 : 0; if (idle > 60) { oops('stuck', key); break; } continue;
    }
  }
  if (!kept) oops('never reached the end', id); else if (process.env.V) log('ok', id, Date.now() - t0, 'ms');
}
if (p.errs.length) oops('page errors', [...new Set(p.errs)].slice(0, 8));
const F = Object.entries(fit).sort((a, b) => b[1] - a[1]); log(`${want.length} scenes, ${mode}, ${w} × ${h}: ${bad ? bad + ' problems' : 'no problems'}. States that scroll: ${F.length}${F.length ? ' (' + F.slice(0, 12).map(([k, v]) => k + ' ' + v + 'px').join(', ') + ')' : ''}`);
await shut(); process.exit(bad ? 1 : 0);
