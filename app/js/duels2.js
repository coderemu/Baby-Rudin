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
})(typeof globalThis !== 'undefined' ? globalThis : this);
