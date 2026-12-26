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
    if (S.shown && S.r.any && !S.all.length) { const gx = X(x) < W / 2 ? W - 46 : 46; guy(c, 'any', 'happy', gx, floor, Math.min(84, floor * .5)); L.rect(gx - 28, floor - Math.min(84, floor * .5), gx + 28, floor); }
    // the label stays close to the line if it can. The three points matter more than any line: it never lies on one of them
    for (const [q, z] of [[a, 10], [b, 10], [x, 13]]) L.rect(X(q) - z, Y(f(q)) - z, X(q) + z, Y(f(q)) + z);
    const mid = [20, 32, 46, 62].flatMap(d => [.5, .3, .7, .15, .85].flatMap(q => { const t = a + (b - a) * q, y = Y(fa + S.m * (t - a)); return [[X(t), y - d, 'center'], [X(t), y + d, 'center']]; })); L.put('the mean slope', mid, { size: 14, bg: INK, free: low ? 1 : 0 });
    gauge(c, W, H - gh + 14, S, k, low);
  };
  // the two slopes on one ruler: Any's marker below, yours above
  function gauge(c, W, y, S, k, low) {
    const m = 30, X = v => W / 2 + Math.max(-1, Math.min(1, v / S.max)) * (W / 2 - m), h = low ? 12 : 15; rr(c, m - 14, y, W - 2 * m + 28, h, h / 2); c.fillStyle = '#efe8db'; c.fill(); line(c, X(0), y - 3, X(0), y + h + 3, MEAN.mute, 2);
    const near = isFinite(k) && Math.abs(X(k) - X(S.m)) < 9; if (near) { c.beginPath(); c.arc(X(S.m), y + h / 2, h * .95, 0, 7); c.fillStyle = TONE.sun.glow; c.fill(); }
    dot(c, X(S.m), y + h / 2, h * .62, INK); if (isFinite(k)) dot(c, X(k), y + h / 2, h * .46, A.coral);
    T(c, 'down', m - 12, y + h + 13, { size: 12, w: 640, col: '#676380' }); T(c, 'flat', X(0), y + h + 13, { size: 12, al: 'center', w: 640, col: '#676380' }); T(c, 'up', W - m + 12, y + h + 13, { size: 12, al: 'right', w: 640, col: '#676380' });
  }

  /* ---------- fire: the beach from above with the campfire at 0, and beside it the walk at Crab's place ---------- */
  // S.r: { name, R, edge }, S.d and S.w: Crab's distance and direction, S.walk: |s_n|, S.is: warm, cold or edge, S.prints, V.rad: your circle, S.other: a second Crab
  const FIRE = [-42, -58, 84, 84], put = (c, name, bx, make, x, y, k) => G.Art.put(c, name, bx, make, x + bx[0] * k, y + bx[1] * k, k), WARM = { warm: TONE.orange ? TONE.orange.top : TONE.apricot.top, cold: TONE.sky.top, edge: MEAN.mute };
  B.fire = function (c, W, H, V, S) {
    const n = Math.min(H, W * .56), M = 2.85, fr = frame(-M, M, -M * H / n, M * H / n, 0, 0, n, H), { X, Y } = fr, u = X(1) - X(0), X0 = X(0), Y0 = Y(0), rad = V.rad == null ? S.rad : V.rad, all = rad > 2.5 && S.truth !== rad; S.fr = fr; hills(c, W, H);
    c.save(); c.beginPath(); c.rect(0, 0, n, H); c.clip(); c.fillStyle = '#fdf6e6'; c.fillRect(0, 0, n, H);
    // your circle, and the rings at 1 and 2 to measure with
    if (all) { c.fillStyle = 'rgba(249,190,57,.24)'; c.fillRect(0, 0, n, H); } else if (rad > 0) { c.beginPath(); c.arc(X0, Y0, rad * u, 0, 7); c.fillStyle = 'rgba(249,190,57,.24)'; c.fill(); c.strokeStyle = MEAN.gateLine; c.lineWidth = S.shown || S.r.edge ? 3 : 2.4; c.stroke(); }
    for (const q of [1, 2]) { c.beginPath(); c.arc(X0, Y0, q * u, 0, 7); c.setLineDash([3, 6]); c.strokeStyle = MEAN.mute; c.lineWidth = 1.2; c.stroke(); c.setLineDash([]); }
    line(c, 0, Y0, n, Y0, MEAN.grid, 1.6); line(c, X0, 0, X0, H, MEAN.grid, 1.6);
    for (const p of S.prints || []) { c.beginPath(); c.arc(X(p.x), Y(p.y), 4.4, 0, 7); c.fillStyle = WARM[p.is]; c.fill(); }
    for (const q of [1, 2]) T(c, String(q), X(q) + 5, Y0 + 11, { size: 12, col: '#676380' });
    const fk = Math.max(.34, Math.min(.62, u / 70)); put(c, 'campfire', FIRE, () => G.Props.fire(0, 0, 1), X0, Y0 + 4, fk);
    const h = Math.max(38, Math.min(66, u * 1.05)), crab = (x, y, is) => { const px = Math.max(16, Math.min(n - 16, X(x))), py = Y(y); dot(c, px, py, 6, A.yellow); guy(c, 'crab', is === 'warm' ? 'happy' : is === 'cold' ? 'sad' : 'ok', px, py + 2, h); };
    if (S.other) crab(S.other.x, S.other.y, 'warm'); crab(S.d * Math.cos(S.w), S.d * Math.sin(S.w), S.is); c.restore();
    // the walk: step 1 to 400 on a stretched road, how far each sum is from 0
    const l = n + 12, r = W - 14, two = !!S.other, fl = two ? H / 2 - 12 : H - 26; line(c, n, 0, n, H, MEAN.grid, 2);
    strip(c, l, 40, r - l, fl - 40, S.walk, S.is, two ? '_z_ = 1' : ''); if (two) strip(c, l, H / 2 + 18, r - l, H / 2 - 44, S.other.walk, 'warm', '_z_ = −1');
    const nm = S.r.name || '', nw = T(c, nm, 0, 0, { size: 15, dry: 1 }); T(c, nm, l - 4, 20, { size: Math.min(15, 15 * (r - l + 8) / nw) }); T(c, 'step 1', l, H - 11, { size: 11.5, w: 640, col: '#676380' }); T(c, '400', r, H - 11, { size: 11.5, w: 640, col: '#676380', al: 'right' });
  };
  function strip(c, x, y, w, h, s, is, name) {
    const fin = s.filter(v => v < 25), top = Math.max(1.5, Math.min(25, 1.2 * Math.max(...fin, .1))), off = s.some(v => v >= 25), X = n => x + Math.sqrt(n / 400) * w, Y = v => y + h - Math.min(1.2, v / top) * h, col = off ? INK : MEAN.curve;
    c.save(); c.beginPath(); c.rect(x - 8, y - 6, w + 16, h + 14); c.clip(); axis(c, x - 8, y + h, w + 16, x, x + w);
    c.beginPath(); s.forEach((v, n) => (n ? c.lineTo(X(n), Y(v)) : c.moveTo(X(n), Y(v)))); c.strokeStyle = is === 'warm' ? MEAN.curve : INK; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
    let last = -99; s.forEach((v, n) => { if (v > top * 1.15 || X(n) - last < 9) return; last = X(n); dot(c, X(n), Y(v), 4.2, is === 'warm' ? MEAN.curve : col === INK || is === 'cold' ? INK : MEAN.mute); }); c.restore();
    if (name) T(c, name, x + w, y + 8, { size: 13, al: 'right', bg: '#fff' });
  }

  /* ---------- dust: the piece you look at, six cuts deep. Each row is one cut more, and every piece is the whole road again ---------- */
  // S.y: where the number lies in this piece (an exact fraction), S.dig: the digits so far, S.from: the third you came from; V.a, V.b: the view, V.lift: the rows on their way up, V.fall: the marble in the gap
  B.dust = function (c, W, H, V, S) {
    const va = V.a || 0, vb = V.b == null ? 1 : V.b, lift = V.lift || 0, m = 22, fr = frame(va, vb, 0, 1, m, 0, W - 2 * m, H), X = fr.X, top = 62, rh = (H - top - 14) / 6.6, Y = k => top + (k + lift) * rh, y = S.y.num(), bh = Math.min(26, rh * .6); S.fr = fr; hills(c, W, H);
    // the parent and what's left of it, cut by cut
    let P = [S.from === 'l' ? [0, 3] : S.from === 'r' ? [-2, 1] : [0, 1]]; const start = S.from ? -1 : 0;
    c.save(); c.beginPath(); c.rect(0, top - 10, W, H - top + 10); c.clip();
    for (let k = start; k <= 6; k++) {
      c.globalAlpha = k < 0 ? Math.max(0, lift) : 1; for (const [a, b] of P) { const l = X(a), w = X(b) - l; if (l > W + 5 || l + w < -5) continue; if (w > 6) box(c, l, Y(k), w, bh, Math.min(6, w / 3), TONE.sand.top, { lip: Math.min(6, bh * .24), lc: TONE.sand.right }); else { c.fillStyle = TONE.sand.right; c.fillRect(l, Y(k), Math.max(1, w), bh); } }
      P = P.flatMap(([a, b]) => { const w = (b - a) / 3; return [[a, a + w], [b - w, b]]; });
    }
    c.globalAlpha = 1; const gx = (X(1 / 3) + X(2 / 3)) / 2; if (!lift && !(y > .4 && y < .6)) T(c, 'removed', gx, Y(1) + bh / 2, { size: 13, w: 640, al: 'center', col: '#676380' });
    const fall = S.fell ? V.fall || 0 : 0, px = X(y), py = Y(1) + bh / 2 + fall * (H - Y(1) + 20); line(c, px, Y(0) + bh, px, H, TONE.sun.right, 2, [5, 5]); if (S.stays) guy(c, 'mote', 'happy', px < W / 2 ? px + 34 : px - 34, Y(1) + bh, Math.min(58, rh * 1.6)); dot(c, px, py, 10, A.yellow); c.restore();
    // the number at the top, one digit for every turn
    const s = Math.min(26, (W - 120) / Math.max(7, S.dig.length + 1.6)), t = `${S.r.t} = 0.`, tw = T(c, t, 0, 0, { size: 19, dry: 1 }), x0 = Math.max(12, (W - tw - (S.dig.length + 1) * s) / 2); T(c, t, x0, 30, { size: 19 });
    S.dig.forEach((d, i) => { box(c, x0 + tw + 4 + i * s, 16, s - 4, 29, 6, d ? TONE.sky.glow : '#ffffff', { lip: 4 }); T(c, String(d), x0 + tw + 2 + (i + .5) * s, 29, { size: Math.min(18, s * .72), al: 'center' }); });
    const nx = x0 + tw + 4 + S.dig.length * s; if (S.fell) { box(c, nx, 16, s - 4, 29, 6, INK, { lip: 4 }); T(c, '1', nx + (s - 4) / 2, 29, { size: Math.min(18, s * .72), al: 'center', col: MILK }); } else if (S.stays) T(c, '…', nx, 30, { size: 19 }); else { rr(c, nx, 16, s - 4, 26, 6); c.setLineDash([3, 4]); c.strokeStyle = MEAN.mute; c.lineWidth = 1.4; c.stroke(); c.setLineDash([]); }
  };

  /* ---------- pin: a country from above, and its map lying on it ---------- */
  // everything is drawn in the coordinates of the country (y goes up), so the map is the same drawing once more, smaller and paler
  const LAND = [TONE.grass.top, TONE.sea.top, TONE.sand.left, TONE.leaf.left, TONE.coral.top, TONE.stone.left, TONE.sun.top, TONE.lilac.top];
  function land(c, u, paper) {
    const P = paper ? LAND.map(k => mix(k, '#ffffff', .42)) : LAND, shape = (pts, col) => { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); c.fillStyle = col; c.fill(); }, blob = (x, y, a, b, col) => { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fillStyle = col; c.fill(); };
    if (paper) { c.fillStyle = 'rgba(74,63,99,.26)'; c.beginPath(); c.rect(-1.02, -.75, 2.08, 1.42); c.fill(); c.fillStyle = '#ffffff'; c.beginPath(); c.rect(-1.045, -.712, 2.09, 1.424); c.fill(); }
    c.save(); c.beginPath(); c.rect(-1, -2 / 3, 2, 4 / 3); c.clip(); c.fillStyle = P[0]; c.fillRect(-1, -.67, 2, 1.34);
    c.lineCap = c.lineJoin = 'round'; c.strokeStyle = P[1]; c.lineWidth = .06; c.beginPath(); c.moveTo(-.52, .28); c.bezierCurveTo(-.2, .1, -.42, -.2, -.1, -.3); c.bezierCurveTo(.1, -.36, .12, -.5, .2, -.7); c.stroke(); blob(-.58, .33, .27, .19, P[1]); blob(-.42, .24, .17, .13, P[1]);
    c.strokeStyle = P[2]; c.lineWidth = .05; c.beginPath(); c.moveTo(-1.05, -.34); c.bezierCurveTo(-.5, -.1, .1, -.12, .42, .1); c.bezierCurveTo(.66, .26, .8, .2, 1.05, .34); c.stroke();
    for (const [x, y] of [[.12, .46], [.25, .5], [.2, .36], [.35, .42], [.06, .34], [.47, .5]]) blob(x, y, .075, .075, P[3]); shape([[.5, -.52], [.68, -.12], [.86, -.52]], P[5]); shape([[.627, -.238], [.68, -.12], [.733, -.238], [.69, -.26], [.66, -.225]], '#ffffff');
    for (const [x, y, k] of [[-.72, -.46, 4], [-.55, -.5, 6], [-.62, -.33, 7], [.74, .02, 4]]) { c.fillStyle = P[k]; c.fillRect(x - .055, y - .05, .11, .1); }
    c.restore();
  }
  B.pin = function (c, W, H, V, S) {
    const u = Math.min((W - 30) / 2.1, (H - 26) / 1.45), cx = W / 2, cy = H / 2, m = S.r.m, a = m.t * Math.PI / 180, w = V.px == null ? S.at : [V.px, V.py], fr = frame(-1, 1, -2 / 3, 2 / 3, cx - u, cy - u * 2 / 3, 2 * u, u * 4 / 3), { X, Y } = fr; S.fr = fr;
    G.Art.behind(c, ['pin', W, H, m.s, m.t, m.dx, m.dy, !!S.nest], c => {
    hills(c, W, H);
    box(c, cx - u - 5, cy - u * 2 / 3 - 5, 2 * u + 10, u * 4 / 3 + 16, 10, TONE.grass.top, { lip: 8 }); c.save(); c.beginPath(); c.rect(0, 0, W, H); c.clip(); c.translate(cx, cy); c.scale(u, -u); land(c, u);
    // the map, and once you've found the place, the map on the map, and so on
    for (let k = 0, z = 1; k < (S.nest ? 12 : 1) && z * u > 6; k++) { c.transform(m.s * Math.cos(a), m.s * Math.sin(a), -m.s * Math.sin(a), m.s * Math.cos(a), m.dx, m.dy); z *= m.s; if (m.s >= 1) c.globalAlpha = .86; land(c, u, true); if (m.s >= 1) break; }
    c.restore(); });
    const T0 = S.trail, end = w; T0.forEach((p, i) => { const q = i < T0.length - 1 ? T0[i + 1] : end; line(c, X(p[0]), Y(p[1]), X(q[0]), Y(q[1]), INK, 3); }); T0.forEach((p, i) => { dot(c, X(p[0]), Y(p[1]), 5, INK); });
    if (S.ring && S.shown) { line(c, X(w[0]), Y(w[1]), X(S.ring[0]), Y(S.ring[1]), INK, 2.4, [5, 5]); dot(c, X(S.ring[0]), Y(S.ring[1]), 9, '#ffffff', true); }
    needle(c, X(w[0]), Y(w[1]));
  };
  // a pin: the tip is the place
  function needle(c, x, y) { c.fillStyle = 'rgba(74,63,99,.28)'; c.beginPath(); c.ellipse(x + 5, y + 1, 7, 2.6, -.2, 0, 7); c.fill(); line(c, x, y, x + 5, y - 22, INK, 2.6); dot(c, x + 6, y - 27, 9.5, A.yellow); }

  /* ---------- lamps: umbrellas under the road, the light of each lamp above it, and the sum of all as one yellow line ---------- */
  // S.r: { lamps } or { hand, dim }, S.lit: the lamps that are on, S.sel: the one that's next, S.spot: where it goes wrong; V.grow: a new light on its way up
  // a lamp: dark up to l, fully on from bl to br, dark again from r on. That's what it wants to shine
  const wants = ([l, bl, br, r], x) => (x <= l || x >= r ? 0 : x < bl ? (x - l) / (bl - l) : x > br ? (r - x) / (r - br) : 1), bend = (xs, ys, x) => { if (x <= xs[0]) return ys[0]; for (let i = 1; i < xs.length; i++) if (x <= xs[i]) return ys[i - 1] + (ys[i] - ys[i - 1]) * (x - xs[i - 1]) / (xs[i] - xs[i - 1]); return ys[ys.length - 1]; };
  // who shines how much at x, in the order in which the lamps were lit. how: 'all' (what it wants) or 'left' (its part of what's left), or a rule
  function shares(R, lit, x, rule) { let left = 1; return lit.map(({ i, how }) => { const p = wants(R.lamps[i], x), v = rule ? rule(p, left, R.lamps.length) : how === 'left' ? p * left : p; left = Math.max(0, left - v); return v; }); }
  const LIGHT = B.light = { wants, shares, bend };
  const GLOW = [TONE.rose, TONE.sky, TONE.orange, TONE.lilac, TONE.mint, TONE.plum], LAMP = [-24, -112, 48, 124];
  B.lamps = function (c, W, H, V, S) {
    const D = LIGHT, low = H < 240, foot = low ? 54 : 66, fr = frame(0, 10, 0, 2.05, 14, 26, W - 28, H - foot - 26), { X, Y } = fr, y0 = Y(0), hand = S.r.hand, K = S.K || [1, 9], N = 200, grow = V.grow == null ? 1 : V.grow; S.fr = fr; hills(c, W, y0);
    const at = i => 10 * i / N, area = (lo, hi, col) => { c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(X(at(i)), Y(hi(i))); for (let i = N; i >= 0; i--) c.lineTo(X(at(i)), Y(lo(i))); c.closePath(); c.fillStyle = col; c.fill(); }, curve = (f, col, w, dash) => { c.beginPath(); for (let i = 0; i <= N; i++) c.lineTo(X(at(i)), Y(f(i))); c.strokeStyle = col; c.lineWidth = w; c.lineJoin = 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
    let sum = new Float64Array(N + 1); const list = hand ? [0, 1] : S.lit.map(o => o.i);
    if (hand) { const f = [i => D.bend(hand, S.r.dim, at(i)), i => D.bend(hand, S.me, at(i))]; f.forEach((q, k) => { c.globalAlpha = .62; area(() => 0, q, GLOW[k].glow); c.globalAlpha = 1; curve(q, GLOW[k].left, 2.2); for (let i = 0; i <= N; i++) sum[i] += q(i); }); }
    else { const P = []; for (let i = 0; i <= N; i++) P.push(D.shares(S.r, S.lit, at(i), S.rule)); S.lit.forEach((o, k) => { const z = k === S.lit.length - 1 ? grow : 1, a = sum.slice(), b = sum.map((v, i) => v + P[i][k] * z); area(i => a[i], i => b[i], GLOW[o.i % 6].glow); sum = b; }); if (S.sel >= 0 && !S.shown) curve(i => D.wants(S.r.lamps[S.sel], at(i)), GLOW[S.sel % 6].left, 2.2, [5, 4]); }
    line(c, X(K[0]), Y(1), X(K[1]), Y(1), INK, 2.4, [8, 6]);
    if (hand || S.lit.length) { curve(i => sum[i], TONE.sun.right, 6); curve(i => sum[i], A.yellow, 3.6); }
    axis(c, 0, y0, W, X(K[0]), X(K[1])); for (const q of K) T(c, String(q), X(q), y0 + 22, { size: 12.5, al: 'center', col: '#676380' });
    // umbrellas: open pieces of the road, in two rows because neighbours overlap
    const U = hand ? [[.3, hand[4]], [hand[0], 9.7]] : S.r.lamps.map(q => [q[0], q[3]]), uy = y0 + (low ? 36 : 42), h = low ? 13 : 16; U.forEach(([a, b], i) => { const l = Math.max(4, X(a)), r = Math.min(W - 4, X(b)), y = uy + (i % 2 ? 0 : h * .78) - h * .4, on = list.includes(i), sel = !hand && S.sel === i; box(c, l, y, r - l, h * .8, h * .4, on || sel || hand ? GLOW[i % 6].top : TONE.stone.glow, { lip: 3 }); if (sel) { rr(c, l, y, r - l, h * .8, h * .4); c.strokeStyle = INK; c.lineWidth = 1.6; c.stroke(); } T(c, String(i + 1), (l + r) / 2, y + h * .33, { size: h * .72, al: 'center' }); });
    // the lamps themselves stand on the road; they're dark until it's their turn
    const lk = Math.min(.42, (H - foot) / 520); U.forEach(([a, b], i) => { const on = list.includes(i) ? 1 : 0, x = hand ? X((Math.max(a, 1) + Math.min(b, 9)) / 2) + (i ? 18 : -18) : X((S.r.lamps[i][1] + S.r.lamps[i][2]) / 2); put(c, 'lamp-' + on, LAMP, () => G.Props.lamp(0, 0, 78, on), x, y0 + 6, lk); });
    T(c, '1', X(0) + 1, Y(1) - 19, { size: 14, bg: INK });
    if (hand) hand.forEach((x, i) => { const v = S.me[i]; line(c, X(x), y0, X(x), Y(v), TONE.sky.right, 1.4, [3, 4]); if (i === S.sel && !S.shown) { c.beginPath(); c.arc(X(x), Y(v), 15, 0, 7); c.fillStyle = TONE.sun.glow; c.fill(); } dot(c, X(x), Y(v), 9, A.yellow); });
    if (S.spot != null && S.shown !== false) { const v = sum[Math.round(S.spot / 10 * N)]; line(c, X(S.spot), y0, X(S.spot), 22, INK, 2, [3, 4]); dot(c, X(S.spot), Y(v), 7, INK); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
