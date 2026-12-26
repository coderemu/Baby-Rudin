/* boards0.js: the boards for Chapter 0, one toy per friend. Same rules as boards.js. */
(function (G) {
  'use strict';
  const B = G.Boards, A = G.Art.C, { NIGHT, MEAN, TONE, block, shade, axis, INK, MILK, SAND, SANDLIP, lite, dark, mix, pt, paint, rr, box, line, dot, T, comma, nice, guy, hills, road } = B;
  const COL = [A.yellow, A.pink, A.sky, A.orange, A.lilac, A.cream], BRICK = [TONE.sun, TONE.rose, TONE.sky, TONE.orange, TONE.lilac];
  const minus = v => String(v).replace('-', '−');

  /* ---------- 0.1 letters: the scale ---------- */
  const PACK = [-34, -62, 68, 72], WEIGHT = [-40, -70, 80, 86];
  const parcel = (c, x, y, s, label) => G.Art.put(c, 'pack-' + label, PACK, () => G.Props.pack(0, 0, label), x + s / 2 - 34 * s / 62, y + s - 66 * s / 62, s / 62);
  B.scale = function (c, W, H, V, S) {
    const Z = S.R || S, floor = H - 18, tilt = V.tilt || 0, cx = W / 2, py = H * .27, arm = W * .272, pw = Math.min(W * .39, 200), steel = TONE.slate.left;
    hills(c, W, floor); road(c, 0, floor, W, 26);
    const post = c.createLinearGradient(cx - 11, 0, cx + 11, 0); post.addColorStop(0, TONE.slate.top); post.addColorStop(1, TONE.slate.right); c.beginPath(); c.moveTo(cx - 11, floor); c.lineTo(cx - 5, py); c.lineTo(cx + 5, py); c.lineTo(cx + 11, floor); c.closePath(); c.fillStyle = post; c.fill(); box(c, cx - 48, floor - 14, 96, 18, 8, steel, { lip: 6 });
    const ends = [-1, 1].map(s => [cx + s * arm * Math.cos(tilt), py + s * arm * Math.sin(tilt)]); c.lineCap = 'round'; c.beginPath(); c.moveTo(...ends[0]); c.lineTo(...ends[1]); c.strokeStyle = TONE.slate.right; c.lineWidth = 9; c.stroke(); c.strokeStyle = TONE.slate.top; c.lineWidth = 3; c.stroke(); dot(c, cx, py, 12, A.yellow);
    const side = (e, draw) => { const [x, y] = e, pY = y + H * .39; line(c, x, y, x - pw * .42, pY, TONE.slate.top, 2); line(c, x, y, x + pw * .42, pY, TONE.slate.top, 2); draw(x, pY); box(c, x - pw / 2, pY, pw, 17, 9, A.yellow, { lip: 7 }); };
    const lab = Z.open ? comma(Z.open) : 'x';
    side(ends[0], (x, y) => { const per = Z.a > 3 ? 3 : Math.max(1, Z.a), s = Math.min(48, pw * .84 / (per + (Z.b ? 1 : 0))); let n = 0; const wid = per * (s + 1) + (Z.b ? s + 2 : 0), x0 = x - wid / 2 + (Z.half ? s * .2 : 0); for (let i = 0; i < Z.a; i++) parcel(c, x0 + (i % per) * (s + 1), y - s - Math.floor(i / per) * (s * .74), s, lab); if (Z.half) { c.save(); c.beginPath(); c.moveTo(x0 - 6, y - s - 6); c.lineTo(x0 + s * .5, y - s - 6); for (let k = 0; k <= 8; k++) c.lineTo(x0 + s * (k % 2 ? .43 : .57), y - s + k * s / 8); c.lineTo(x0 - 6, y + 6); c.closePath(); c.clip(); parcel(c, x0, y - s, s, lab); c.restore(); } if (Z.b) load(x0 + per * (s + 1) + 2 + s / 2, y, Z.b, s, n); });
    side(ends[1], (x, y) => load(x, y, Z.c, 46, 1));
    function load(x, y, v, s) { // bricks when few, one marked weight when many
      const whole = Math.floor(v), half = v - whole > .01; if (v <= 7.6 && !Z.weights) { const bw = 29, bh = 13, n = whole + (half ? 1 : 0); for (let row = 0; row * 3 < n; row++) { const m = Math.min(3, n - row * 3); for (let k = 0; k < m; k++) { const i = row * 3 + k, cut = half && i === n - 1; block(c, x + (k - (m - 1) / 2) * (bw + 1) - (cut && m > 1 ? bw / 4 : 0), y + 3 - row * (bh + .5), cut ? bw / 2 : bw, bh, BRICK[i % 5]); } } return; }
      const w = Math.max(s, 46), k = w / 58; G.Art.put(c, 'weight', WEIGHT, () => G.Props.weight(0, 0), x - 40 * k, y - 74 * k, k); T(c, nice(v), x, y - w * .42, { size: w * .4, al: 'center', col: MILK });
    }
  };

  /* ---------- 0.2 fractions: orange slices ---------- */
  function wheel(c, x, y, r, p, q, o = {}) {
    c.fillStyle = 'rgba(74,63,99,.14)'; c.beginPath(); c.ellipse(x, y + r + 12, r * .9, 7, 0, 0, 7); c.fill(); c.beginPath(); c.arc(x, y + 6, r + 6, 0, 7); c.fillStyle = TONE.orange.right; c.fill(); c.beginPath(); c.arc(x, y, r + 6, 0, 7); c.fillStyle = TONE.orange.left; c.fill(); c.beginPath(); c.arc(x, y, r + 1, 0, 7); c.fillStyle = TONE.cream.top; c.fill();
    for (let i = 0; i < q; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / q, b = a + 2 * Math.PI / q, on = i < p, m = (a + b) / 2, g = q === 1 ? 0 : 3; c.beginPath(); if (q > 1) c.moveTo(x + g * Math.cos(m), y + g * Math.sin(m)); c.arc(x + g * Math.cos(m), y + g * Math.sin(m), r - 4 - (q > 1 ? g : 0), a + (q > 1 ? .025 : 0), b - (q > 1 ? .025 : 0)); c.closePath(); paint(c, on ? mix(TONE.orange.left, TONE.orange.top, .4) : '#f7e7c8'); }
    if (o.sub) for (let i = 0; i < o.sub; i++) { const a = -Math.PI / 2 + i * 2 * Math.PI / o.sub; line(c, x, y, x + (r - 4) * Math.cos(a), y + (r - 4) * Math.sin(a), 'rgba(43,42,74,.6)', 1.6, [4, 4]); }
  }
  B.slices = function (c, W, H, V, S) {
    const R = S.R, k = R ? R.k : 'toy';
    if (k === 'cmp') { const r = Math.min(W * .19, H * .27), y = H * .43; hills(c, W, H - 6, 3); [[R.l, W * .27, 0], [R.r, W * .73, 1]].forEach(([f, x, i]) => { wheel(c, x, y, r, f[0], f[1], S.shown ? { sub: R.lcd } : {}); T(c, f[0] + '/' + f[1], x, y + r + 32, { size: 25, al: 'center', bg: '#fff' }); if (S.shown) T(c, `= ${f[0] * R.lcd / f[1]}/${R.lcd}`, x, y - r - 24, { size: 18, al: 'center', bg: A.yellow }); void i; }); return; }
    const y = H * .7; hills(c, W, y, 4); road(c, 0, y, W, 28); const lo = k === 'btw' ? R.view[0] : -.06, hi = k === 'btw' ? R.view[1] : 1.12, X = v => 16 + (v - lo) / (hi - lo) * (W - 32), v = S.p / S.q;
    if (k === 'btw') { const a = R.l[0] / R.l[1], b = R.r[0] / R.r[1]; box(c, X(a), y - 7, X(b) - X(a), 44, 6, TONE.sun.glow, { lip: 6, lc: TONE.sun.left }); [[R.l, a], [R.r, b]].forEach(([f, t]) => { line(c, X(t), y - 14, X(t), y + 34, INK, 5); T(c, f[0] + '/' + f[1], X(t), y + 56, { size: 19, al: 'center', bg: '#fff', max: W - 4 }); }); }
    else for (let i = 0; i <= S.q; i++) { const x = X(i / S.q); line(c, x, y + 4, x, y + 22, MEAN.tick, i === 0 || i === S.q ? 5 : 3); } if (k !== 'btw') { T(c, '0', X(0), y + 54, { size: 17, al: 'center' }); T(c, '1', X(1), y + 54, { size: 17, al: 'center' }); (S.seen || []).forEach(s => { if (Math.abs(s - v) > 1e-9) dot(c, X(s), y + 13, 5, TONE.sand.right); }); }
    const r = Math.min(H * .24, W * .17), cx = k === 'btw' ? W * .5 : W * .5; wheel(c, cx, r + 20, r, S.p, S.q);
    const px = Math.max(14, Math.min(W - 14, X(v))); line(c, px, r * 2 + 42, px, y - 2, MEAN.mute, 2.4, [3, 6]); dot(c, px, y + 13, 11, A.yellow); T(c, S.p + '/' + S.q, px, y - 17, { size: 19, al: 'center', bg: A.yellow, max: W - 4 });
  };

  /* ---------- 0.3 order: the crab ---------- */
  function sign(c, x, y, s, k) { box(c, x - s * .62, y - s * .62, s * 1.24, s * 1.24, s * .3, '#ffffff', { lip: s * .13 }); if (k === '?') T(c, '?', x, y - 2, { size: s * .8, al: 'center', col: INK }); else { const f = k === '<' ? 1 : -1; c.beginPath(); c.moveTo(x + f * s * .26, y - s * .36); c.lineTo(x - f * s * .28, y - s * .04); c.lineTo(x + f * s * .26, y + s * .28); c.strokeStyle = A.coral; c.lineWidth = s * .14; c.lineCap = c.lineJoin = 'round'; c.stroke(); } }
  B.claws = function (c, W, H, V, S) {
    const R = S.R, y = H * .72, f = V.flip == null ? 1 : V.flip, a = R ? R.a : S.a, b = R ? R.b : S.b, la = R ? R.la : minus(S.neg ? -S.a : S.a), lb = R ? R.lb : minus(S.neg ? -S.b : S.b), pic = a != null; hills(c, W, y, 7); road(c, 0, y, W, 28);
    const M = R && R.M || 6.6, X = v => W / 2 + v / M * (W / 2 - 14), st = M > 20 ? 10 : 1; if (pic) for (let v = -Math.floor(M / st) * st; v <= M; v += st) { line(c, X(v), y + 4, X(v), y + (v ? 18 : 25), MEAN.tick, v ? 3 : 5); if (W > 380 || v % (2 * st) === 0) T(c, minus(v), X(v), y + 53, { size: 14, al: 'center' }); }
    const k = R ? (S.shown ? R.sign : '?') : (S.neg ? -a : a) < (S.neg ? -b : b) ? '<' : '>', ty = H * .2, s = Math.min(54, W * .13);
    guy(c, 'crab', R ? 'ok' : 'talk', W / 2, y + 5, Math.min(158, H * .48)); [[la, -1], [lb, 1]].forEach(([l, d]) => { const w = Math.max(74, String(l).length * 15 + 34); box(c, W / 2 + d * W * .29 - w / 2, ty - 27, w, 56, 15, d < 0 ? A.yellow : A.sky, { lip: 8 }); T(c, l, W / 2 + d * W * .29, ty - 3, { size: 25, al: 'center', col: INK }); }); sign(c, W / 2, ty + 3, s, k);
    if (pic && (!R || S.shown || !R.hide)) [[a, A.yellow, la], [b, A.sky, lb]].forEach(([v, col, l], i) => { const t = R ? v : v * f, x = X(t); line(c, x, y + 12, x, y - 24, INK, 2.6); dot(c, x, y - 26, 15, col); T(c, R ? '' : minus(Math.round(t * 10) / 10), x, y - 26, { size: 14, al: 'center', col: INK }); void l; void i; });
    if (!R && Math.abs(f) < .98) { c.beginPath(); c.arc(X(0), y + 12, 28, 0, 7); c.strokeStyle = INK; c.lineWidth = 2.2; c.setLineDash([5, 6]); c.stroke(); c.setLineDash([]); }
    B.vAt = x => (x - W / 2) / (W / 2 - 14) * M;
  };

  /* ---------- 0.4 distance: the snail's trail ---------- */
  B.trail = function (c, W, H, V, S) {
    const R = S.R, y = H * .66, lo = R && R.lo != null ? R.lo : -4.6, hi = R && R.hi != null ? R.hi : 8.6, X = v => 14 + (v - lo) / (hi - lo) * (W - 28), band = R ? R.k === 'band' : S.band; B.tAt = px => lo + (px - 14) / (W - 28) * (hi - lo); hills(c, W, y, 8); road(c, 0, y, W, 28);
    for (let v = Math.ceil(lo); v <= hi; v++) { line(c, X(v), y + 4, X(v), y + 18, MEAN.tick, v ? 3 : 5); if (W > 400 || v % 2 === 0) T(c, minus(v), X(v), y + 54, { size: 14, al: 'center' }); }
    if (band) {
      const cc = S.c, r = S.r, x0 = X(cc - r), x1 = X(cc + r); box(c, x0, y - 11, Math.max(2, x1 - x0), 48, 8, TONE.lilac.glow, { lip: 6, lc: TONE.lilac.left }); dot(c, x0, y + 11, 9, B.F, 1); dot(c, x1, y + 11, 9, B.F, 1);
      line(c, X(cc), y - 12, X(cc), y - 62, INK, 4); c.beginPath(); c.moveTo(X(cc), y - 64); c.lineTo(X(cc) + 30, y - 53); c.lineTo(X(cc), y - 42); c.closePath(); paint(c, A.coral); T(c, 'centre ' + minus(cc), X(cc), y - 82, { size: 16, al: 'center', bg: '#fff', max: W - 4 }); const ry = y + 76; line(c, X(cc), ry, x1, ry, INK, 4); line(c, X(cc), ry - 7, X(cc), ry + 7, INK, 4); line(c, x1, ry - 7, x1, ry + 7, INK, 4); const word = 'reach ' + r, side = x1 + 76 < W; T(c, word, side ? x1 + 10 : X(cc) - 10, ry, { size: 15, al: side ? 'left' : 'right' });
      const goal = R && S.shown ? [R.c, R.r] : S.goal; if (goal) { const a = X(goal[0] - goal[1]), b = X(goal[0] + goal[1]); c.strokeStyle = INK; c.lineWidth = 2.4; c.setLineDash([7, 5]); rr(c, a, y - 20, b - a, 66, 10); c.stroke(); c.setLineDash([]); } guy(c, 'snail', 'happy', r > 2 ? Math.min(W, x1) - 34 : x1 + 74 < W ? x1 + 36 : Math.max(30, x0 - 36), y + 8, Math.min(62, H * .2)); return;
    }
    const a = R ? R.a : S.a, b = R ? R.b : S.b, xa = X(a), xb = X(b), dir = b >= a ? 1 : -1;
    // every spot that was tried: filled if it's close enough, an open ring if it's too far
    if (S.near) for (const v of S.seen) { const ok = Math.abs(v - a) < S.near; dot(c, X(v), y + 34, 7, ok ? TONE.lilac.left : B.F, ok ? 0 : 1); }
    if (!R || S.shown) { rr(c, Math.min(xa, xb), y + 5, Math.abs(xb - xa), 17, 8.5); paint(c, A.lilac, { p: 'wave', pc: '#ffffff', pa: .5 }); for (let v = Math.min(a, b); v < Math.max(a, b); v++) { const m = X(v + .5); c.beginPath(); c.moveTo(X(v), y - 20); c.quadraticCurveTo(m, y - 44, X(v + 1), y - 20); c.strokeStyle = MEAN.mute; c.lineWidth = 2.2; c.stroke(); } }
    [[a, A.yellow, 'stripe'], [b, A.sky, 'dots']].forEach(([v, col, p], i) => { if (i && S.near) return; const x = X(v); line(c, x, y + 8, x, y - 74, INK, 5); c.beginPath(); c.moveTo(x, y - 76); c.lineTo(x + (i ? -1 : 1) * dir * 40, y - 62); c.lineTo(x, y - 48); c.closePath(); paint(c, col); void p; T(c, minus(v), x, y - 94, { size: 18, al: 'center', bg: '#fff', max: W - 4 }); });
    if (!R || S.shown) { guy(c, 'snail', 'happy', xb - dir * 6, y + 8, Math.min(70, H * .23), { flip: dir < 0 }); T(c, Math.abs(b - a) + (Math.abs(b - a) === 1 ? ' step' : ' steps'), (xa + xb) / 2, Math.abs(xb - xa) < 165 ? y - 128 : y - 62, { size: 19, al: 'center', bg: A.yellow, max: W - 4 }); } else guy(c, 'snail', 'ok', xa, y + 8, Math.min(70, H * .23), { flip: dir < 0 });
  };

  /* ---------- 0.5 squares and roots: the beet bed ---------- */
  B.bed = function (c, W, H, V, S) {
    const blind = S.blind && !S.shown, s = S.s, max = V.max || 4, side = Math.min(H - 62, W * .56), u = side / max, x0 = W * .07, y0 = H - 40, px = s * u, tg = S.target; hills(c, W, y0 + 4, 9); road(c, 0, y0, W, 24);
    box(c, x0 - 7, y0 - px - 7, px + 14, px + 18, 9, TONE.kraft.left, { lip: 7 }); c.beginPath(); c.rect(x0, y0 - px, px, px); c.fillStyle = TONE.wood.left; c.fill(); if (max < 13) { c.save(); c.beginPath(); c.rect(x0, y0 - px, px, px); c.clip(); for (let i = 1; i < max; i++) { line(c, x0 + i * u, y0, x0 + i * u, y0 - side, 'rgba(255,240,215,.45)', 1.6, [5, 5]); line(c, x0, y0 - i * u, x0 + side, y0 - i * u, 'rgba(255,240,215,.45)', 1.6, [5, 5]); } c.restore(); }
    if (tg && !blind) { const q = Math.sqrt(tg) * u; c.strokeStyle = q < px ? '#ffffff' : INK; c.lineWidth = 2.4; c.setLineDash([8, 6]); c.strokeRect(x0, y0 - q, q, q); c.setLineDash([]); } const g = Math.min(px * .82, 120); if (g > 24) guy(c, 'beet', S.mood || 'ok', x0 + px / 2, y0 - px / 2 + g / 2, g, { noshade: 1 });
    T(c, 'side ' + S.txt, x0 + px / 2, y0 + 25, { size: 16, al: 'center', bg: '#fff', min: 6, max: W }); const gx = W * .74, top = 42, hh = y0 - top - 14, ar = s * s;
    T(c, 'area', gx, tg ? 20 : H * .42 - 50, { size: 16, al: 'center' }); if (tg) { const span = S.span || 1, Yv = v => top + hh / 2 - Math.max(-1.1, Math.min(1.1, (v - tg) / span)) * hh / 2; rr(c, gx - 15, top, 30, hh, 15); paint(c, '#ece5d9'); const y = Yv(ar); if (!blind) { rr(c, gx - 15, y, 30, top + hh - y, 15); paint(c, ar > tg ? A.lilac : A.yellow); } line(c, gx - 27, Yv(tg), gx + 27, Yv(tg), INK, 4); T(c, 'goal ' + tg, gx + 34, Yv(tg), { size: W < 420 ? 13 : 16, max: W - 3 }); T(c, blind ? '?' : S.area, gx, blind ? Yv(tg) + 40 : Math.max(top + 8, Math.min(top + hh - 8, y)) + (Math.abs(y - Yv(tg)) < 24 ? (ar > tg ? -26 : 26) : 0), { size: 17, al: 'center', bg: '#fff', max: W - 4 }); }
    else T(c, S.area || '?', gx, H * .42, { size: 44, al: 'center', bg: '#fff', max: W - 4 });
  };

  /* ---------- 0.6 sets: two hoops ---------- */
  function marble(c, x, y, r, n, i, o = {}) { if (o.ring) { c.beginPath(); c.arc(x, y, r + 4, 0, 7); c.strokeStyle = INK; c.lineWidth = 2; c.stroke(); } dot(c, x, y, r, COL[i % 5]); T(c, String(n), x, y, { size: r * 1.05, al: 'center', col: INK }); }
  B.hoops = function (c, W, H, V, S) {
    const r = Math.min(W * .255, H * .36), y = H * .55, x1 = W / 2 - r * .62, x2 = W / 2 + r * .62; hills(c, W, H - 2, 5);
    const ring = (x, col, p) => { c.beginPath(); c.arc(x, y, r, 0, 7); c.globalAlpha = .3; c.fillStyle = col; c.fill(); c.globalAlpha = 1; void p; }, rim = (x, Q) => { c.beginPath(); c.arc(x, y + 3, r, 0, 7); c.strokeStyle = Q.right; c.lineWidth = 6; c.stroke(); c.beginPath(); c.arc(x, y, r, 0, 7); c.strokeStyle = Q.left; c.lineWidth = 6; c.stroke(); }; ring(x1, A.yellow); ring(x2, A.pink); rim(x1, TONE.sun); rim(x2, TONE.rose);
    T(c, S.nameA, x1 - r * .5, y - r - 16, { size: 15, al: 'center', bg: A.yellow, max: W - 4 }); T(c, S.nameB, x2 + r * .5, y - r - 16, { size: 15, al: 'center', bg: A.pink, max: W - 4 });
    const spot = { A: [x1 - r * .34, y], AB: [W / 2, y], B: [x2 + r * .34, y], O: [W * .5, H - 20] }, seen = {}; (S.placed || []).forEach(([n, z], i) => { const k = seen[z] = (seen[z] || 0) + 1, [sx, sy] = spot[z], d = z === 'O' ? [(k - 1) * 34 - 60, 0] : [[0, 0], [0, 34], [0, -34], [z === 'A' ? -30 : 30, 17], [z === 'A' ? -30 : 30, -17]][(k - 1) % 5]; marble(c, sx + d[0], sy + d[1], 15, n, i, { ring: S.light && S.light(n) }); });
    if (S.cur != null) marble(c, W / 2, Math.max(28, Math.min(38, H * .09)), 21, S.cur, (S.placed || []).length, { ring: 1 });
    B.zone = (px, py) => { const a = Math.hypot(px - x1, py - y) < r, b = Math.hypot(px - x2, py - y) < r; return a && b ? 'AB' : a ? 'A' : b ? 'B' : 'O'; };
  };
  B.stretch = function (c, W, H, V, S) { // an interval on the road and one point to judge
    const Z = S.R, y = H * .6, X = v => W * .16 + (v - Z.lo) / (Z.hi - Z.lo) * W * .68; hills(c, W, y); road(c, 0, y, W, 28); box(c, X(Z.lo), y - 9, X(Z.hi) - X(Z.lo), 48, 6, TONE.lilac.glow, { lip: 6, lc: TONE.lilac.left }); [[Z.lo, Z.lc], [Z.hi, Z.hc]].forEach(([v, on]) => { dot(c, X(v), y + 13, 13, on ? INK : B.F, !on); T(c, minus(v), X(v), y + 60, { size: 20, al: 'center' }); }); T(c, Z.name, W / 2, y - 44, { size: 27, al: 'center', bg: '#fff' }); const t = X(Z.pt); guy(c, 'emu', S.shown ? (Z.yes ? 'happy' : 'sad') : 'ok', t, y - 1, Math.min(96, H * .34)); T(c, minus(Z.pt), t, y - Math.min(96, H * .34) - 17, { size: 16, al: 'center', bg: A.yellow, max: W - 4 });
  };

  /* ---------- 0.7 functions: the postbox ---------- */
  B.post = function (c, W, H, V, S) {
    const R = S.R; if (R && R.k === 'map') { const n = R.maps.length, w = W / n; R.maps.forEach((m, i) => { const x = i * w + 5, bad = S.shown && i === R.right; box(c, x, 14, w - 10, H - 28, 18, '#ffffff', { lip: 6 }); T(c, 'ABC'[i], x + 21, 36, { size: 18, al: 'center', bg: bad ? A.yellow : A.sky }); const cx = x + (w - 10) / 2, dx = w * .22, Yl = k => 78 + k * (H - 150) / 2, Yr = k => 78 + k * (H - 150) / 2; m.forEach(([a, b]) => { const y1 = Yl(a), y2 = Yr(b), ex = cx + dx - 17; line(c, cx - dx + 15, y1, ex, y2, INK, 4); const an = Math.atan2(y2 - y1, ex - cx + dx - 15); c.beginPath(); c.moveTo(ex + 3, y2); c.lineTo(ex - 9 * Math.cos(an - .5), y2 - 9 * Math.sin(an - .5)); c.lineTo(ex - 9 * Math.cos(an + .5), y2 - 9 * Math.sin(an + .5)); c.closePath(); c.fillStyle = INK; c.fill(); }); [0, 1, 2].forEach(k => { dot(c, cx - dx, Yl(k), 12, COL[k]); box(c, cx + dx - 13, Yr(k) - 13, 26, 27, 7, A.coral, { lip: 5 }); }); }); return; }
    const f = S.f, x0 = W * .36, gw = W - x0 - 16, gh = H - 46, xs = 3.6, yl = S.yl, yh = S.yh, X = v => x0 + gw / 2 + v / xs * gw / 2, Y = v => 16 + (yh - v) / (yh - yl) * gh; hills(c, W, H - 4, 2);
    box(c, x0 - 8, 8, gw + 16, gh + 24, 16, '#ffffff', { lip: 6 }); for (let i = -3; i <= 3; i++) { line(c, X(i), 16, X(i), 16 + gh, i ? '#eee8dd' : MEAN.mute, i ? 1.4 : 2.2); T(c, minus(i), X(i), Y(0) + 13 > 16 + gh ? 16 + gh - 8 : Y(0) + 13, { size: 13, al: 'center', col: '#676380' }); } const sy = yh - yl > 12 ? 4 : 2; for (let v = Math.ceil(yl / sy) * sy; v <= yh; v += sy) { line(c, x0, Y(v), x0 + gw, Y(v), v ? '#eee8dd' : MEAN.mute, v ? 1.4 : 2.2); if (v) T(c, minus(v), X(0) - 7, Y(v), { size: 13, al: 'right', col: '#676380' }); }
    if (S.curve) { c.beginPath(); for (let i = 0; i <= 80; i++) { const v = -3.3 + i * 6.6 / 80, t = Y(f(v)); if (i) c.lineTo(X(v), t); else c.moveTo(X(v), t); } c.strokeStyle = MEAN.curve; c.lineWidth = 3; c.lineCap = c.lineJoin = 'round'; c.stroke(); } if (S.level != null) { line(c, x0, Y(S.level), x0 + gw, Y(S.level), A.rose, 5, [9, 7]); }
    (S.pts || []).forEach(v => { dot(c, X(v), Y(f(v)), 9, A.yellow); }); if (S.x != null) { line(c, X(S.x), Y(0), X(S.x), Y(f(S.x)), A.blue, 4, [5, 6]); dot(c, X(S.x), Y(0), 9, A.sky); }
    guy(c, 'postbox', S.pmood || 'ok', W * .175, H - 6, Math.min(168, H * .58, W * .4)); T(c, S.rule, W * .175, H - Math.min(168, H * .58, W * .4) - 26, { size: W < 420 ? 16 : 19, al: 'center', bg: '#fff', min: 4, max: x0 - 6 });
  };

  /* ---------- 0.8 if and then: the cloud's promise ---------- */
  // a card with a day on it: rain or sun above, a wet or a dry road below, a question mark for what nobody knows
  function postcard(c, x, y, w, h, rain, wet, o = {}) {
    const B0 = G.Pict.DAY, foot = o.foot || 0, k = Math.min((w - 10) / B0[2], (h - 14 - foot) / B0[3]), X = x + w / 2 - (B0[0] + B0[2] / 2) * k, Y = y + (h - 4 - foot) / 2 - (B0[1] + B0[3] / 2) * k; box(c, x, y, w, h, 14, o.on ? A.yellow : '#ffffff', { lip: 6 });
    G.Art.put(c, `day-${rain}-${wet}`, B0, () => G.Pict.day(rain, wet), X + B0[0] * k, Y + B0[1] * k, k); if (rain === -1) T(c, '?', X, Y - 74 * k, { size: 58 * k, al: 'center', col: INK }); if (wet === -1) T(c, '?', X, Y, { size: 34 * k, al: 'center', col: INK });
  }
  B.promise = function (c, W, H, V, S) {
    const R = S.R; if (R) { hills(c, W, H - 2, 3); if (R.num) { box(c, W * .12, H * .2, W * .76, H * .5, 20, '#ffffff', { lip: 7 }); T(c, R.num, W / 2, H * .42, { size: Math.min(64, W * .16), al: 'center', col: INK }); guy(c, 'cloud', S.shown ? 'happy' : 'ok', W * .84, H - 4, H * .36); return; } const w = Math.min(W * .62, 270), h = Math.min(H - 40, 210); postcard(c, (W - w) / 2, (H - h) / 2, w, h, S.shown ? R.rain2 : R.rain, R.wet, {}); return; }
    const w = Math.min((W - 34) / 2, 240), h = (H - 34) / 2, x0 = (W - 2 * w - 12) / 2, cells = [[1, 1], [1, 0], [0, 1], [0, 0]]; cells.forEach(([r, d], i) => { postcard(c, x0 + (i % 2) * (w + 12), 10 + Math.floor(i / 2) * (h + 12), w, h, r, d, { on: S.sel === i, foot: 20 }); if ((S.said || {})[i]) T(c, S.said[i], x0 + (i % 2) * (w + 12) + w / 2, 10 + Math.floor(i / 2) * (h + 12) + h - 24, { size: 15, al: 'center', bg: S.said[i] === 'liar' ? INK : '#fff', col: S.said[i] === 'liar' ? MILK : INK }); });
    B.cardAt = (px, py) => { const i = Math.floor((px - x0) / (w + 12)) + 2 * Math.floor((py - 10) / (h + 12)); return px > x0 && px < x0 + 2 * w + 12 && i >= 0 && i < 4 ? i : -1; };
  };

  /* ---------- 0.9 one step gives the next: dominoes ---------- */
  // The row stands on the Line and is seen from the corner, like the islands. x runs along the road, y across it, z up.
  const SLAB = { h: 46, t: 7, w: 13, road: 25 }; // a domino: height, thickness, half its width; and half the width of the road
  // how far does each one lean in the end? The last one lies flat, or stands glued; everybody else leans on the next one
  function rests(n, gap, glue) {
    const { h, t } = SLAB, A = Array(n).fill(0); let b = glue ? 0 : Math.PI / 2; if (!glue) A[n - 1] = b;
    for (let i = (glue || n) - 2; i >= 0; i--) { const px = gap + t - t * Math.cos(b), pz = t * Math.sin(b), apart = a => (t + h * Math.sin(a) - px) * Math.cos(b) - (h * Math.cos(a) - pz) * Math.sin(b); let lo = 0, hi = Math.PI / 2; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (apart(m) < 0) lo = m; else hi = m; } A[i] = b = lo; }
    return A;
  }
  function domino(c, at, x, a, i, on) {
    const { h, t, w } = SLAB, P = on ? TONE.sun : TONE.white, back = BRICK[(i + 1) % 5], sn = Math.sin(a), cs = Math.cos(a), p = (u, v, y) => at(x + t + (u - t) * cs + v * sn, y, (t - u) * sn + v * cs);
    const face = (pts, col) => { c.beginPath(); pts.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](...p(...q))); c.closePath(); c.fillStyle = c.strokeStyle = col; c.lineWidth = 1; c.lineJoin = 'round'; c.fill(); c.stroke(); }, spot = (v, y, r, col) => face([...Array(14)].map((_, k) => [t, v + r * Math.sin(k * Math.PI / 7), y + r * Math.cos(k * Math.PI / 7)]), col);
    face([[0, 0, w], [t, 0, w], [t, h, w], [0, h, w]], on ? P.left : mix(P.left, P.right, .3)); face([[0, h, -w], [t, h, -w], [t, h, w], [0, h, w]], mix(P.glow, P.left, sn * .6));
    if (Math.tan(a) < 1.22) { face([[t, 0, -w], [t, h, -w], [t, h, w], [t, 0, w]], P.right); spot(h * .25, 0, 4.4, COL[i % 5]); spot(h * .76, -4.5, 1.9, INK); spot(h * .76, 4.5, 1.9, INK); face([[t, h * .5 - .7, -w + 3], [t, h * .5 + .7, -w + 3], [t, h * .5 + .7, w - 3], [t, h * .5 - .7, w - 3]], P.deep); }
    else { face([[0, 0, -w], [0, h, -w], [0, h, w], [0, 0, w]], back.top); face([[0, 3, -w + 3], [0, h - 3, -w + 3], [0, h - 3, w - 3], [0, 3, w - 3]], back.left); } // the back is coloured, and you only see it when it has fallen
  }
  B.fall = function (c, W, H, V, S) {
    const R = S.R; if (R && R.k === 'sq' || S.sq) { const n = R ? R.n : S.n, ex = R && S.shown && !R.still ? n + 1 : n, N = Math.max(R ? R.n + 1 : 6, ex), u = Math.min((H - 40) / N, (W * .62) / N, 40), x0 = W * .5 - N * u / 2, y0 = H - 18; hills(c, W, H - 2, 6); for (let k = 0; k < N; k++) for (let i = 0; i <= k; i++) for (const [a, b] of i === k ? [[k, k]] : [[k, i], [i, k]]) { const x = x0 + a * u, y = y0 - (b + 1) * u; if (k < ex) box(c, x + 1, y + 1, u - 2, u - 2, 5, COL[k % 6], { lip: Math.min(5, u * .16) }); else { rr(c, x + 3, y + 3, u - 6, u - 6, 5); c.strokeStyle = MEAN.grid; c.lineWidth = 1.6; c.stroke(); } } return; }
    const glue = R && R.k === 'row' ? R.n : 0, far = S.reach === false, gap = far ? 84 : 17, { h, t, road: rw } = SLAB, k = Math.min((W - 10) / 147, (H - 30) / 128, 3.3), X0 = 5 + 42 * k + Math.max(0, W - 10 - 147 * k) * .3, Y0 = (H - 22 - 124 * k) / 2 + 60 * k + 6;
    const at = (x, y, z = 0) => [X0 + (x - y) * Math.SQRT1_2 * k, Y0 + ((x + y) * Math.SQRT1_2 / 2 - z * .866) * k], strip = (y1, y2, z1, z2, col) => { c.beginPath(); [[-200, y1, z1], [700, y1, z1], [700, y2, z2], [-200, y2, z2]].forEach((q, i) => c[i ? 'lineTo' : 'moveTo'](...at(...q))); c.closePath(); c.fillStyle = col; c.fill(); };
    hills(c, W, H); strip(rw, rw + 7, -7, -7, 'rgba(74,63,99,.08)'); strip(rw, rw, 0, -7, SANDLIP); strip(-rw, rw, 0, 0, SAND);
    let n = 0; while (n < 30 && at(n * gap, 0)[0] < W + 30 * k && at(n * gap, 0)[1] - h * k < H) n++; for (let i = -4; i * 17 < n * gap + 40; i++) { const [a, b] = at(i * 17 + 3, rw - 9), [d, e] = at(i * 17 + 3, rw - 2); line(c, a, b, d, e, MEAN.tick, 2.6); }
    // the push runs along the row; each one falls until it leans on the next
    const q = (V.fall || 0) / .8, run = glue ? Math.min(q, glue - 1 + .25) : far ? q : q * Math.max(1, (n + 1) / 11.25), end = far ? [Math.PI / 2] : rests(n, gap, glue), lean = i => ((far && i) || (glue && i >= glue - 1) ? 0 : Math.max(0, Math.min(1, (run - i) * .8)) ** 1.4 * end[i]);
    const [ex, ey] = at(-30, 0); guy(c, 'emu', run ? 'happy' : 'ok', ex, ey + 2, 56 * k, { rot: run > 0 && run < 1 ? .1 : 0 });
    if (glue) { const [x, y] = at((glue - 1) * gap + t / 2 + 1, 0); c.beginPath(); c.ellipse(x, y + 1, 21 * k, 10.5 * k, 0, 0, 7); paint(c, TONE.sun.right); }
    // from back to front; one that lies on the next one is painted after it
    const order = []; for (let i = 0; i < n; i++) { const j = order.indexOf(i - 1); order.splice(i && !far && Math.tan(lean(i - 1)) >= 1.22 ? j : j + 1, 0, i); } for (const i of order) { if (lean(i) < .4) { const [x, y] = at(i * gap + t / 2, 0); shade(c, x + 3 * k, y + k, 15 * k, 7.5 * k, .2); } } for (const i of order) domino(c, at, i * gap, lean(i), i, glue === i + 1);
    if (glue) { const x = i => at(i * gap + t / 2, 0)[0]; T(c, '1', x(0), at(t / 2 + 2 * rw, 0, -7)[1] + 17, { size: 18, al: 'center', bg: '#fff' }); T(c, String(glue), x(glue - 1), at((glue - 1) * gap + t / 2, 0, h)[1] - 24, { size: 18, al: 'center', bg: A.yellow }); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
/* The stage: where the story is told. Every place is an isometric island (places.js); the friends stand on its road. */
(function (G) {
  'use strict';
  const B = G.Boards, { NIGHT, TONE, hills, dot, line, guy } = B, { MID, BOX, H: HALF } = G.Places, S2 = Math.SQRT1_2;
  // what moves on an island: rain, the light of a fire and of lamps. o is the middle of the ground on the canvas, k its scale
  const drop = [...Array(26)].map((_, i) => { const r = G.Props.rnd(i + 3); return [(r() * 2 - 1) * 118, (r() * 2 - 1) * 118, r(), .5 + r() * .5]; });
  const LIVE = {
    rain(c, X, Y, k, t) { c.lineCap = 'round'; for (const [x, y, u, v] of drop) { const z = B.still ? 20 + u * 86 : 118 * (1 - ((t * v / 900 + u) % 1)), px = X + (x - y) * S2 * k, py = Y + ((x + y) * S2 / 2 - z * .866) * k; c.globalAlpha = z < 6 ? .4 : 1; c.beginPath(); c.moveTo(px, py - 7 * k); c.lineTo(px, py); c.strokeStyle = TONE.blue.top; c.lineWidth = 2.2 * k; c.stroke(); } c.globalAlpha = 1; },
    fire(c, X, Y, k, t) { glow(c, X - 18 * k, Y + 8 * k, 74 * k, .34 + (B.still ? 0 : Math.sin(t / 130) * .05 + Math.sin(t / 71) * .04)); },
    night(c, X, Y, k, t) { twinkle(c, X, Y, k, t); }, lamps(c, X, Y, k, t) { twinkle(c, X, Y, k, t); }
  };
  function glow(c, x, y, r, a) { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, `rgba(255,217,128,${a})`); g.addColorStop(1, 'rgba(255,217,128,0)'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); }
  function twinkle(c, X, Y, k, t) { if (B.still) return; [[-150, -128], [-64, -176], [38, -190], [132, -150]].forEach(([x, y], i) => { const u = Math.sin(t / 700 + i * 1.9); if (u > .2) glow(c, X + x * k, Y + y * k, 13 * k * u, .5 * u); }); }

  // S.cast: [{ who, x, mood }], S.on: index of the speaker, V.x0…: where each one stands from left to right, V.in: time since the line began
  B.stage = function (c, W, H, V, S, t = 0) {
    B.island(c, W, H, V, S, t);
  };
  // the island with its friends, as large as fits; plain leaves the empty sky out
  B.island = function (c, W, H, V, S, t = 0, plain = 0) {
    const k = Math.min(W / 372, H / (plain ? 334 : 322), 1.75), room = H - 322 * k, X = W / 2, Y = H - Math.min(26, room * .3) - (BOX[1] - MID[1] - 4) * k, place = G.Places.PLACE[S.place] ? S.place : 'open', y = Math.sin(t / 2600) * (B.still ? 0 : 1);
    hills(c, W, H); if (room > 90 && !plain) for (const [u, v, s] of [[.16, .3, .62], [.8, .5, .8]]) G.Art.put(c, 'cloud', [-40, -36, 80, 62], () => G.Props.cloud(0, 0, 0, 1, 0), W * u - 40 * s + y * 5, room * v - 30 * s, s * Math.min(1.2, k));
    const island = part => G.Art.put(c, `place-${place}-${part}`, [0, 0, ...BOX], () => G.Places.draw(place, part), X - MID[0] * k, Y - MID[1] * k, k); island('back');
    // left and right on the screen become places along the road; whoever comes in walks up the road from its end
    const n = S.cast.length, size = 172 * k * (n > 2 ? .86 : 1), span = Math.min(W * .98, 392 * k), at = a => { const u = Math.max(0, Math.min(1, a)), px = (u - .5) * span * (n > 2 ? .9 : 1), out = a < 0 ? -a : a > 1 ? a - 1 : 0; return { x: X + px + (a < 0 ? -1 : 1) * out * 40 * k, y: Y + px * .17 + (a < 0 ? -1 : 1) * out * 24 * k, a: 1 - Math.min(1, out * 4) }; };
    const list = S.cast.map((g, i) => ({ g, i, ...at(V['x' + i] == null ? g.x : V['x' + i]) })).sort((p, q) => p.y - q.y);
    for (const { g, i, x, y: yy, a } of list) {
      const on = S.on === i, u = on && !B.still ? Math.min(1, V.in == null ? 1 : V.in) : 1, hop = on ? -Math.abs(Math.sin(u * Math.PI * 2)) * 12 * k * (1 - u * .5) : 0, breathe = B.still ? 0 : Math.sin(t / 520 + i * 2.1) * 1.2, h = size * ({ any: 1.04, snail: .9, crab: .92, worm: .94 }[g.who] || 1);
      c.globalAlpha = a; G.Art.stand(c, g.who, g.mood || 'ok', x, yy + 15 * k, h + breathe, { dir: x > X + 4 ? 'l' : 'r', dy: hop, hop }); c.globalAlpha = 1;
    }
    island('front'); if (LIVE[place]) LIVE[place](c, X, Y, k, t);
    if (S.prop === 'letter') { const s = Math.min(1.35, k * 1.15), yy = Y - (n > 1 ? 168 : 150) * k + (B.still ? 0 : Math.sin(t / 620) * 4); G.Art.put(c, 'letter', [-34, -72, 72, 84], () => G.Props.letter(0, 0, 0), X + (n > 1 ? 0 : 70 * k) - 34 * s, Math.max(6, yy - 36 * s), s); }
    B.castX = i => at(V['x' + i] == null ? S.cast[i].x : V['x' + i]).x / W;
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
