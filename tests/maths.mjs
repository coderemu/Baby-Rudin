// maths.mjs: is the mathematics right? Every rule, every generated question and every attack is checked by a second,
// independent calculation, and broken versions have to be caught. No browser needed.
import { suite, games, plain } from './lib.mjs';
const is = suite('maths'), { Core, Expr, SceneData, Duels } = games(), { Q, q, rng } = Core, TWO = q(2), sq = p => p.mul(p), show = p => `${p.n}/${p.d}`, r = rng(9);
const rnd = (lo, hi, e) => new Q(BigInt(Math.round((lo + (hi - lo) * r()) * 10 ** e)), 10n ** BigInt(e)), int = (a, b) => a + Math.floor(r() * (b - a + 1));

/* ---------- exact fractions ---------- */
is('rounding up', q(7, 2).ceil() === 4n && q(-7, 2).ceil() === -3n && q(4).ceil() === 4n); is('rounding down', q(7, 2).floor() === 3n && q(-7, 2).floor() === -4n); is('reading decimals', Q.of('0.30').cmp(q(3, 10)) === 0 && Q.of('1e-7').cmp(new Q(1n, 10n ** 7n)) === 0);
{ let bad = 0; for (let i = 0; i < 3000; i++) { const x = q(int(-200, 199), int(1, 30)), y = x.add(q(int(1, 60), int(1, 200))), k = BigInt(int(1, 40)); let want = null; for (let p = x.mul(new Q(k)).floor() - 3n; p <= y.mul(new Q(k)).ceil() + 3n; p++) { const f = new Q(p, k); if (f.cmp(x) > 0 && f.cmp(y) < 0) { want = p; break; } } if (Core.cutInGap(x, y, k) !== want) bad++; } is('1.20: a stride in the gap is found exactly when there is one', bad === 0, bad); }

/* ---------- 1.1: the machine that always finds a better fraction ---------- */
{ const M = p => p.mul(TWO).add(TWO).div(p.add(TWO)); let p = q(1), chain = [show(p)], bad = 0, fixed = 0; for (let i = 0; i < 5; i++) { p = M(p); chain.push(show(p)); } is('1 → 4/3 → 7/5 → …', chain.join() === '1/1,4/3,7/5,24/17,41/29,140/99', chain);
  for (let i = 0; i < 8000; i++) { const p = i % 2 ? rnd(.001, 1.41421356, 1 + i % 8) : rnd(1.41421357, 3, 1 + i % 8); if (p.n <= 0n) continue; const s = sq(p).cmp(TWO), m = M(p); if (s < 0 ? !(m.cmp(p) > 0 && sq(m).cmp(TWO) < 0) : !(m.cmp(p) < 0 && sq(m).cmp(TWO) > 0)) bad++; if (s < 0 && sq(p.add(q(1, 1000))).cmp(TWO) >= 0) fixed++; } is('it always goes closer and never over the hole', bad === 0, bad); is('a fixed step of 0.001 would be caught', fixed > 0); }
