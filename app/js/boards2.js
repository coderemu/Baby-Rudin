/* boards2.js: the five boards that you play with a finger: the speed camera (5.10), the fire (3.39), the dust (2.44),
   the map on the ground (9.23) and the lamps (10.8). The rules of their games are in duels2.js; here they're only drawn.
   Same rules as boards.js: what's measured is flat, ink is Any's, yellow is yours. Everything comes from S and V. */
(function (G) {
  'use strict';
  const B = G.Boards, A = G.Art.C, { MEAN, TONE, INK, MILK, NIGHT, axis, line, dot, T, guy, hills, nice, box, rr, mix, road, shade } = B, { labels, frame, trace } = B.fig;

  /* ---------- spot: a hill, the chord between two cameras, and your tangent ---------- */
  // S.r: { a, b, f }, S.m: slope of the chord, S.x: your spot, S.k: its slope (NaN at a corner), S.max: the steepest slope there is, S.all: every spot that works
  B.spot = function (c, W, H, V, S) {
    const { a, b, f } = S.r, low = H < 270, gh = low ? 46 : 58, fr = frame(S.on[0], S.on[1], V.y0, V.y1, 16, 16, W - 32, H - gh - 66), floor = H - gh - 36, X = fr.X, Y = fr.Y, x = V.x == null ? S.x : V.x, fa = f(a), L = labels(c, W, floor); S.fr = fr;
    hills(c, W, floor); c.save(); c.beginPath(); c.rect(0, 0, W, floor); c.clip();
    c.fillStyle = 'rgba(43,42,74,.05)'; c.fillRect(X(a), 0, X(b) - X(a), floor); for (const q of [a, b]) line(c, X(q), Y(f(q)), X(q), floor, MEAN.mute, 1.6, [5, 6]);
    trace(c, fr, f, S.on[0], S.on[1], { tone: t => (t < a || t > b ? { id: 0, col: mix(MEAN.curve, '#ffffff', .62), w: 2.6 } : { id: 1, col: MEAN.curve, w: 3.6 }), extra: [a, b] });
    line(c, X(a), Y(fa), X(b), Y(f(b)), INK, 4); for (const q of [a, b]) dot(c, X(q), Y(f(q)), 8, INK);
    // a tangent of the same length on the screen, however steep it is
    const tan = (x0, k, col, w, dash) => { const dx = X(1) - X(0), dy = (Y(1) - Y(0)) * k, z = Math.min(W * .26, 130) / Math.hypot(dx, dy), p = [X(x0) - dx * z, Y(f(x0)) - dy * z, X(x0) + dx * z, Y(f(x0)) + dy * z]; line(c, ...p, col, w, dash); L.path([[p[0], p[1]], [p[2], p[3]]], 4); };
    const k = S.slope(x); if (S.shown && S.all) for (const s of S.all) if (Math.abs(s - x) > .02 * (b - a)) { tan(s, S.m, TONE.coral.top, 4.5); dot(c, X(s), Y(f(s)), 7, A.coral); }
    if (isFinite(k)) tan(x, k, TONE.coral.left, 6.5); dot(c, X(x), Y(f(x)), 11, A.yellow); L.curve(fr, f, S.on[0], S.on[1]); L.path([[X(a), Y(fa)], [X(b), Y(f(b))]], 5); L.spot(X(x), Y(f(x)), 13); c.restore();
    axis(c, 0, floor - 1, W, 16, W - 16); for (const [q, t] of [[a, `_a_ = ${nice(a)}`], [b, `_b_ = ${nice(b)}`]]) { line(c, X(q), floor + 1, X(q), floor + 9, INK, 2); T(c, t, X(q), floor + 23, { size: 15, al: 'center', max: W - 9, min: 9 }); }
    if (S.shown && S.r.any && !S.all.length) { const gx = X(x) < W / 2 ? W - 46 : 46; guy(c, 'any', 'happy', gx, floor, Math.min(84, floor * .5)); }
    const mid = [.5, .3, .7, .15, .85].flatMap(q => { const t = a + (b - a) * q, y = Y(fa + S.m * (t - a)); return [[X(t), y - 20, 'center'], [X(t), y + 20, 'center']]; }); L.put('the average slope', mid, { size: 14, bg: INK, free: low ? 1 : 0 });
    gauge(c, W, H - gh + 14, S, k, low);
  };
  // the two slopes on one ruler: Any's marker below, yours above
  function gauge(c, W, y, S, k, low) {
    const m = 30, X = v => W / 2 + Math.max(-1, Math.min(1, v / S.max)) * (W / 2 - m), h = low ? 12 : 15; rr(c, m - 14, y, W - 2 * m + 28, h, h / 2); c.fillStyle = '#efe8db'; c.fill(); line(c, X(0), y - 3, X(0), y + h + 3, MEAN.mute, 2);
    const near = isFinite(k) && Math.abs(X(k) - X(S.m)) < 9; if (near) { c.beginPath(); c.arc(X(S.m), y + h / 2, h * .95, 0, 7); c.fillStyle = TONE.sun.glow; c.fill(); }
    dot(c, X(S.m), y + h / 2, h * .62, INK); if (isFinite(k)) dot(c, X(k), y + h / 2, h * .46, A.coral);
    T(c, 'down', m - 12, y + h + 13, { size: 12, w: 640, col: '#676380' }); T(c, 'flat', X(0), y + h + 13, { size: 12, al: 'center', w: 640, col: '#676380' }); T(c, 'up', W - m + 12, y + h + 13, { size: 12, al: 'right', w: 640, col: '#676380' });
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
