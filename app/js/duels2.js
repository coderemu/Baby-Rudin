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
      board: 'spot', fig: '', rounds, go: 'Check', grab: true,
      deal(S, r) { set(S, r, r.a + (r.b - r.a) * (S.i % 2 ? .4 : .3)); },
      point(S, type, x) { if (!S.fr) return false; const w = S.r.b - S.r.a; put(S, Math.max(S.r.a, Math.min(S.r.b, Math.round((S.fr.iX(x) - S.r.a) / w * 400) / 400 * w + S.r.a))); g.tick(); return true; },
      ctl: S => [U.rng({ label: `Your ${it('x')}`, get: () => S.x, set: v => put(S, v), min: S.r.a, max: S.r.b, step: (S.r.b - S.r.a) / 400, nudge: 2, fmt: v => nice(+v.toFixed(2)) })],
      tell: S => { const k = S.slope(S.x); return `<p>Slope at ${it('x')}: <b>${isFinite(k) ? nice(+k.toFixed(2)) : 'none'}</b>. Mean slope: <b>${nice(+S.m.toFixed(2))}</b>.</p>`; },
      say: S => first(sp, S) + (S.r.t || `${it('a')} = ${nice(S.r.a)} and ${it('b')} = ${nice(S.r.b)}. Find an ${it('x')} between them. The slope at ${it('x')} must be equal to the mean slope.`), hint: () => sp.hint || 'Move the yellow point until the red line is parallel to the dark line. Then the two points on the scale are at the same place.',
      cards: (S, rule) => [mv('r', 'any', `For any ${it('a')} &lt; ${it('b')}`, rule ? null : `${nice(S.r.a)}, ${nice(S.r.b)}`), mv('x', 'some', `there is some ${it('x')} between them`, rule ? null : nice(+S.x.toFixed(2))), mv('g', 'goal', sp.goal || `with ${it('f')}′(${it('x')}) = the mean slope`)],
      verdict(S) {
        const { R, a, b } = S.r, x = S.x, k = R.slope(x), m = nice(+R.m.toFixed(3)); if (!R.all.length) return [false, sp.never || 'There is no such point, because the function has no derivative at one point.', 'Any wins'];
        const s = reach(R, a, b, x); if (s !== undefined) { S.x = s; g.to('x', s, 420); return [true, `At ${it('x')} = ${nice(+s.toFixed(3))} the slope is ${m}, the mean slope. ` + (R.all.length > 1 ? `There are ${R.all.length} such points: ${list(R.all.map(v => nice(+v.toFixed(3))))}. One is enough.` : 'It is the only such point between a and b.')]; }
        if (Math.abs(k - R.m) < R.tol) return [false, `The slope is correct, but this point is an end of the interval. The point must be between the ends.`]; return [false, `The slope at this point is ${nice(+k.toFixed(2))}. The mean slope is ${m}. Your slope is too ${k > R.m ? 'large' : 'small'}.`];
      },
      toRule(S) { set(S, rounds[0], rounds[0].R.all[0]); },
      // a rule with a formula names a spot from a and b; the right one has none, and is tried out on 1,000 stretches
      test(rule) {
        const r0 = G.Core.rng(5), f = rounds[0].f; for (let k = 0; k < 1000; k++) {
          const r = k < rounds.length ? rounds[k] : null, a = r ? r.a : on[0] + (on[1] - on[0]) * .6 * r0(), b = r ? r.b : a + (on[1] - a) * (.2 + .8 * r0()), F = r ? r.f : f; if (r && !r.R.all.length) continue;
          let x; if (rule.f) x = rule.f(a, b); else { const m = (F(b) - F(a)) / (b - a), h = t => F(t) - m * t; let hi = a, lo = a; for (let i = 0; i <= 4000; i++) { const t = a + (b - a) * i / 4000; if (h(t) > h(hi)) hi = t; if (h(t) < h(lo)) lo = t; } x = hi > a && hi < b && Math.abs(h(hi) - h(a)) > 1e-9 ? hi : lo; }
          const d = slopeOf(F)(x), m = (F(b) - F(a)) / (b - a), tol = rule.f ? 1e-3 : .02; if (!(x > a && x < b && Math.abs(d - m) < tol)) return { at: k + 1, why: `For ${it('a')} = ${nice(a)} and ${it('b')} = ${nice(b)} your rule gives ${it('x')} = ${nice(x)}. The slope there is ${nice(+d.toFixed(2))}, but the mean slope is ${nice(+m.toFixed(2))}.`, show(S) { set(S, r || { a, b, f: F, any: 0, R: spots(F, a, b) }, x); } };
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
    const word = v => (v <= 0 ? '0' : v > FAR ? '∞' : nice(+v.toFixed(2))), zz = `|${it('z')}|`, spotOf = S => [S.d * Math.cos(S.w), S.d * Math.sin(S.w)];
    const walk = S => { const [x, y] = spotOf(S), k = S.r.t + x + ',' + y; if (S.wk !== k) { S.wk = k; S.walk = walkAt(S.r.c, S.r.from, x, y); } S.is = S.r.edge ? (Math.cos(S.w) > 1 - 1e-9 ? 'cold' : 'warm') : warmth(S.r.R, S.d); };
    const go = (S, d, w) => { S.d = S.r.edge ? 1 : Math.max(0, Math.min(2.75, d)); S.w = w; walk(S); const [x, y] = spotOf(S), l = S.prints[S.prints.length - 1]; if (!l || Math.hypot(l.x - x, l.y - y) > .2) { S.prints.push({ x, y, is: S.is }); if (S.prints.length > 80) S.prints.shift(); } };
    const clear = S => Object.assign(S, { prints: [], other: null, truth: null });
    const step = make(sp, {
      board: 'fire', fig: '', rounds, go: S => 'Check', grab: true,
      deal(S, r) { S.r = r; clear(S); S.rad = r.edge ? 1 : .3; U.set('rad', S.rad); go(S, r.edge ? 1 : 1.6, r.edge ? 2 * Math.PI / 3 : Math.PI / 4); },
      point(S, type, x, y) { const F = S.fr; if (!F || (type === 'down' && x > F.l + F.w + 8)) return false; const a = F.iX(x), b = F.iY(y), w = Math.atan2(b, a); if (S.r.edge) go(S, 1, Math.round(w / Math.PI * 36) / 36 * Math.PI); else go(S, snap(Math.hypot(a, b)), w); g.tick(); return true; },
      ctl(S) {
        U.key = e => { const m = { ArrowRight: [.05, 0], ArrowLeft: [-.05, 0], ArrowUp: [0, turnBy], ArrowDown: [0, -turnBy] }[e.key]; if (!m) return false; e.preventDefault(); if (S.r.edge) go(S, 1, S.w + (m[1] || -m[0] * 5.236)); else go(S, snap(S.d + m[0]), S.w + m[1]); g.tick(); return true; };
        if (S.r.edge) return [U.rng({ label: 'Angle of z', get: () => { const d = Math.round(S.w * 180 / Math.PI); return (d % 360 + 360) % 360; }, set: v => go(S, 1, v * Math.PI / 180), min: 0, max: 355, step: 5, fmt: v => `${v}°` })];
        return [U.rng({ label: 'Radius R', get: () => S.rad, set: v => { S.rad = snap(v); U.set('rad', S.rad); }, min: 0, max: FAR + .05, step: .05, fmt: word })];
      },
      tell: S => `<p>Crab is at ${zz} = <b>${nice(+S.d.toFixed(2))}</b>. After ${LONG} terms the partial sums ${S.is === 'warm' ? 'are close to a limit' : S.is === 'edge' ? 'do not show if the series converges' : S.walk[S.walk.length - 1] >= 1e6 ? 'are very large' : 'are still growing'}.</p>`,
      say: S => first(sp, S) + (S.r.edge ? `Now ${zz} = 1. Find the point on the circle where this series diverges: ${S.r.t}` : `Find the radius ${it('R')} of ${S.i ? 'the next' : 'this'} series: ${S.r.t}`),
      hint: S => (S.r.edge ? 'Move Crab around the circle. At one point all terms have the same direction.' : sp.hint || 'Crab is the point z. Move Crab, and look at the partial sums on the right. If they stay close to a limit, the series converges. Set R between these points and the others.'),
      cards: (S, rule) => (S.r.edge && !rule ? [mv('z', 'some', `There is some ${it('z')} with ${zz} = 1`, `${(Math.round(S.w * 180 / Math.PI) % 360 + 360) % 360}°`), mv('g', 'goal', 'where the series diverges')] : [mv('R', 'some', `There is some ${it('R')}`, rule ? null : S.rad > FAR ? '∞' : nice(S.rad)), mv('z', 'any', `so for any ${it('z')}`, null), mv('g', 'goal', sp.goal || `the series converges if ${zz} &lt; ${it('R')} and diverges if ${zz} &gt; ${it('R')}`)]),
      now: 0,
      verdict(S) {
        const { R, edge } = S.r, v = S.rad; walk(S);
        if (edge) { if (S.is === 'warm') return [false, `At this point the series converges, because its terms have different directions.`]; S.other = { x: -1, y: 0, walk: walkAt(S.r.c, S.r.from, -1, 0) }; return [true, S.r.why || 'For z = 1 the series diverges. For z = −1 it converges. So on the circle both results are possible.']; }
        const ok = R === 0 ? v === 0 : R === Infinity ? v > FAR : v <= FAR && Math.abs(v - R) <= .04 * R + 1e-9; if (ok) { S.truth = R; if (R && R < Infinity) g.to('rad', R, 420); return [true, R === 0 ? 'The radius is 0. The series converges only for z = 0.' : R === Infinity ? `The radius is ∞. The series converges for every ${it('z')}.` : `The radius is ${nice(+R.toFixed(3))}. Inside the circle the series converges, and outside it diverges. For ${zz} = ${nice(+R.toFixed(3))} the theorem gives no result.`]; }
        const big = v > R, z = big ? (R === 0 ? Math.max(.05, snap(v / 2)) : v > FAR ? R + .3 : (v + R) / 2) : R === Infinity ? Math.max(1, v + .1) : (v + R) / 2; go(S, z, S.w); // Crab goes to a place that says no
        return [false, big ? `Any tested ${zz} = ${nice(+z.toFixed(3))}. This point is inside your circle, but the series diverges there.` : `Any tested ${zz} = ${nice(+z.toFixed(3))}. This point is outside your circle, but the series converges there.`];
      },
      retry(S) { S.truth = null; },
      toRule(S) { clear(S); S.r = rounds[0]; S.rad = rounds[0].R; U.set('rad', S.rad); go(S, 1.6, Math.PI / 4); },
      // the rules are words: `how` says what each of them means in numbers. Any tries its own fires first, then a^n · n^p
      test(rule) {
        const r0 = G.Core.rng(8), own = rounds.filter(r => !r.edge);
        for (let k = 0; k < 1000; k++) {
          const o = own[k], a = o ? 0 : Math.exp(r0() * 3 - 1.5), p = o ? 0 : Math.round(r0() * 8 - 4), c = o ? o.c : n => a ** n * Math.max(n, 1) ** p, R = o ? o.R : 1 / a, from = o ? o.from : 0;
          let v; if (rule.f === 'first') v = 1 / c(from); else if (rule.f === 'ten') { v = Infinity; for (let n = from; n < from + 9; n++) v = Math.min(v, c(n) / c(n + 1)); } else v = R;
          if (!(v === R || (R < Infinity && Math.abs(v - R) <= .04 * R))) { const z = v > R ? (R ? Math.min((v + R) / 2, R + 1) : v / 2) : R === Infinity ? v + 1 : (v + R) / 2; return { at: k + 1, why: `${o ? `Any tested ${o.t}<br>` : 'Any tested a new series. '}Your rule gives ${it('R')} = ${v > FAR ? nice(+v.toFixed(1)) : nice(+v.toPrecision(2))}. But at ${zz} = ${nice(+z.toPrecision(2))} the series ${v > R ? 'diverges' : 'converges'}.`, show(S) { clear(S); S.r = o || own[0]; S.rad = Math.min(v, FAR + .05); U.set('rad', S.rad); go(S, z, S.w); } }; }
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
    const rounds = sp.at.map(t => ({ t, x: frac(t), out: fate(frac(t)) })), W3 = { l: 'the left third', r: 'the right third', gap: 'the middle third' }, base3 = S => `0.${S.dig.join('')}`;
    const see = (S, a, b, lift) => { for (const [k, v, to] of [['a', a, 0], ['b', b, 1], ['lift', lift, 0]]) { U.set(k, v); g.to(k, to, 700); } };
    const open = (S, r) => Object.assign(S, { r, y: r.x, dig: [], been: [r.x], from: null, fell: false, stays: false, act: null });
    const turn = (S, t) => { S.y = into(S.y, t); S.been.push(S.y); S.dig.push(t === 'l' ? 0 : 2); S.from = t; see(S, ...(t === 'l' ? [0, 3] : [-2, 1]), 1); };
    const step = make(sp, {
      board: 'dust', fig: '', rounds, go: S => (S.dig.length >= 5 ? 'It is never removed' : null), grab: true,
      deal(S, r) { open(S, r); see(S, 0, 1, 0); U.set('fall', 0); },
      point(S, type, x) { if (type !== 'down' || !S.fr) return false; const v = S.fr.iX(x); if (v < 0 || v > 1) return false; step.steer(v < 1 / 3 ? 'l' : v > 2 / 3 ? 'r' : 'gap'); return false; },
      ctl(S) { U.key = e => { const t = { ArrowLeft: 'l', ArrowRight: 'r', ArrowDown: 'gap' }[e.key]; if (!t) return false; e.preventDefault(); step.steer(t); return true; }; return [['l', 'Left third'], ['gap', 'Middle third'], ['r', 'Right third']].map(([t, w]) => U.btn(w, () => step.steer(t), { cls: 'pick tri' })); },
      say: S => (S.dig.length ? '' : first(sp, S)) + (S.dig.length ? `Cut ${S.dig.length + 1}. ${S.dig.length >= 5 ? `Is ${S.r.t} never removed? Press the yellow button, or continue.` : `In which third of this piece is ${S.r.t}?`}` : `Cut 1 removes the middle third. In which third is ${S.r.t}?`),
      tell: S => `<p>${S.dig.length ? `The position in this piece, from 0 to 1, is <b>${say3(S.y)}</b>. Positions before: ${S.been.slice(0, -1).map(say3).slice(-7).join(', ')}.` : `The middle third is from 1/3 to 2/3. Its ends stay in the set.`}</p>`,
      hint: () => sp.hint || 'Look at the position in the piece. If a position occurs a second time, the positions repeat without end.',
      cards: (S, rule) => [mv('n', 'any', 'For any cut', rule ? null : S.dig.length + 1), mv('p', 'some', 'there is some piece', null), mv('g', 'goal', sp.goal || (rule ? `with ${it('x')} in it` : `with ${S.r.t} in it`))],
      now: 0,
      verdict(S) {
        const t = third(S.y), a = S.act, n = S.dig.length + 1, at = say3(S.y); S.act = null;
        if (!a) { if (S.r.out) return [false, `Cut ${S.r.out} removes this number.`]; S.stays = true; const back = S.been.findIndex(y => S.been.filter(z => z.cmp(y) === 0).length > 1); return [true, `${S.r.t} = ${base3(S)}…₃. The position ${say3(S.been[back < 0 ? 0 : back])} occurs a second time. So the digits repeat, and the digit 1 never occurs.`]; }
        if (a === t) { S.fell = true; g.to('fall', 1, 620); return [true, `Cut ${n} removes ${S.r.t}. In base 3 the number is ${base3(S)}1…, and the digit 1 means the middle third.`]; }
        if (at === '1/3' || at === '2/3') return [false, `The position is ${at}. This is the end of a piece. The ends stay in the set.`]; return [false, `The position in this piece is ${at}. This is in ${W3[t]}.`];
      },
      toRule(S) { open(S, rounds[0]); see(S, 0, 1, 0); U.set('fall', 0); },
      // rules are words again; `how` they decide is computed for every fraction up to 1,000 of them
      test(rule) {
        const L = [[4, 9], [1, 4]]; for (let d = 1; L.length < 1000; d++) for (let p = 0; p <= d && L.length < 1000; p++) if (q(p, d).d === BigInt(d)) L.push([p, d]);
        const pow3 = d => { while (d % 3 === 0) d /= 3; return d === 1; }, isEnd = y => { for (let k = 0; k < 40; k++) { if (y.n === 0n || y.cmp(q(1)) === 0) return true; const t = third(y); if (t === 'gap') return false; y = into(y, t); } return false; }, says = { digits: digits3, end: (p, d) => isEnd(q(p, d)), power: (p, d) => pow3(d) }[rule.f];
        for (let k = 0; k < L.length; k++) { const [p, d] = L[k], x = q(p, d), out = fate(x), yes = says(p, d); if (yes !== !out) return { at: k + 3, why: out ? `Cut ${out} removes ${p}/${d}. But your rule says that it stays.` : `${p}/${d} is never removed. But your rule says that it is removed.`, show(S) { open(S, { t: `${p}/${d}`, x, out }); see(S, 0, 1, 0); S.fell = out === 1; U.set('fall', 0); if (S.fell) g.to('fall', 1, 620); } }; } return null;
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
      board: 'pin', fig: '', rounds, go: 'Check', grab: true,
      deal(S, r) { open(S, r, START[S.i % 3]); },
      point(S, type, x, y) { const F = S.fr; if (!F) return false; place(S, [F.iX(x), F.iY(y)]); g.tick(); return true; },
      ctl(S) {
        U.key = e => { const d = { ArrowLeft: [-.02, 0], ArrowRight: [.02, 0], ArrowUp: [0, .02], ArrowDown: [0, -.02] }[e.key]; if (!d) return false; e.preventDefault(); place(S, [S.at[0] + d[0], S.at[1] + d[1]]); g.tick(); return true; };
        return [U.btn('Jump to the copy of this point', () => { jump(S); g.tick(); g.kick(); }, { cls: 'pick wide' })];
      },
      say: S => first(sp, S) + (S.r.t || (S.r.fix ? S.i ? 'This map is larger than the last one. Find the fixed point.' : 'Move the pin to the fixed point.' : 'This map has the same size as the country. Find the fixed point, if there is one.')),
      tell(S) { const h = hops(S), n = h.length; return `<p>${S.edge ? 'The copy of this point is not in the country. The pin cannot jump there.' : !n ? 'The country is 100 km wide. You can move the pin with your finger.' : `The length of jump ${n} was <b>${km(h[n - 1])} km</b>${n > 1 ? `. The jump before it was ${km(h[n - 2])} km` : ''}.`}</p>`; },
      hint: () => sp.hint || 'Press the button many times, and look at the lengths of the jumps. Then start from another point.',
      cards: (S, rule) => [mv('m', 'any', 'For any smaller map', rule ? null : `× ${nice(S.r.m.s)}`), mv('x', 'some', `there is some point ${it('x')}`, null), mv('g', 'goal', sp.goal || `that is its own copy: ${it('φ')}(${it('x')}) = ${it('x')}`)],
      verdict(S) {
        const { m, fix } = S.r; if (!fix) return [false, sp.never || `The distance from each point to its copy is ${km(Math.hypot(m.dx, m.dy))} km. So there is no fixed point. The theorem needs a map that makes distances smaller.`, 'Any wins'];
        const d = off(S.at, fix); if (d <= .03) { S.nest = true; g.to('px', fix[0], 420); g.to('py', fix[1], 420); S.at = fix; return [true, 'This is the fixed point: the point is equal to its copy. From each start point, the jumps converge to this point.']; }
        const w = phi(m, S.at); S.ring = w; return [false, `The copy of this point is at the ring. The distance is ${km(off(S.at, w))} km. So this is not the fixed point.`];
      },
      retry(S) { S.ring = null; },
      toRule(S) { open(S, rounds[0], rounds[0].fix); S.nest = true; },
      // after n jumps you're cⁿ/|1 − c·turn| first jumps away from the pin. A map without a turn is the worst case
      test(rule) {
        const r0 = G.Core.rng(3); for (let k = 0; k < 1000; k++) {
          const c = [.5, .9][k] || +(.1 + .85 * r0()).toFixed(3), n = k < 2 ? 1 : 1 + Math.floor(40 * r0()), t = k % 3 ? 0 : k < 3 ? 0 : 360 * r0(), a = t * Math.PI / 180, real = c ** n / Math.hypot(1 - c * Math.cos(a), c * Math.sin(a)), says = rule.f(c, n);
          if (real > says * (1 + 1e-9)) return { at: k + 1, why: `Any tested ${it('c')} = ${nice(c)} and ${it('n')} = ${n}. The distance is ${nice(+real.toPrecision(3))} times the first jump. But your rule gives at most ${nice(+says.toPrecision(3))}.`, show(S) { const m = { s: c, t, dx: .9 * (1 - c), dy: 0 }; open(S, { m, fix: stays(m) }, [-.9, -.2]); for (let i = 0; i < Math.min(n, 12); i++) jump(S, 0); } };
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
      board: 'lamps', fig: '', rounds, go: S => (done(S) ? 'Check' : null), grab: true, deal: open,
      point(S, type, x, y) {
        const F = S.fr; if (!F) return false; const v = F.iX(x); if (S.r.hand) { const H = S.r.hand; if (type === 'down') S.sel = H.reduce((b, h, i) => (Math.abs(h - v) < Math.abs(H[b] - v) ? i : b), 0); else S.me[S.sel] = snap(Math.max(0, Math.min(1, F.iY(y)))); g.tick(); return true; }
        if (type === 'down') { const free = S.r.lamps.map((L, i) => [Math.abs((L[1] + L[2]) / 2 - v), i]).filter(q => !S.lit.some(o => o.i === q[1])).sort((a, b) => a[0] - b[0]); if (free.length) { S.sel = free[0][1]; g.render(true); } } return false;
      },
      ctl(S) {
        if (S.r.hand) { U.key = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key], h = { ArrowUp: .05, ArrowDown: -.05 }[e.key]; if (!d && !h) return false; e.preventDefault(); if (d) S.sel = Math.max(0, Math.min(4, S.sel + d)); else S.me[S.sel] = snap(Math.max(0, Math.min(1, S.me[S.sel] + h))); g.tick(); return true; };
          return [U.step('Position', () => S.sel + 1, v => { S.sel = v - 1; }, 1, 5), U.rng({ label: 'Light of your lamp there', get: () => S.me[S.sel], set: v => { S.me[S.sel] = snap(v); }, min: 0, max: 1, step: .05, fmt: one })]; }
        const again = S.lit.length ? U.btn('Turn off all lamps', () => { S.lit = []; S.sel = 0; g.render(true); g.kick(); }, { cls: 'pick wide' }) : null; if (S.sel < 0) return [again];
        U.key = e => { const d = { ArrowLeft: S.r.lamps.length - 1, ArrowRight: 1 }[e.key]; if (!d) return false; e.preventDefault(); const n = S.r.lamps.length; let k = S.sel; do k = (k + d) % n; while (S.lit.some(o => o.i === k)); S.sel = k; g.render(true); return true; };
        return [U.btn(`Lamp ${S.sel + 1}: its full light`, () => light(S, 'all'), { cls: 'pick wide' }), U.btn(`Lamp ${S.sel + 1}: its part of the rest`, () => light(S, 'left'), { cls: 'pick wide' })];
      },
      say: S => first(sp, S) + (S.r.t || (S.r.hand ? 'Lamp 1 is fixed. Set the light of lamp 2. The sum must be 1 at every point.' : S.lit.length ? S.sel < 0 ? 'All lamps are on. Is the sum 1 at every point?' : 'Choose the light of the next lamp.' : S.i > 1 ? 'This road also has four lamps. Turn on one lamp after the other.' : 'There are four lamps. Each lamp has light only below its umbrella. Turn on one lamp after the other.')),
      tell(S) { if (!S.r.hand && !S.lit.length) return '<p>The dashed line is the full light of the lamp. To choose another lamp, tap its umbrella.</p>'; const { lo, hi } = range(sumOf(S)); return `<p>From 1 to 9 the sum is between <b>${one(lo[0])}</b> and <b>${one(hi[0])}</b>.</p>`; },
      hint: S => (S.r.hand ? 'At each position, set the light of lamp 2 to 1 minus the light of lamp 1.' : sp.hint || 'The first lamp can have its full light. If the next lamps also have their full light, the sum is too large where two umbrellas overlap.'),
      cards: (S, rule) => [mv('u', 'any', 'For any umbrellas', null), mv('l', 'some', 'there are some lamps', null), mv('g', 'goal', sp.goal || 'whose sum is 1')],
      verdict(S) {
        const { lo, hi } = range(sumOf(S)); if (S.r.hole) { const x = ROAD.filter(v => S.r.lamps.every(L => wants(L, v) === 0)), m = x[x.length >> 1]; S.spot = m; return [false, sp.never || `There is no umbrella above ${nice(+m.toFixed(1))}. So all lamps have the light 0 there, and the sum cannot be 1.`, 'Any wins']; }
        if (hi[0] <= 1.02 && lo[0] >= .98) return [true, S.r.hand ? 'The sum is 1 at every point.' : S.lit.every((o, k) => !k || o.how === 'left') ? 'The sum is 1 at every point, and each lamp has the light 0 outside its umbrella. Every other order of the lamps also gives the sum 1.' : 'The sum is 1 at every point.'];
        const up = hi[0] - 1 >= 1 - lo[0], [v, x] = up ? hi : lo; S.spot = x; return [false, `At ${nice(+x.toFixed(1))} the sum is ${one(v)}. This is too ${up ? 'large' : 'small'}.`];
      },
      retry(S) { S.spot = null; if (S.r.lamps) { S.lit = []; S.sel = 0; } },
      toRule(S) { open(S, rounds[1]); S.lit = S.r.lamps.map((_, i) => ({ i, how: 'left' })); S.sel = -1; },
      // a rule says how much a lamp takes at one spot: p is what it wants, r what the ones before have left, n how many lamps there are
      test(rule) {
        const r0 = G.Core.rng(4), full = R => R.lamps.map((_, i) => ({ i })); for (let k = 0; k < 1000; k++) {
          let R = rounds[1]; if (k) { const n = 2 + Math.floor(5 * r0()), c = [KA, ...[...Array(n - 1)].map(() => KA + (KB - KA) * r0()).sort((a, b) => a - b), KB]; R = { lamps: [...Array(n)].map((_, i) => [c[i] - .1 - r0(), c[i], c[i + 1], c[i + 1] + .1 + r0()]) }; }
          const L = full(R); if (k % 2) L.reverse(); let bad = null; for (let j = 0; j <= 80; j++) { const x = KA + (KB - KA) * j / 80, v = shares(R, L, x, rule.f).reduce((a, b) => a + b, 0); if (Math.abs(v - 1) > 1e-9 && (!bad || Math.abs(v - 1) > Math.abs(bad[0] - 1))) bad = [v, x]; }
          if (bad) return { at: k + 1, why: `At ${nice(+bad[1].toFixed(1))} the sum of the light is ${one(bad[0])}.`, show(S) { open(S, R); S.lit = L; S.sel = -1; S.rule = rule.f; S.spot = bad[1]; } };
        } return null;
      }
    });
    Object.assign(step.probe, { rounds, shares, wants, bend, range, KA, KB }); return step;
  };
  ruleFn.lamps = ['p', 'r', 'n'];
})(typeof globalThis !== 'undefined' ? globalThis : this);