/* 1.21: the step h in the proof keeps y² under 2 */
{ let bad = 0; for (let i = 0; i < 8000; i++) { const y = rnd(.0001, 1.41421356, 1 + i % 9); if (y.n <= 0n) continue; const h = TWO.sub(sq(y)).div(y.mul(TWO).add(TWO)); if (h.n <= 0n || h.cmp(q(1)) > 0 || sq(y.add(h)).cmp(TWO) >= 0) bad++; } is('1.21: y can always be a little bigger', bad === 0, bad); }
/* 1.20: the rules the player can build */
for (const t of ['1 ÷ w + 1', '2 ÷ w', '( 1 + w ) ÷ w', '1000 ÷ w']) { const T = t.split(' '); is(`“${t}” survives and is proved`, Core.attackGapRule(T).ok && Core.proveGapRule(Core.parse(T)).proved); } for (const t of ['1 ÷ w', '1000', 'w', '1 ÷ w − 1', '10 × w', '1 ÷ ( w × 2 )', '1 ÷ w − w']) { const T = t.split(' '), a = Core.attackGapRule(T); is(`“${t}” is beaten, by an example that really beats it`, !a.ok && Core.cutInGap(a.x, a.y, a.q) === null && !Core.proveGapRule(Core.parse(T)).proved); }
/* 4.19: the widest window at x, against a dense look */
{ let bad = 0; for (let i = 0; i < 400; i++) { const e = Math.exp(r() * 8 - 5), x = Math.exp(-r() * 6), d = e * x * x / (1 + e * x); let a = 0, b = 0; for (let k = 1; k < 200; k++) for (const s of [-1, 1]) { const t = x + s * d * k / 200 * .9999, u = x + s * d * 1.02 * k / 200; if (t > 0 && t <= 1) a = Math.max(a, Math.abs(1 / t - 1 / x)); if (u > 0 && u <= 1) b = Math.max(b, Math.abs(1 / u - 1 / x)); } if (!(a < e) || !(b >= e * .999)) bad++; } is('4.18: the widest δ is exactly εx²/(1 + εx)', bad === 0, bad); }
for (const c of ['1', '0.1', '0.01', '0.000001']) is(`4.18: δ = ${c} for the whole road is beaten near 0`, !Core.attackWindowRule(c, 'early', q(0)).ok); is('4.19: on [a, 1] one δ is enough', Core.attackWindowRule('a', 'early', q(1, 10)).ok);
/* 3.54: steering */
for (const S of [-2, -.8, 0, .693, 1.2, 3]) is(`3.54: the balloon ends up at ${S}`, Math.abs(Core.steer(S, S, 60000, 'h').tot[60000] - S) < .01);

