/* duels.js: games made from data. A script says which numbers and rules belong to a duel; this file plays it.
   Every duel has the same two parts:
     1. rounds: Any makes a move, you answer with a number, and the worst case is shown on the board
     2. the rule: you pick one answer that always works, and Any attacks it with 1,000 moves
   A rule that survives is only "tested". The reason that follows (why) is the proof.
   Types: band (ε and N), win (ε and δ), unif (one n for every x), cuts (slabs under a hill), nb (room around a point),
   lin (a map of the plane), diag (a row that is not on the list), mix (the notes in a tune), turn (tiles whose inner
   edges cancel), cover (endlessly many pieces, ε long together). spot, fire, dust, pin and lamps are in duels2.js.
   walk is a proof, one stone per line.                                                                            */
(function (G) {
  'use strict';
  const g = G.Game, U = g.U, V = g.V, E = G.Expr, B = G.Boards, { nice, comma } = B, RM = B.still;
  const val = s => E.val(s), it = t => `<i>${t}</i>`, shuffle = (a, r) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const rand = () => G.Core.rng((Date.now() ^ (Math.random() * 1e9)) >>> 0);
  // 1,000 moves of Any, always the same ones, so a rule that fails fails every time. Simple numbers come first
  // (0.5, 0.4, …, then 0.48, 0.45, …), so that a broken rule breaks at a number you can check in your head
  const tries = (lo, hi, n = 1000) => { const T = [...Array(n)].map((_, i) => hi * (lo / hi) ** (i / (n - 1))), a = Math.min(lo, hi), b = Math.max(lo, hi), like = k => T.map(v => +v.toPrecision(k)).filter(v => v >= a && v <= b); return [...new Set([...like(1), ...like(2), ...T])].slice(0, n); };

  // the whole number a rule names: "above 25/ε²" is the first one above. 25/0.2² is 624.9999999999999 in a computer, and that has to count as 625
  const whole = (rule, v) => { const t = 1e-9 * Math.max(1, Math.abs(v)); return Math.max(1, rule.gt ? Math.floor(v + t) + 1 : Math.ceil(v - t)); };

  /* ---------- the part all duels share ---------- */
  // o: rounds (list), deal(S, move), ctl(S), tell(S), verdict(S) → [ok, why, word], cards(S), say(S), hint(S), test(rule) → null or a story of how it broke
  function make(spec, o) {
    const step = {
      k: 'play', board: o.board || 'fig', chip: spec.chip || 'Duel', data: spec,
      start() { const S = g.S = { stage: spec.intro ? 'intro' : 'play', i: 0, out: [], fig: o.fig }; step.deal(S); },
      deal(S) { S.shown = false; for (const k of ['bad', 'pt', 'hit']) S[k] = null; o.deal(S, o.rounds[S.i]); g.kick(); },
      ui() {
        const S = g.S; if (S.stage === 'intro') return { key: 'intro', pop: 1, lab: `Round 1 of ${o.rounds.length}`, cards: o.cards(S).map(c => (c.who === 'some' ? { ...c, v: null } : c)), now: 0, say: ['any', 'talk', spec.intro], main: ['Start', () => { S.stage = 'play'; g.render(true); }] };
        if (S.stage === 'rule') return {
          key: 'rule' + S.out.length, pop: 1, lab: 'The rule', cards: o.cards(S, true), now: 1, say: ['any', 'smug', spec.askrule || `Choose a rule for ${o.gives}. It must be correct for every ${o.every || `${it('ε')} &gt; 0`}.`], hint: spec.hint,
          tell: S.run ? `<p>Any tests the rule: ${comma(S.run)}</p>` : '', ctl: () => spec.rules.map((r, k) => S.out.includes(k) ? null : U.btn(r.t, () => step.rule(k), { cls: 'pick wide', off: !!S.busy }))
        };
        const go = typeof o.go === 'function' ? o.go(S) : o.go || 'Check'; // a board without this button right now says null
        return { key: 'r' + S.i + (S.again || ''), pop: 1, lab: `Round ${S.i + 1} of ${o.rounds.length}`, cards: o.cards(S), now: o.now == null ? 1 : o.now, say: ['any', S.i ? 'smug' : 'talk', o.say(S)], tell: o.tell ? o.tell(S) : '', hint: o.hint ? o.hint(S) : spec.hint, grab: o.grab, ctl: () => o.ctl(S), main: go ? [go, () => step.check()] : null };
      },
      check() {
        const S = g.S; if (S.busy) return; S.shown = true; const [ok, why, word] = o.verdict(S); g.kick();
        g.round(ok, why, () => { if (ok || word) { S.i++; S.again = 0; if (S.i < o.rounds.length) step.deal(S); else if (spec.rules && spec.rules.length) step.toRule(S); else return g.next(); } else { S.shown = false; S.bad = S.pt = S.hit = null; S.again = (S.again || 0) + 1; if (o.retry) o.retry(S); } g.render(true); }, word ? { word } : {});
      },
      toRule(S) { S.stage = 'rule'; S.shown = false; S.bad = S.pt = null; if (o.toRule) o.toRule(S); },
      rule(k) {
        const S = g.S, r = spec.rules[k]; if (S.busy) return; const broke = o.test(r), done = () => { S.busy = false; S.run = 0; if (broke && broke.show) broke.show(S); g.kick(); const ok = !broke; if (ok !== !!r.ok) console.warn('Rule and script disagree:', r.t); g.round(ok, ok ? (spec.why || 'Any found no move that breaks the rule. This is a test, not a proof.') : `${broke.why}${r.why ? ' ' + r.why : ''}`, () => { if (ok) return g.next(); S.out.push(k); S.bad = S.pt = null; if (o.toRule) o.toRule(S); g.render(true); }); };
        if (RM) return done(); S.busy = true; S.run = 1; g.render(true); [90, 230, 400, 600, 830].forEach((ms, i) => g.later(ms, () => { S.run = Math.max(1, Math.round((broke ? broke.at || 612 : 1000) * [.02, .07, .2, .55, 1][i])); if (o.flick) o.flick(S, i); g.tick(); })); g.later(1080, done);
      },
      point: o.point && ((type, x, y) => (g.S.stage === 'play' && !g.S.busy ? o.point(g.S, type, x, y) : false))
    };
    step.probe = { test: o.test }; return step;
  }
  const mv = (id, who, t, v) => ({ id, who, t, v });

  // the terms of a sequence, remembered; a sum from 1 to n is built up step by step
  function terms(src) { const memo = [0], m = src.replace(/\s/g, '').match(/^sum\((\w),1,n,(.*)\)$/), f = m && !/\bn\b/.test(m[2]) ? E.fn(m[2], [m[1]]) : null, g = f ? null : E.fn(src, ['n']); return n => { if (memo[n] !== undefined) return memo[n]; if (!f) return (memo[n] = g(n)); for (let k = memo.length; k <= n; k++) memo[k] = memo[k - 1] + f(k); return memo[n]; }; }

  /* ---------- band: ε first, then N; the tail has to stay inside ---------- */
  function band(sp) {
    const up = sp.mode === 'up', cau = sp.mode === 'cauchy', s = terms(sp.seq), L = sp.to == null ? 0 : val(sp.to), cap = sp.cap || 400, top = cap * 3, D = new Float64Array(top + 2), nm = sp.name || '_s_~n~', H = t => g.small(t.replace(/_([^_]+)_/g, '<i>$1</i>'));
    // D[n]: how bad the tail from n on can get
    if (up) { D[top + 1] = Infinity; for (let n = top; n; n--) D[n] = Math.min(D[n + 1], s(n)); } else if (cau) { let a = Infinity, b = -Infinity; for (let n = top; n; n--) { a = Math.min(a, s(n)); b = Math.max(b, s(n)); D[n] = b - a; } } else for (let n = top; n; n--) D[n] = Math.max(D[n + 1], Math.abs(s(n) - L));
    const good = (N, e) => (up ? D[N] > e : D[N] < e), first = e => { let a = 1, b = top; if (good(1, e)) return 1; while (b - a > 1) { const m = (a + b) >> 1; if (good(m, e)) b = m; else a = m; } return b; };
    const off = (N, e) => { if (cau) { let a = s(N), b = a; for (let n = N; n <= top; n++) { a = Math.min(a, s(n)); b = Math.max(b, s(n)); if (!(b - a < e)) return n; } return N; } for (let n = Math.min(top, first(e)); n >= N; n--) if (up ? !(s(n) > e) : !(Math.abs(s(n) - L) < e)) return n; return N; };
    const rounds = sp.eps.map(t => ({ t, e: val(t) })), eT = r => nice(r.e), W = sp.word || {}, sym = up ? 'y' : 'ε', dist = n => nice(Math.abs(s(n) - L));
    const say = (bad, N, e) => cau ? `From ${it('N')} = ${N} on, two terms have the distance ${nice(D[N])}. This is not less than ${nice(e)}.` : up ? `At ${it('n')} = ${comma(bad)} the term is ${nice(s(bad))}. This is not above ${nice(e)}.` : `At ${it('n')} = ${comma(bad)} the distance is ${dist(bad)}. This is not less than ${nice(e)}.`;
    const step = make(sp, {
      fig: `seq s ${sp.seq.replace(/\s/g, '')} ${nm}`, rounds, go: `Check ${it('N')}`, gives: it('N'), every: up ? it('y') : null,
      deal(S, r) { S.r = r; S.N0 = first(r.e); S.top = Math.max(12, Math.ceil(S.N0 * 2.2) + 4); S.N = 1; S.view = S.top; S.seq = s; const m = up ? [0, Math.max(r.e * 1.35, s(S.top) * 1.05)] : [L, r.e * 2.6]; if (V.z == null) { V.a = m[0]; V.z = m[1]; } else { g.to('a', m[0], 700); g.to('z', m[1], 700); } S.before = () => { if (up) S.yy = [Math.min(0, s(1) - .2 * V.z), V.z]; else if (cau) { const q = mid(S.N); S.yy = [q - V.z, q + V.z]; } else S.yy = [L - V.z, L + V.z]; S.band = up ? [S.r.e, 0, `_y_ = ${nice(S.r.e)}`, 1] : [cau ? mid(S.N) : L, cau ? S.r.e / 2 : S.r.e, `_ε_ = ${nice(S.r.e)}`]; }; },
      ctl: S => [U.rng({ label: `Your ${it('N')}`, get: () => S.N, set: v => { S.N = Math.round(v); }, min: 1, max: S.top, step: 1, log: S.top > 60, fmt: v => comma(v) })],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + (up ? `${it('y')} = ${eT(S.r)}. Find an ${it('N')}. All terms from ${it('N')} on must be above ${it('y')}.` : cau ? `${it('ε')} = ${eT(S.r)}. Find an ${it('N')}. Any two terms from ${it('N')} on must have a distance less than ${it('ε')}.` : `${it('ε')} = ${eT(S.r)}. Find an ${it('N')}. From ${it('N')} on, the distance to ${sp.toname || B.nice(L)} must be less than ${it('ε')}.`),
      hint: S => sp.hint || (up ? 'Move the slider until all dots in the yellow part are above the line.' : 'Move the slider until all dots in the yellow part are in the band. All terms from N on are important, not only the first one.'),
      cards: (S, rule) => [mv('e', 'any', up ? `For any number ${it('y')}` : `For any ${it('ε')} &gt; 0`, rule ? null : eT(S.r)), mv('n', 'some', `there is some ${it('N')}`, rule ? null : comma(S.N)), mv('m', 'any', cau ? `so that for any ${it('n')}, ${it('m')} ≥ ${it('N')}` : `so that for any ${it('n')} ≥ ${it('N')}`), mv('g', 'goal', sp.goal || (up ? `${H(nm.split(' = ')[0])} &gt; ${it('y')}` : cau ? `their distance is less than ${it('ε')}` : `|${H(nm.split(' = ')[0])} − ${nice(L).replace('−', '−')}| &lt; ${it('ε')}`))],
      verdict(S) { if (good(S.N, S.r.e)) return [true, cau ? `From ${it('N')} = ${comma(S.N)} on, the largest distance between two terms is ${nice(D[S.N])}.` : up ? `From ${it('N')} = ${comma(S.N)} on, all tested terms are above ${nice(S.r.e)}. The smallest one is ${nice(D[S.N])}.` : `From ${it('N')} = ${comma(S.N)} on, all tested terms are in the band. The largest distance is ${nice(D[S.N])}.`]; S.bad = off(S.N, S.r.e); return [false, say(S.bad, S.N, S.r.e) + (up || cau ? '' : ` All terms from ${it('N')} on must be in the band.`)]; },
      toRule(S) { S.N = 0; S.r = rounds[rounds.length - 1]; },
      flick(S, i) { S.r = { e: up ? rounds[0].e * (1 + i) : rounds[0].e / (1.6 ** i) }; },
      test(rule) { const T = up ? tries(rounds[rounds.length - 1].e * 1.6, rounds[0].e * .5) : tries(minEps(), Math.max(1, rounds[0].e * 2)); for (let k = 0; k < T.length; k++) { const e = T[k], v = rule.f(e), N = whole(rule, v); if (!(N <= top)) continue; if (!good(N, e)) { const n = off(N, e); return { at: k + 1, why: `Any tested ${it(sym)} = ${nice(e)}. Your rule gives ${it('N')} = ${comma(N)}. ${say(n, comma(N), e)}`, show(S) { S.r = { e }; S.N = N; S.bad = cau ? 0 : n; S.view = Math.max(12, Math.ceil(n * 1.5)); V.z = up ? Math.max(e * 1.35, s(S.view)) : e * 2.6; } }; } } return null; }
    });
    const mid = N => { let a = Infinity, b = -Infinity; for (let n = Math.max(1, N); n <= Math.min(top, Math.max(N * 6, 400)); n++) { const v = s(n); if (v < a) a = v; if (v > b) b = v; } return (a + b) / 2; }, minEps = () => { const e = rounds[rounds.length - 1].e; let m = e; for (let k = 0; k < 40 && first(m * .9) < cap; k++) m *= .9; return m; };
    step.probe = { good, first, rounds, s, L, D, top, minEps }; return step;
  }

  /* ---------- win: ε first, then δ; everything in the window has to stay in the band ---------- */
  function win(sp) {
    const f = E.fn(sp.f), on = sp.on.map(val), P = sp.at.map(val), rounds = sp.eps.map((t, i) => ({ e: val(t), p: P[Math.min(i, P.length - 1)] })), lim = sp.to != null, Lof = p => (lim ? val(sp.to) : f(p)), pt = sp.letter || 'p', mvr = pt === 'x' ? 't' : 'x', fv = sp.value || `${it('f')}(${it(mvr)})`, N = 700;
    // the point nearest to p that breaks the promise, or null
    const bad = (p, d, e) => { const L = Lof(p); for (let i = 1; i <= N; i++) { const h = d * (i === N ? 1 - 1e-7 : i / N); for (const t of [p + h, p - h]) if (t >= on[0] && t <= on[1]) { const v = f(t); if (isFinite(v) && !(Math.abs(v - L) < e)) return t; } } if (!lim && !(Math.abs(f(p) - L) < e)) return p; return null; };
    const best = (p, e) => { let a = 0, b = on[1] - on[0]; if (!bad(p, b, e)) return b; for (let k = 0; k < 40; k++) { const m = (a + b) / 2; if (bad(p, m, e) == null) a = m; else b = m; } return a; }, many = P.length > 1;
    const step = make(sp, {
      fig: `plot on ${sp.on.join(' ')} ; f ${sp.f.replace(/\s/g, '')} ; hill ${sp.f.replace(/\s/g, '')}${sp.more ? ' ; ' + sp.more : ''}`, rounds, go: `Check ${it('δ')}`, gives: it('δ'), every: many ? `${it(pt)} and every ${it('ε')} &gt; 0` : null, grab: false,
      deal(S, r) { S.r = r; const L = Lof(r.p); S.d0 = best(r.p, r.e); S.max = Math.min((on[1] - on[0]) / 2, Math.max(S.d0 * 2.6, 1e-6)); S.d = S.max; const hx = Math.min(on[1] - on[0], S.max * 1.5), hy = r.e * 2.3; if (V.hx == null) Object.assign(V, { hx: (on[1] - on[0]) / 2, hy: hy * 2, cx: r.p, cy: L }); g.to('hx', hx, 800); g.to('hy', hy, 800); g.to('cx', r.p, 800); g.to('cy', L, 800); S.before = () => { S.on = [Math.max(on[0], V.cx - V.hx), Math.min(on[1], V.cx + V.hx)]; if (S.on[1] - S.on[0] < 1e-9) S.on = on; S.y = [V.cy - V.hy, V.cy + V.hy]; S.band = [L, S.r.e, `_ε_ = ${nice(S.r.e)}`]; S.win = S.d ? [S.r.p, S.d, `_δ_ = ${nice(S.d)}`, lim] : null; S.xt = [[S.r.p, `_${pt}_ = ${nice(S.r.p)}`]]; }; },
      ctl: S => [U.rng({ label: `Your ${it('δ')}`, get: () => S.d, set: v => { S.d = +v.toPrecision(3); }, min: S.max / 100, max: S.max, step: S.max / 100, fmt: v => nice(v) })],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + (many ? `${it(pt)} = ${nice(S.r.p)} and ${it('ε')} = ${nice(S.r.e)}. Find a ${it('δ')}.` : `${it('ε')} = ${nice(S.r.e)}. Find a ${it('δ')} for ${it(pt)} = ${nice(S.r.p)}.`),
      hint: () => sp.hint || 'Make δ smaller until the whole graph in the yellow window is in the band.',
      cards: (S, rule) => [mv('e', 'any', (many ? `For any point ${it(pt)} and any` : 'For any') + ` ${it('ε')} &gt; 0`, rule ? null : (many ? nice(S.r.p) + ', ' : '') + nice(S.r.e)), mv('d', 'some', `there is some ${it('δ')} &gt; 0`, rule ? null : nice(S.d)), mv('t', 'any', `so that any ${it(mvr)} closer than ${it('δ')} to ${it(pt)}` + (lim ? ` (but not ${it(pt)})` : '')), mv('g', 'goal', sp.goal || `has ${fv} closer than ${it('ε')} to ${lim ? nice(Lof(P[0])) : `${it('f')}(${it(pt)})`}`)],
      verdict(S) { const t = bad(S.r.p, S.d, S.r.e); if (t == null) return [true, `For all tested ${it(mvr)} in your window, the distance from ${fv} to ${nice(Lof(S.r.p))} is less than ${nice(S.r.e)}.`]; S.pt = [t, f(t), 'any']; return [false, `${it(mvr)} = ${nice(t)} is in your window. There, ${fv} is ${nice(f(t))}. The distance is ${nice(Math.abs(f(t) - Lof(S.r.p)))}, and this is not less than ${nice(S.r.e)}.`]; },
      toRule(S) { S.d = 0; },
      flick(S, i) { S.r = { ...S.r, e: rounds[0].e / 1.7 ** i }; },
      test(rule) { const T = tries(sp.least ? val(sp.least) : 1e-3, Math.max(1, rounds[0].e * 2), 1000), R = sp.pts ? sp.pts.map(val) : null, rr = G.Core.rng(11); for (let k = 0; k < T.length; k++) { const e = T[k], p = R ? R[0] + (R[1] - R[0]) * (k % 5 ? rr() : k % 2) : P[0], d = rule.f(e, p); if (!(d > 0)) return { at: k + 1, why: `With ${it('ε')} = ${nice(e)}${R ? ` and ${it(pt)} = ${nice(p)}` : ''} your rule gives ${it('δ')} = ${nice(d)}. But ${it('δ')} must be above 0.` }; const t = bad(p, d, e); if (t != null) return { at: k + 1, why: `Any tested ${R ? `${it(pt)} = ${nice(p)}, ` : ''}${it('ε')} = ${nice(e)}. Your rule gives ${it('δ')} = ${nice(d)}. At ${it(mvr)} = ${nice(t)} the distance is ${nice(Math.abs(f(t) - Lof(p)))}.`, show(S) { S.r = { e, p }; S.d = d; S.pt = [t, f(t), 'any']; V.cx = p; V.cy = Lof(p); V.hx = d * 1.5; V.hy = Math.max(e * 2.3, Math.abs(f(t) - Lof(p)) * 1.2); } }; } return null; }
    });
    step.probe = { bad, best, rounds, f, Lof }; return step;
  }

  /* ---------- unif: does one n work for every x at once? ---------- */
  function unif(sp) {
    const fn = E.fn(sp.fn, ['n', 'x']), f = E.fn(sp.f), on = sp.on.map(val), cap = sp.cap || 60, M = 400, X = [...Array(M + 1)].map((_, i) => on[0] + (on[1] - on[0]) * i / M), rounds = sp.rounds.map(r => ({ first: r.x == null ? 'n' : 'x', x: r.x == null ? null : val(r.x), e: val(r.e) }));
    for (const w of sp.watch || []) X.push(val(w)); const ms = n => [n, n + 1, Math.ceil(n * 1.5), n * 3, n * 9], miss = (n, x, e) => ms(n).find(m => !(Math.abs(fn(m, x) - f(x)) < e));
    // Any looks hardest where the peaks hide: near the ends and near 1/n
    const worst = (n, e) => { let b = null; for (const m of [n]) for (const x of [...X, ...[.5, .7, 1, 1.4, 2, 3].map(k => on[0] + k / m), ...[.3, .7, 1.5].map(k => on[1] - k / m)]) { if (x < on[0] || x > on[1]) continue; const v = Math.abs(fn(m, x) - f(x)); if (!(v < e) && (!b || v > b.v)) b = { x, v, m }; } return b; };
    const one = (x, e) => { for (let n = 1; n <= cap * 40; n++) if (miss(n, x, e) == null) return n; return null; }, all = e => { for (let n = 1; n <= cap; n++) if (!worst(n, e) && !worst(n * 2, e) && !worst(n * 7, e)) return n; return null; };
    const On = n => `For ${it('n')} = ${comma(n)}`, from = n => `for all tested ${it('n')} ≥ ${comma(n)}`, fill = (t, r) => t.replace('{e}', nice(r.e)).replace('{x}', nice(r.x));
    const step = make(sp, {
      fig: `plot on ${sp.on.join(' ')} ; y ${sp.y.join(' ')} ; f ${sp.f.replace(/\s/g, '')}`, rounds, go: `Check ${it('n')}`, gives: it('n'), now: 1,
      deal(S, r) { S.r = r; S.n = 1; S.best = r.first === 'x' ? one(r.x, r.e) : all(r.e); S.top = Math.max(sp.show || 12, Math.min(cap * 40, Math.ceil((S.best || cap / 2) * 1.8))); S.before = () => { S.tube = { f, r: S.r.e }; S.curve = { f: x => fn(S.n, x), tone: (x, v) => (Math.abs(v - f(x)) < S.r.e ? { id: 1, col: Boards.TONE.sun.right, w: 3.6 } : { id: 2, col: INKY, w: 5.5 }) }; S.xt = S.r.x == null ? [] : [[S.r.x, `_x_ = ${nice(S.r.x)}`]]; S.pt = S.pt2 || (S.r.x == null || S.stage === 'rule' ? null : [S.r.x, fn(S.n, S.r.x)]); }; S.pt2 = null; },
      ctl: S => [U.rng({ label: `Your ${it('n')}`, get: () => S.n, set: v => { S.n = Math.round(v); S.pt2 = null; }, min: 1, max: S.top, step: 1, log: S.top > 60, fmt: v => comma(v) })],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + (S.r.first === 'x' ? fill(sp.sayx || `<i>x</i> = {x} and <i>ε</i> = {e}. Find an <i>n</i>. From <i>n</i> on, the error at <i>x</i> must be less than <i>ε</i>.`, S.r) : fill(sp.sayn || `Now the order changes. <i>ε</i> = {e}. First you choose <i>n</i>. Then I choose <i>x</i>.`, S.r)),
      hint: S => sp.hint || (S.r.first === 'x' ? 'Only the yellow point is important. Move it into the grey band.' : 'The whole graph must be in the grey band, not only one point.'),
      cards: (S, rule) => { const x = mv('x', 'any', S.r.first === 'x' && !rule ? `and any ${it('x')}` : `so that for any ${it('x')}`, S.r.x == null || rule ? null : nice(S.r.x)), n = mv('n', 'some', `there is some ${it('n')}`, rule ? null : comma(S.n)), e = mv('e', 'any', `For any ${it('ε')} &gt; 0`, rule ? null : nice(S.r.e)), gl = mv('g', 'goal', sp.goal || `the error is less than ${it('ε')} from ${it('n')} on`); return S.r.first === 'x' && !rule ? [e, x, n, gl] : [e, n, x, gl]; },
      verdict(S) {
        const { e, x } = S.r; if (S.r.first === 'x') { const m = miss(S.n, x, e); if (m == null) return [true, `At ${it('x')} = ${nice(x)} the error is less than ${nice(e)} ${from(S.n)}.`]; if (m <= S.top * 9) S.n = m; return [false, `${On(m)} the error at ${it('x')} = ${nice(x)} is ${nice(Math.abs(fn(m, x) - f(x)))}. This is not less than ${nice(e)}.`]; }
        const b = worst(S.n, e) || worst(S.n * 2, e) || worst(S.n * 7, e); if (!b) return [true, `The error is less than ${nice(e)} at every tested point.`]; if (b.m !== S.n) S.n = b.m; S.pt2 = [b.x, fn(b.m, b.x), 'any']; const no = `I choose ${it('x')} = ${nice(b.x)}. ${On(b.m)} the error there is ${nice(b.v)}. This is not less than ${nice(e)}.`;
        return S.best == null ? [false, `${no} ${sp.never || `For each ${it('n')} there is such an ${it('x')}. So no ${it('n')} is correct for all ${it('x')}.`}`, 'Any wins'] : [false, no];
      },
      retry(S) { S.pt2 = null; }, toRule(S) { S.pt2 = null; S.r = rounds[rounds.length - 1]; },
      test(rule) { const T = tries(sp.least ? val(sp.least) : .02, 1, 160); for (let k = 0; k < T.length; k++) { const e = T[k], v = rule.f(e), n = whole(rule, v), b = worst(n, e) || worst(n * 3, e); if (b) return { at: 6 * k + 5, why: `Any tested ${it('ε')} = ${nice(e)}. Your rule gives ${it('n')} = ${comma(n)}. At ${it('x')} = ${nice(b.x)} the error is ${nice(b.v)}.`, show(S) { S.r = { e, x: null, first: 'n' }; S.n = b.m; S.pt2 = [b.x, fn(b.m, b.x), 'any']; } }; } return null; }
    });
    step.probe = { one, all, rounds, worst, cap }; return step;
  }
  const INKY = B.INK;

  /* ---------- cuts: lay slabs until the gap is small enough ---------- */
  function cutsDuel(sp) {
    const f = E.fn(sp.f), [a, b] = sp.on.map(val), rounds = sp.eps.map(t => ({ e: val(t) })), max = sp.max || 200, memo = new Map(), sums = n => { if (memo.has(n)) return memo.get(n); const P = B.fig.cuts(a, b, n); let L = 0, Up = 0; for (let i = 1; i < P.length; i++) { const [l, h] = B.fig.range(f, P[i - 1], P[i]), d = P[i] - P[i - 1]; L += l * d; Up += h * d; } const o = { P, L, U: Up }; memo.set(n, o); return o; }, need = e => { for (let n = 1; n <= max * 4; n++) if (sums(n).U - sums(n).L < e) return n; return null; };
    const step = make(sp, {
      fig: `plot on ${sp.on.join(' ')}${sp.y ? ' ; y ' + sp.y.join(' ') : ''} ; f ${sp.f.replace(/\s/g, '')}`, rounds, go: 'Check', gives: 'the number of pieces',
      deal(S, r) { S.r = r; S.n = S.n && S.i ? S.n : 2; S.best = need(r.e); S.top = Math.min(max, Math.max(10, Math.ceil(S.best * 1.8))); S.f = f; S.before = () => { S.cuts = S.n ? sums(S.n).P : null; }; },
      ctl: S => [U.rng({ label: 'Pieces', get: () => S.n, set: v => { S.n = Math.round(v); }, min: 1, max: S.top, step: 1, log: S.top > 60, fmt: v => comma(v) })],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + `${it('ε')} = ${nice(S.r.e)}. Find a number of pieces with ${it('U')} − ${it('L')} &lt; ${it('ε')}.`, hint: () => sp.hint || 'Use more pieces. Then U − L becomes smaller.',
      tell: S => { const q = sums(S.n); return `<p>Lower sum ${it('L')} = ${nice(q.L)}. Upper sum ${it('U')} = ${nice(q.U)}. <b>${it('U')} − ${it('L')} = ${nice(q.U - q.L)}</b></p>`; },
      cards: (S, rule) => [mv('e', 'any', `For any ${it('ε')} &gt; 0`, rule ? null : nice(S.r.e)), mv('p', 'some', 'there is some partition', rule ? null : comma(S.n)), mv('g', 'goal', sp.goal || `with ${it('U')} − ${it('L')} &lt; ${it('ε')}`)],
      verdict(S) { const q = sums(S.n), d = q.U - q.L; return d < S.r.e ? [true, `${it('U')} − ${it('L')} = ${nice(d)}. The integral is between ${nice(q.L)} and ${nice(q.U)}.`] : [false, `${it('U')} − ${it('L')} = ${nice(d)}. This is not less than ${nice(S.r.e)}. Use more pieces.`]; },
      toRule(S) { S.n = 0; }, flick(S, i) { S.n = [3, 6, 11, 18, 30][i]; },
      test(rule) { const T = tries(rounds[rounds.length - 1].e * .6, rounds[0].e * 2, 120); for (let k = 0; k < T.length; k++) { const e = T[k], v = rule.f(e), n = whole(rule, v); if (n > 5000) continue; const q = sums(n), d = q.U - q.L; if (!(d < e)) return { at: 8 * k + 5, why: `Any tested ${it('ε')} = ${nice(e)}. Your rule gives ${comma(n)} ${n === 1 ? 'piece' : 'pieces'}, and ${it('U')} − ${it('L')} is ${nice(d)}.`, show(S) { S.r = { e }; S.n = n; } }; } return null; }
    });
    step.probe = { sums, need, rounds }; return step;
  }

  /* ---------- nb: room around a point of a set on the line ---------- */
  function nb(sp) {
    const m = sp.set.match(/^([[(])(.*),(.*)([\])])$/), a = val(m[2]), b = val(m[3]), rounds = sp.at.map(t => ({ t, p: val(t) })), room = p => Math.min(p - a, b - p), nm = sp.setname || sp.set.replace(',', ', ');
    const step = make(sp, {
      fig: `line view ${a - .35 * (b - a)} ${b + .35 * (b - a)} ; iv ${sp.set} ; mark ${m[2]} ; mark ${m[3]} ; ptup`, rounds, go: `Check ${it('r')}`, gives: it('r'), every: `${it('p')} in the set`,
      deal(S, r) { S.r = r; S.room = room(r.p); S.max = S.room > 0 ? Math.min((b - a) * .7, S.room * 3) : (b - a) * .5; S.q = S.max; const w = S.room > 0 ? Math.min(1.7 * (b - a), Math.max(S.max * 3.4, .02)) : 1.7 * (b - a), full = w > 1.2 * (b - a), lo = full ? a - .35 * (b - a) : r.p - w / 2, hi = full ? b + .35 * (b - a) : r.p + w / 2; if (V.lo == null) { V.lo = lo; V.hi = hi; } else { g.to('lo', lo, 700); g.to('hi', hi, 700); } S.before = () => { S.vw = [V.lo, V.hi]; const out = S.r.p - S.q < a || S.r.p + S.q > b; S.ball = S.q ? [S.r.p, S.q, `_r_ = ${nice(S.q)}`, S.shown && out] : null; S.pt = [S.r.p, `_p_ = ${S.r.t}`]; }; },
      ctl: S => [U.rng({ label: `Your ${it('r')}`, get: () => S.q, set: v => { S.q = +v.toPrecision(3); }, min: S.max / 100, max: S.max, step: S.max / 100, fmt: v => nice(v) })],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + `${it('p')} = ${S.r.t}. Find a radius ${it('r')}. All points closer than ${it('r')} to ${it('p')} must be in the set.`, hint: () => sp.hint || 'The half circle must not go past an end of the violet part.',
      cards: (S, rule) => [mv('p', 'any', `For any point ${it('p')} of ${nm}`, rule ? null : S.r.t), mv('r', 'some', `there is some ${it('r')} &gt; 0`, rule ? null : nice(S.q)), mv('q', 'any', `so that any ${it('q')} closer than ${it('r')} to ${it('p')}`), mv('g', 'goal', `is in ${nm}`)],
      verdict(S) { const p = S.r.p; if (S.room <= 0) return [false, sp.never || `For each ${it('r')} there are points outside the set. So ${nm} is not open.`, 'Any wins']; return S.q <= S.room ? [true, `All points closer than ${nice(S.q)} to ${S.r.t} are in ${nm}.`] : [false, `A point with the distance ${nice((S.q + S.room) / 2)} is not in the set. The distance to the nearer end is only ${nice(S.room)}.`]; },
      toRule(S) { S.q = 0; S.r = rounds[0]; g.to('lo', a - .35 * (b - a), 500); g.to('hi', b + .35 * (b - a), 500); },
      test(rule) { for (let k = 1; k < 1000; k++) { const p = a + (b - a) * (k % 2 ? k / 1000 : 1 - .5 ** (1 + k / 90)), r = rule.f(p); if (!(r > 0) || r > room(p) + 1e-12) return { at: k, why: `Any tested ${it('p')} = ${nice(p)}. Your rule gives ${it('r')} = ${nice(r)}. But the distance to the nearer end is only ${nice(room(p))}.`, show(S) { S.r = { p, t: nice(p) }; S.q = r; S.shown = true; } }; } return null; }
    });
    step.probe = { room, rounds }; return step;
  }

  /* ---------- lin: bend the grid until the tile fits, until its area is right, or until a bent country is straight again ---------- */
  function lin(sp) {
    const neg = v => String(v).replace('-', '−'), rounds = sp.want.map(w => ({ w: w.m, det: w.det, back: w.back, say: w.t })), at = (a, b) => `(${neg(a)}, ${neg(b)})`, mul = ([a, b, c, d], [e, f, h, i]) => [a * e + b * h, a * f + b * i, c * e + d * h, c * f + d * i], view = sp.view || '-4 4 -3 3', area = ([a, b, d, e]) => a * e - b * d, tgt = ([a, b, d, e]) => `poly 0,0 ${a},${d} ${a + b},${d + e} ${b},${e}`;
    const step = make(sp, {
      fig: '', rounds, go: 'Check',
      deal(S, r) { S.r = r; S.m = [1, 0, 0, 1]; S.before = () => { S.fig = `plane view ${view}` + (r.w || r.back ? ` ; ${tgt(r.w || [1, 0, 0, 1])}` : ''); S.grid = r.back ? mul(S.m, r.back) : S.m; }; S.before(); },
      // the four numbers stand as in the matrix: one column for each arrow
      ctl: S => { const h = (t, c) => U.el('span', { className: 'h ' + c, html: t }), n = (t, i) => U.step(t, () => S.m[i], v => { S.m[i] = v; }, -4, 4, null, neg); return [U.el('div', { className: 'mx' }, h('(1, 0) goes', 'a'), h('(0, 1) goes', 'b'), n('right', 0), n('right', 1), n('up', 2), n('up', 3))]; },
      say: S => S.r.say, hint: S => sp.hint || (S.r.back ? `Find the map that sends ${at(S.r.back[0], S.r.back[2])} to (1, 0) and ${at(S.r.back[1], S.r.back[3])} to (0, 1).` : S.r.w ? 'Look at the two arrows from the origin. Read the image of (1, 0) and the image of (0, 1).' : 'Start with a rectangle: send (1, 0) to (a, 0) and (0, 1) to (0, b). The determinant is a times b. For a negative determinant, use a negative b.'),
      cards: S => [mv('a', 'any', S.r.back ? 'For any invertible map' : S.r.w ? 'For any tile' : `For the determinant ${neg(S.r.det)}`), mv('m', 'some', 'there is some linear map', `${at(S.m[0], S.m[2])} ${at(S.m[1], S.m[3])}`), mv('g', 'goal', S.r.back ? 'that is its inverse' : S.r.w ? 'that sends the unit square to it' : 'with this determinant')],
      verdict(S) {
        if (S.r.back) { const A = S.r.back, P = mul(S.m, A); return P.join() === '1,0,0,1' ? [true, 'The images of (1, 0) and (0, 1) are correct. So your map is the inverse: the two maps together do not move any point.'] : area(A) === 0 ? [false, sp.never || 'The images of (1, 0) and (0, 1) are on one line. So different points have the same image, and there is no inverse map.', 'Any wins'] : [false, `The two maps together send (1, 0) to ${at(P[0], P[2])} and (0, 1) to ${at(P[1], P[3])}. The results must be (1, 0) and (0, 1).`]; }
        const m = S.m, d = area(m), same = (x, y) => x.every((v, i) => v === y[i]), sum = `${neg(m[0])} · ${neg(m[3])} − ${neg(m[1])} · ${neg(m[2])} = ${neg(d)}`.replace(/· (−\d+)/g, '· ($1)');
        if (S.r.w) { const [a, b, c, e] = S.r.w, ok = same(m, S.r.w) || (sp.either && same(m, [b, a, e, c])); return ok ? [true, `(1, 0) goes to (${neg(m[0])}, ${neg(m[2])}), and (0, 1) goes to (${neg(m[1])}, ${neg(m[3])}). These two images determine the linear map.`] : [false, `Your map sends (1, 0) to (${neg(m[0])}, ${neg(m[2])}) and (0, 1) to (${neg(m[1])}, ${neg(m[3])}). This is not the tile in the picture.`]; }
        const D = S.r.det; return d === D ? [true, `${sum}. ${D < 0 ? 'The minus sign shows that the order of the two arrows is reversed.' : D === 0 ? 'Both arrows are on one line, so the area is 0.' : 'Many different maps have this determinant.'}`] : [false, `${sum}, but the determinant must be ${neg(D)}.${d === -D && D ? ' Only the sign is wrong. Exchange the two arrows.' : ''}`];
      }
    });
    step.probe = { rounds, area }; return step;
  }

  /* ---------- diag: write a row that is not on Any's list ---------- */
  function diag(sp) {
    const n = sp.n || 6, rounds = [...Array(sp.rounds || 3)].map((_, i) => i), cross = `<p>Your row differs from row 1 in place 1, from row 2 in place 2, and so on.</p>`;
    const step = make(sp, {
      fig: 'table', rounds, go: 'Check',
      deal(S, k) { const r = rand(); S.rows = [...Array(n)].map(() => [...Array(n)].map(() => String(Math.floor(r() * 2)))); S.you = Array(n).fill('0'); if (k) S.rows[Math.floor(r() * n)] = Array(n).fill('0'); if (k > 1) S.rows[(Math.floor(r() * n) + 2) % n] = Array(n).fill('1'); S.hit = null; S.diag = false; },
      point(S, type, x, y) { if (type !== 'down') return false; const j = S.cell ? S.cell(x, y) : -1; if (j < 0) return false; S.you[j] = S.you[j] === '0' ? '1' : '0'; g.render(); return false; },
      ctl: S => S.you.map((_, j) => U.btn(`Flip ${j + 1}`, () => { S.you[j] = S.you[j] === '0' ? '1' : '0'; g.tick(); }, { cls: 'pm-ish' })), say: S => ['Make a row that is not on the list.', 'This list contains the row 000000. Make a row that is not on the list.', 'This list contains 000000 and 111111. Find a method that is correct for every list.'][S.i], hint: () => sp.hint || 'In place 1, use the opposite of place 1 in row 1. In place 2, use the opposite of place 2 in row 2. Continue in this way.',
      cards: () => [mv('l', 'any', 'For any list of rows'), mv('r', 'some', 'there is some row'), mv('g', 'goal', 'that is not on the list')],
      verdict(S) { const k = S.rows.findIndex(r => r.every((v, j) => v === S.you[j])); if (k < 0) { S.diag = S.rows.every((r, i) => r[i] !== S.you[i]); return [true, S.diag ? 'You used the opposite of the diagonal. So your row is different from row 1 in place 1, from row 2 in place 2, and so on.' : 'Your row is not on the list. But an infinite list needs a method, because you cannot check every row.']; } S.hit = Array(n).fill(true); return [false, `This is row ${k + 1} of the list.`]; },
      retry(S) { S.hit = null; }, toRule(S) { S.diag = true; S.hit = null; S.you = S.rows.map((r, i) => (r[i] === '0' ? '1' : '0')); },
      test: rule => (rule.ok ? null : { at: 2, why: 'Any can put this row on the list.' })
    });
    step.probe = {}; void cross; return step;
  }

  /* ---------- mix: find the notes in a tune ---------- */
  function mix(sp) {
    const N = sp.notes || 3, neg = v => String(v).replace('-', '−'), rounds = sp.want.map(w => ({ c: w.m, say: w.t })), src = c => c.map((a, i) => `${a}*sin(${i + 1}*x)`).join('+').replace(/\+-/g, '-'), top = r => Math.max(2, ...r.c.map(Math.abs), r.c.reduce((a, v) => a + Math.abs(v), 0) * .86) * 1.12, loud = d => d.reduce((a, v) => a + v * v, 0);
    const step = make(sp, {
      fig: '', rounds, go: 'Check',
      deal(S, r) { S.r = r; S.c = Array(N).fill(0); S.hum = 0; S.before = () => { const y = top(S.r), f = src(S.r.c); S.fig = S.hum ? `plot on 0 6.28318 ; y ${-y * Math.max(1, 1)} ${y} ; fill (${f})*sin(${S.hum}*x) 0 6.28318 pink ; f ${f} ink` : `plot on 0 6.28318 ; y ${-y} ${y} ; f ${f} ink ; f ${src(S.c)} yellow`; }; S.before(); },
      ctl: S => S.c.map((_, i) => U.el('div', { className: 'mxr' }, U.step(`sin ${i ? i + 1 : ''}${it('x')}`, () => S.c[i], v => { S.c[i] = v; S.hum = 0; }, -4, 4, null, neg), U.btn('Multiply', () => { S.hum = S.hum === i + 1 ? 0 : i + 1; g.tick(); }, { cls: 'small', on: () => S.hum === i + 1 }))),
      tell: S => S.hum ? `<p>This is Any’s sum times sin ${S.hum > 1 ? S.hum : ''}${it('x')}. The integral is the pink area. Areas below the axis are negative. The integral is ${S.r.c[S.hum - 1] ? `${neg(S.r.c[S.hum - 1])} · ${it('π')}` : '0'}.</p>` : '',
      say: S => S.r.say, hint: () => sp.hint || 'Press “Multiply” next to a sine function. Divide the integral by π. The result is the coefficient.',
      cards: (S, rule) => [mv('f', 'any', 'For any sum of these functions'), mv('c', 'some', 'there are some coefficients', rule ? null : S.c.map(neg).join(', ')), mv('g', 'goal', 'so that the two sums are equal')],
      verdict(S) { S.hum = 0; const d = S.c.map((v, i) => v - S.r.c[i]); return loud(d) ? [false, `The two graphs are different. The coefficient of ${d.map((v, i) => v ? `sin ${i ? i + 1 : ''}${it('x')} is too ${v > 0 ? 'large' : 'small'}` : '').filter(Boolean)[0]}.`] : [true, 'All coefficients are correct. The two graphs are equal.']; },
      toRule(S) { S.hum = 1; }, test: rule => (rule.ok ? null : { at: 3, why: 'This rule does not give the coefficient for every sum.' })
    });
    step.probe = { rounds }; return step;
  }

  /* ---------- turn: lay tiles so that every inner edge is walked once in each direction ---------- */
  function turn(sp) {
    const rounds = sp.lay.map(l => ({ form: l.m[0], n: +l.m[1], say: l.t })), nice2 = { row: 'a row', ring: 'a ring', twist: 'a ring with a half twist' };
    // inner edges that don't cancel; in a twisted ring the last tile meets the first one upside down
    const left = (d, form) => d.map((v, i) => { const j = (i + 1) % d.length; if (form === 'row' && !j) return false; return form === 'twist' && !j ? v === d[j] : v !== d[j]; });
    const step = make(sp, {
      fig: '', rounds, go: 'Check',
      deal(S, r) { const q = rand(); S.r = r; do S.turns = [...Array(r.n)].map(() => (q() < .5 ? 1 : -1)); while (!left(S.turns, r.form).some(Boolean)); S.fig = `tiles ${r.form} ${r.n}`; S.before = () => { S.open = S.shown ? left(S.turns, S.r.form) : null; }; },
      point(S, type, x, y) { if (type !== 'down' || !S.cell) return false; const j = S.cell(x, y); if (j < 0) return false; S.turns[j] *= -1; g.render(); return false; },
      ctl: S => S.turns.map((_, j) => U.btn(`Turn ${j + 1}`, () => { S.turns[j] *= -1; g.tick(); }, { cls: 'pm-ish' })),
      say: S => S.r.say, hint: S => sp.hint || (S.r.form === 'twist' ? 'Set the tiles one after the other around the ring. Then look at the edge between the last tile and the first tile.' : 'Look at one inner edge. The two tiles next to it must have opposite directions on this edge.'),
      cards: S => [mv('t', 'any', `For ${nice2[S.r.form]} of ${S.r.n} tiles`), mv('d', 'some', 'there are some directions'), mv('g', 'goal', 'so that every inner edge cancels')],
      verdict(S) { const L = left(S.turns, S.r.form), n = L.filter(Boolean).length; if (!n) return [true, S.r.form === 'ring' ? 'All inner edges cancel. Two edges stay: the outer edge and the inner edge of the ring. They have opposite directions.' : 'On each inner edge the two directions are opposite, so all inner edges cancel. Only the outer edges stay.']; if (S.r.form === 'twist') return [false, sp.never || 'For all choices of the directions, at least one inner edge does not cancel. The half twist reverses the first tile next to the last tile. This ring has only one side.', 'Any wins']; return [false, `${n === 1 ? 'On one inner edge' : `On ${n} inner edges`} the two directions are the same. They do not cancel.`]; },
      toRule(S) { S.r = rounds[0]; S.fig = `tiles ${S.r.form} ${S.r.n}`; S.turns = Array(S.r.n).fill(1); }, test: rule => (rule.ok ? null : { at: 2, why: 'The first inner edge does not cancel.' })
    });
    step.probe = { rounds, left }; return step;
  }

  /* ---------- cover: endlessly many points in a row, pieces of a total length ε ---------- */
  function cover(sp) {
    const F0 = [['_ε_', 1], ['_ε_/2', .5], ['_ε_/4', .25], ['_ε_/10', .1]], Q = [['× 1', 1], ['× 9/10', .9], ['× 2/3', 2 / 3], ['× 1/2', .5]], rounds = sp.eps.map(t => ({ t, e: val(t) })), total = (a, q) => (q >= 1 ? Infinity : a / (1 - q)), sum = (f, e, n) => { let t = 0; for (let k = 1; k <= n; k++) t += f(e, k); return t; };
    const step = make(sp, {
      fig: 'cover', rounds, go: 'Check',
      deal(S, r) { S.r = r; S.a = 0; S.q = 0; S.before = () => { const a = F0[S.a][1] * S.r.e, q = Q[S.q][1]; S.e = S.r.e; S.len = S.rule ? n => S.rule(S.r.e, n) : n => a * q ** (n - 1); S.total = S.rule ? S.sum : total(a, q); }; S.rule = null; S.before(); },
      ctl: S => [U.step('Length of interval 1', () => S.a, v => { S.a = v; }, 0, 3, null, v => F0[v][0].replace(/_([^_]+)_/g, '<i>$1</i>')), U.step('Factor for the next one', () => S.q, v => { S.q = v; }, 0, 3, null, v => Q[v][0])],
      say: S => (S.i ? '' : (sp.lead ? sp.lead + ' ' : '')) + `${it('ε')} = ${nice(S.r.e)}. The total length must be at most ${it('ε')}.`, hint: () => sp.hint || 'If each length is 1/2 of the one before, the total length is 2 times the first length.',
      cards: (S, rule) => [mv('e', 'any', `For any ${it('ε')} &gt; 0`, rule ? null : nice(S.r.e)), mv('p', 'some', 'there are some open intervals'), mv('g', 'goal', sp.goal || `that cover all points and have a total length of at most ${it('ε')}`)],
      verdict(S) { const a = F0[S.a][1] * S.r.e, q = Q[S.q][1], t = total(a, q); return t <= S.r.e * (1 + 1e-9) ? [true, `The total length of all intervals is ${nice(t)}. This is ${t < S.r.e * .999 ? 'less than' : 'equal to'} ${nice(S.r.e)}.`] : [false, q >= 1 ? 'The total length of infinitely many intervals with the same length is +∞.' : `The total length is ${nice(t)}. It must be at most ${nice(S.r.e)}.`]; },
      toRule(S) { S.r = rounds[0]; S.rule = (e, n) => e / 2 ** n; S.sum = null; },
      flick(S, i) { S.r = { e: rounds[0].e / (1.7 ** i) }; },
      test(rule) { for (const [k, e] of tries(1e-4, 1, 40).entries()) { const f = (e, n) => rule.f(e, n), t = sum(f, e, 6000); if (t > e * (1 + 1e-9)) { let n = 1, x = f(e, 1); while (x <= e * (1 + 1e-9) && n < 6000) x += f(e, ++n); return { at: 25 * k + 3, why: `Any tested ${it('ε')} = ${nice(e)}. After ${comma(n)} intervals the total length is above ${it('ε')}.`, show(S) { S.r = { e }; S.rule = f; S.sum = Infinity; } }; } } return null; }
    });
    step.probe = { total, F0, Q, rounds, sum }; return step;
  }

  /* ---------- walk: a proof, one stone per line ---------- */
  function walk(sp) {
    const L = sp.lines, n = L.length;
    const step = {
      k: 'play', board: 'walk', chip: 'Proof', data: sp,
      start() { g.S = { n, laid: 0, place: g.debug.sc.place, seed: 5, out: [], name: sp.name }; V.at = 0; this.pick(); },
      pick() { const S = g.S, r = rand(), i = S.laid, wrong = shuffle([...L.slice(i + 1).map((l, k) => ({ l, k: i + 1 + k })), ...(sp.decoys || []).map(l => ({ l, k: -1 }))], r).slice(0, 2); S.opts = shuffle([{ l: L[i], k: i }, ...wrong], r); S.out = []; },
      ui() {
        const S = g.S, i = S.laid; if (i >= n) return { key: 'end', pop: 1, lab: 'Proved', cards: [mv('g', 'goal', sp.goal)], say: ['any', 'sad', sp.end || 'The proof is correct.'], tell: step.past(S), main: ['Next', g.next] };
        return { key: 'w' + i + S.out.length, pop: 1, lab: `Step ${i + 1} of ${n}`, cards: [mv('g', 'goal', sp.goal)], say: ['any', i ? 'talk' : 'smug', i ? 'Choose the next step.' : (sp.ask || 'Prove this. Choose the first step.')], tell: step.past(S), hint: L[i].hint || `The reason for the next step is: ${L[i].why.replace(/\.$/, '')}.`, ctl: () => S.opts.map((o, k) => S.out.includes(k) ? null : U.btn(o.l.t, () => step.lay(k), { cls: 'pick wide line' })) };
      },
      // while you build, the last two stones are enough; at the end the whole proof is on the table
      past(S) { const from = S.laid >= n ? 0 : Math.max(0, S.laid - 2); return S.laid ? `<ol class="steps" style="counter-reset:s ${from}">${L.slice(from, S.laid).map((l, k, a) => `<li class="${k === a.length - 1 || S.laid >= n ? 'last' : ''}">${l.t}</li>`).join('')}</ol>` : ''; },
      lay(k) {
        const S = g.S, o = S.opts[k]; if (S.busy) return; const ok = o.k === S.laid;
        if (ok) { S.laid++; S.last = S.laid; g.to('at', S.laid, 520); g.round(true, o.l.why, () => { if (S.laid < n) step.pick(); else { S.last = 0; g.to('at', n + 1, 600); } g.render(true); }); }
        else { S.crack = true; V.fall = 0; g.to('fall', 2.2, 900, u => u); g.round(false, o.k < 0 ? (o.l.why || 'This does not follow from the steps before.') : 'This is a later step. Another step must come first.', () => { S.crack = false; V.fall = null; S.out.push(k); g.render(true); }); }
      }
    };
    step.probe = { n }; return step;
  }

  /* ---------- questions from a script: first to three ---------- */
  const plain = s => s.replace(/<[^>]+>/g, '').replace(/&\w+;/g, '.');
  function question(q, r, id) {
    const R = { id, ask: q.ask, hint: q.hint, fig: q.fig, show: q.show, mood: q.mood, who: q.who };
    if (q.num) { Object.assign(R, { type: 'num', right: q.num[0], min: q.num[1], max: q.num[2], start: q.num[1] <= 0 && q.num[2] >= 0 ? 0 : q.num[1], why: () => q.why }); return R; }
    const opts = q.opts.map((o, k) => [o.t, k]), fixed = /^(yes|no|true|false|always|never|you|any|only)\b/i.test(plain(opts[0][0]));
    const abc = opts.every(o => /^[A-E]$/.test(plain(o[0]))); Object.assign(R, { type: 'pick', opts: abc ? opts.sort((a, b) => (plain(a[0]) < plain(b[0]) ? -1 : 1)) : fixed ? opts : shuffle(opts, r), right: q.opts.findIndex(o => o.ok), wide: q.opts.some(o => plain(o.t).length > 15), why: (ok, v) => (ok || !q.opts[v] || !q.opts[v].why ? '' : q.opts[v].why + ' ') + q.why }); return R;
  }
  const quiz = (pool, o = {}) => ({ k: 'quiz', board: 'fig', pool, goal: o.goal, gen(i, r) { const k = Math.floor(r() * pool.length); return question(pool[k], r, pool[k].id); } });

  const KIND = { band, win, unif, cuts: cutsDuel, nb, lin, diag, mix, turn, cover };
  const ruleFn = { band: ['e'], win: ['e', 'x'], unif: ['e'], cuts: ['e'], nb: ['x'], cover: ['e', 'n'] };
  function duel(spec) { const sp = { ...spec }; if (sp.lead && sp.lead.replace(/<[^>]+>/g, '').length > 60) { sp.intro = sp.lead; delete sp.lead; } if (!KIND[sp.type]) throw new Error('No such duel: ' + sp.type); if (sp.rules) sp.rules = sp.rules.map(r => ({ ...r, gt: r.f && r.f[0] === '>', f: !r.f ? null : ruleFn[sp.type] ? E.fn(r.f.replace(/^>/, ''), ruleFn[sp.type]) : r.f })); return KIND[sp.type](sp); }

  // a gate names the questions of its chapter ("arrive#2.0"), so a question keeps one place in the notebook
  const all = s => s.steps.filter(x => x.k === 'quiz' && x.pool).flatMap(x => x.pool), named = id => { const [w, k] = id.split('#'); return { ...all(G.SceneData.find(x => x.id === w))[+k], id }; };
  // turn a scene from data/scenes.js into a scene the engine can play
  function scene(d) {
    let n = 0; const steps = d.steps.map(s => (s.k === 'quiz' ? { ...quiz(s.pool.map(q => (typeof q === 'string' ? named(q) : { ...q, id: `${d.id}#${n++}` })), s), chip: s.chip } : s.k === 'duel' ? { ...duel(s), chip: s.chip || 'Duel' } : s.k === 'walk' ? { ...walk(s), chip: s.chip || 'Proof' } : { ...s }));
    return { ...d, steps, fromData: true };
  }
  G.Duels = { duel, walk, quiz, question, scene, all, KIND, ruleFn, make, mv, val, it, whole, tries }; // duels2.js adds five more kinds
})(typeof globalThis !== 'undefined' ? globalThis : this);
