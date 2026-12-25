/* duels2.js: five kinds of duel in which your finger finds out what a theorem says. They use the same two parts as the
   kinds in duels.js, rounds and then the rule; the drawings are in boards2.js.
   Types: spot (where is the slope the average slope?), fire (how far does a power series converge?), dust (does this
   number survive when middle thirds are cut out?), pin (the one place that a contraction leaves where it is),
   lamps (lights that add up to exactly 1). Each kind has its numbers in functions of their own, in `probe`. */
(function (G) {
  'use strict';
  const g = G.Game, U = g.U, V = g.V, E = G.Expr, B = G.Boards, D = G.Duels, { make, mv, val, it, KIND, ruleFn } = D, { nice, comma } = B;
  const first = (sp, S) => (S.i ? '' : sp.lead ? sp.lead + ' ' : ''), list = a => (a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]);

  /* ---------- spot: Any puts two cameras on a hill, you look for a spot where the slope is the average slope ---------- */
  const SMOOTH = 1e-5;
  // the slope of f at x. At a corner the two sides disagree, and there is none
  const slopeOf = f => x => { const l = (f(x) - f(x - SMOOTH)) / SMOOTH, r = (f(x + SMOOTH) - f(x)) / SMOOTH; return Math.abs(r - l) > .01 ? NaN : (f(x + SMOOTH) - f(x - SMOOTH)) / (2 * SMOOTH); };
  function spots(f, a, b) {
    const d = slopeOf(f), m = (f(b) - f(a)) / (b - a), N = 2000, out = []; let max = 0, p = null;
    for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, k = d(x); if (!isFinite(k)) { p = null; continue; } max = Math.max(max, Math.abs(k)); const q = [x, k - m]; if (p && i > 1 && p[1] * q[1] <= 0) { let [l, r] = [p, q]; for (let j = 0; j < 50; j++) { const c = (l[0] + r[0]) / 2, z = [c, d(c) - m]; if (l[1] * z[1] <= 0) r = z; else l = z; } const s = (l[0] + r[0]) / 2; if (s > a + 1e-6 * (b - a) && s < b - 1e-6 * (b - a) && isFinite(d(s)) && Math.abs(d(s) - m) < 1e-3 && !out.some(o => Math.abs(o - s) < 1e-6)) out.push(s); } p = q; }
    return { m, max, all: out, slope: d, tol: .05 * max };
  }
  // the spot that x stands for: close enough in slope all the way from x to it
  const reach = (R, a, b, x) => (x > a && x < b ? R.all.find(s => { for (let i = 0; i <= 40; i++) if (!(Math.abs(R.slope(x + (s - x) * i / 40) - R.m) < R.tol)) return false; return true; }) : undefined);
  KIND.spot = sp => {
    const on = sp.on.map(val), rounds = sp.rounds.map(r => { const f = E.fn(r.f || sp.f), a = val(r.a), b = val(r.b); return { a, b, f, any: spots(f, a, b).all.length ? 0 : 1, ...{ R: spots(f, a, b) } }; });
    const tall = f => { let lo = Infinity, hi = -Infinity; for (let i = 0; i <= 200; i++) { const v = f(on[0] + (on[1] - on[0]) * i / 200); lo = Math.min(lo, v); hi = Math.max(hi, v); } const m = (hi - lo) * .16; return [lo - m, hi + m]; };
    const put = (S, x) => { S.x = x; g.U.set('x', x); }, set = (S, r, x) => { Object.assign(S, { r, on, m: r.R.m, max: r.R.max * 1.08, slope: r.R.slope, all: r.R.all }); const [p, q] = tall(r.f); g.to('y0', p, 700); g.to('y1', q, 700); put(S, x); };
    const step = make(sp, {
      board: 'spot', fig: '', rounds, go: 'Here it is', grab: true,
      deal(S, r) { set(S, r, r.a + (r.b - r.a) * (S.i % 2 ? .4 : .3)); },
      point(S, type, x) { if (!S.fr) return false; const w = S.r.b - S.r.a; put(S, Math.max(S.r.a, Math.min(S.r.b, Math.round((S.fr.iX(x) - S.r.a) / w * 400) / 400 * w + S.r.a))); g.tick(); return true; },
      ctl: S => [U.rng({ label: `Your spot ${it('x')}`, get: () => S.x, set: v => put(S, v), min: S.r.a, max: S.r.b, step: (S.r.b - S.r.a) / 400, nudge: 2, fmt: v => nice(+v.toFixed(2)) })],
      tell: S => { const k = S.slope(S.x); return `<p>Your slope: <b>${isFinite(k) ? nice(+k.toFixed(2)) : 'none'}</b>. The average slope: <b>${nice(+S.m.toFixed(2))}</b>.</p>`; },
      say: S => first(sp, S) + (S.r.t || `From ${it('a')} = ${nice(S.r.a)} to ${it('b')} = ${nice(S.r.b)}. Where is the slope exactly the average slope?`), hint: () => sp.hint || 'Push the yellow marble until your line lies as steep as the dark one. On the ruler, the two marbles then lie on each other.',
      cards: (S, rule) => [mv('r', 'any', `For any road from ${it('a')} to ${it('b')}`, rule ? null : `${nice(S.r.a)}, ${nice(S.r.b)}`), mv('x', 'some', `there is some ${it('x')} in between`, rule ? null : nice(+S.x.toFixed(2))), mv('g', 'goal', sp.goal || `with ${it('f')}′(${it('x')}) = the average slope`)],
      verdict(S) {
        const { R, a, b } = S.r, x = S.x, k = R.slope(x), m = nice(+R.m.toFixed(3)); if (!R.all.length) return [false, sp.never || 'There’s no such spot. One corner is enough.', 'Any wins'];
        const s = reach(R, a, b, x); if (s !== undefined) { S.x = s; g.to('x', s, 420); return [true, `At ${it('x')} = ${nice(+s.toFixed(3))} the slope is exactly ${m}. ` + (R.all.length > 1 ? `There are ${R.all.length} such spots: ${list(R.all.map(v => nice(+v.toFixed(3))))}. One would have been enough.` : 'It’s the only one on this stretch.')]; }
        if (Math.abs(k - R.m) < R.tol) return [false, `The slope fits there, but that’s the end of the stretch. I asked for a spot in between.`]; return [false, `There your slope is ${nice(+k.toFixed(2))}, and the average is ${m}. ${k > R.m ? 'Too steep upwards.' : 'Not steep enough upwards.'}`];
      },
      toRule(S) { set(S, rounds[0], rounds[0].R.all[0]); },
      // a rule with a formula names a spot from a and b; the right one has none, and is tried out on 1,000 stretches
      test(rule) {
        const r0 = G.Core.rng(5), f = rounds[0].f; for (let k = 0; k < 1000; k++) {
          const r = k < rounds.length ? rounds[k] : null, a = r ? r.a : on[0] + (on[1] - on[0]) * .6 * r0(), b = r ? r.b : a + (on[1] - a) * (.2 + .8 * r0()), F = r ? r.f : f; if (r && !r.R.all.length) continue;
          let x; if (rule.f) x = rule.f(a, b); else { const m = (F(b) - F(a)) / (b - a), h = t => F(t) - m * t; let hi = a, lo = a; for (let i = 0; i <= 4000; i++) { const t = a + (b - a) * i / 4000; if (h(t) > h(hi)) hi = t; if (h(t) < h(lo)) lo = t; } x = hi > a && hi < b && Math.abs(h(hi) - h(a)) > 1e-9 ? hi : lo; }
          const d = slopeOf(F)(x), m = (F(b) - F(a)) / (b - a), tol = rule.f ? 1e-3 : .02; if (!(x > a && x < b && Math.abs(d - m) < tol)) return { at: k + 1, why: `From ${nice(a)} to ${nice(b)} your rule says ${it('x')} = ${nice(x)}. The slope there is ${nice(+d.toFixed(2))}, and the average is ${nice(+m.toFixed(2))}.`, show(S) { set(S, r || { a, b, f: F, any: 0, R: spots(F, a, b) }, x); } };
        } return null;
      }
    });
    Object.assign(step.probe, { rounds, spots, reach }); return step;
  };
  ruleFn.spot = ['a', 'b'];

  /* ---------- fire: a power series is a campfire at 0; Crab finds out how far it warms, you draw the circle ---------- */
  const FAR = 2.5, LONG = 400, snap = v => Math.round(v * 20) / 20, turnBy = Math.PI / 12;
  // the walk of partial sums at the place z = [x, y]: how far each of them is from 0. It stops when it has run off for good
  function walkAt(c, from, x, y) { const out = []; let a = 0, b = 0, p = 1, q = 0; for (let n = 0; n <= LONG; n++) { if (n) [p, q] = [p * x - q * y, p * y + q * x]; if (n < from) continue; const k = c(n), u = p ? k * p : 0, v = q ? k * q : 0; a += u; b += v; const s = Math.hypot(a, b); if (!(s < 1e6)) { out.push(1e6); break; } out.push(s); } return out; }
  // warm, cold, or exactly on the edge, where nothing is promised
  const warmth = (R, d) => (Math.abs(d - R) < 1e-9 && R > 0 ? 'edge' : d < R || d === 0 ? 'warm' : 'cold');
  KIND.fire = sp => {
    const rounds = sp.rounds.map(r => { const c = E.fn(r.c, ['n']), R = r.R === 'inf' ? Infinity : val(r.R); return { ...r, c, R, edge: !!r.edge, from: isFinite(c(0)) ? 0 : 1 }; });
    const word = v => (v <= 0 ? 'only the fire itself' : v > FAR ? 'everywhere' : nice(+v.toFixed(2))), zz = `|${it('z')}|`, spotOf = S => [S.d * Math.cos(S.w), S.d * Math.sin(S.w)];
    const walk = S => { const [x, y] = spotOf(S), k = S.r.t + x + ',' + y; if (S.wk !== k) { S.wk = k; S.walk = walkAt(S.r.c, S.r.from, x, y); } S.is = S.r.edge ? (Math.cos(S.w) > 1 - 1e-9 ? 'cold' : 'warm') : warmth(S.r.R, S.d); };
    const go = (S, d, w) => { S.d = S.r.edge ? 1 : Math.max(0, Math.min(2.75, d)); S.w = w; walk(S); const [x, y] = spotOf(S), l = S.prints[S.prints.length - 1]; if (!l || Math.hypot(l.x - x, l.y - y) > .2) { S.prints.push({ x, y, is: S.is }); if (S.prints.length > 80) S.prints.shift(); } };
    const clear = S => Object.assign(S, { prints: [], other: null, truth: null });
    const step = make(sp, {
      board: 'fire', fig: '', rounds, go: S => (S.r.edge ? 'Here it’s cold' : 'Light the fire'), grab: true,
      deal(S, r) { S.r = r; clear(S); S.rad = r.edge ? 1 : .3; U.set('rad', S.rad); go(S, r.edge ? 1 : 1.6, r.edge ? 2 * Math.PI / 3 : Math.PI / 4); },
      point(S, type, x, y) { const F = S.fr; if (!F || (type === 'down' && x > F.l + F.w + 8)) return false; const a = F.iX(x), b = F.iY(y), w = Math.atan2(b, a); if (S.r.edge) go(S, 1, Math.round(w / Math.PI * 36) / 36 * Math.PI); else go(S, snap(Math.hypot(a, b)), w); g.tick(); return true; },
      ctl(S) {
        U.key = e => { const m = { ArrowRight: [.05, 0], ArrowLeft: [-.05, 0], ArrowUp: [0, turnBy], ArrowDown: [0, -turnBy] }[e.key]; if (!m) return false; e.preventDefault(); if (S.r.edge) go(S, 1, S.w + (m[1] || -m[0] * 5.236)); else go(S, snap(S.d + m[0]), S.w + m[1]); g.tick(); return true; };
        if (S.r.edge) return [U.rng({ label: 'Crab on the line', get: () => { const d = Math.round(S.w * 180 / Math.PI); return (d % 360 + 360) % 360; }, set: v => go(S, 1, v * Math.PI / 180), min: 0, max: 355, step: 5, fmt: v => `${v}°` })];
        return [U.rng({ label: 'How far it warms', get: () => S.rad, set: v => { S.rad = snap(v); U.set('rad', S.rad); }, min: 0, max: FAR + .05, step: .05, fmt: word })];
      },
      tell: S => `<p>Crab is at ${zz} = <b>${nice(+S.d.toFixed(2))}</b>. After ${LONG} steps the walk ${S.is === 'warm' ? 'has settled' : S.is === 'edge' ? 'hasn’t made up its mind' : S.walk[S.walk.length - 1] >= 1e6 ? 'has run off' : 'is still growing'}.</p>`,
      say: S => first(sp, S) + (S.r.edge ? `Where on the line is it cold? Same size, another fire: ${S.r.t}` : `How far does ${S.i ? 'the next fire' : 'my fire'} warm? ${S.r.t}`),
      hint: S => (S.r.edge ? 'Take Crab all the way round, slowly. In one spot all steps go in the same direction.' : sp.hint || 'Drag Crab across the beach. Where the walk settles it’s warm, where it runs off it’s cold. Your circle belongs in between.'),
      cards: (S, rule) => (S.r.edge && !rule ? [mv('z', 'some', `There is some ${it('z')} on the line`, `${(Math.round(S.w * 180 / Math.PI) % 360 + 360) % 360}°`), mv('g', 'goal', 'where the walk runs off')] : [mv('R', 'some', `There is some ${it('R')}`, rule ? null : S.rad > FAR ? '∞' : nice(S.rad)), mv('z', 'any', `so for any ${it('z')}`, null), mv('g', 'goal', sp.goal || `it’s warm if ${zz} &lt; ${it('R')}, cold if ${zz} &gt; ${it('R')}`)]),
      now: 0,
      verdict(S) {
        const { R, edge } = S.r, v = S.rad; walk(S);
        if (edge) { if (S.is === 'warm') return [false, `Here the walk settles, so it’s warm. It turns a little at every step and never gets away.`]; S.other = { x: -1, y: 0, walk: walkAt(S.r.c, S.r.from, -1, 0) }; return [true, S.r.why || 'At 1 the walk runs off, at −1 it settles. The same line, two different fates.']; }
        const ok = R === 0 ? v === 0 : R === Infinity ? v > FAR : v <= FAR && Math.abs(v - R) <= .04 * R + 1e-9; if (ok) { S.truth = R; if (R && R < Infinity) g.to('rad', R, 420); return [true, R === 0 ? 'Only at 0 itself. One step away, and the walk runs off, however long it takes.' : R === Infinity ? `Everywhere. For any ${it('z')} the walk settles in the end.` : `The radius is ${nice(+R.toFixed(3))}. Inside it’s warm, outside it’s cold. On the line itself nothing is promised.`]; }
        const big = v > R, z = big ? (R === 0 ? Math.max(.05, snap(v / 2)) : v > FAR ? R + .3 : (v + R) / 2) : R === Infinity ? Math.max(1, v + .1) : (v + R) / 2; go(S, z, S.w); // Crab goes to a place that says no
        return [false, big ? `Crab went to ${zz} = ${nice(+z.toFixed(3))}. You promised it’s warm there, but the walk runs off.` : `Crab went to ${zz} = ${nice(+z.toFixed(3))}, outside your circle. It’s warm there too.`];
      },
      retry(S) { S.truth = null; },
      toRule(S) { clear(S); S.r = rounds[0]; S.rad = rounds[0].R; U.set('rad', S.rad); go(S, 1.6, Math.PI / 4); },
      // the rules are words: `how` says what each of them means in numbers. Any tries its own fires first, then a^n · n^p
      test(rule) {
        const r0 = G.Core.rng(8), own = rounds.filter(r => !r.edge);
        for (let k = 0; k < 1000; k++) {
          const o = own[k], a = o ? 0 : Math.exp(r0() * 3 - 1.5), p = o ? 0 : Math.round(r0() * 8 - 4), c = o ? o.c : n => a ** n * Math.max(n, 1) ** p, R = o ? o.R : 1 / a, from = o ? o.from : 0;
          let v; if (rule.f === 'first') v = 1 / c(from); else if (rule.f === 'ten') { v = Infinity; for (let n = from; n < from + 9; n++) v = Math.min(v, c(n) / c(n + 1)); } else v = R;
          if (!(v === R || (R < Infinity && Math.abs(v - R) <= .04 * R))) { const z = v > R ? (R ? Math.min((v + R) / 2, R + 1) : v / 2) : R === Infinity ? v + 1 : (v + R) / 2; return { at: k + 1, why: `${o ? `Take ${o.t}<br>` : 'I made a new fire. '}Your rule says ${it('R')} = ${v > FAR ? nice(+v.toFixed(1)) : nice(+v.toPrecision(2))}. But at ${zz} = ${nice(+z.toPrecision(2))} it’s ${v > R ? 'cold: the walk runs off' : 'warm'}.`, show(S) { clear(S); S.r = o || own[0]; S.rad = Math.min(v, FAR + .05); U.set('rad', S.rad); go(S, z, S.w); } }; }
        } return null;
      }
    });
    Object.assign(step.probe, { rounds, walkAt, warmth }); return step;
  };

  /* ---------- dust: middle thirds are cut out for ever; you follow one number down ---------- */
  // exact fractions all the way: y is where the number lies in the piece you look at, from 0 to 1
  const { Q, q } = G.Core, THIRD = q(1, 3), TWO3 = q(2, 3), frac = s => { const [n, d] = String(s).split('/'); return q(+n, +(d || 1)); }, say3 = y => (y.d === 1n ? String(y.n) : `${y.n}/${y.d}`);
  const third = y => (y.cmp(THIRD) <= 0 ? 'l' : y.cmp(TWO3) >= 0 ? 'r' : 'gap'), into = (y, t) => (t === 'l' ? y.mul(q(3)) : y.sub(TWO3).mul(q(3)));
  // follow y until it falls (the round in which that happens), or until it comes to a place where it has been before (0: it stays)
  function fate(y) { const seen = new Set(); for (let n = 1; ; n++) { const t = third(y), k = say3(y); if (t === 'gap') return n; if (seen.has(k)) return 0; seen.add(k); y = into(y, t); } }
  // the same question asked with digits: is there a way to write it in base 3 without a 1? A 1 at the very end can be written as 0222…
  function digits3(p, d) { const seen = new Set(); let r = p; if (p === d) return true; for (;;) { if (seen.has(r)) return true; seen.add(r); r *= 3; const c = Math.floor(r / d); r -= c * d; if (c === 1) return r === 0; } }
  KIND.dust = sp => {
    const rounds = sp.at.map(t => ({ t, x: frac(t), out: fate(frac(t)) })), W3 = { l: 'the left third', r: 'the right third', gap: 'the gap' }, base3 = S => `0.${S.dig.join('')}`;
    const see = (S, a, b, lift) => { for (const [k, v, to] of [['a', a, 0], ['b', b, 1], ['lift', lift, 0]]) { U.set(k, v); g.to(k, to, 700); } };
    const open = (S, r) => Object.assign(S, { r, y: r.x, dig: [], been: [r.x], from: null, fell: false, stays: false, act: null });
    const turn = (S, t) => { S.y = into(S.y, t); S.been.push(S.y); S.dig.push(t === 'l' ? 0 : 2); S.from = t; see(S, ...(t === 'l' ? [0, 3] : [-2, 1]), 1); };
    const step = make(sp, {
      board: 'dust', fig: '', rounds, go: S => (S.dig.length >= 5 ? 'It stays for ever' : null), grab: true,
      deal(S, r) { open(S, r); see(S, 0, 1, 0); U.set('fall', 0); },
      point(S, type, x) { if (type !== 'down' || !S.fr) return false; const v = S.fr.iX(x); if (v < 0 || v > 1) return false; step.steer(v < 1 / 3 ? 'l' : v > 2 / 3 ? 'r' : 'gap'); return false; },
      ctl(S) { U.key = e => { const t = { ArrowLeft: 'l', ArrowRight: 'r', ArrowDown: 'gap' }[e.key]; if (!t) return false; e.preventDefault(); step.steer(t); return true; }; return [['l', 'Left third'], ['gap', 'It falls into the gap'], ['r', 'Right third']].map(([t, w]) => U.btn(w, () => step.steer(t), { cls: 'pick tri' })); },
      say: S => (S.dig.length ? '' : first(sp, S)) + (S.dig.length ? `Next cut. ${S.dig.length >= 5 ? 'Tell me when you’re sure that it stays. Or go on.' : 'Where is it now?'}` : `I cut out the middle. Where’s ${S.r.t}?`),
      tell: S => `<p>${S.dig.length ? `In this piece it lies at <b>${say3(S.y)}</b>. Before: ${S.been.slice(0, -1).map(say3).slice(-7).join(', ')}.` : `The gap begins after 1/3 and ends before 2/3.`}</p>`,
      hint: () => sp.hint || 'Every piece looks like the whole road. Look at where it lies in the piece. Has it been there before?',
      cards: (S, rule) => [mv('n', 'any', 'For any cut', rule ? null : S.dig.length + 1), mv('p', 'some', 'there is some piece', null), mv('g', 'goal', sp.goal || (rule ? `with ${it('x')} in it` : `with ${S.r.t} in it`))],
      now: 0,
      verdict(S) {
        const t = third(S.y), a = S.act, n = S.dig.length + 1, at = say3(S.y); S.act = null;
        if (!a) { if (S.r.out) return [false, `Not for ever. Go on, and it falls into a gap at cut ${S.r.out}.`]; S.stays = true; const back = S.been.findIndex(y => S.been.filter(z => z.cmp(y) === 0).length > 1); return [true, `${S.r.t} = ${base3(S)}…₃, and it’s back at ${say3(S.been[back < 0 ? 0 : back])}, where it was before. So it goes on like that for ever, and there’s never a 1.`]; }
        if (a === t) { S.fell = true; g.to('fall', 1, 620); return [true, `${S.r.t} falls out at cut ${n}. In base 3 that’s ${base3(S)}1…, and the 1 is the gap.`]; }
        if (at === '1/3' || at === '2/3') return [false, `It lies at ${at}, and that’s the end of a piece. Only the middle is cut out. Ends stay.`]; return [false, `It lies at ${at} of this piece. That’s in ${W3[t]}.`];
      },
      toRule(S) { open(S, rounds[0]); see(S, 0, 1, 0); U.set('fall', 0); },
      // rules are words again; `how` they decide is computed for every fraction up to 1,000 of them
      test(rule) {
        const L = [[4, 9], [1, 4]]; for (let d = 1; L.length < 1000; d++) for (let p = 0; p <= d && L.length < 1000; p++) if (q(p, d).d === BigInt(d)) L.push([p, d]);
        const pow3 = d => { while (d % 3 === 0) d /= 3; return d === 1; }, isEnd = y => { for (let k = 0; k < 40; k++) { if (y.n === 0n || y.cmp(q(1)) === 0) return true; const t = third(y); if (t === 'gap') return false; y = into(y, t); } return false; }, says = { digits: digits3, end: (p, d) => isEnd(q(p, d)), power: (p, d) => pow3(d) }[rule.f];
        for (let k = 0; k < L.length; k++) { const [p, d] = L[k], x = q(p, d), out = fate(x), yes = says(p, d); if (yes !== !out) return { at: k + 3, why: out ? `${p}/${d} is no speck: it falls out at cut ${out}. Your rule keeps it.` : `${p}/${d} stays for ever. Your rule throws it out.`, show(S) { open(S, { t: `${p}/${d}`, x, out }); see(S, 0, 1, 0); S.fell = out === 1; U.set('fall', 0); if (S.fell) g.to('fall', 1, 620); } }; } return null;
      }
    });
    step.steer = t => { const S = g.S; if (S.stage !== 'play' || S.shown || S.busy) return; if (t !== 'gap' && t === third(S.y)) { turn(S, t); g.render(true); g.kick(); } else { S.act = t; step.check(); } };
    Object.assign(step.probe, { rounds, fate, digits3, third, into, frac }); return step;
  };

  /* ---------- pin: a map lies on the country it shows; one place lies exactly on itself ---------- */
  // the country is 100 km wide: x from −1 to 1, y from −2/3 to 2/3. m: { s, t, dx, dy } makes the map smaller, turns it (in degrees) and moves it
  const TALL = 2 / 3, KM = 50, phi = (m, [x, y]) => { const a = m.t * Math.PI / 180, c = m.s * Math.cos(a), s = m.s * Math.sin(a); return [c * x - s * y + m.dx, s * x + c * y + m.dy]; }, off = (p, w) => Math.hypot(p[0] - w[0], p[1] - w[1]);
  // φ(x) = x is two equations with two unknowns
  function stays(m) { const a = m.t * Math.PI / 180, p = 1 - m.s * Math.cos(a), r = m.s * Math.sin(a), D = p * p + r * r; return D < 1e-12 ? null : [(p * m.dx - r * m.dy) / D, (r * m.dx + p * m.dy) / D]; }
  KIND.pin = sp => {
    const rounds = sp.maps.map(([s, t, dx, dy]) => { const m = { s, t, dx, dy }; return { m, fix: stays(m) }; }), inside = p => Math.abs(p[0]) <= 1 + 1e-9 && Math.abs(p[1]) <= TALL + 1e-9, START = [[.82, -.5], [-.85, .5], [-.7, -.3]], km = v => nice(+(v * KM).toPrecision(v * KM < 10 ? 2 : 3));
    const put = (S, p) => { S.at = p; U.set('px', p[0]); U.set('py', p[1]); }, place = (S, p) => { put(S, [Math.max(-1, Math.min(1, p[0])), Math.max(-TALL, Math.min(TALL, p[1]))]); S.trail = []; S.edge = false; };
    const jump = (S, ms = 420) => { const w = phi(S.r.m, S.at); if (!inside(w)) { S.edge = true; return; } S.trail.push(S.at); S.at = w; g.to('px', w[0], ms); g.to('py', w[1], ms); }, hops = S => [...S.trail, S.at].slice(1).map((p, i) => off(p, S.trail[i]));
    const open = (S, r, p) => { S.r = r; S.nest = false; place(S, p); };
    const step = make(sp, {
      board: 'pin', fig: '', rounds, go: 'It stays here', grab: true,
      deal(S, r) { open(S, r, START[S.i % 3]); },
      point(S, type, x, y) { const F = S.fr; if (!F) return false; place(S, [F.iX(x), F.iY(y)]); g.tick(); return true; },
      ctl(S) {
        U.key = e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key]; if (!d) return false; e.preventDefault(); place(S, [S.at[0] + d[0], S.at[1] + d[1]]); g.tick(); return true; };
        return [U.btn('Where does this spot lie on the map?', () => { jump(S); g.tick(); g.kick(); }, { cls: 'pick wide' })];
      },
      say: S => first(sp, S) + (S.r.t || (S.r.fix ? S.i ? 'Another map, not much smaller. Where does your pin stay?' : 'Stick your pin into the place that lies exactly on itself.' : 'This map is as big as the country. It only slipped a little. Where does your pin stay?')),
      tell(S) { const h = hops(S), n = h.length; return `<p>${S.edge ? 'This spot lies outside on the map. The pin can’t go there.' : !n ? 'The country is 100 km wide. Drag the pin wherever you like.' : `Jump ${n} was <b>${km(h[n - 1])} km</b> long${n > 1 ? `, the one before ${km(h[n - 2])} km` : ''}.`}</p>`; },
      hint: () => sp.hint || 'Press the button again and again, and watch how long the jumps are. Then start somewhere else.',
      cards: (S, rule) => [mv('m', 'any', 'For any shrinking map', rule ? null : `× ${nice(S.r.m.s)}`), mv('x', 'some', `there is some place ${it('x')}`, null), mv('g', 'goal', sp.goal || `that lies on itself: ${it('φ')}(${it('x')}) = ${it('x')}`)],
      verdict(S) {
        const { m, fix } = S.r; if (!fix) return [false, sp.never || `Every place lies ${km(Math.hypot(m.dx, m.dy))} km from itself on the map. Nothing stays. A map has to get smaller.`, 'Any wins'];
        const d = off(S.at, fix); if (d <= .03) { S.nest = true; g.to('px', fix[0], 420); g.to('py', fix[1], 420); S.at = fix; return [true, 'This place lies exactly on itself. The map on the map shows it too, and so does the map on that one. From any other start you get here as well.']; }
        const w = phi(m, S.at); S.ring = w; return [false, `On the map this spot lies ${km(off(S.at, w))} km away, at the ring. So it doesn’t stay.`];
      },
      retry(S) { S.ring = null; },
      toRule(S) { open(S, rounds[0], rounds[0].fix); S.nest = true; },
      // after n jumps you're cⁿ/|1 − c·turn| first jumps away from the pin. A map without a turn is the worst case
      test(rule) {
        const r0 = G.Core.rng(3); for (let k = 0; k < 1000; k++) {
          const c = [.5, .9][k] || +(.1 + .85 * r0()).toFixed(3), n = k < 2 ? 1 : 1 + Math.floor(40 * r0()), t = k % 3 ? 0 : k < 3 ? 0 : 360 * r0(), a = t * Math.PI / 180, real = c ** n / Math.hypot(1 - c * Math.cos(a), c * Math.sin(a)), says = rule.f(c, n);
          if (real > says * (1 + 1e-9)) return { at: k + 1, why: `My map shrinks everything to ${nice(c)} of its size. After ${n} jump${n > 1 ? 's' : ''} you’re still ${nice(+real.toPrecision(3))} times the first jump away. Your rule says at most ${nice(+says.toPrecision(3))}.`, show(S) { const m = { s: c, t, dx: .9 * (1 - c), dy: 0 }; open(S, { m, fix: stays(m) }, [-.9, -.2]); for (let i = 0; i < Math.min(n, 12); i++) jump(S, 0); } };
        } return null;
      }
    });
    Object.assign(step.probe, { rounds, phi, stays, inside }); return step;
  };
  ruleFn.pin = ['c', 'n'];

  /* ---------- lamps: lights under umbrellas that have to add up to exactly 1 on the road from 1 to 9 ---------- */
  // how bright a lamp wants to be, and what each one takes, is in boards2.js, because the drawing needs it too
  const KA = 1, KB = 9, { wants, shares, bend } = B.light;
  const ROAD = [...Array(801)].map((_, i) => KA + (KB - KA) * i / 800);
  function range(sum) { let lo = [Infinity], hi = [-Infinity]; for (const x of ROAD) { const v = sum(x); if (v < lo[0] - 1e-12) lo = [v, x]; if (v > hi[0] + 1e-12) hi = [v, x]; } return { lo, hi }; }
  KIND.lamps = sp => {
    const list = s => s.split(',').map(val), rounds = sp.rounds.map(r => (r.hand ? { t: r.t, hand: list(r.hand), dim: list(r.dim) } : { t: r.t, lamps: r.lamps.split(',').map(s => s.split(':').map(val)) })); for (const r of rounds) r.hole = !!r.lamps && ROAD.some(x => r.lamps.every(L => wants(L, x) === 0));
    const one = v => nice(+v.toFixed(2)), sumOf = S => (S.r.hand ? x => bend(S.r.hand, S.r.dim, x) + bend(S.r.hand, S.me, x) : x => shares(S.r, S.lit, x, S.rule).reduce((a, b) => a + b, 0));
    const next = S => { if (!S.r.lamps) return; for (let k = 0; k < S.r.lamps.length; k++) if (!S.lit.some(o => o.i === (S.sel + k) % S.r.lamps.length)) { S.sel = (S.sel + k) % S.r.lamps.length; return; } S.sel = -1; };
    const light = (S, how) => { if (S.sel < 0) return; S.lit.push({ i: S.sel, how }); g.U.set('grow', 0); g.to('grow', 1, 420); next(S); g.render(true); g.kick(); };
    const open = (S, r) => { Object.assign(S, { r, lit: [], me: [.5, .5, .5, .5, .5], sel: r.hand ? 2 : 0, rule: null, spot: null, K: [KA, KB] }); U.set('grow', 1); }, done = S => S.r.hand || S.sel < 0;
    const step = make(sp, {
      board: 'lamps', fig: '', rounds, go: S => (done(S) ? 'Exactly 1' : null), grab: true, deal: open,
      point(S, type, x, y) {
        const F = S.fr; if (!F) return false; const v = F.iX(x); if (S.r.hand) { const H = S.r.hand; if (type === 'down') S.sel = H.reduce((b, h, i) => (Math.abs(h - v) < Math.abs(H[b] - v) ? i : b), 0); else S.me[S.sel] = snap(Math.max(0, Math.min(1, F.iY(y)))); g.tick(); return true; }
        if (type === 'down') { const free = S.r.lamps.map((L, i) => [Math.abs((L[1] + L[2]) / 2 - v), i]).filter(q => !S.lit.some(o => o.i === q[1])).sort((a, b) => a[0] - b[0]); if (free.length) { S.sel = free[0][1]; g.render(true); } } return false;
      },
      ctl(S) {
        if (S.r.hand) { U.key = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], h = { ArrowUp: .05, ArrowDown: -.05 }[e.key]; if (!d && !h) return false; e.preventDefault(); if (d) S.sel = Math.max(0, Math.min(4, S.sel + d)); else S.me[S.sel] = snap(Math.max(0, Math.min(1, S.me[S.sel] + h))); g.tick(); return true; };
          return [U.step('Spot', () => S.sel + 1, v => { S.sel = v - 1; }, 1, 5), U.rng({ label: 'How bright your lamp is there', get: () => S.me[S.sel], set: v => { S.me[S.sel] = snap(v); }, min: 0, max: 1, step: .05, fmt: one })]; }
        const again = S.lit.length ? U.btn('Put them all out', () => { S.lit = []; S.sel = 0; g.render(true); g.kick(); }, { cls: 'pick wide' }) : null; if (S.sel < 0) return [again];
        U.key = e => { const d = { ArrowLeft: S.r.lamps.length - 1, ArrowRight: 1 }[e.key]; if (!d) return false; e.preventDefault(); const n = S.r.lamps.length; let k = S.sel; do k = (k + d) % n; while (S.lit.some(o => o.i === k)); S.sel = k; g.render(true); return true; };
        return [U.btn(`Lamp ${S.sel + 1} takes all it wants`, () => light(S, 'all'), { cls: 'pick wide' }), U.btn(`Lamp ${S.sel + 1} takes its part of what’s left`, () => light(S, 'left'), { cls: 'pick wide' })];
      },
      say: S => first(sp, S) + (S.r.t || (S.r.hand ? 'Lamp 1 is mine. Turn yours until they give exactly 1 together, everywhere.' : S.lit.length ? S.sel < 0 ? 'All of them are on. Is it exactly 1 everywhere?' : 'Who’s next, and how much does that lamp take?' : S.i > 1 ? 'Another road with four lamps. Light one after the other.' : 'Four lamps, each under its own umbrella. Light one after the other.')),
      tell(S) { if (!S.r.hand && !S.lit.length) return '<p>The dashed line is what the lamp wants. Tap an umbrella to choose another lamp.</p>'; const { lo, hi } = range(sumOf(S)); return `<p>From 1 to 9 it’s between <b>${one(lo[0])}</b> and <b>${one(hi[0])}</b>.</p>`; },
      hint: S => (S.r.hand ? 'Where my lamp gets darker, yours has to get brighter by the same amount.' : sp.hint || 'The first one can take all it wants. After that, too much light comes from two lamps that both want everything.'),
      cards: (S, rule) => [mv('u', 'any', 'For any umbrellas', null), mv('l', 'some', 'there are some lamps', null), mv('g', 'goal', sp.goal || 'that add up to 1')],
      verdict(S) {
        const { lo, hi } = range(sumOf(S)); if (S.r.hole) { const x = ROAD.filter(v => S.r.lamps.every(L => wants(L, v) === 0)), m = x[x.length >> 1]; S.spot = m; return [false, sp.never || `At ${nice(+m.toFixed(1))} there’s no umbrella, so it’s dark. Where nobody shines, nobody can share.`, 'Any wins']; }
        if (hi[0] <= 1.02 && lo[0] >= .98) return [true, S.r.hand ? 'Exactly 1 everywhere. While one gets darker, the other one gets brighter.' : S.lit.every((o, k) => !k || o.how === 'left') ? 'Exactly 1 everywhere, and every lamp is dark outside its umbrella. In any other order it works too, only the shares are different.' : 'Exactly 1 everywhere.'];
        const up = hi[0] - 1 >= 1 - lo[0], [v, x] = up ? hi : lo; S.spot = x; return [false, `At ${nice(+x.toFixed(1))} it’s ${one(v)}. Too ${up ? 'bright' : 'dark'}.`];
      },
      retry(S) { S.spot = null; if (S.r.lamps) { S.lit = []; S.sel = 0; } },
      toRule(S) { open(S, rounds[1]); S.lit = S.r.lamps.map((_, i) => ({ i, how: 'left' })); S.sel = -1; },
      // a rule says how much a lamp takes at one spot: p is what it wants, r what the ones before have left, n how many lamps there are
      test(rule) {
        const r0 = G.Core.rng(4), full = R => R.lamps.map((_, i) => ({ i })); for (let k = 0; k < 1000; k++) {
          let R = rounds[1]; if (k) { const n = 2 + Math.floor(5 * r0()), c = [KA, ...[...Array(n - 1)].map(() => KA + (KB - KA) * r0()).sort((a, b) => a - b), KB]; R = { lamps: [...Array(n)].map((_, i) => [c[i] - .1 - r0(), c[i], c[i + 1], c[i + 1] + .1 + r0()]) }; }
          const L = full(R); if (k % 2) L.reverse(); let bad = null; for (let j = 0; j <= 80; j++) { const x = KA + (KB - KA) * j / 80, v = shares(R, L, x, rule.f).reduce((a, b) => a + b, 0); if (Math.abs(v - 1) > 1e-9 && (!bad || Math.abs(v - 1) > Math.abs(bad[0] - 1))) bad = [v, x]; }
          if (bad) return { at: k + 1, why: `At ${nice(+bad[1].toFixed(1))} your lamps give ${one(bad[0])} together.`, show(S) { open(S, R); S.lit = L; S.sel = -1; S.rule = rule.f; S.spot = bad[1]; } };
        } return null;
      }
    });
    Object.assign(step.probe, { rounds, shares, wants, bend, range, KA, KB }); return step;
  };
  ruleFn.lamps = ['p', 'r', 'n'];
})(typeof globalThis !== 'undefined' ? globalThis : this);
