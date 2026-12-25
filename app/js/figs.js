/* figs.js: one board that draws any figure from a short line of text.
   "plot on 0 2 ; y 0 4 ; f x^2 ; band 1 .5 ; win 1 .2" is a hill with Any's band and your window.
   Kinds: plot, seq, line, plane, map, table, tiles, cover, cantor, bars, ask. The grammar is in docs/07-boards.md.
   What is ink belongs to Any (the band ε, the dark caps), what is yellow to you (the gate δ, the pieces you lay). Curves are blue. */
(function (G) {
  'use strict';
  const B = G.Boards, A = G.Art.C, E = G.Expr, { NIGHT, MEAN, TONE, block, shade, axis, INK, MILK, SAND, SANDLIP, lite, dark, mix, pt, paint, rr, box, line, dot, T, guy, hills, road } = B;
  const minus = v => String(v).replace(/-/g, '−'), num = s => E.val(s), xy = s => s.split(',').map(num);
  // the number under the end of a road: 6.283 reads 2π, .5 reads 0.5
  const endName = s => { const v = num(s), k = Math.round(v / Math.PI * 2) / 2; if (k && Math.abs(v - k * Math.PI) < .006) { const a = Math.abs(k), t = a === .5 ? '_π_/2' : a === 1 ? '_π_' : a % 1 ? `${2 * a}_π_/2` : `${a}_π_`; return (k < 0 ? '−' : '') + t; } return minus(String(s).replace(/^(-?)\./, '$10.')); };
  // the colour words of the figure language: for areas, and a stronger tone of the same colour for lines. `white` is the quiet one
  const COL = { yellow: A.yellow, pink: A.pink, sky: A.sky, orange: A.orange, lilac: TONE.lilac.left, cream: TONE.butter.left, green: TONE.leaf.left, coral: A.coral, blue: A.blue, white: TONE.slate.left, ink: INK, tan: A.tan, purple: A.purple };
  const INKS = { yellow: TONE.sun.right, pink: TONE.berry.left, sky: TONE.sky.right, orange: TONE.orange.right, lilac: TONE.lilac.right, cream: TONE.kraft.right, green: TONE.leaf.right, coral: TONE.coral.left, blue: MEAN.curve, white: TONE.slate.left, ink: INK, tan: TONE.kraft.right, purple: TONE.plum.left };
  const CYC = [A.yellow, A.pink, A.sky, A.orange, TONE.lilac.left, TONE.mint.left], HILL = MEAN.curve;

  /* ---------- reading the text ---------- */
  function parse(src) {
    if (typeof src !== 'string') return src;
    const [head, ...rest] = src.split(';').map(s => s.trim()).filter(Boolean), [kind, ...h] = head.split(/\s+/), F = { kind, parts: [] };
    if (h.length) rest.unshift(h.join(' '));
    for (const r of rest) { const w = r.split(/\s+/); F.parts.push({ k: w[0], a: w.slice(1), s: r.slice(w[0].length).trim() }); }
    F.get = k => F.parts.find(p => p.k === k); F.all = k => F.parts.filter(p => p.k === k);
    return F;
  }
  // single letters are maths, so they stand in italics; in a label with whole words you say which ones: _x_
  const maths = t => (/_|[a-zα-ω]{2}/i.test(t) ? t : t.replace(/[a-z]/gi, '_$&_')).replace(/^-(?=[\d.])/, '−');
  const tail = (p, n) => maths(p.a.slice(n).join(' ')); // the label: everything after the first n words
  // the head alone, for curves: it says which way they run
  function head(c, x, y, ang, col, z = 15) { c.save(); c.translate(x, y); c.rotate(ang); c.beginPath(); c.moveTo(z, 0); c.lineTo(-z * .7, -z * .82); c.lineTo(-z * .35, 0); c.lineTo(-z * .7, z * .82); c.closePath(); c.lineJoin = 'round'; c.fillStyle = col; c.fill(); c.restore(); }
  function arrow(c, x1, y1, x2, y2, col, w = 6) {
    const z = Math.max(2, w * .58), a = Math.atan2(y2 - y1, x2 - x1), L = Math.hypot(x2 - x1, y2 - y1), h = Math.min(z * 4, L * .6), bx = x2 - Math.cos(a) * h * .8, by = y2 - Math.sin(a) * h * .8;
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(bx, by); c.strokeStyle = col; c.lineWidth = z; c.lineCap = 'round'; c.stroke(); c.beginPath(); c.moveTo(x2, y2); c.lineTo(x2 - Math.cos(a - .46) * h, y2 - Math.sin(a - .46) * h); c.lineTo(x2 - Math.cos(a + .46) * h, y2 - Math.sin(a + .46) * h); c.closePath(); c.fillStyle = col; c.fill();
  }
  // a frame maps the numbers of the figure to pixels
  const frame = (x0, x1, y0, y1, l, t, w, h) => ({ x0, x1, y0, y1, X: v => l + (v - x0) / (x1 - x0) * w, Y: v => t + h - (v - y0) / (y1 - y0) * h, iX: p => x0 + (p - l) / w * (x1 - x0), iY: p => y0 + (t + h - p) / h * (y1 - y0), l, t, w, h });
  // a curve in pieces: gaps at jumps, and a colour that may change along the way
  function trace(c, fr, f, a, b, o = {}) {
    const step = Math.max(.6, 1.5) / fr.w * (fr.x1 - fr.x0), P = []; let prev = null, seg = [];
    const flush = () => { if (seg.length > 1) P.push(seg); seg = []; }, py = v => Math.max(-4000, Math.min(4000, fr.Y(v)));
    const xs = []; for (let x = a; x < b; x += step) xs.push(x); xs.push(b); for (const e of o.extra || []) if (e > a && e < b) xs.push(e); xs.sort((p, q) => p - q);
    for (const x of xs) {
      const v = f(x); if (!isFinite(v)) { flush(); prev = null; continue; }
      if (prev && Math.abs(py(v) - py(prev[1])) > 9) { // a real jump, or only steep? halve the step and look again
        let l = prev, r = [x, v]; const first = Math.abs(r[1] - l[1]); for (let k = 0; k < 26; k++) { const m = (l[0] + r[0]) / 2, w = f(m); if (!isFinite(w)) break; if (Math.abs(w - l[1]) > Math.abs(r[1] - w)) r = [m, w]; else l = [m, w]; }
        if (Math.abs(r[1] - l[1]) > first * .55) { seg.push(l); flush(); seg.push(r); }
      }
      seg.push([x, v]); prev = [x, v];
    }
    flush();
    c.lineJoin = c.lineCap = 'round';
    for (const s of P) {
      let cur = null; const go = () => { if (!cur) return; c.beginPath(); cur.p.forEach(([x, v], i) => (i ? c.lineTo(fr.X(x), py(v)) : c.moveTo(fr.X(x), py(v)))); c.strokeStyle = cur.col; c.lineWidth = cur.w; c.stroke(); };
      for (const p of s) { const st = o.tone ? o.tone(p[0], p[1]) : { col: o.col || HILL, w: o.w || 3.2, id: 0 }; if (!cur || cur.id !== st.id) { const last = cur && cur.p[cur.p.length - 1]; go(); cur = { ...st, p: last ? [last] : [] }; } cur.p.push(p); }
      go();
    }
    return P;
  }
  const strip = (c, y1, y2, W) => { c.beginPath(); c.rect(0, Math.min(y1, y2), W, Math.abs(y2 - y1)); c.fillStyle = MEAN.eps; c.fill(); line(c, -5, y1, W + 5, y1, INK, 2); line(c, -5, y2, W + 5, y2, INK, 2); };
  const window_ = (c, x1, x2, H) => { c.beginPath(); c.rect(x1, 0, x2 - x1, H); c.fillStyle = MEAN.gate; c.fill(); for (const g of [x1, x2]) line(c, g, -5, g, H, MEAN.gateLine, 2.4); };

  // Labels that look for room. Each one goes to the first of its places [x, y, side the text hangs on] that no curve, bead, friend or
  // other label covers, and if there is none, to the one that covers least. Tell it first what's there: spot, rect, curve (of a function), path (from point to point).
  function labels(c, W, floor) {
    const P = [], R = [], spot = (x, y, r = 5) => P.push([x, y, r]), rect = (...q) => R.push(q);
    const curve = (fr, f, a, b) => { let q = null; for (let x = fr.X(a); x <= fr.X(b) + .1; x += 6) { const v = f(fr.iX(x)); if (!isFinite(v)) { q = null; continue; } const y = Math.max(-30, Math.min(floor + 30, fr.Y(v))); if (q !== null && Math.abs(y - q) < floor + 50) for (let k = 1, n = Math.ceil(Math.abs(y - q) / 10); k < n; k++) spot(x - 6 + 6 * k / n, q + (y - q) * k / n); spot(x, y); q = y; } };
    function put(t, places, o) {
      const w = T(c, t, 0, 0, { ...o, dry: 1 }), z = o.size * (o.bg ? .81 : .5); let best = null, least = Infinity;
      for (const [px, y, al] of places) {
        const x = Math.max(5, Math.min(W - 5 - w, al === 'right' ? px - w : al === 'center' ? px - w / 2 : px));
        const n = (y < z + 2 || y > floor - z ? 99 : 0) + 9 * R.filter(q => x < q[2] && x + w > q[0] && y - z < q[3] && y + z > q[1]).length + P.filter(q => q[0] > x - q[2] && q[0] < x + w + q[2] && Math.abs(q[1] - y) < z + q[2]).length;
        if (n < least) { least = n; best = [x, y]; } if (!n) break;
      }
      if (o.free && least) return; if (least && !o.on && labels.tight) labels.tight(t); // better no number than one that nobody can read; tests/figures.mjs listens where it gets tight
      T(c, t, best[0], best[1], { ...o, al: 'left' }); rect(best[0], best[1] - z, best[0] + w, best[1] + z);
    }
    const path = (pts, r = 4) => pts.forEach(([x, y], i) => { const [a, b] = pts[i - 1] || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - a, y - b) / 7)); for (let k = 1; k <= n; k++) spot(a + (x - a) * k / n, b + (y - b) * k / n, r); });
    return { spot, rect, curve, path, put };
  }
  // the places at a line, or at a band from a to b: over it, under it, on this side or on the other, and last inside it
  const atLine = (W, a, b, side = 1) => { const r = [W - 8, 'right'], l = [8, 'left'], [p, q] = side ? [r, l] : [l, r]; return [[p[0], a - 17, p[1]], [p[0], b + 17, p[1]], [q[0], a - 17, q[1]], [q[0], b + 17, q[1]], [p[0], a + 18, p[1]], [q[0], a + 18, q[1]]]; };

  // a curve asks for the same places in every frame. A long sum is worked out once for each of them and then remembered
  const sums = new Map(), oneVar = src => { if (!src.includes('sum(')) return E.fn(src); let f = sums.get(src); if (!f) { const g = E.fn(src), m = new Map(); f = x => { let v = m.get(x); if (v === undefined) { if (m.size > 5000) m.clear(); m.set(x, v = g(x)); } return v; }; if (sums.size > 20) sums.clear(); sums.set(src, f); } return f; };

  /* ---------- plot: graphs of functions ---------- */
  const DRAW = {
    plot(c, W, H, V, S, F) {
      const on = S.on || F.get('on').a.map(num), yy = S.y || (F.get('y') ? F.get('y').a.map(num) : null), fs = F.all('f').map(p => ({ f: oneVar(p.a[0]), col: INKS[p.a[1]], lab: tail(p, COL[p.a[1]] ? 2 : 1), p }));
      let [y0, y1] = yy || [Infinity, -Infinity]; if (!yy) { for (const g of fs) for (let i = 0; i <= 200; i++) { const v = g.f(on[0] + (on[1] - on[0]) * i / 200); if (isFinite(v)) { y0 = Math.min(y0, v); y1 = Math.max(y1, v); } } const m = (y1 - y0 || 1) * .14; y0 -= m; y1 += m; }
      const fr = frame(on[0], on[1], y0, y1, 16, 14, W - 32, H - 50), base = y0 <= 0 && y1 >= 0 ? fr.Y(0) : fr.t + fr.h, floor = H - 36; S.fr = fr;
      c.save(); c.beginPath(); c.rect(0, 0, W, floor); c.clip();
      for (const p of F.all('hill')) { const f = E.fn(p.a[0]); c.beginPath(); c.moveTo(fr.X(on[0]), base); for (let x = 0; x <= fr.w; x += 2) { const v = f(fr.iX(fr.l + x)); c.lineTo(fr.l + x, isFinite(v) ? Math.max(-90, Math.min(H + 90, fr.Y(v))) : base); } c.lineTo(fr.X(on[1]), base); c.closePath(); c.fillStyle = TONE.blue.pale; c.fill(); }
      for (const p of F.all('fill')) { const f = E.fn(p.a[0]), a = num(p.a[1]), b = num(p.a[2]); c.beginPath(); c.moveTo(fr.X(a), base); for (let i = 0; i <= 120; i++) { const x = a + (b - a) * i / 120; c.lineTo(fr.X(x), fr.Y(f(x))); } c.lineTo(fr.X(b), base); c.closePath(); c.globalAlpha = .55; c.fillStyle = COL[p.a[3]] || A.yellow; c.fill(); c.globalAlpha = 1; if (p.a[4]) T(c, tail(p, 4), fr.X((a + b) / 2), (base + fr.Y(f((a + b) / 2))) / 2, { size: 17, al: 'center', bg: '#fff' }); }
      for (const p of F.all('slabs')) { const f = E.fn(p.a[0]), a = num(p.a[1]), b = num(p.a[2]), n = Math.round(num(p.a[3])), kind = p.a[4] || 'both'; DRAW.slabs(c, fr, f, cuts(a, b, n), base, kind); }
      if (S.cuts) DRAW.slabs(c, fr, S.f, S.cuts, base, 'both');
      const bands = F.all('band').map(p => [num(p.a[0]), num(p.a[1]), tail(p, 2)]), wins = F.all('win').map(p => [num(p.a[0]), num(p.a[1]), tail(p, 2)]);
      if (S.band) bands.push(S.band); if (S.win) wins.push(S.win);
      for (const p of F.all('tube')) { const f = E.fn(p.a[0]), r = num(p.a[1]); tube(c, fr, f, r, on); }
      if (S.tube) tube(c, fr, S.tube.f, S.tube.r, on);
      for (const [m, r] of bands) strip(c, fr.Y(m + r), fr.Y(m - r), W); for (const [m, r] of wins) window_(c, fr.X(m - r), fr.X(m + r), floor);
      if (y0 < 0 && y1 > 0) line(c, 0, base, W, base, MEAN.mute, 1.8);
      for (const p of F.all('v')) line(c, fr.X(num(p.a[0])), 0, fr.X(num(p.a[0])), floor, MEAN.mute, 1.8, [6, 6]);
      for (const p of F.all('h')) { line(c, 0, fr.Y(num(p.a[0])), W, fr.Y(num(p.a[0])), MEAN.mute, 1.8, [6, 6]); }
      const tone = g => (bands[0] && wins[0] ? (x, v) => { const inW = Math.abs(x - wins[0][0]) < wins[0][1] && !(wins[0][3] && x === wins[0][0]), ok = Math.abs(v - bands[0][0]) < bands[0][1]; return !inW ? { id: 0, col: g.col || HILL, w: 2.6 } : ok ? { id: 1, col: g.col || HILL, w: 4.6 } : { id: 2, col: INK, w: 7 }; } : null);
      fs.forEach((g, i) => { trace(c, fr, g.f, on[0], on[1], { col: g.col || (i ? INKS[['coral', 'green', 'purple'][(i - 1) % 3]] : HILL), tone: tone(g), extra: wins[0] ? [wins[0][0] - wins[0][1], wins[0][0] + wins[0][1]] : [] }); });
      for (const p of F.all('fam')) { const f = E.fn(p.a[0], ['n', 'x']), ns = p.a[1].split(',').map(num); ns.forEach((n, i) => trace(c, fr, x => f(n, x), on[0], on[1], { col: [INKS.yellow, INKS.orange, INKS.coral, INKS.purple][Math.min(3, i)], w: 2.8 })); }
      if (S.curve) trace(c, fr, S.curve.f, on[0], on[1], { tone: S.curve.tone, col: S.curve.col || INKS.yellow, w: 3.6 });
      for (const p of F.all('chord')) { const f = E.fn(p.a[0]), a = num(p.a[1]), b = num(p.a[2]), m = (f(b) - f(a)) / (b - a), x1 = on[0], x2 = on[1]; line(c, fr.X(x1), fr.Y(f(a) + m * (x1 - a)), fr.X(x2), fr.Y(f(a) + m * (x2 - a)), INK, 3); for (const q of [a, b]) dot(c, fr.X(q), fr.Y(f(q)), 9, A.yellow); }
      for (const p of F.all('tan')) { const f = E.fn(p.a[0]), a = num(p.a[1]), m = num(p.a[2]); line(c, fr.X(on[0]), fr.Y(f(a) + m * (on[0] - a)), fr.X(on[1]), fr.Y(f(a) + m * (on[1] - a)), A.coral, 3.6); dot(c, fr.X(a), fr.Y(f(a)), 9, A.yellow); }
      for (const p of F.all('dot')) dot(c, fr.X(num(p.a[0])), fr.Y(num(p.a[1])), 9, A.yellow); for (const p of F.all('ring')) dot(c, fr.X(num(p.a[0])), fr.Y(num(p.a[1])), 8, B.F, HILL);
      let who = null; if (S.pt) { const qx = fr.X(S.pt[0]), qy = Math.max(12, Math.min(floor - 8, fr.Y(S.pt[1]))); dot(c, qx, qy, 9, A.yellow); if (S.pt[2]) { who = [Math.max(36, Math.min(W - 36, qx + (qx > W / 2 ? -52 : 52))), Math.min(floor, Math.max(76, qy + 38))]; guy(c, S.pt[2], 'happy', ...who, 70); } }
      c.restore();
      axis(c, 0, floor - 1, W, fr.X(on[0]), F.get('nox') ? 0 : fr.X(on[0]) + fr.w);
      const ticks = F.all('x').map(p => [num(p.a[0]), p.a[1] ? tail(p, 1) : minus(p.a[0])]); if (!ticks.length && !S.on) ticks.push([on[0], endName(F.get('on').a[0])], [on[1], endName(F.get('on').a[1])]);
      const xt = S.xt || [], room = v => !xt.some(q => Math.abs(fr.X(q[0]) - fr.X(v)) < 46); for (const [v, t] of [...ticks.map(q => (room(q[0]) ? q : [q[0], ''])), ...xt]) { line(c, fr.X(v), floor + 1, fr.X(v), floor + 9, INK, 2); if (t) T(c, t, fr.X(v), floor + 23, { size: 15, al: 'center', max: W - 9, min: 9 }); }
      const L = labels(c, W, floor), all = [...fs.map(g => g.f), ...F.all('fam').flatMap(p => { const f = E.fn(p.a[0], ['n', 'x']); return p.a[1].split(',').map(num).map(n => x => f(n, x)); }), ...(S.curve ? [S.curve.f] : [])];
      for (const p of F.all('at')) L.put(tail(p, 2), [[fr.X(num(p.a[0])), fr.Y(num(p.a[1])), 'center']], { size: 16, bg: '#fff' });
      if (bands.concat(wins).some(q => q[2]) || F.all('v').concat(F.all('h')).some(p => p.a[1]) || fs.some(g => g.lab)) for (const f of all) L.curve(fr, f, on[0], on[1]); if (S.pt) { L.spot(fr.X(S.pt[0]), fr.Y(S.pt[1]), 11); if (who) L.rect(who[0] - 32, who[1] - 74, who[0] + 32, who[1]); }
      for (const [m, r, t] of bands) if (t) L.put(t, atLine(W, fr.Y(m + r), fr.Y(m - r)), { size: 15, bg: INK, col: MILK });
      for (const [m, r, t] of wins) if (t) { const x1 = fr.X(m - r), x2 = fr.X(m + r); L.put(t, [18, floor - 20].flatMap(y => [[x2 + 8, y, 'left'], [x1 - 8, y, 'right'], [x2 - 8, y, 'right'], [x1 + 8, y, 'left']]).filter(q => (q[2] === 'left' ? q[0] < W - 70 : q[0] > 70)).concat([[W, 18, 'right'], [W, floor - 20, 'right']]), { size: 15, bg: '#fff' }); }
      for (const p of F.all('v')) if (p.a[1]) L.put(tail(p, 1), [20, floor - 20, floor * .5].map(y => [fr.X(num(p.a[0])), y, 'center']), { size: 15, bg: '#fff' });
      for (const p of F.all('h')) if (p.a[1]) L.put(tail(p, 1), atLine(W, fr.Y(num(p.a[0])), fr.Y(num(p.a[0])), 0).slice(0, 4), { size: 15, bg: '#fff' });
      fs.forEach(g => { if (g.lab) L.put(g.lab, [.16, .28, .4, .52, .64, .76, .88].flatMap(q => { const v = on[1] - (on[1] - on[0]) * q, x = fr.X(v), y = fr.Y(g.f(v)); return [[x, y - 24, 'center'], [x, y + 24, 'center'], [x - 14, y - 18, 'right'], [x + 14, y + 18, 'left'], [x + 14, y - 18, 'left'], [x - 14, y + 18, 'right']]; }), { size: 16, bg: '#fff', col: g.col ? mix(g.col, NIGHT, .45) : INK }); });
    },
    // lower slabs are yellow (yours: they fit under the hill), upper slabs are Any’s dark caps above them
    slabs(c, fr, f, P, base, kind) {
      for (let i = 1; i < P.length; i++) {
        const [lo, hi] = range(f, P[i - 1], P[i]), x1 = fr.X(P[i - 1]), x2 = fr.X(P[i]), w = Math.max(1, x2 - x1 - (P.length < 70 ? 1.5 : 0)), yl = fr.Y(lo), yh = fr.Y(hi);
        if (kind !== 'lower') { rr(c, x1, Math.min(yh, base), w, Math.abs((kind === 'upper' ? base : yl) - yh), P.length < 40 ? 3 : 0); paint(c, INK); }
        if (kind !== 'upper') { rr(c, x1, Math.min(yl, base), w, Math.abs(base - yl), P.length < 40 ? 3 : 0); paint(c, i % 2 ? TONE.sun.glow : TONE.sun.top); if (w > 12 && Math.abs(base - yl) > 8) { c.fillStyle = 'rgba(226,155,0,.28)'; c.fillRect(x2 - 5.500 - (P.length < 70 ? 1.5 : 0), Math.min(yl, base) + 2, 4, Math.abs(base - yl) - 2); } }
      }
    },

    /* ---------- seq: a walk of numbers, step by step ---------- */
    seq(c, W, H, V, S, F) {
      const g = F.get('s'), s = S.seq || F.fn || (F.fn = (f => { const m = []; return n => (m[n] === undefined ? (m[n] = f(n)) : m[n]); })(E.fn(g.a[0], ['n']))), n1 = Math.max(4, Math.round(S.view || (F.get('n') ? num(F.get('n').a[0]) : 20))), yy = F.get('y') ? F.get('y').a.map(num) : S.yy || [-.2, 1.2], fr = frame(.2, n1 + .8, yy[0], yy[1], 14, 14, W - 28, H - 52), floor = H - 36, bd = S.band || (F.get('band') ? [num(F.get('band').a[0]), num(F.get('band').a[1]), tail(F.get('band'), 2)] : null), from = S.N || (F.get('from') ? num(F.get('from').a[0]) : 0); S.fr = fr;
      c.save(); c.beginPath(); c.rect(0, 0, W, floor); c.clip(); if (bd) { if (bd[3]) { c.beginPath(); c.rect(0, 0, W, fr.Y(bd[0])); c.fillStyle = MEAN.eps; c.fill(); line(c, 0, fr.Y(bd[0]), W, fr.Y(bd[0]), INK, 2.4); } else strip(c, fr.Y(bd[0] + bd[1]), fr.Y(bd[0] - bd[1]), W); }
      for (const p of F.all('h')) line(c, 0, fr.Y(num(p.a[0])), W, fr.Y(num(p.a[0])), MEAN.mute, 1.8, [6, 6]);
      if (from) { const x = fr.X(from - .5); c.fillStyle = MEAN.gate; c.fillRect(x, 0, W - x, floor); line(c, x, 0, x, floor, MEAN.gateLine, 2.4); }
      const gap = fr.w / n1, r = Math.max(2.2, Math.min(9, gap * .36)), good = v => !bd || (bd[3] ? v > bd[0] : Math.abs(v - bd[0]) < bd[1]), stride = Math.max(1, Math.floor(n1 / fr.w));
      if (gap > 9) { c.beginPath(); for (let n = 1; n <= n1; n++) { const x = fr.X(n), y = fr.Y(s(n)); n > 1 ? c.lineTo(x, y) : c.moveTo(x, y); } c.strokeStyle = 'rgba(43,42,74,.16)'; c.lineWidth = 1.8; c.stroke(); }
      const L = labels(c, W, floor), other = F.get('t') && E.fn(F.get('t').a[0], ['n']); for (let n = 1; n <= n1; n += stride) { L.spot(fr.X(n), fr.Y(s(n)), r + 1); if (other) { L.spot(fr.X(n), fr.Y(other(n)), r + 1); dot(c, fr.X(n), fr.Y(other(n)), r * .8, A.sky); } }
      for (let n = 1; n <= n1; n += stride) { const v = s(n), x = fr.X(n), y = Math.max(-20, Math.min(floor + 20, fr.Y(v))), ok = good(v); if (from && n < from) dot(c, x, y, r * .8, '#d6d0dc'); else dot(c, x, y, ok ? r : r * 1.2, bd ? (ok ? A.blue : INK) : r < 3.4 ? A.blue : CYC[n % 6]); }
      if (S.bad) { const x = fr.X(S.bad), y = Math.max(16, Math.min(floor - 10, fr.Y(s(S.bad)))), ax = Math.max(34, Math.min(W - 34, x + (x > W / 2 ? -48 : 48))), ay = Math.min(floor, Math.max(74, y + 40)); dot(c, x, y, Math.max(10, r * 1.5), A.yellow); guy(c, 'any', 'happy', ax, ay, 70); L.rect(ax - 32, ay - 74, ax + 32, ay); }
      c.restore(); axis(c, 0, floor - 1, W, fr.l, fr.l + fr.w);
      const lab = new Map([[1, '1'], [n1, B.comma(n1)]]); if (from) lab.set(from, '_N_ = ' + B.comma(from)); if (S.bad) lab.set(S.bad, '_n_ = ' + B.comma(S.bad)); let used = []; for (const [n, t] of [...lab].reverse()) { const x = Math.min(W - 40, fr.X(n)); if (used.some(u => Math.abs(u - x) < 62)) continue; used.push(x); T(c, n > n1 ? t + ' →' : t, fr.X(n), floor + 23, { size: 15, al: 'center', max: W - 9, min: 9 }); }
      if (g && g.a[1]) L.put(tail(g, 1), [[10, 20, 'left'], [W - 10, 20, 'right']], { size: 17, bg: '#fff' });
      if (bd && bd[2]) L.put(bd[2], bd[3] ? atLine(W, fr.Y(bd[0]), fr.Y(bd[0])).slice(0, 4) : atLine(W, fr.Y(bd[0] + bd[1]), fr.Y(bd[0] - bd[1])), { size: 15, bg: INK, col: MILK });
      for (const p of F.all('h')) if (p.a[1]) L.put(tail(p, 1), atLine(W, fr.Y(num(p.a[0])), fr.Y(num(p.a[0]))).slice(0, 4), { size: 15, bg: '#fff' });
    },

    /* ---------- line: sets on the road ---------- */
    line(c, W, H, V, S, F) {
      const vw = S.vw || F.get('view').a.map(num), y = Math.round(H * .6), X = v => 26 + (v - vw[0]) / (vw[1] - vw[0]) * (W - 52), end = (v, on) => dot(c, X(v), y + 13, 11, on ? INK : B.F, !on); S.X = X; S.iX = p => vw[0] + (p - 26) / (W - 52) * (vw[1] - vw[0]);
      hills(c, W, y, 4); road(c, 0, y, W, 28); if (F.get('inf')) for (const s of [0, 1]) { const x = s ? W - 30 : 30; line(c, x, y, x, y - 74, TONE.wood.left, 9); box(c, x - 27, y - 104, 54, 38, 9, s ? A.yellow : INK, { lip: 5 }); T(c, s ? '+∞' : '−∞', x, y - 88, { size: 20, al: 'center', col: s ? INK : MILK }); }
      const ends = [], L = labels(c, W, H), names = []; F.all('iv').forEach(p => { const m = p.a[0].match(/^([[(])(.*),(.*)([\])])$/), a = Math.max(vw[0] - 1, num(m[2] === '-inf' ? vw[0] - 1 : m[2])), b = Math.min(vw[1] + 1, m[3] === 'inf' ? vw[1] + 1 : num(m[3])), col = COL[p.a[1]] || '#fff', lab = tail(p, COL[p.a[1]] ? 2 : 1); box(c, X(a), y - 7, X(b) - X(a), 46, 5, p.a[1] && COL[p.a[1]] ? mix(col, '#ffffff', .3) : TONE.lilac.glow, { lip: 6, lc: p.a[1] && COL[p.a[1]] ? mix(col, NIGHT, .12) : TONE.lilac.left }); if (m[2] !== '-inf') ends.push([a, m[1] === '[']); if (m[3] !== 'inf') ends.push([b, m[4] === ']']); if (lab) names.push([lab, X((Math.max(a, vw[0]) + Math.min(b, vw[1])) / 2)]); }); ends.forEach(e => end(...e));
      if (F.get('inf')) { L.rect(3, y - 104, 57, y); L.rect(W - 57, y - 104, W - 3, y); } if (S.emu != null) L.rect(X(S.emu) - 26, y - Math.min(92, H * .32), X(S.emu) + 26, y);
      if (S.ball || F.get('ball')) for (const q of [S.ball, ...F.all('ball').map(p => [num(p.a[0]), num(p.a[1]), tail(p, 2)])].filter(Boolean)) { const [x, r, t, bad] = q, w = X(x + r) - X(x), h = Math.min(y - 40, Math.max(30, w * .62)); c.beginPath(); c.ellipse(X(x), y - 2, w, h, 0, Math.PI, 0); c.closePath(); c.globalAlpha = .62; paint(c, bad ? INK : TONE.sky.top); c.globalAlpha = 1; c.strokeStyle = bad ? INK : TONE.sky.right; c.lineWidth = 2.2; c.stroke(); for (const s of [-1, 1]) line(c, X(x) + s * w, y - 4, X(x) + s * w, y + 30, bad ? INK : TONE.sky.right, 2.4); if (t) L.put(t, [[X(x), y - h - 18, 'center']], { size: 16, bg: '#fff' }); L.path([...Array(25)].map((_, i) => [X(x) + w * Math.cos(Math.PI * i / 24), y - 2 - h * Math.sin(Math.PI * i / 24)])); }
      for (const p of F.all('pts')) { const f = E.fn(p.a[0], ['n']), n = num(p.a[1]); for (let k = n; k >= 1; k--) { const x = X(f(k)); if (x < 2 || x > W - 2) continue; dot(c, x, y + 12, Math.max(4, 9 - k * .3), CYC[k % 6]); } if (p.a[2]) names.push([tail(p, 2), X(f(1))]); }
      for (const p of F.all('mark')) { const x = X(num(p.a[0])); if (!ends.some(e => Math.abs(e[0] - num(p.a[0])) < 1e-9)) line(c, x, y + 2, x, y + 26, INK, 2.6); L.put(p.a[1] ? tail(p, 1) : minus(p.a[0]), [[x, y + 56, 'center'], [x, y + 80, 'center']], { size: 18 }); }
      const up = !!F.get('ptup'), pts = F.all('pt').concat(S.pt ? [{ a: S.pt }] : []).map(p => [X(typeof p.a[0] === 'number' ? p.a[0] : num(p.a[0])), p.a.length > 1 ? tail(p, 1) : minus(p.a[0])]); pts.forEach(([x]) => dot(c, x, y + 13, 11, A.yellow));
      pts.forEach(([x, t]) => { if (t) L.put(t, (up ? [y - 30, y + 56] : [y + 56, y - 24, y + 88]).map(v => [x, v, 'center']), { size: 18, bg: A.yellow }); });
      const low = H < 250; names.forEach(([t, x]) => L.put(t, (low ? [28, 56, 84] : [30, 64, 98]).map(h => [x, y - h, 'center']), { size: low ? 16 : 19, bg: '#fff' }));
      if (S.emu != null) guy(c, 'emu', S.emuMood || 'ok', X(S.emu), y - 1, Math.min(92, H * .32));
    },

    /* ---------- plane: points, arrows, discs, boxes and paths ---------- */
    plane(c, W, H, V, S, F) {
      const v = F.get('view') ? F.get('view').a.slice(0, 4).map(num) : [-3, 3, -2, 2], axes = !F.get('noaxes') && !(F.get('view') && F.get('view').a.includes('noaxes')), k = Math.min((W - 24) / (v[1] - v[0]), (H - 24) / (v[3] - v[2])), cx = W / 2 - (v[0] + v[1]) / 2 * k, cy = H / 2 + (v[2] + v[3]) / 2 * k, X = x => cx + x * k, Y = y => cy - y * k; S.fr = { X, Y, k, iX: p => (p - cx) / k, iY: p => (cy - p) / k };
      if (!F.get('bare')) { c.fillStyle = '#d9d2c6'; const s = k < 26 ? 2 : 1; for (let i = Math.ceil(-cx / k / s) * s; X(i) < W + 5; i += s) for (let j = Math.ceil((cy - H) / k / s) * s; Y(j) > -5; j += s) { c.beginPath(); c.arc(X(i), Y(j), 1.7, 0, 7); c.fill(); } }
      const gr = S.grid || (F.get('grid') && F.get('grid').a.map(num)); if (gr) { const [a, b, d, e] = gr, R = 6; for (let i = -R; i <= R; i++) { line(c, X(a * i - b * R), Y(d * i - e * R), X(a * i + b * R), Y(d * i + e * R), i ? '#d3cbbd' : MEAN.mute, i ? 1.4 : 2.4); line(c, X(-a * R + b * i), Y(-d * R + e * i), X(a * R + b * i), Y(d * R + e * i), i ? '#d3cbbd' : MEAN.mute, i ? 1.4 : 2.4); } c.beginPath(); [[0, 0], [a, d], [a + b, d + e], [b, e]].forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); c.globalAlpha = .72; paint(c, a * e - b * d < 0 ? TONE.lilac.left : A.yellow); c.globalAlpha = 1; }
      else if (axes) { line(c, 0, Y(0), W, Y(0), MEAN.mute, 1.9); line(c, X(0), 0, X(0), H, MEAN.mute, 1.9); }
      const L = labels(c, W, H), step = k < 60 && v[1] - v[0] > 6 ? 2 : 1, nums = []; if (axes && !gr && !F.get('bare') && k > 34) { // numbers on the axes; they are written last, where there is room
        for (let i = Math.ceil(v[0]); i <= v[1]; i++) if (i && i % step === 0 && X(i) > 12 && X(i) < W - 10) { const x = X(i), y = Y(0), d = y + 24 < H ? 17 : -17; line(c, x, y - 5, x, y + 5, MEAN.mute, 1.8); nums.push([i, [[x, y + d, 'center'], [x + 7, y + d, 'left'], [x - 7, y + d, 'right'], [x + 7, y - d, 'left'], [x - 7, y - d, 'right']]]); }
        for (let j = Math.ceil(v[2]); j <= v[3]; j++) if (j && j % step === 0 && Y(j) > 10 && Y(j) < H - 10) { const x = X(0), y = Y(j), d = x - 26 > 0 ? -1 : 1, al = d < 0 ? 'right' : 'left', la = d < 0 ? 'left' : 'right'; line(c, x - 5, y, x + 5, y, MEAN.mute, 1.8); nums.push([j, [[x + 10 * d, y, al], [x + 10 * d, y - 11, al], [x + 10 * d, y + 11, al], [x - 10 * d, y - 11, la], [x - 10 * d, y + 11, la]]]); }
      }
      let n = 0; const LAB = [], lab = (t, places, o = {}) => t && LAB.push([maths(t), places, o]), round = (x, y) => [[x, y - 24, 'center'], [x, y + 24, 'center'], [x + 15, y, 'left'], [x - 15, y, 'right'], [x + 12, y - 19, 'left'], [x - 12, y - 19, 'right'], [x + 12, y + 19, 'left'], [x - 12, y + 19, 'right']];
      const ring = (x, y, a, b) => L.path([...Array(49)].map((_, i) => [x + a * Math.cos(i * Math.PI / 24), y + b * Math.sin(i * Math.PI / 24)]), 2.5), loop = q => L.path([...q, q[0]].map(([x, y]) => [X(x), Y(y)]), 2.5);
      const inside = (q, x, y) => { let on = false; q.forEach(([a, b], i) => { const [d, e] = q[(i + 1) % q.length]; if (b > y !== e > y && x < (d - a) * (y - b) / (e - b) + a) on = !on; }); return on; };
      const shape = (p, open, i) => { const w = p.a.find(q => COL[q]), key = w || (i % 2 ? 'lilac' : 'sky'); if (p.a.includes('cut')) { c.fillStyle = B.F; c.fill(); } else { c.globalAlpha = w === 'white' ? .16 : .42; c.fillStyle = COL[key]; c.fill(); c.globalAlpha = 1; } c.lineWidth = 2.6; c.strokeStyle = INKS[key]; c.setLineDash(open ? [7, 6] : []); c.stroke(); c.setLineDash([]); };
      const words = (p, k) => p.a.slice(k).filter(w => !['open', 'closed', 'turn', 'back', 'cut'].includes(w) && !COL[w]).join(' ');
      for (const p of F.parts) {
        if (p.k === 'disc') { const [x, y] = xy(p.a[0]), r = num(p.a[1]); c.beginPath(); c.arc(X(x), Y(y), r * k, 0, 7); shape(p, p.a.includes('open'), n++); ring(X(x), Y(y), r * k, r * k); lab(words(p, 2), [...[-.55, 0, .55].map(q => [X(x), Y(y) + r * k * q, 'center']), [X(x) + r * k * .75 + 6, Y(y) - r * k * .75 - 6, 'left']]); }
        if (p.k === 'ell') { const [x, y] = xy(p.a[0]), [rx, ry] = xy(p.a[1]); c.beginPath(); c.ellipse(X(x), Y(y), rx * k, ry * k, 0, 0, 7); shape(p, p.a.includes('open'), n++); ring(X(x), Y(y), rx * k, ry * k); lab(words(p, 2), [[X(x), Y(y), 'center']]); }
        if (p.k === 'box') { const [a, b] = xy(p.a[0]), [d, e] = xy(p.a[1]); c.beginPath(); c.rect(X(a), Y(e), (d - a) * k, (e - b) * k); shape(p, p.a.includes('open'), n++); loop([[a, b], [d, b], [d, e], [a, e]]); lab(words(p, 2), [[X((a + d) / 2), Y((b + e) / 2), 'center']]); }
        if (p.k === 'poly') { const pts = p.a.filter(w => w.includes(',')).map(xy); c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(X(x), Y(y)) : c.moveTo(X(x), Y(y)))); c.closePath(); shape(p, true, n++); if (p.a.includes('turn') || p.a.includes('back')) { const q = p.a.includes('back') ? pts.slice().reverse() : pts; q.forEach(([x, y], i) => { const [u, w] = q[(i + 1) % q.length], a = .12, b = .9; arrow(c, X(x + (u - x) * a), Y(y + (w - y) * a), X(x + (u - x) * b), Y(y + (w - y) * b), INKS.yellow, 5); }); } loop(pts); const mid = q => [0, 1].map(i => q.reduce((a, r) => a + r[i], 0) / q.length); lab(p.a.filter(w => !w.includes(',') && !['open', 'closed', 'turn', 'back'].includes(w) && !COL[w]).join(' '), [mid(pts), ...pts.map((q, i) => mid([q, pts[(i + 1) % pts.length], pts[(i + 2) % pts.length]])), ...pts.map((q, i) => mid([q, mid([q, pts[(i + 1) % pts.length]]), pts[(i + 2) % pts.length]]))].sort((a, b) => inside(pts, ...b) - inside(pts, ...a)).map(([x, y]) => [X(x), Y(y), 'center'])); }
        if (p.k === 'curve') { const f = E.fn(p.a[0], ['t']), g = E.fn(p.a[1], ['t']), a = num(p.a[2]), b = num(p.a[3]), col = INKS[p.a[4]] || INKS.coral, N = 160; c.beginPath(); for (let i = 0; i <= N; i++) { const t = a + (b - a) * i / N; i ? c.lineTo(X(f(t)), Y(g(t))) : c.moveTo(X(f(t)), Y(g(t))); } c.lineJoin = c.lineCap = 'round'; c.strokeStyle = col; c.lineWidth = 3.4; c.stroke(); const m = a + (b - a) * .7, d = (b - a) * .004, x0 = X(f(m - d)), y0 = Y(g(m - d)), x1 = X(f(m + d)), y1 = Y(g(m + d)); if (!p.a.includes('plain')) head(c, (x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0), col, 11); L.path([...Array(81)].map((_, i) => { const t = a + (b - a) * i / 80; return [X(f(t)), Y(g(t))]; })); lab(p.a.slice(COL[p.a[4]] ? 5 : 4).filter(w => w !== 'plain').join(' '), [.3, .45, .6, .15, .85].flatMap(q => { const t = a + (b - a) * q; return round(X(f(t)), Y(g(t))); })); }
        if (p.k === 'seg') { const [a, b] = xy(p.a[0]), [d, e] = xy(p.a[1]); line(c, X(a), Y(b), X(d), Y(e), INKS[p.a[2]] || INK, 3.6, p.a.includes('dash') ? [7, 6] : null); L.path([[X(a), Y(b)], [X(d), Y(e)]]); lab(p.a.slice(2).filter(w => w !== 'dash' && !COL[w]).join(' '), [[X((a + d) / 2), Y((b + e) / 2), 'center']], { on: 1 }); }
        if (p.k === 'arrow') { const [a, b] = xy(p.a[0]), [d, e] = xy(p.a[1]), col = INKS[p.a[2]] || INKS.yellow; arrow(c, X(a), Y(b), X(d), Y(e), col); const z = Math.hypot(d - a, e - b) || 1, ux = (d - a) / z, uy = (b - e) / z, at = (x, y, dx, dy, r) => [x + dx * r * (Math.abs(dx) > .5 ? .6 : 1), y + dy * r, dx > .5 ? 'left' : dx < -.5 ? 'right' : 'center']; L.path([[X(a), Y(b)], [X(d), Y(e)]], 5); const side = (q, o = [-1, 1]) => o.map(s => at(X(d + (a - d) * q), Y(e + (b - e) * q), -uy * s, ux * s, 25)), tip = [at(X(d), Y(e), ux, uy, 25), ...side(0)]; lab(tail(p, COL[p.a[2]] ? 3 : 2), a || b ? [...side(.5, [1, -1]), ...tip] : [...tip, ...side(.5)]); }
        if (p.k === 'field') { const f = E.fn(p.a[0], ['x', 'y']), g = E.fn(p.a[1], ['x', 'y']), s = num(p.a[2] || '1'); for (let i = Math.ceil(v[0]); i <= v[1]; i += s) for (let j = Math.ceil(v[2]); j <= v[3]; j += s) { let a = f(i, j), b = g(i, j); const L = Math.hypot(a, b); if (!isFinite(L) || L < 1e-9) continue; const q = Math.min(.8 * s, L * .5) / L; arrow(c, X(i - a * q / 2), Y(j - b * q / 2), X(i + a * q / 2), Y(j + b * q / 2), INKS.sky, 3.6); } }
        if (p.k === 'pt') { const [x, y] = xy(p.a[0]), out = p.a[1] === 'out'; dot(c, X(x), Y(y), 9, out ? B.F : A.yellow, out); L.spot(X(x), Y(y), 9); lab(tail(p, out ? 2 : 1), round(X(x), Y(y)), { bg: A.yellow }); }
        if (p.k === 'txt') { const [x, y] = xy(p.a[0]); lab(tail(p, 1), [0, 7, 14].flatMap(d => (d ? [[0, -d], [0, d], [-d, 0], [d, 0], [-d, -d], [d, -d], [-d, d], [d, d]] : [[0, 0]])).map(([a, b]) => [X(x) + a, Y(y) + b, 'center'])); }
      }
      for (const [t, places, o] of LAB) L.put(t, places.map(([x, y, al]) => [x, Math.max(17, Math.min(H - 17, y)), al]), { size: 17, bg: o.bg || '#fff', on: o.on });
      for (const [t, places] of nums) L.put(minus(t), places, { size: 14, w: 660, col: '#676380', free: 1 });
    },

    /* ---------- map: who goes to whom ---------- */
    map(c, W, H, V, S, F) {
      const a = F.get('A').a, b = F.get('B').a, yA = H * .24, yB = H * .76, P = (n, m) => W * ((n + .5) / m * .86 + .07), r = Math.min(24, W / Math.max(a.length, b.length) * .32), LA = F.get('A:') || F.get('la'), LB = F.get('lb');
      for (const [y, L] of [[yA, a], [yB, b]]) { box(c, 14, y - r - 16, W - 28, 2 * r + 34, 24, y === yA ? TONE.sky.pale : TONE.rose.pale, { lip: 6, lc: y === yA ? TONE.sky.glow : TONE.rose.glow }); void L; }
      for (const p of F.all('to')) for (const w of p.a) { const [i, j] = w.split('>'), x = P(a.indexOf(i), a.length), z = P(b.indexOf(j), b.length); arrow(c, x, yA + r + 3, z, yB - r - 5, INK, 4); }
      const ball = (t, x, y, i) => { dot(c, x, y, r, CYC[i % 6]); T(c, maths(minus(t)), x, y, { size: Math.min(20, r * .92), al: 'center' }); };
      a.forEach((t, i) => ball(t, P(i, a.length), yA, i)); b.forEach((t, i) => ball(t, P(i, b.length), yB, i + 2)); if (LA) T(c, maths(LA.s), 20, yA - r - 10, { size: 15, bg: '#fff' }); if (LB) T(c, maths(LB.s), 20, yB + r + 14, { size: 15, bg: '#fff', max: W });
    },

    /* ---------- table: rows of symbols, with a path through them ---------- */
    table(c, W, H, V, S, F) {
      const rows = (S.rows || F.all('row').map(p => p.a)), n = rows.length, m = Math.max(...rows.map(r => r.length)), you = S.you, extra = you ? 1.25 : 0, s = Math.min((W - 28) / m, (H - 26) / (n + extra), 62), x0 = (W - s * m) / 2, y0 = (H - s * (n + extra)) / 2, hi = new Set(F.all('hi').flatMap(p => p.a)), diag = !!F.get('diag') || S.diag;
      const cells = f => rows.forEach((r, i) => r.forEach((t, j) => { if (t !== '.') f(t, i, j); }));
      cells((t, i, j) => { const on = hi.has(`${i + 1},${j + 1}`) || (diag && i === j) || (F.get('hirow') && +F.get('hirow').a[0] === i + 1); box(c, x0 + j * s + 2, y0 + i * s + 2, s - 4, s - 4, 9, on ? A.yellow : (i + j) % 2 ? '#ffffff' : TONE.lilac.pale, { lip: 5, lc: on ? TONE.sun.right : (i + j) % 2 ? '#ddd4c5' : '#d9cfee' }); });
      if (F.get('path')) { const q = []; for (let d = 0; d < n + m - 1 && q.length < 15; d++) for (let i = 0; i <= d; i++) if (d - i < n && i < m) q.push([i, d - i]); c.beginPath(); q.forEach(([j, i], k) => { const x = x0 + (j + .5) * s, y = y0 + (i + .5) * s; k ? c.lineTo(x, y) : c.moveTo(x, y); }); c.lineJoin = c.lineCap = 'round'; c.strokeStyle = TONE.coral.left; c.globalAlpha = .5; c.lineWidth = 3.2; c.stroke(); c.globalAlpha = 1; } // the path runs under the numbers
      cells((t, i, j) => T(c, minus(t), x0 + (j + .5) * s, y0 + (i + .47) * s, { size: Math.min(24, s * (String(t).replace(/[_~^]/g, '').length > 3 ? .3 : .42)), al: 'center' }));
      if (you) you.forEach((t, j) => { const y = y0 + (n + .25) * s; box(c, x0 + j * s + 2, y, s - 4, s - 4, 9, S.hit && S.hit[j] ? INK : A.yellow, { lip: 6 }); T(c, t, x0 + (j + .5) * s, y + s * .45, { size: Math.min(26, s * .46), al: 'center', col: S.hit && S.hit[j] ? MILK : INK }); }); S.cell = (px, py) => { const j = Math.floor((px - x0) / s); return you && py > y0 + n * s && j >= 0 && j < m ? j : -1; };
    },

    /* ---------- tiles: a row, a ring or a twisted ring, each tile with a direction ---------- */
    tiles(c, W, H, V, S, F) {
      const form = ['row', 'ring', 'twist'].find(k => F.get(k)) || 'row', n = +F.get(form).a[0], dir = S.turns || Array(n).fill(1), R = Math.min(W * .4, H * (form === 'ring' ? .46 : .6));
      let P = (u, t) => { if (form === 'row') return [W / 2 + (u / n - .5) * Math.min(W - 40, H * .5 * n), H / 2 - t * Math.min(H * .25, (W - 40) / n / 2)]; if (form === 'ring') { const a = -Math.PI / 2 + 2 * Math.PI * u / n, q = R * (.72 - .27 * t); return [W / 2 + q * Math.cos(a), H / 2 + q * Math.sin(a)]; } const th = Math.PI * u / n + .35, w = 1 - .4 * t * Math.sin(th), x = w * Math.cos(2 * th), y = w * Math.sin(2 * th), z = .4 * t * Math.cos(th); return [W / 2 + R * .92 * x, H / 2 + R * (.56 * y - .8 * z)]; };
      if (form === 'twist') { let a = 1e9, b = -1e9, d = 1e9, e = -1e9; for (let u = 0; u <= n; u += .1) for (const t of [-1, 1]) { const [x, y] = P(u, t); a = Math.min(a, x); b = Math.max(b, x); d = Math.min(d, y); e = Math.max(e, y); } const z = Math.min((W - 40) / (b - a), (H - 44) / (e - d)), Q = P; P = (u, t) => { const [x, y] = Q(u, t); return [W / 2 + (x - (a + b) / 2) * z, H / 2 + (y - (d + e) / 2) * z]; }; }
      const far = u => (form === 'twist' ? Math.sin(2 * (Math.PI * (u + .5) / n + .35)) : 0), order = [...Array(n)].map((_, i) => i).sort((a, b) => far(a) - far(b)), polys = [];
      const rim = (i, k = 14) => { const q = []; for (let j = 0; j <= k; j++) q.push(P(i + j / k, -1)); for (let j = k; j >= 0; j--) q.push(P(i + j / k, 1)); return q; }, open = S.open || [], edge = i => { const [x, y] = P(i, -1), [u, w] = P(i, 1); const bad = open[(i - 1 + n) % n]; line(c, x, y, u, w, S.open && bad ? INK : '#ffffff', S.open && bad ? 10 : 7); };
      for (const i of order) {
        const q = rim(i); polys[i] = q; c.beginPath(); q.forEach(([x, y], k) => (k ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.save(); c.translate(0, 5); c.fillStyle = dir[i] > 0 ? TONE.sun.right : TONE.lilac.right; c.fill(); c.restore(); paint(c, dir[i] > 0 ? A.yellow : TONE.lilac.left);
        const m = [[i + .2, -.62], [i + .8, -.62], [i + .8, .62], [i + .2, .62]], z = dir[i] > 0 ? m : m.slice().reverse(); z.forEach(([u, t], k) => { const [u2, t2] = z[(k + 1) % 4], a = P(u + (u2 - u) * .12, t + (t2 - t) * .12), b = P(u + (u2 - u) * .86, t + (t2 - t) * .86); if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 12) arrow(c, a[0], a[1], b[0], b[1], '#ffffff', 4); });
        const [x, y] = P(i + .5, 0); T(c, String(i + 1), x, y, { size: 15, al: 'center', w: 800, bg: '#fff' });
      }
      for (let i = form === 'row' ? 1 : 0; i < n; i++) edge(i);
      for (let i = 0; i < n; i++) if (open[i]) { const [x, y] = P(i + 1, 0); dot(c, x, y, 13, INK); T(c, '2×', x, y, { size: 13, al: 'center', w: 800, col: MILK }); }
      S.cell = (px, py) => { for (const i of order.slice().reverse()) { const q = polys[i]; let on = false; for (let a = 0, b = q.length - 1; a < q.length; b = a++) if ((q[a][1] > py) !== (q[b][1] > py) && px < (q[b][0] - q[a][0]) * (py - q[a][1]) / (q[b][1] - q[a][1]) + q[a][0]) on = !on; if (on) return i; } return -1; };
    },

    /* ---------- cover: pieces over the fractions, and the same pieces side by side on a ruler ---------- */
    cover(c, W, H, V, S, F) {
      const e = S.e || .1, len = S.len || (n => e / 2 ** n), L = 22, w = W - 2 * L, low = H < 250, y0 = low ? 44 : H * .3, y1 = low ? H - 62 : H * .72, fr = [[1, 2], [1, 3], [2, 3], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 6], [5, 6], [1, 7], [2, 7], [3, 7], [4, 7], [5, 7], [6, 7], [1, 8], [3, 8], [5, 8], [7, 8]], k = w / 1.55 / e, col = i => [A.yellow, A.pink, A.sky, A.orange, A.lilac, TONE.mint.left][i % 6];
      box(c, L, y0 - 7, w, 19, 7, SAND, { lip: 5, lc: SANDLIP }); T(c, '0', L, y0 + 26, { size: 15, al: 'center' }); T(c, '1', L + w, y0 + 26, { size: 15, al: 'center' });
      fr.forEach(([p, q], i) => { const x = L + w * p / q, h = Math.max(3, len(i + 1) * w); rr(c, x - h / 2, y0 - 25 - (i % 3) * 3, h, 34, Math.min(9, h / 2)); c.globalAlpha = .72; paint(c, col(i)); c.globalAlpha = 1; }); fr.forEach(([p, q], i) => { dot(c, L + w * p / q, y0, i < 9 ? 5 : 3.4, INK); if (i < 3) T(c, `${p}/${q}`, L + w * p / q, y0 + 26, { size: 15, al: 'center', max: W }); });
      rr(c, L - 3, y1 - 21, k * e + 6, 42, 10); c.fillStyle = '#f2ede3'; c.fill();
      let x = L, i = 1; for (; i < 400 && x < W + 10; i++) { const h = len(i) * k; if (h < .35) break; const over = x + h > L + k * e + .5; rr(c, x, y1 - 17, Math.max(.6, h - 1), 34, Math.min(6, h / 2)); if (over) { c.fillStyle = INK; c.fill(); } else paint(c, col(i - 1)); x += h; }
      if (S.total === Infinity && x < W) { rr(c, x, y1 - 17, W - x + 10, 34, 4); c.fillStyle = INK; c.fill(); }
      line(c, L + k * e, y1 - 32, L + k * e, y1 + 30, INK, 5); T(c, `_ε_ = ${B.nice(e)}`, L + k * e, y1 + 44, { size: 16, al: 'center', bg: '#fff', max: W - 4 }); if (S.total != null) T(c, S.total === Infinity ? 'all together: endless' : `all together: ${B.nice(S.total)}`, L, y1 - 40, { size: 15, bg: MILK, max: W - 8 });
    },

    /* ---------- cantor: take out the middle thirds ---------- */
    cantor(c, W, H, V, S, F) {
      const n = Math.round(S.level || (F.get('n') ? num(F.get('n').a[0]) : 5)), top = 28, gap = (H - 60) / (n + .4), L = 22, w = W - 2 * L; let P = [[0, 1]]; for (let i = 0; i <= n; i++) { const y = top + i * gap, h = Math.min(26, gap * .62); for (const [a, b] of P) { rr(c, L + a * w, y, Math.max(1, (b - a) * w), h, 5); const on = i === n; if ((b - a) * w > 5) box(c, L + a * w, y, (b - a) * w, h, 5, on ? A.yellow : TONE.sand.top, { lip: Math.min(5, h * .24), lc: on ? TONE.sun.right : SANDLIP }); else paint(c, on ? A.yellow : TONE.sand.left); } T(c, String(i), 11, y + h / 2, { size: 14, al: 'center' }); P = P.flatMap(([a, b]) => [[a, a + (b - a) / 3], [b - (b - a) / 3, b]]); }
      for (const p of F.all('pt')) { const x = L + num(p.a[0]) * w; line(c, x, 14, x, H - 24, A.coral, 2.6, [6, 5]); T(c, p.a[1] ? tail(p, 1) : p.a[0], x, H - 14, { size: 16, al: 'center', bg: A.yellow, max: W }); }
    },

    /* ---------- bars: terms side by side, or stacked into a sum ---------- */
    bars(c, W, H, V, S, F) {
      const f = E.fn(F.get('f').a[0], ['n']), n = Math.round(num(F.get('n').a[0])), v = [...Array(n)].map((_, i) => f(i + 1)), tot = F.get('sum'), run = []; v.reduce((a, b, i) => (run[i] = a + b), 0);
      const w = (W - 36) / n, neg = v.some(x => x < 0) && !tot, solid = w >= 15 && !neg, bw = Math.min(w - 2, 64), u = solid ? bw / 4 : 0, y = H - 30, base = neg ? (H - 20) / 2 : y, max = tot ? Math.max(...run) : Math.max(...v.map(Math.abs)), k = ((neg ? base : y) - 44 - 2 * u) / max, P = [TONE.sun, TONE.rose, TONE.sky, TONE.orange, TONE.lilac, TONE.mint];
      G.Art.behind(c, ['bars', W, H, n, k, base, neg, !!tot, v], c => {
      hills(c, W, H); if (solid) shade(c, W / 2, y - u + 3, W * .5, 13, .16); else if (neg) line(c, 0, base, W, base, MEAN.mute, 2); else axis(c, 0, y, W, 10, W - 10);
      v.forEach((a, i) => { const x = 18 + i * w, hh = Math.abs(a) * k, low = tot ? (run[i] - a) * k : 0, cx = x + w / 2; if (solid) { if (tot && i) block(c, cx, y, bw, low, TONE.stone, { lid: 0 }); block(c, cx, y - low, bw, Math.max(2, hh), P[i % 6]); return; } if (tot && i) { c.fillStyle = TONE.stone.top; c.fillRect(x + .5, base - low, Math.max(1, w - 1.5), low); } rr(c, x + 1, a >= 0 ? base - low - hh : base, Math.max(1.5, w - 3), Math.max(2, hh), 4); paint(c, a < 0 ? INK : P[i % 6].left); });
      });
      if (F.get('lab')) T(c, F.get('lab').s, W / 2, 20, { size: 18, al: 'center', bg: '#fff', max: W - 4 });
      for (const p of F.all('h')) { const yy = base - 2 * u - num(p.a[0]) * k; line(c, 0, yy, W, yy, INK, 2.2, [7, 6]); if (p.a[1]) T(c, tail(p, 1), W - 8, yy - 15, { size: 15, al: 'right', bg: INK, col: MILK }); }
    },

    /* ---------- ask: Any holds up a sheet; used when a question needs no picture ---------- */
    ask(c, W, H, V, S, F, t) {
      const L = (S.R && S.R.show) || [], n = L.length, size = Math.min(26, W * .058, n ? (H * .5) / n * .52 : 40); c.font = `720 ${size}px ${G.Tokens.font.ui}`;
      const w = Math.min(W * .94, Math.max(W * .4, ...L.map(s => c.measureText(s.replace(/[_~^]/g, '')).width + 54))), h = n ? Math.round(Math.max(60, n * size * 1.75 + 30)) : 0, x = (W - w) / 2, top = n ? 12 : 0, room = H - top - h, cast = [{ who: S.who && S.who !== 'any' ? S.who : 'emu', x: .24, mood: 'ok' }, { who: 'any', x: .77, mood: S.shown === true ? 'ok' : 'talk' }];
      if (room > 214) { c.save(); c.translate(0, top + h); B.island(c, W, room, V, { place: S.place, cast, on: -1 }, t, 1); c.restore(); } // moved by whole pixels: a pattern between two pixels is slow
      else { hills(c, W, H); const g = Math.min(H * .62, W * .34, 190), y = H - 14; cast.forEach((p, i) => guy(c, p.who, p.mood, i ? W - g * .46 : g * .46, y, g)); }
      if (n) { box(c, x, top, w, h, 16, '#ffffff', { lip: 6 }); L.forEach((s, i) => T(c, s, W / 2, top + 12 + (i + .5) * (h - 30) / n, { size, al: 'center', w: 700 })); }
    }
  };
  function tube(c, fr, f, r, on) { c.beginPath(); const N = 160; for (let i = 0; i <= N; i++) { const x = on[0] + (on[1] - on[0]) * i / N; i ? c.lineTo(fr.X(x), fr.Y(f(x) + r)) : c.moveTo(fr.X(x), fr.Y(f(x) + r)); } for (let i = N; i >= 0; i--) { const x = on[0] + (on[1] - on[0]) * i / N; c.lineTo(fr.X(x), fr.Y(f(x) - r)); } c.closePath(); c.fillStyle = MEAN.eps; c.fill(); for (const s of [r, -r]) { c.beginPath(); for (let i = 0; i <= N; i++) { const x = on[0] + (on[1] - on[0]) * i / N; i ? c.lineTo(fr.X(x), fr.Y(f(x) + s)) : c.moveTo(fr.X(x), fr.Y(f(x) + s)); } c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } }
  const cuts = (a, b, n) => [...Array(n + 1)].map((_, i) => a + (b - a) * i / n);
  // lowest and highest value on one piece: a dense look, then a closer one around the best spot
  function range(f, a, b) { let lo = Infinity, hi = -Infinity, al = a, ah = a; const N = 24; for (let i = 0; i <= N; i++) { const x = a + (b - a) * i / N, v = f(x); if (v < lo) { lo = v; al = x; } if (v > hi) { hi = v; ah = x; } } const d = (b - a) / N; for (const [m, s] of [[al, -1], [ah, 1]]) for (let i = -8; i <= 8; i++) { const x = Math.max(a, Math.min(b, m + d * i / 8)), v = f(x); if (s < 0 && v < lo) lo = v; if (s > 0 && v > hi) hi = v; } return [lo, hi]; }

  B.fig = function (c, W, H, V, S, t) { const src = S.fig || (S.R && S.R.fig) || 'ask'; let F = S._f; if (!F || S._src !== src) { F = parse(src); S._f = F; S._src = src; } if (!DRAW[F.kind]) throw new Error('No such figure: ' + F.kind); DRAW[F.kind](c, W, H, V, S, F, t); };
  // the kinds a script may use, and the parts each one knows: the build tool checks every figure against this list
  B.fig.labels = labels; B.fig.KINDS = { plot: 'on y f hill fill slabs band win tube v h fam chord tan dot ring x at nox', seq: 's t n y band from h', line: 'view inf iv ball pts mark pt ptup', plane: 'view bare grid noaxes disc ell box poly curve seg arrow field pt txt', map: 'A B to la lb', table: 'row hi hirow diag path', tiles: 'row ring twist', cover: '', cantor: 'n pt', bars: 'f n sum h lab', ask: '' };
  B.fig.parse = parse; B.fig.cuts = cuts; B.fig.range = range; B.fig.frame = frame; B.fig.trace = trace; B.arrow = arrow;

  /* ---------- walk: a proof is a row of stones across a gap ---------- */
  // S.n stones in all, V.at: where Emu stands (0 = this side, n + 1 = the far side), S.laid, S.crack: a stone that broke
  B.walk = function (c, W, H, V, S) {
    const n = S.n, y = Math.round(H * (H > W * .95 ? .63 : .7)), L = Math.max(54, W * .15), Rr = W - L, gap = (Rr - L) / (n + 1), sw = Math.min(gap * .94, 104), u = sw / 4, sh = Math.min(30, H * .1), at = V.at == null ? S.laid : V.at, hop = Math.abs(Math.sin((at % 1) * Math.PI)) * 34, gh = Math.min(H * .52, W * .3, 160);
    // water, with a bank on either side
    const sea = c.createLinearGradient(0, y - u * 1.6, 0, H); sea.addColorStop(0, TONE.sea.pale); sea.addColorStop(.5, TONE.sea.glow); sea.addColorStop(1, TONE.sea.top); hills(c, W, y); if (y - gh > 90) for (const [q, v, k] of [[.17, .62, .6], [.82, .4, .78]]) G.Art.put(c, 'cloud', [-40, -36, 80, 62], () => G.Props.cloud(0, 0, 0, 1, 0), W * q - 40 * k, (y - gh) * v - 30 * k, k); c.fillStyle = sea; c.fillRect(0, y - u * 1.1, W, H); c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 1.8; c.lineCap = 'round'; const r = G.Core.rng(n + 3);
    for (let i = 0; i < 12; i++) { const x = r() * W, yy = y + 4 + r() * (H - y - 10), a = 7 + r() * 8; c.beginPath(); c.moveTo(x - a, yy); c.quadraticCurveTo(x - a / 2, yy - 3, x, yy); c.quadraticCurveTo(x + a / 2, yy + 3, x + a, yy); c.stroke(); }
    const bw = Math.max(L * 2.1, 150), bank = x => { block(c, x, y + bw / 4 - 2, bw, 0, TONE.grass, { lid: 0 }); block(c, x, y + bw / 4 + 22, bw, 14, TONE.kraft, { lid: 0 }); block(c, x, y + bw / 4 + 8, bw, 12, TONE.grass); }; bank(L * .92 - bw / 2); bank(W - L * .92 + bw / 2);
    const stone = (x, yy, P, w = sw) => { block(c, x, yy + u + sh, w, sh, P); };
    for (let i = 1; i <= n; i++) {
      const x = L + gap * i, done = i <= S.laid, now = i === S.laid + 1;
      if (done) { shade(c, x, y + sh + 2, sw * .62, u * 1.3, .16); stone(x, y - 2, S.last === i ? TONE.sun : i % 2 ? TONE.stone : TONE.cream); if (Math.round(at) !== i) T(c, String(i), x, y - 3, { size: Math.min(19, sw * .3), al: 'center' }); }
      else { c.beginPath(); c.moveTo(x, y + u * .92); c.lineTo(x + sw * .46, y); c.lineTo(x, y - u * .92); c.lineTo(x - sw * .46, y); c.closePath(); c.fillStyle = now ? 'rgba(255,255,255,.8)' : 'rgba(255,255,255,.36)'; c.fill(); c.strokeStyle = now ? TONE.sun.right : 'rgba(43,42,74,.24)'; c.lineWidth = now ? 2.2 : 1.6; c.setLineDash([6, 5]); c.stroke(); c.setLineDash([]); if (now) T(c, '?', x, y, { size: Math.min(20, sw * .34), al: 'center' }); }
    }
    if (S.crack && V.fall != null) { const i = S.laid + 1, x = L + gap * i, d = V.fall; for (const s of [-1, 1]) { c.save(); c.globalAlpha = 1 - d * .55; c.translate(x + s * (sw * .24 + d * 16), y + d * d * H * .3); c.rotate(s * d * .5); block(c, 0, u * .5 + sh, sw * .5, sh, TONE.slate); c.restore(); } }
    const fx = W - gh * .42; guy(c, 'any', S.mood || (S.laid >= n ? 'sad' : S.crack ? 'happy' : 'smug'), fx, y + 9, gh); const px = at <= 0 ? L * .5 : at >= n + 1 ? Rr + gap * .1 : L + gap * at; guy(c, 'emu', S.crack ? 'wow' : S.laid >= n ? 'happy' : 'ok', Math.max(gh * .44, Math.min(px, W - gh * .95)), y + 9, gh * .94, { dy: -hop });
    if (S.name) T(c, S.name, W / 2, 22, { size: 16, al: 'center', bg: '#fff', max: W - 6 });
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