/* ---------- the rules of all duels that come from scripts ---------- */
// simple numbers belong to it: a rule often breaks, or only just holds, exactly there
const LOG = (lo, hi, n) => { const T = [...Array(n)].map((_, i) => hi * (lo / hi) ** (i / (n - 1))); return [...new Set([...T.map(v => +v.toPrecision(1)).filter(v => v >= lo && v <= hi), ...T])]; }, whole = (f, v) => { const t = 1e-9 * Math.max(1, Math.abs(v)); return Math.max(1, f[0] === '>' ? Math.floor(v + t) + 1 : Math.ceil(v - t)); };
const val = s => Expr.val(s), rule = (f, vars) => Expr.fn(f.replace(/^>/, ''), vars); let seen = 0;
const CHECK = {
  // from N on, every term stays inside (or above, or close to each other)
  band(d) { const top = 9000, m = d.seq.replace(/\s/g, '').match(/^sum\(k,1,n,(.*)\)$/), s = [0]; if (m) { const f = Expr.fn(m[1], ['k']); for (let n = 1; n <= top; n++) s[n] = s[n - 1] + f(n); } else { const f = Expr.fn(d.seq, ['n']); for (let n = 1; n <= top; n++) s[n] = f(n); } const L = d.to == null ? 0 : val(d.to), E = d.eps.map(val), lo = d.mode === 'up' ? E[0] / 2 : 1e-6, hi = d.mode === 'up' ? 60 : 1;
    return R => { const f = rule(R.f, ['e']); for (const e of LOG(lo, hi, 120)) { const N = whole(R.f, f(e)); if (N > top / 3) continue; let mn = Infinity, mx = -Infinity; for (let n = Math.max(1, N); n <= top; n++) { const v = s[n]; if (d.mode === 'up' ? !(v > e) : d.mode === 'cauchy' ? false : !(Math.abs(v - L) < e)) return false; if (v < mn) mn = v; if (v > mx) mx = v; } if (d.mode === 'cauchy' && !(mx - mn < e)) return false; } return true; }; },
  // everything in the window stays in the band
  win(d) { const f = Expr.fn(d.f), on = d.on.map(val), P = d.pts ? d.pts.map(val) : null; return R => { const g = rule(R.f, ['e', 'x']); for (const e of LOG(1e-3, 2, 80)) for (let i = 0; i < 9; i++) { const p = P ? P[0] + (P[1] - P[0]) * i / 8 : val(d.at[0]), D = g(e, p), L = d.to != null ? val(d.to) : f(p); if (!(D > 0)) return false; for (let k = 1; k <= 300; k++) for (const t of [p + D * k / 300 * .99999, p - D * k / 300 * .99999]) if (t >= on[0] && t <= on[1] && t !== p && isFinite(f(t)) && !(Math.abs(f(t) - L) < e)) return false; } return true; }; },
  // one n for the whole road
  unif(d) { const fn = Expr.fn(d.fn, ['n', 'x']), f = Expr.fn(d.f), on = d.on.map(val); return R => { const g = rule(R.f, ['e']); for (const e of LOG(1e-5, 1, 60)) { const n = whole(R.f, g(e)); if (n > 400) continue; for (const m of [n, n + 1, n * 2, n * 5]) for (let i = 0; i <= 500; i++) { const x = on[0] + (on[1] - on[0]) * i / 500; if (!(Math.abs(fn(m, x) - f(x)) < e)) return false; } } return true; }; },
  // x² is monotonic, so upper minus lower sum over n equal pieces is exactly (f(b) − f(a))(b − a)/n
  cuts(d) { const f = Expr.fn(d.f), [a, b] = d.on.map(val); return R => { const g = rule(R.f, ['e']); return LOG(.01, 1, 200).every(e => (f(b) - f(a)) * (b - a) / whole(R.f, g(e)) < e); }; },
  nb(d) { const [a, b] = d.set.slice(1, -1).split(',').map(val); return R => { const g = rule(R.f, ['x']); for (let k = 1; k < 2000; k++) { const p = a + (b - a) * k / 2000, D = g(p); if (!(D > 0) || p - D < a - 1e-12 || p + D > b + 1e-12) return false; } return true; }; },
  cover() { return R => { const g = rule(R.f, ['e', 'n']); return [1, .1, .001].every(e => { let t = 0; for (let n = 1; n <= 4000; n++) t += g(e, n); return t <= e * (1 + 1e-9); }); }; }
};
for (const s of SceneData) for (const d of s.steps) if (d.k === 'duel' && d.rules && CHECK[d.type]) { const good = CHECK[d.type](d); for (const R of d.rules) { seen++; is(`${s.id}, ${d.type}: “${plain(R.t)}” is ${R.ok ? 'right' : 'wrong'}`, good(R) === !!R.ok); if (!R.ok) is(`${s.id}: the wrong rule says why`, R.why); } } is('rules of duels checked', seen >= 40, seen);
// maps with a wanted area can be laid, twisted rings can't be closed
{ const s = SceneData.find(x => x.id === 'corners').steps.find(x => x.type === 'turn'), open = (t, form) => t.some((v, i) => { const j = (i + 1) % t.length; return form === 'row' && !j ? false : form === 'twist' && !j ? v === t[j] : v !== t[j]; }); for (const l of s.lay) { let can = false; const n = +l.m[1]; for (let b = 0; b < 2 ** n; b++) if (!open([...Array(n)].map((_, i) => (b >> i & 1 ? 1 : -1)), l.m[0])) can = true; is(`10.29: a ${l.m[0]} of ${n} ${can ? 'can' : 'can’t'} be laid so that all inner edges cancel`, can === (l.m[0] !== 'twist')); } }
{ const s = SceneData.find(x => x.id === 'tunes').steps.find(x => x.type === 'mix'); for (const w of s.want) { const f = x => w.m.reduce((a, c, i) => a + c * Math.sin((i + 1) * x), 0), N = 4000; w.m.forEach((c, i) => { let t = 0; for (let k = 0; k < N; k++) { const x = 2 * Math.PI * (k + .5) / N; t += f(x) * Math.sin((i + 1) * x); } is(`8.9: humming along finds volume ${c}`, Math.abs(t * 2 / N - c) < 1e-9); }); } }

// every map can be made with the numbers −4 to 4, and every bent country has a way back or lies on one line
for (const s of SceneData) for (const d of s.steps) if (d.k === 'duel' && d.type === 'lin') for (const w of d.want) { const ok = v => v.every(x => Number.isInteger(x) && Math.abs(x) <= 4); if (w.m) is(`${s.id}: the tile ${w.m} can be laid`, w.m.length === 4 && ok(w.m)); else if (w.back) { const [a, b, c, e] = w.back, D = a * e - b * c, V = [e, -b, -c, a].map(x => x / D); is(`${s.id}: ${w.back} ${D ? 'can be bent back' : 'lies on one line'}`, D === 0 || (ok(V) && V[0] * a + V[1] * c === 1 && V[0] * b + V[1] * e === 0 && V[2] * a + V[3] * c === 0 && V[2] * b + V[3] * e === 1)); } else is(`${s.id}: a tile of area ${w.det} exists`, Math.abs(w.det) <= 16); }

