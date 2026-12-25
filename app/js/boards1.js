/* boards1.js: the boards that Chapter 1 needs between the hole (1.1) and the decimals (1.22):
   proof paper, fences (sup and inf), strides (1.20a), the bed that grows and shrinks (1.21), ten parts (1.22). */
(function (G) {
  'use strict';
  const B = G.Boards, A = G.Art.C, { NIGHT, MEAN, TONE, block, shade, axis, INK, MILK, SAND, SANDLIP, lite, dark, pt, paint, rr, box, line, dot, T, comma, nice, guy, hills, road } = B;
  const minus = v => String(v).replace('-', '−'), COL = [A.yellow, A.pink, A.sky, A.orange, A.lilac, A.cream];

  /* ---------- proof paper: lines appear one by one, each with its reason ---------- */
  B.paper = function (c, W, H, V, S) {
    hills(c, W, H - 4, 6); const x = 12, y = 12, w = W - 24, h = H - 26, L = S.lines || [], small = W < 430, top = S.title ? 50 : 22, rh = Math.min(small ? 37 : 40, (h - top - 12) / Math.max(L.length, S.min || 5));
    box(c, x, y, w, h + 6, 16, '#ffffff', { lip: 6 }); if (S.title) T(c, S.title, x + 14, y + 26, { size: small ? 15 : 17, bg: S.by === 'any' ? INK : A.yellow, col: S.by === 'any' ? MILK : INK });
    L.forEach((l, i) => { const yy = y + top + (i + .5) * rh, last = i === L.length - 1, size = Math.min(small ? 17 : 21, rh * .56); if (last && L.length > 1) { rr(c, x + 7, yy - rh * .47, w - 14, rh * .94, 9); c.fillStyle = MEAN.gate; c.fill(); } T(c, l.t, x + 18, yy, { size, col: INK, w: 650 }); if (l.r) T(c, l.r, x + w - 14, yy, { size: small ? 13 : 15, al: 'right', bg: l.q ? '#fff' : TONE[['sun', 'rose', 'sky', 'orange', 'lilac', 'cream'][(l.c || 0) % 6]].glow }); });
    if (S.who) guy(c, S.who, S.mood || 'ok', W - (small ? 38 : 52), H - 6, small ? 74 : 104);
  };

  /* ---------- fences: 1.7 to 1.11 ---------- */
  // S.E: { iv: [a, b, a in?, b in?] } or { inv: 1 } for 1, 1/2, 1/3, … or { pts: [...] }; S.F: the other crowd in 1.11; V.u: the fence
  B.fence = function (c, W, H, V, S) {
    const y = H * .64, X = v => 18 + (v - S.lo) / (S.hi - S.lo) * (W - 36), u = V.u, sd = S.side || 1, gone = v => u != null && (sd > 0 ? v > u + 1e-12 : v < u - 1e-12); hills(c, W, y, 7); if (!S.pit) road(c, 0, y, W, 28);
    else { const px = X(Math.SQRT2), g = c.createLinearGradient(0, y, 0, y + 37); g.addColorStop(0, TONE.wood.left); g.addColorStop(.5, TONE.ink.left); g.addColorStop(1, TONE.ink.deep); road(c, 0, y, px, 28); road(c, px + 13, y, W - px - 13, 28); c.fillStyle = g; c.fillRect(px, y + 2, 13, 35); T(c, '√2', px + 6, y + 56, { size: 15, al: 'center', bg: '#fff' }); }
    const st = S.step || 1, dp = S.dp || 0; for (let k = Math.ceil(S.lo / st - 1e-9); k * st <= S.hi + 1e-9; k++) { const v = k * st; if (S.pit && Math.abs(X(v) - X(Math.SQRT2)) < 26) continue; line(c, X(v), y + 4, X(v), y + 19, MEAN.tick, 3.5); T(c, minus(v.toFixed(dp)), X(v), y + 55, { size: W < 420 ? 14 : 16, al: 'center' }); }
    const ends = []; const strip = ([a, b, la, lb], col, p, cut) => { const xa = Math.max(-20, X(a)), xb = Math.min(W + 20, X(b)); void p; box(c, xa, y - 11, xb - xa, 48, 7, col, { lip: 6 }); if (u != null && cut) { const g = X(u), l = sd > 0 ? Math.max(xa, g) : xa, r = sd > 0 ? xb : Math.min(xb, g); if (r - l > .5) { c.save(); rr(c, xa, y - 11, xb - xa, 44, 7); c.clip(); c.beginPath(); c.rect(l, y - 12, r - l, 48); paint(c, INK); c.restore(); } } for (const [v, on] of [[a, la], [b, lb]]) if (on != null && Math.abs(v) < 50) ends.push(() => dot(c, X(v), y + 11, 10, on ? INK : B.F, !on)); };
    if (u != null && S.push !== 0) guy(c, 'emu', S.mood || 'ok', Math.max(30, Math.min(W - 30, X(u) + sd * 48)), y + 12, Math.min(88, H * .3), { flip: sd > 0 });
    if (S.F) { strip(S.F, TONE.lilac.glow, 'plus', true); T(c, S.Fn || '_L_', Math.max(24, (Math.max(18, X(S.F[0])) + X(S.F[1])) / 2), y - 34, { size: 18, al: 'center', bg: A.lilac }); }
    if (S.E.iv) strip(S.E.iv, TONE.sky.glow, 'dots', !S.F); if (S.E.inv) { let n = 1; for (; n < 400 && X(1 / n) - X(1 / (n + 1)) > 2.2; n++); c.beginPath(); c.moveTo(X(0), y + 11); c.lineTo(X(1 / n), y + 8); c.lineTo(X(1 / n), y + 14); c.closePath(); paint(c, u != null && sd < 0 && u > 0 ? INK : A.pink); for (let k = n; k >= 1; k--) marble(c, X(1 / k), y + 11, Math.min(14, (X(1 / Math.max(1, k - 1)) - X(1 / k) || 40) * .42 + 2), k, gone(1 / k), k < 4 ? (k === 1 ? '1' : '1/' + k) : ''); } if (S.E.pts) S.E.pts.forEach((v, i) => marble(c, X(v), y + 11, 15, i, gone(v), ''));
    if (S.En) T(c, S.En, X(S.Ex != null ? S.Ex : (S.E.iv ? (Math.max(S.lo, S.E.iv[0]) + S.E.iv[1]) / 2 : .7)), y - 46, { size: 18, al: 'center', bg: '#fff', max: W - 4 });
    if (u != null) { const g = X(u), hh = Math.min(96, H * .33); box(c, g + (sd > 0 ? 1 : -14), y - hh + 22, 13, hh + 12, 5, TONE.wood.left, { lip: 6 }); T(c, S.ul || nice(+u.toFixed(4)), g, y - hh + 2, { size: 18, al: 'center', bg: A.yellow, max: W - 4 }); } ends.forEach(f => f());
    B.uAt = px => S.lo + (px - 18) / (W - 36) * (S.hi - S.lo);
  };
  function marble(c, x, y, r, i, out, lab) { dot(c, x, y, r, out ? INK : COL[i % 5]); if (lab) T(c, lab, x, y - r - 14, { size: 15, al: 'center' }); }

  /* ---------- strides: 1.20(a) ---------- */
  B.strides = function (c, W, H, V, S) {
    const y = H * .64; hills(c, W, y, 2); road(c, 0, y, W, 28);
    if (S.line != null) { // Rudin's proof: a fence that cannot hold
      const X = v => 14 + v / 7.2 * (W - 28), al = 5.45, L = S.line; for (let k = 1; k <= (L >= 3 ? 6 : L >= 2 ? 5 : 4); k++) { c.beginPath(); c.moveTo(X(k - 1), y + 8); c.quadraticCurveTo(X(k - .5), y - 34, X(k), y + 8); c.strokeStyle = MEAN.mute; c.lineWidth = 2.4; c.setLineDash([1, 6]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]); dot(c, X(k), y + 13, 9, k >= 5 ? A.yellow : '#ffffff'); }
      const wall = (v, t, col, up) => { box(c, X(v) - 6, y - 48 - up, 12, 64 + up, 4, col, { lip: 5 }); T(c, t, X(v), y - 66 - up, { size: 17, al: 'center', bg: col, max: W - 3 }); }; wall(6.75, '_y_', A.lilac, 0); if (L >= 1) wall(al, '_α_', A.tan, 34); if (L >= 2) { line(c, X(al - 1), y - 20, X(al - 1), y + 26, INK, 4, [6, 5]); T(c, '_α_ − _x_', X(al - 1), y - 36, { size: 15, al: 'center', bg: '#fff' }); T(c, '_mx_', X(5) + 2, y + 52, { size: 17, al: 'center' }); } if (L >= 3) T(c, '(_m_ + 1)_x_', X(6), y + 52, { size: 17, al: 'center', max: W - 3 }); guy(c, 'emu', L >= 3 ? 'happy' : 'ok', X(L >= 3 ? 6 : L >= 2 ? 5 : 4), y + 6, Math.min(74, H * .25)); return; }
    const sx = S.x.num(), Yv = S.y, n = S.n, pos = sx * n, max = Math.max(Yv * 1.14, V.max || 0, 1e-9), X = v => 16 + v / max * (W - 40), w = X(sx) - X(0), at = Math.min(W + 60, X(pos)), arcs = Math.min(n, 400);
    line(c, X(0), y + 4, X(0), y + 24, MEAN.tick, 4); T(c, '0', X(0), y + 55, { size: 16, al: 'center' });
    if (w > 7) for (let k = 0; k < arcs; k++) { const a = X(k * sx); if (a > W) break; const hh = Math.min(46, w * .45 + 6); c.beginPath(); c.moveTo(a, y + 10); c.quadraticCurveTo(a + w / 2, y + 10 - 2 * hh, a + w, y + 10); c.strokeStyle = TONE.sun.right; c.lineWidth = 2.4; c.stroke(); } else { rr(c, X(0), y + 5, Math.max(4, at - X(0)), 16, 8); paint(c, A.yellow, { p: 'zig', pc: '#ffffff', pa: .6 }); }
    const f = X(Yv); line(c, f, y + 10, f, y - 74, INK, 5); c.beginPath(); c.moveTo(f, y - 76); c.lineTo(f + 34, y - 64); c.lineTo(f, y - 52); c.closePath(); paint(c, INK); T(c, '_y_ = ' + comma(Yv), f, y - 94, { size: 17, al: 'center', bg: INK, col: MILK, max: W - 4 });
    if (at < W + 40) guy(c, 'emu', S.shown ? (pos > Yv ? 'happy' : 'sad') : 'ok', at, y + 10, Math.min(86, H * .28)); T(c, S.shown ? `${comma(n)} steps reach ${nice(+pos.toFixed(6))}` : `one step is ${nice(sx)}`, W / 2, H - 20, { size: 17, al: 'center', bg: '#fff' });
  };

  /* ---------- the bed that grows and shrinks: 1.21 ---------- */
  // S.dir 1: the bed is too small, add strips h. S.dir −1: too big, shave strips k. S.r = strip / room left (1 = exactly the goal)
  B.grow = function (c, W, H, V, S) {
    if (V.grid > 0 && S.att) return B.stones(c, W, H, V, S);
    const y0 = H - 38, side = Math.min(H - 118, W * (W < 420 ? .37 : .44)), D = Math.min(46, side * .3), x0 = W * .06, d = S.dir, r = Math.max(0, Math.min(1.9, V.r == null ? S.r : V.r)), t = D * r; hills(c, W, y0 + 4, 9); road(c, 0, y0, W, 24);
    const big = d > 0 ? side + t : side + D, goal = d > 0 ? side + D : side, keep = d > 0 ? side : side + D - t; box(c, x0, y0 - big, big, big + 8, 6, TONE.wood.left, { lip: 7 });
    const L = (a, b, col, p) => { c.beginPath(); c.moveTo(x0, y0 - b); c.lineTo(x0 + b, y0 - b); c.lineTo(x0 + b, y0); c.lineTo(x0 + a, y0); c.lineTo(x0 + a, y0 - a); c.lineTo(x0, y0 - a); c.closePath(); paint(c, col); void p; }; if (d > 0 && t > .5) L(side, side + t, A.yellow, 'stripe'); if (d < 0 && t > .5) L(keep, side + D, A.lilac, 'diag');
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3.4; c.strokeRect(x0, y0 - goal, goal, goal); c.strokeStyle = INK; c.lineWidth = 2.2; c.setLineDash([7, 5]); c.strokeRect(x0, y0 - goal, goal, goal); c.setLineDash([]); guy(c, 'beet', S.mood || 'ok', x0 + side * .5, y0 - side * .14, side * .66, { noshade: 1 });
    T(c, 'dashed line: area exactly 2', x0, y0 + 15.5, { size: 14, max: W - 4 });
    const rows = S.rows || [], low = H < 270, gx = low ? W - 50 : W - Math.max(54, W * .17); rows.forEach(([a, b, on], i) => { // on a low board the name stands before the number, not over it
      const yy = low ? H * .2 + i * Math.min(40, H * .2) : H * .24 + i * Math.min(58, H * .2), z = W < 420 ? 14 : 16; T(c, a, low ? W - 92 : gx, low ? yy : yy - 13, { size: z, al: low ? 'right' : 'center', max: W - 4 }); T(c, b, gx, low ? yy : yy + 13, { size: z + (low ? 1 : z === 14 ? 1 : 2), al: 'center', bg: on ? (d > 0 ? A.yellow : A.lilac) : '#fff', max: W - 4 });
    });
  };

  /* ---------- ten parts at a time: 1.22 ---------- */
  B.digits = function (c, W, H, V, S) {
    const y = H * .52, th = Math.min(74, H * .25), X = v => 10 + (v - V.lo) / (V.hi - V.lo) * (W - 20), s = 10 ** -S.k, a = Number(S.known); hills(c, W, y, 3); T(c, S.shown ? S.now : S.known + (S.k === 1 ? '.' : '') + '?', W / 2, 34, { size: 30, al: 'center', bg: '#fff' });
    box(c, -4, y, W + 8, th + 12, 0, SAND, { lip: 10, lc: B.SANDLIP }); for (let i = 0; i < 10; i++) { const l = X(a + i * s), r = X(a + (i + 1) * s), on = S.pick === i, w = r - l; box(c, l + 1.5, y + 3 - (on ? 9 : 0), Math.max(1, w - 3), th - 2, Math.min(9, w / 4), on ? A.yellow : i % 2 ? '#ffffff' : TONE.butter.pale, { lip: Math.min(7, w / 5) }); if (w > 14) T(c, String(i), (l + r) / 2, y + th * .43 - (on ? 9 : 0), { size: Math.min(26, w * .56), al: 'center' }); }
    const f = v => v.toFixed(S.k - 1); T(c, f(a), Math.max(8, X(a)), y + th + 30, { size: 15, max: W - 4 }); T(c, f(a + 10 * s), Math.min(W - 6, X(a + 10 * s)), y + th + 30, { size: 15, al: 'right' });
    if (S.shown || S.see) { const t = X(S.t); line(c, t, y - 34, t, y + th - 6, INK, 5); dot(c, t, y + th * .5, 7, A.coral); T(c, S.name, t, y - 46, { size: 18, al: 'center', bg: INK, col: MILK, max: W - 4 }); }
    B.cellAt = px => Math.max(0, Math.min(9, Math.floor((px - 10) / (W - 20) * 10)));
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