/* ---------- the five boards for a finger (duels2.js): what a board accepts, against a second calculation ---------- */
const board = type => { const s = SceneData.find(x => x.steps.some(d => d.k === 'duel' && d.type === type)), d = s && s.steps.find(x => x.type === type); return d && { d, step: Duels.KIND[type](d) }; };
// every board has one right rule that Any can't break, and breaks the wrong ones with a reason
const attack = type => { const { d, step } = board(type); for (const R of d.rules) { const broke = step.probe.test({ ...R, f: R.f && Duels.ruleFn[type] ? Expr.fn(R.f, Duels.ruleFn[type]) : null }); is(`${type}: “${plain(R.t)}” ${R.ok ? 'survives' : 'breaks'}`, !broke === !!R.ok, broke); if (!R.ok) is(`${type}: “${plain(R.t)}” breaks with a reason`, broke && broke.why && broke.at); } };
// 5.10: slopes from a fine grid of small steps, not from the board's own search
{ const { d, step } = board('spot'), { rounds, reach } = step.probe; let won = 0; d.rounds.forEach((q, i) => {
    const f = Expr.fn(q.f || d.f), [a, b] = [val(q.a), val(q.b)], m = (f(b) - f(a)) / (b - a), N = 60000, h = (b - a) / N, k = j => (f(a + (j + 1) * h) - f(a + j * h)) / h, found = []; let top = 0;
    for (let j = 1; j < N - 1; j++) { const p = k(j - 1) - m, n = k(j) - m; top = Math.max(top, Math.abs(k(j))); if (p * n <= 0 && Math.abs(n - p) < .01) { const s = a + j * h; if (s - a > 3 * h && b - s > 3 * h && !found.some(t => Math.abs(t - s) < 4 * h)) found.push(s); } }
    const R = rounds[i].R; is(`5.10: from ${a} to ${b} the grid finds the ${R.all.length} spots of the board`, found.length === R.all.length && found.every((s, j) => Math.abs(s - R.all[j]) < 3 * h), found); if (found.length) won++; else is('5.10: only the road with a corner has no such spot', /abs/.test(q.f));
    let bad = 0; for (let j = 0; j <= 400; j++) { const x = a + (b - a) * j / 400, t = (f(x + 1e-6) - f(x - 1e-6)) / 2e-6, near = Math.abs(t - m) < .05 * top, yes = reach(R, a, b, x) !== undefined; if (yes && !(near && x > a && x < b) || (near && !yes && found.some(s => Math.abs(s - x) < .02 * (b - a)))) bad++; } is(`5.10: from ${a} to ${b} the board accepts what’s close and nothing else`, !bad, bad); });
  is('5.10: three roads can be won, one can’t', won === 3 && d.rounds.length === 4); is('5.10: on [−2, 1] the flat end isn’t counted', rounds[2].R.all.length === 1 && Math.abs(rounds[2].R.all[0] + 1) < 1e-6); attack('spot'); }

/* ---------- numbers named in the figures and texts ---------- */
const near = (what, a, b, e = 1e-3) => is(what, Math.abs(a - b) < e, a); const H = n => { let t = 0; for (let k = 1; k <= n; k++) t += 1 / k; return t; };
is('letter 4: after ten thousand terms not even at 10', H(10000) < 10, H(10000)); near('3.31: (1 + 1/n)ⁿ goes to e', (1 + 1e-7) ** 1e7, Math.E, 1e-6); near('8.20: Γ(1/2) is √π', (() => { let t = 0; const n = 4e5, h = 12 / n; for (let i = 0; i < n; i++) { const x = (i + .5) * h; t += 2 * Math.exp(-x * x) * h; } return t; })(), Math.sqrt(Math.PI), 1e-6); near('8.16: Σ1/n² is π²/6', (() => { let t = 0; for (let k = 1; k <= 2e5; k++) t += 1 / k / k; return t; })(), Math.PI ** 2 / 6, 1e-4);
is('7.1: at x = 0.99 the road is under 0.01 from night 459 on', .99 ** 459 < .01 && .99 ** 458 >= .01);
is.end();
