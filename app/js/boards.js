/* boards.js: the drawing kit and the boards for the scenes from Rudin (1.1, 1.20, 2.41, 3.54, 4.19) and the gate (0.10).
   A board is exact, so it is seen from the front, not in isometric view. It uses the same colours and the same light as the
   pictures: slabs with a lip instead of outlines, marbles for points, thin lines, off-white ground. Ink belongs to Any,
   sun yellow to you. Every board is a place on the Line, the road in the story.
   Each board is a function (c, W, H, V, S, t): canvas, size, moving values, state, clock. */
(function (G) {
  'use strict';
  const { Q, cutInGap, wetPart } = G.Core, A = G.Art.C, TONE = G.Tokens.ramp;
  const TK = G.Tokens, INK = TK.cast.ink, MILK = TK.cast.milk, SAND = TK.cast.sand, SANDLIP = TK.cast['sand-lip'];
  // every board lies on the same off-white; the strong colours belong to the characters and the pieces
  const HUE = TK.ground, NIGHT = '#3b2f5e';
  // what a line or an area means: a curve, a second and a third one; the band ε around a height is Any’s, so it is ink, the gate δ around a place is yours, so it is yellow
  const MEAN = { curve: TONE.blue.left, second: TONE.coral.left, third: TONE.teal.left, fourth: TONE.lilac.right, tick: TONE.sand.deep, mute: '#a9a3b5', grid: '#ddd5c8', eps: 'rgba(43,42,74,.1)', gate: 'rgba(249,190,57,.16)', gateLine: TONE.sun.right };
  const calm = () => { try { return matchMedia('(prefers-reduced-motion: reduce)').matches || !!JSON.parse(localStorage.getItem('any-some-2') || '{}').o.calm; } catch (e) { return false; } };
  const B = { F: HUE.violet, HUE, MEAN, still: calm() };

  /* ---------- colour, and four small patterns: water, a hole, a stride, isometric paper ---------- */
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (h, w, t) => { const a = hex(h), b = hex(w); return '#' + a.map((v, i) => Math.round(v + (b[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const lite = (t = .25, h = B.F) => mix(h, '#ffffff', t), dark = (t = .22, h = B.F) => mix(h, NIGHT, t);
  const lipOf = col => (/^#f[a-f0-9]f[a-f0-9]f[a-f0-9]$/i.test(col) || col === '#fff' ? '#ddd4c5' : mix(col, NIGHT, .24)); // the lip under a slab
  const tiles = new Map();
  function tile(kind, col) {
    const k = kind + col; if (tiles.has(k)) return tiles.get(k);
    const [w, h] = { diag: [16, 16], wave: [36, 18], zig: [22, 15], iso: [56, 28] }[kind], Z = 3, cv = document.createElement('canvas'); cv.width = w * Z; cv.height = h * Z;
    const c = cv.getContext('2d'); c.scale(Z, Z); c.fillStyle = c.strokeStyle = col; c.lineCap = c.lineJoin = 'round';
    const ln = (lw, ...p) => { c.lineWidth = lw; c.beginPath(); p.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.stroke(); };
    if (kind === 'diag') { c.lineCap = 'butt'; ln(3.4, [-4, 20], [20, -4]); ln(3.4, [-12, 12], [12, -12]); ln(3.4, [4, 28], [28, 4]); }
    if (kind === 'wave') { c.lineWidth = 2.2; c.beginPath(); c.moveTo(-4, 9); for (let x = -4; x < 40; x += 9) c.quadraticCurveTo(x + 4.5, (x / 9 | 0) % 2 ? 17 : 1, x + 9, 9); c.stroke(); }
    if (kind === 'zig') ln(2.2, [-2, 11], [5.5, 4], [11, 11], [16.5, 4], [24, 11]);
    if (kind === 'iso') { c.lineWidth = 1; ln(1, [0, 14], [28, 0], [56, 14], [28, 28], [0, 14]); }
    tiles.set(k, cv); return cv;
  }
  const pats = new WeakMap();
  function pt(c, kind, col, z = 1) { let m = pats.get(c); if (!m) pats.set(c, m = new Map()); const k = kind + col + z; let p = m.get(k); if (!p) { p = c.createPattern(tile(kind, col), 'repeat'); p.setTransform(new DOMMatrix().scale(z / 3)); m.set(k, p); } return p; }
  // paint the current path: a colour, and a pattern where the pattern says something (o.p)
  function paint(c, col, o = {}) { c.fillStyle = col; c.fill(); if (o.p) { c.globalAlpha *= o.pa == null ? .2 : o.pa; c.fillStyle = pt(c, o.p, o.pc || NIGHT, o.pz); c.fill(); c.globalAlpha = o.ga || 1; } }
  function rr(c, x, y, w, h, r) { c.beginPath(); if (w <= 0 || h <= 0) return; r = Math.min(r, w / 2, h / 2); if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h); }
  // a slab seen from the front: a flat face and a lip below it
  function box(c, x, y, w, h, r, col, o = {}) { const lip = Math.min(o.lip || 0, h * .4); if (lip) { rr(c, x, y, w, h, r); c.fillStyle = o.lc || lipOf(col); c.fill(); } rr(c, x, y, w, h - lip, r); paint(c, col, o); }
  // thin lines: heavy ones were made thinner once and for all here
  const thin = w => (w > 2.4 ? 1.5 + (w - 2.4) * .34 : w);
  function line(c, x1, y1, x2, y2, col, w, dash) { c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.strokeStyle = col; c.lineWidth = thin(w); c.lineCap = dash ? 'butt' : 'round'; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); }
  // a point is a marble. With `open` it is a ring: this end does not belong to the piece
  function dot(c, x, y, r, col, open) {
    if (open) { c.beginPath(); c.arc(x, y, r - 1, 0, 7); c.fillStyle = col || B.F; c.fill(); c.strokeStyle = open === true ? INK : open; c.lineWidth = Math.min(2.4, r * .4); c.stroke(); return; }
    if (!col) return; if (r < 4 || !/^#[0-9a-f]{6}$/i.test(col)) { c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = col; c.fill(); return; }
    c.fillStyle = 'rgba(74,63,99,.18)'; c.beginPath(); c.ellipse(x, y + r * .82, r * .9, r * .36, 0, 0, 7); c.fill(); const g = c.createRadialGradient(x - r * .34, y - r * .42, r * .1, x, y, r); g.addColorStop(0, mix(col, '#ffffff', .55)); g.addColorStop(.42, col); g.addColorStop(1, mix(col, NIGHT, .28)); c.beginPath(); c.arc(x, y, r, 0, 7); c.fillStyle = g; c.fill();
  }
  // text: _x_ is maths italics, ~n~ goes below the line, ^n^ goes above it; bg makes a pill
  const SPLIT = /_([^_]+)_|~([^~]+)~|\^([^^]+)\^/g;
  const UP = '⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ', DOWN = '₀₁₂₃₄₅₆₇₈₉', FLAT = '0123456789+−n';
  // our fonts have no small ⁴ or ₀, so those are drawn as raised and lowered letters
  const flat = s => s.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁺⁻ⁿ]+/g, m => (/^[¹²³]$/.test(m) ? m : `^${[...m].map(c => FLAT[UP.indexOf(c)]).join('')}^`)).replace(/[₀₁₂₃₄₅₆₇₈₉]+/g, m => `~${[...m].map(c => FLAT[DOWN.indexOf(c)]).join('')}~`);
  function runs(s) { s = flat(s); const out = []; let at = 0, m; SPLIT.lastIndex = 0; while ((m = SPLIT.exec(s))) { if (m.index > at) out.push(['n', s.slice(at, m.index)]); out.push(m[1] !== undefined ? ['i', m[1]] : m[2] !== undefined ? ['b', m[2].replace(/_/g, '')] : ['p', m[3].replace(/_/g, '')]); at = SPLIT.lastIndex; } if (at < s.length) out.push(['n', s.slice(at)]); return out; }
  function T(c, s, x, y, o = {}) {
    const size = o.size || 16, parts = runs(String(s)), font = (k, p) => (k === 'i' || ((k === 'b' || k === 'p') && /[a-z]/i.test(p)) ? `italic 600 ${size * (k === 'i' ? 1.08 : .78)}px ${TK.font.book}` : `${o.w || 720} ${size * (k === 'n' ? 1 : .72)}px ${TK.font.ui}`);
    const ws = parts.map(([k, p]) => { c.font = font(k, p); return c.measureText(p).width; }), w = ws.reduce((a, b) => a + b, 0), pad = o.bg ? size * .55 : 0; if (o.dry) return w + 2 * pad; // only the width
    let X = o.al === 'center' ? x - w / 2 : o.al === 'right' ? x - w - pad : x + pad; if (o.max) X = Math.max((o.min || 6) + pad, Math.min(X, o.max - w - pad));
    if (o.bg) { const h = size * 1.62; const bg = o.bg === '#fff' ? '#ffffff' : o.bg; rr(c, X - pad, y - h / 2 + 2.5, w + 2 * pad, h, h / 2); c.fillStyle = bg === '#ffffff' ? '#ddd4c5' : lipOf(bg); c.fill(); rr(c, X - pad, y - h / 2, w + 2 * pad, h, h / 2); c.fillStyle = bg; c.fill(); }
    c.fillStyle = o.col || (o.bg === INK ? MILK : INK); c.textAlign = 'left'; c.textBaseline = 'alphabetic'; parts.forEach(([k, p], i) => { c.font = font(k, p); c.fillText(p, X, y + size * (k === 'b' ? .52 : k === 'p' ? 0 : .33)); X += ws[i]; }); return w + 2 * pad;
  }
  const comma = n => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  function nice(v) {
    if (v === 0) return '0'; const a = Math.abs(v), neg = v < 0 ? '−' : '';
    if (a >= 1e6 || a < 1e-6) { const e = Math.floor(Math.log10(a)); return neg + (a / 10 ** e).toFixed(1).replace(/\.0$/, '') + ' × 10' + [...String(e)].map(d => '⁰¹²³⁴⁵⁶⁷⁸⁹'['0123456789'.indexOf(d)] || '⁻').join(''); }
    return neg + (a >= 1000 ? comma(Math.round(a)) : String(+a.toPrecision(a < 1 ? 3 : 4)));
  }
  // a character standing at (x, floor), h pixels tall; looks to the right, Any to the left, o.flip turns it round
  function guy(c, who, mood, x, floor, h, o = {}) { const dir = o.dir || ((who === 'any') !== !!o.flip ? 'l' : 'r'); c.save(); if (o.rot) { c.translate(x, floor); c.rotate(o.rot); c.translate(-x, -floor); } G.Art.stand(c, who, mood, x, floor + (o.dy || 0), h, { dir, noshade: o.noshade }); c.restore(); }
  // isometric paper: the only pattern of the ground, hardly visible
  function hills(c, W, y) { c.fillStyle = pt(c, 'iso', 'rgba(74,63,99,.045)'); c.fillRect(0, 0, W, y); }
  // the Line: a long slab that lies across the board
  function road(c, x, y, w, h = 26) { const g = c.createLinearGradient(0, y + h + 9, 0, y + h + 24); g.addColorStop(0, 'rgba(74,63,99,.13)'); g.addColorStop(1, 'rgba(74,63,99,0)'); c.fillStyle = g; c.fillRect(x, y + h + 9, w, 15); c.fillStyle = SANDLIP; c.fillRect(x, y + h, w, 9); c.fillStyle = SAND; c.fillRect(x, y, w, h); c.fillStyle = 'rgba(255,255,255,.55)'; c.fillRect(x, y, w, 2); }

  // the road under a graph: a thin line all the way, the slab where the graph lives (from a to b)
  function axis(c, x, y, w, a, b) { line(c, x, y + 7, x + w, y + 7, MEAN.grid, 2.4); if (b > a) { c.fillStyle = SANDLIP; c.fillRect(a, y + 10, b - a, 5); c.fillStyle = SAND; c.fillRect(a, y, b - a, 11); } }

  /* ---------- 0.10 the gate: two towers, whoever is higher wins ---------- */
  // an isometric block: x is its middle, y its front corner on the ground, w the width you see, h its height
  function block(c, x, y, w, h, ramp, o = {}) {
    const q = w / 2, u = w / 4, f = (pts, col) => { c.beginPath(); pts.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b))); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = col; c.lineWidth = .7; c.lineJoin = 'round'; c.stroke(); };
    f([[x - q, y - u], [x, y], [x, y - h], [x - q, y - u - h]], o.left || ramp.left); f([[x + q, y - u], [x, y], [x, y - h], [x + q, y - u - h]], o.right || ramp.right);
    if (o.lid !== 0) { const g = c.createLinearGradient(0, y - h - 2 * u, 0, y - h); g.addColorStop(0, ramp.glow); g.addColorStop(1, ramp.top); f([[x, y - h], [x + q, y - u - h], [x, y - 2 * u - h], [x - q, y - u - h]], g); }
  }
  // the soft shadow under a thing: one round spot, painted once for each strength, then only stretched
  const spots = new Map(), spot = a => { let q = spots.get(a); if (!q) { q = document.createElement('canvas'); q.width = q.height = 256; const d = q.getContext('2d'); d.translate(128, 128); d.scale(128, 128); blur(d, a); if (spots.size > 30) spots.clear(); spots.set(a, q); } return q; };
  const blur = (c, a) => { const g = c.createRadialGradient(0, 0, 0, 0, 0, 1); g.addColorStop(0, `rgba(74,63,99,${a})`); g.addColorStop(.6, `rgba(74,63,99,${a * .7})`); g.addColorStop(1, 'rgba(74,63,99,0)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 1, 0, 7); c.fill(); };
  const shade = (c, x, y, rx, ry, a = .2) => { if (typeof document !== 'undefined' && c.canvas) { c.drawImage(spot(Math.round(a * 100) / 100), x - rx, y - ry, 2 * rx, 2 * ry); return; } c.save(); c.translate(x, y); c.scale(rx, ry); blur(c, a); c.restore(); };
  B.towers = function (c, W, H, V, S) {
    const cw = Math.min(150, W * .33, H * .5), u = cw / 4, base = H - 44, top = 62 + 2 * u, max = Math.max(V.max || 10, 1), g = Math.max(20, W * .07), px = v => Math.max(6, (base - top) * v / max);
    hills(c, W, H); const cols = S.order === 'late' ? ['y', 'n'] : ['n', 'y']; let hy = S.y == null ? 0 : px(S.y), hn = S.n == null ? 0 : px(V.n == null ? S.n : V.n);
    if (S.y != null && S.n != null && S.n !== S.y && Math.abs(hn - hy) < 9) hn = S.n > S.y ? hy + 9 : Math.max(5, hy - 9);
    cols.forEach((k, i) => {
      const x = W / 2 + (i ? 1 : -1) * (g / 2 + cw / 2), v = S[k], who = (k === 'n') === ((S.seat || 'some') === 'some') ? 'emu' : 'any', h = k === 'y' ? hy : hn, pair = who === 'any' ? [TONE.ink, TONE.slate] : [TONE.sun, TONE.butter];
      shade(c, x, base - u + 4, cw * .72, u * 1.5); block(c, x, base + 5, cw + 18, 7, TONE.stone);
      if (v == null) { c.beginPath(); c.moveTo(x, base - 2); c.lineTo(x + cw / 2, base - 2 - u); c.lineTo(x, base - 2 - 2 * u); c.lineTo(x - cw / 2, base - 2 - u); c.closePath(); c.fillStyle = TONE.white.left; c.fill(); c.strokeStyle = MEAN.mute; c.lineWidth = 2; c.setLineDash([7, 6]); c.stroke(); c.setLineDash([]); T(c, '?', x, base - u - 2, { size: 32, al: 'center', col: '#676380' }); return; }
      const unit = (base - top) / max, n = unit >= 13 ? Math.max(1, Math.round(h / unit)) : Math.max(1, Math.min(9, Math.round(h / 26))), bh = h / n;
      for (let j = 0; j < n; j++) block(c, x, base - 2 - j * bh, cw, bh, pair[j % 2], { lid: j === n - 1 ? 1 : 0 });
      const s = Math.min(104, cw * .84); guy(c, who, S.mood && S.mood[who === 'emu' ? 0 : 1] || 'ok', x, base - h - u + s * .12, s, { noshade: 1, dir: i ? 'l' : 'r' });
      T(c, `_${k}_ = ${comma(v)}`, x, base + 24, { size: W < 420 ? 16 : 19, al: 'center', bg: who === 'any' ? INK : '#ffffff', col: who === 'any' ? MILK : INK });
    });
    const mk = S.you || 'n', ix = cols.indexOf(mk); B.hot = { k: mk, x0: W / 2 + (ix ? g / 2 : -g / 2 - cw), cw }; B.fromY = y => Math.max(0, Math.round((base - u - y) / (base - top) * max));
  };

  /* ---------- 1.1 the hole at √2 ---------- */
  const R2 = Math.SQRT2;
  B.hole = function (c, W, H, V, S) {
    if (V.grid > 0 && S.att) return stones(c, W, H, V, S);
    const y = H * .62, X = v => W * .5 + (v - V.cx) / V.hw * W * .5, hx = X(R2), gap = Math.max(26, W * .062);
    hills(c, W, y);
    // the ground below, cut open, with a pit between the two parts of the road
    const deep = c.createLinearGradient(0, y + 37, 0, H); deep.addColorStop(0, TONE.kraft.top); deep.addColorStop(1, TONE.kraft.left); const pit = c.createLinearGradient(0, y, 0, H); pit.addColorStop(0, TONE.wood.left); pit.addColorStop(.5, TONE.ink.left); pit.addColorStop(1, TONE.ink.deep);
    c.fillStyle = pit; c.fillRect(hx - gap / 2 - 2, y + 4, gap + 4, H - y); road(c, -20, y, hx - gap / 2 + 20, 28); road(c, hx + gap / 2, y, Math.max(0, W - hx) + 20, 28);
    c.fillStyle = deep; c.fillRect(-2, y + 37, hx - gap / 2 + 2, H - y); c.fillRect(hx + gap / 2, y + 37, W, H - y); c.fillStyle = TONE.kraft.right; c.globalAlpha = .4; const seed = G.Core.rng(4); for (let i = 0; i < 16; i++) { const px = seed() * W, py = y + 74 + seed() * (H - y - 84), a = 5 + seed() * 8; if (Math.abs(px - hx) < gap / 2 + 18) continue; rr(c, px - a, py - 3, 2 * a, 6 + seed() * 3, 4); c.fill(); } c.globalAlpha = 1;
    // ruler: ticks at a sensible power of ten
    const raw = V.hw * 2 / (W < 420 ? 4.4 : 6.5), ten = 10 ** Math.floor(Math.log10(raw)), st = ten * [1, 2, 5, 10].find(k => k * ten >= raw), dp = Math.max(0, -Math.floor(Math.log10(st) + 1e-9)), sign = y + (H - y) * .72;
    for (let k = Math.ceil((V.cx - V.hw) / st); k <= (V.cx + V.hw) / st; k++) { const v = k * st, x = X(v); if (Math.abs(x - hx) < gap * .62) continue; line(c, x, y + 4, x, y + 20, MEAN.tick, 3); if (x > 24 && x < W - 24 && !(S.name !== 0 && Math.abs(x - hx) < 46 && Math.abs(sign - y - 57) < 25)) T(c, v.toFixed(dp), x, y + 57, { size: W < 420 ? 14 : 16, al: 'center' }); }
    if (S.name !== 0) T(c, '√2', hx, sign, { size: 18, al: 'center', bg: '#ffffff' });
    const at = (v, who, m, h, o) => { const x = X(v); if (x > -60 && x < W + 60) guy(c, who, m, x, y + 9, h, o); };
    if (S.p != null) { const P = V.p == null ? S.p : V.p, up = V.jump == null ? 0 : -Math.sin(Math.PI * V.jump) * 34; at(P, 'emu', S.mood || 'ok', 92, { dy: up }); T(c, '_p_', X(P), y - 104 + up, { size: 17, al: 'center', bg: MILK }); }
    if (S.q != null) { const x = X(S.q), over = S.q > R2, out = x > W - 8 || x < 8; const ex = Math.max(22, Math.min(W - 22, x)); line(c, ex, y - 4, ex, y - 60, INK, 5); c.beginPath(); c.moveTo(ex, y - 62); c.lineTo(ex + 34, y - 50); c.lineTo(ex, y - 38); c.closePath(); paint(c, over ? A.lilac : A.yellow); T(c, out ? (x < 8 ? '← _q_' : '_q_ →') : '_q_', ex + 13, y - 78, { size: 17, al: 'center', bg: '#ffffff', max: W - 4 }); }
  };

  /* ---------- 1.20 a patch on the road ---------- */
  B.patch = function (c, W, H, V, S) {
    if (V.grid > 0 && S.att) return stones(c, W, H, V, S);
    const { x, y } = S, w = y.sub(x), cuts = BigInt(S.cuts), small = W < 460, low = H < 250;
    const gp = Math.max(78, Math.min(170, W * .27)) * (.03 + .97 * (V.dive == null ? 1 : V.dive)), X = u => W * .5 + (u - .5) * gp, Lu = W * .5 / gp + .5, y0 = H * (low ? .47 : .56), y1 = 26;
    // the whole Line in small, with the lens on the patch
    const lo = x.num() >= 0 && x.num() < 2 ? 0 : Math.floor(x.num()), m0 = 22, m1 = W - 22, mx = v => m0 + (v - lo) / 2 * (m1 - m0), gx = mx(x.num()), gw = Math.max(4, mx(y.num()) - gx);
    c.beginPath(); c.moveTo(gx - 1, y1); c.lineTo(gx + gw + 1, y1); c.lineTo(W, y0 - 8); c.lineTo(0, y0 - 8); c.closePath(); c.fillStyle = TONE.lilac.pale; c.fill();
    hills(c, W, y0);
    box(c, m0 - 8, y1 - 8, m1 - m0 + 16, 18, 7, SAND, { lip: 4, lc: SANDLIP }); for (let i = 0; i <= 2; i++) { line(c, mx(lo + i), y1 - 5, mx(lo + i), y1 + 5, MEAN.tick, 3); T(c, comma(lo + i), mx(lo + i), y1 + 22, { size: 14, al: 'center', max: W - 4 }); } c.fillStyle = INK; c.fillRect(gx, y1 - 8, gw, 16);
    const z = gp / w.num() / ((m1 - m0) / 2); if (z > 1.6) T(c, '× ' + comma(+z.toPrecision(2)), W - 12, y1 + 46, { size: 14, al: 'right', bg: MILK });
    // the road and the patch
    road(c, -10, y0, W + 20, 34); c.save(); c.beginPath(); c.rect(-10, y0, W + 20, 34); c.clip(); rr(c, X(0), y0 - 12, gp, 58, 5); paint(c, INK, { p: 'diag', pc: '#ffffff', pa: .1 }); c.restore();
    // the strides
    const inv = 1 / w.num(), a = x.sub(w.mul(Q.of(Lu.toFixed(3)))), p0 = a.mul(new Q(cuts)).floor(), du = 1 / Number(cuts) * inv, u0 = new Q(p0, cuts).sub(x).div(w).num(), n = Math.ceil(2 * Lu / du) + 2;
    const pp = x.mul(new Q(cuts)).floor() + 1n, up = new Q(pp, cuts).sub(x).div(w).num(), hit = cutInGap(x, y, cuts), hop = du * gp, hh = Math.min(64, hop * .42 + 8);
    if (n > 260) { rr(c, -10, y0 + 6, W + 20, 20, 8); c.fillStyle = 'rgba(255,255,255,.85)'; c.fill(); }
    else for (let i = 0; i < n; i++) { const t = X(u0 + i * du); if (t < -hop - 20 || t > W + hop + 20) continue; if (hop > 15) { c.beginPath(); c.moveTo(t, y0 + 8); c.quadraticCurveTo(t + hop / 2, y0 + 8 - 2 * hh, t + hop, y0 + 8); c.strokeStyle = MEAN.mute; c.lineWidth = 2.4; c.setLineDash([1, 6]); c.lineCap = 'round'; c.stroke(); c.setLineDash([]); } const inP = t > X(0) + .01 && t < X(1) - .01; const r = Math.min(8, hop * .3 + 1.5); dot(c, t, y0 + 16, r, inP ? A.yellow : '#ffffff'); }
    // Emu
    const walk = V.walk == null ? 1 : V.walk, emuH = low ? 58 : small ? 76 : 92;
    if (S.show) { const from = up - du, tt = hop > 15 ? walk : 1, ux = from + du * tt, over = hit === null; guy(c, 'emu', over ? 'sad' : tt >= 1 ? 'happy' : 'ok', X(ux), y0 + 20, emuH, { dy: -Math.sin(Math.PI * Math.min(1, tt)) * hh * 1.6 }); if (!over && tt >= 1) T(c, comma(hit) + '/' + comma(cuts), X(up), y0 - emuH - 4, { size: 19, al: 'center', bg: '#ffffff', max: W - 6, min: 6 }); }
    else guy(c, 'emu', 'ok', Math.max(small ? 34 : 44, X(up - du)), y0 + 20, emuH);
    if (S.show && hit === null && new Q(1n, cuts).cmp(w) === 0) [0, 1].forEach(u => T(c, 'on the edge', X(u), y0 - 20, { size: 13, al: u ? 'left' : 'right', bg: MILK, max: W - 4 }));
    // measuring sticks: patch against stride
    const b1 = y0 + (low ? 55 : 66), b2 = b1 + (low ? 23 : 30), th = 15; box(c, X(0), b1 - th / 2, gp, th, 5, INK, { lip: 3 }); T(c, 'patch _w_ = ' + nice(w.num()), X(1) + 9, b1, { size: small ? 13 : 15, max: W - 4 });
    const f0 = S.line >= 1 && du < 1 ? 0 : u0 + Math.floor(-u0 / du + 1e-9) * du, l = Math.max(4, X(f0)), r = Math.min(W - 4, X(f0 + du)); box(c, l, b2 - th / 2, Math.max(3, r - l), th, 5, A.yellow, { lip: 3 }); const lab = 'step ' + (cuts === 1n ? '1' : cuts > 9999999n ? nice(1 / Number(cuts)) : '1/' + comma(cuts)); if (r + 118 < W) T(c, lab, r + 9, b2, { size: small ? 13 : 15 }); else T(c, lab, W / 2, b2, { size: 13, al: 'center', col: INK });
    if (S.line >= 2) { dot(c, X(up - du), y0 + 16, 11, B.F, 1); dot(c, X(up), y0 + 16, 11, A.yellow); if (S.line >= 3) T(c, 'one stride', (X(up - du) + X(up)) / 2, y0 - hh * 1.1 - 8, { size: 14, al: 'center', bg: '#fff' }); }
  };
  // 1,000 rounds at once
  function stones(c, W, H, V, S) {
    const tot = S.att.total, n = Math.min(Math.floor(V.grid * tot), S.att.ok ? tot : S.att.round), pad = 14, cols = Math.max(20, Math.round(Math.sqrt(tot * (W - 2 * pad) / (H - 2 * pad)))), rows = Math.ceil(tot / cols), s = Math.min((W - 2 * pad) / cols, (H - 2 * pad) / rows), ox = (W - s * cols) / 2, oy = (H - s * rows) / 2, pc = [A.yellow, TONE.butter.left, A.orange, A.pink];
    for (let i = 0; i < tot; i++) { const x = ox + (i % cols + .5) * s, y = oy + (Math.floor(i / cols) + .5) * s; if (i < n) { if (!S.att.ok && i === S.att.round - 1) continue; dot(c, x, y, s * .4, pc[(i * 7) % 4]); } else dot(c, x, y, Math.max(1, s * .1), dark(.3)); }
    if (!S.att.ok && n >= S.att.round) { const i = S.att.round - 1, h = Math.max(64, s * 5); guy(c, 'any', 'happy', Math.max(h / 2, Math.min(W - h / 2, ox + (i % cols + .5) * s)), Math.max(h, Math.min(H - 4, oy + (Math.floor(i / cols) + .5) * s + h / 2)), h); }
  }
  B.stones = stones;

  /* ---------- 2.41 umbrella season ---------- */
  let drops = null; const span = n => (n ? [1 / (n + 2), 1 / n] : [.5, 1.5]), BR = [TONE.sun, TONE.rose, TONE.sky, TONE.orange, TONE.lilac, TONE.mint];
  // an umbrella over a piece of the road; one that is not kept is only a trace
  function canopy(c, a, b, y, h, kept, i) {
    const w = b - a, m = (a + b) / 2, n = w > 130 ? 5 : w > 44 ? 3 : 1, P = BR[i % 6], dome = () => { c.beginPath(); c.ellipse(m, y, w / 2, h, 0, Math.PI, 2 * Math.PI); for (let k = n; k > 0; k--) { const r = a + w * k / n, l = a + w * (k - 1) / n; c.quadraticCurveTo((r + l) / 2, y - h * .2, l, y); } c.closePath(); };
    if (!kept) { dome(); c.fillStyle = P.pale; c.globalAlpha = .75; c.fill(); c.globalAlpha = 1; if (w > 14) { c.strokeStyle = P.left; c.lineWidth = 1.2; c.setLineDash([4, 4]); c.stroke(); c.setLineDash([]); } return; }
    if (w > 26) { line(c, m, y - h * .3, m, y + Math.min(26, w * .16), TONE.ink.top, w > 80 ? 4 : 2.6); }
    dome(); if (w < 14) { c.fillStyle = P.left; c.fill(); return; } const g = c.createLinearGradient(a, 0, b, 0); g.addColorStop(0, P.left); g.addColorStop(.3, P.top); g.addColorStop(1, P.right); c.fillStyle = g; c.fill();
    if (w > 44) { c.save(); dome(); c.clip(); for (let k = 0; k < n; k++) { if (k % 2) continue; const l = a + w * k / n, r = a + w * (k + 1) / n; c.beginPath(); c.moveTo(m, y - h); c.quadraticCurveTo(m + (l - m) * .95, y - h * .72, l, y + 2); c.lineTo(r, y + 2); c.quadraticCurveTo(m + (r - m) * .95, y - h * .72, m, y - h); c.closePath(); c.fillStyle = 'rgba(255,255,255,.34)'; c.fill(); } c.restore(); }
    if (w > 26) dot(c, m, y - h - 3, w > 80 ? 5 : 3, P.right);
  }
  function shelter(c, X, sx, gy, hm, S, x0, x1) {
    const far = S.K === 'unbounded', step = hm * .25, out = []; let thin = 0; const put = (a, b, tier, kept, i) => { const w = (b - a) * sx; if (w < 1.3 || b < x0 || a > x1) return; out.push({ a, b, y: gy - Math.min(30, w * .32) - tier * Math.min(step, w * .5), h: Math.min(w * .42, hm), kept, w, i }); };
    if (far) for (let n = Math.max(0, Math.floor(x0) - 1); n < x1 + 1; n++) put(n - .8, n + .8, n % 2, n < S.N, n);
    else { const top = Math.min(20000, Math.ceil(1 / Math.max(x0, 1e-5)) + 2); for (let n = Math.max(0, Math.floor(1 / Math.max(x1, 1e-9)) - 2); n <= top; n++) { const [a, b] = span(n); if ((b - a) * sx < 1.3 && n > 2) { thin = n; break; } put(a, b, (n + 2) % 3, n < S.N, n); } if (S.r) put(-S.r, S.r, 0, S.zero, 4); }
    out.sort((p, q) => q.w - p.w); for (const u of out) if (!u.kept) canopy(c, X(u.a), X(u.b), u.y, u.h, false, u.i); for (const u of out) if (u.kept) canopy(c, X(u.a), X(u.b), u.y, u.h, true, u.i);
    const keep = out.filter(u => u.kept); if (thin && S.N > thin) { const a = Math.max(x0, 1 / (S.N + 1)), b = Math.min(x1, 1 / thin); if (b > a) { c.fillStyle = A.yellow; c.fillRect(X(a), gy - 12, (b - a) * sx, 6); keep.push({ a, b, y: gy - 6, h: 5 }); } } return keep;
  }
  function ground(c, X, gy, S, l, r, wet, th) {
    const far = S.K === 'unbounded', a = X(0), b = far ? r : Math.min(r, X(1)); line(c, l, gy + th / 2, r, gy + th / 2, MEAN.grid, 3); const s = Math.max(l, a); if (b > s) { c.fillStyle = SANDLIP; c.fillRect(s, gy + th - 1, b - s, 6); c.fillStyle = SAND; c.fillRect(s, gy, b - s, th); }
    if (wet) { const p = Math.max(l, X(wet[0])), q = Math.min(r, X(wet[1])); if (q > l && p < r) { c.beginPath(); c.rect(p - (q - p < 4 ? 2 : 0), gy, Math.max(5, q - p), th); paint(c, INK, { p: 'wave', pc: TONE.sky.left, pa: .45 }); } }
    if (a > l - 5) dot(c, a, gy + th / 2, th * .62, S.K === 'half' ? B.F : wet && wet[0] <= 0 ? INK : A.yellow, S.K === 'half'); if (!far && X(1) < r) dot(c, X(1), gy + th / 2, th * .62, wet && wet[1] >= 1 ? INK : A.yellow);
  }
  B.umbrellas = function (c, W, H, V, S, now) {
    const far = S.K === 'unbounded', gy = H - 50, hm = Math.min(120, (gy - 34) / 1.75), wet = wetPart(S.K, S.N, S.r && S.zero ? S.r : null), vis = far ? Math.max(5, V.far || 5) : 1.36, sx = W / vis, ox = far ? sx * .9 : sx * .16, X = v => ox + v * sx;
    hills(c, W, gy + 4, 4); const kept = shelter(c, X, sx, gy, hm, S, -ox / sx, (W - ox) / sx);
    const top = px => { const x = (px - ox) / sx; let y = gy; for (const u of kept) if (x > u.a && x < u.b) { const m = (u.a + u.b) / 2, hw = (u.b - u.a) / 2; y = Math.min(y, u.y - u.h * Math.sqrt(1 - ((x - m) / hw) ** 2)); } return y; };
    if (!drops || drops.w !== W) { drops = Array.from({ length: Math.round(W / 6) }, () => ({ x: Math.random() * W, y: Math.random() * H, v: .45 + Math.random() * .45 })); drops.w = W; drops.t = now; } const dt = Math.min(40, now - drops.t); drops.t = now; c.strokeStyle = TONE.sky.left; c.lineWidth = 2; c.lineCap = 'round'; c.beginPath();
    for (const d of drops) { const end = top(d.x); if (B.still) { for (let y = d.y % 40; y < end - 12; y += 40) { c.moveTo(d.x, y); c.lineTo(d.x, y + 9); } continue; } d.y += d.v * dt; if (d.y >= end) { c.moveTo(d.x - 5, end - 6); c.lineTo(d.x - 2, end - 2); c.moveTo(d.x + 5, end - 6); c.lineTo(d.x + 2, end - 2); if (d.y > end + 12) { d.y = -Math.random() * 60; d.x = Math.random() * W; } } else { c.moveTo(d.x, Math.max(0, d.y - 11)); c.lineTo(d.x, d.y); } } c.stroke();
    // friends on the road, wet or dry
    const F = far ? [['orange', 1], ['crab', 3], ['jar', 6], ['parcel', 10]] : [['snail', .115], ['crab', .3], ['parcel', .62], ['orange', .9]]; for (const [f, p] of F) { const h = Math.min(58, sx * (far ? .72 : .15)); if (X(p) < W + 30) guy(c, f, wet && p >= wet[0] && p <= wet[1] ? 'sad' : 'happy', X(p), gy + 8, Math.max(26, h)); }
    ground(c, X, gy, S, 0, W, wet, 17); const ls = 16;
    if (far) { const e = Math.ceil(vis / 10); for (let i = 0; i < vis; i += e) T(c, String(i), X(i), gy + 34, { size: ls, al: 'center' }); return; } T(c, '0', X(0), gy + 34, { size: ls, al: 'center' }); T(c, '1', X(1), gy + 34, { size: ls, al: 'center' });
    if (S.half) { const w2 = 2 ** -S.half; for (let i = 1; i <= S.half; i++) { const e = X(2 ** -i); line(c, e, gy - 5, e, gy + 23, INK, 3); } rr(c, X(0) - 5, gy - 8, w2 * sx + 10, 35, 9); c.strokeStyle = INK; c.lineWidth = 2.6; c.stroke(); T(c, S.halfT || '', W / 2, 24, { size: W < 420 ? 15 : 17, al: 'center', bg: '#fff', max: W - 4 }); return; }
    const k = 1 / (S.N + 1), need = S.K === 'half' ? S.N > 8 : S.N > 6 || S.r < .1; if (!need) return;
    const Rr = Math.min(84, H * .25, W * .2), lx = Rr + 12, ly = Rr + 12; let m, hw; if (S.K === 'half') { m = k * .95; hw = k * 1.45; } else if (wet && S.zero) { m = (wet[0] + wet[1]) / 2; hw = Math.max((wet[1] - wet[0]) * .8, S.r * .4); } else if (wet) { m = k * .8; hw = k * 1.4; } else { m = S.r; hw = S.r * .45; }
    const s2 = Rr / hw, X2 = v => lx + (v - m) * s2, tx = X(m); c.beginPath(); c.moveTo(tx, gy + 4); c.lineTo(lx - Rr * .72, ly + Rr * .69); c.lineTo(lx + Rr * .72, ly + Rr * .69); c.closePath(); c.fillStyle = 'rgba(74,63,99,.07)'; c.fill(); c.beginPath(); c.arc(lx, ly + 4, Rr + 3, 0, 7); c.fillStyle = 'rgba(74,63,99,.22)'; c.fill();
    c.save(); c.beginPath(); c.arc(lx, ly, Rr, 0, 7); c.fillStyle = B.F; c.fill(); c.clip(); const g2 = ly + Rr * .3; shelter(c, X2, s2, g2, Rr * .58, S, m - hw * 1.1, m + hw * 1.1); ground(c, X2, g2, S, lx - Rr, lx + Rr, wet, 13); c.restore(); c.beginPath(); c.arc(lx, ly, Rr, 0, 7); c.strokeStyle = '#ffffff'; c.lineWidth = 5; c.stroke();
    T(c, wet ? (S.K === 'half' ? '1/' + comma(S.N + 1) + ' is wet' : 'wet') : 'dry', lx, ly + Rr * .72, { size: 15, al: 'center', bg: wet ? INK : '#fff', col: wet ? MILK : INK });
  };

  /* ---------- 3.54 the balloon ---------- */
  const BALLOON = [-62, -176, 124, 190];
  function balloon(c, x, y, s, mood) { G.Art.put(c, 'balloon-' + mood, BALLOON, () => G.Props.balloon(0, 0, mood), x - 62 * s * .66, y - 176 * s * .66, s * .66); }
  B.balloon = function (c, W, H, V, S) {
    const L = 34, R = W < 460 ? 66 : 78, lo = V.lo, hi = V.hi, Y = v => H - 24 - (v - lo) / (hi - lo) * (H - 56), m = V.mode || 0, nMan = Math.max(9, S.hand.length + 1), sp = (W - L - R) / nMan, KK = S.K || 4000, Xl = k => L + 6 + Math.log(k + 1) / Math.log(KK + 1) * (W - L - R - 6), Xm = k => L + 6 + k * sp;
    for (let v = Math.ceil(lo); v <= hi; v++) { line(c, L, Y(v), W, Y(v), v ? MEAN.grid : MEAN.mute, v ? 1.6 : 2.2, v ? [3, 7] : null); T(c, String(v).replace('-', '−'), 8, Y(v), { size: 15 }); }
    const a = S.lo, b = S.hi; if (b > a) { c.fillStyle = MEAN.eps; c.fillRect(L, Y(b), W, Y(a) - Y(b)); }
    if (S.fan) { const cs = [MEAN.curve, MEAN.gateLine, TONE.berry.left, MEAN.third]; S.fan.forEach((f, i) => { path(c, f.p, KK, Xl, Y, 1.5, cs[i % 4]); dot(c, W - R + 14, Y(f.s), 2.6, INK); }); }
    (b > a ? [a, b] : [a]).forEach((v, i) => { line(c, L, Y(v), W - R + 24, Y(v), INK, 7); T(c, (b > a ? (i ? '_β_ ' : '_α_ ') : '_S_ ') + (+v.toFixed(2)).toString().replace('-', '−'), W - 4, Y(v), { size: 17, bg: INK, col: MILK, al: 'right' }); });
    if (m < 1) { c.globalAlpha = 1 - m; let s = 0; S.hand.forEach((h, i) => { const t = s + h.v, x = Xm(i), y0 = Y(Math.max(s, t)), hh = Math.max(4, Math.abs(Y(s) - Y(t))); box(c, x, y0, sp - 3, hh, 5, h.v > 0 ? A.pink : A.sky, { lip: 4, ga: 1 - m }); if (sp > 27) T(c, h.t, x + (sp - 3) / 2, h.v > 0 ? y0 - 11 : y0 + hh + 13, { size: 13, al: 'center' }); s = t; }); c.globalAlpha = 1;
      const by = V.by == null ? s : V.by; if (m < .5) { balloon(c, Xm(S.hand.length) + 24, Y(by) + 5, H < 280 ? .62 : .78, 'ok'); T(c, by.toFixed(3).replace('-', '−'), Xm(S.hand.length) + 24, Y(by) + 28, { size: 16, al: 'center', bg: '#fff', max: W - 4 }); } }
    if (m > 0 && S.path) { c.globalAlpha = m; const e = Math.min(KK, Math.max(1, Math.round(Math.exp(Math.log(KK + 1) * (V.run == null ? 1 : V.run)) - 1))); path(c, S.path.tot, e, Xl, Y, S.fan ? 4.5 : 3.4, S.fan ? INK : MEAN.curve); const yy = Math.max(74, Math.min(H - 6, Y(S.path.tot[e]) + 5)); balloon(c, Math.min(Xl(e), W - R - 2), yy, H < 280 ? .58 : .72, S.sad ? 'sad' : 'ok'); c.globalAlpha = 1; }
    if (S.fuel) { let pl = Math.PI ** 2 / 8, mn = Math.PI ** 2 / 24; const p = S.path; for (let k = 1; k < p.odd; k += 2) pl -= 1 / k ** 2; for (let k = 2; k < p.even; k += 2) mn -= 1 / k ** 2; const bar = (y, t, v, f, col, pp) => { rr(c, L + 8, y, 136, 22, 11); c.fillStyle = '#f2ede3'; c.fill(); if (v / f > .02) { rr(c, L + 8, y, Math.max(16, 136 * v / f), 22, 11); paint(c, col); } void pp; T(c, t + ' ' + Math.max(0, v).toFixed(3), L + 18, y + 11, { size: 14, col: INK }); }; bar(10, 'positive terms left', pl, 1.2337, A.pink, 'stripe'); bar(38, 'negative terms left', mn, .4112, A.sky, 'dots'); }
    B.toV = y => lo + (H - 24 - y) / (H - 56) * (hi - lo); B.Yv = Y;
  };
  function path(c, tot, upto, X, Y, w, col) { c.beginPath(); c.moveTo(X(0), Y(0)); let last = -1, mn = 0, mx = 0; for (let k = 1; k <= upto; k++) { const x = X(k), px = Math.floor(x); if (k < 40) { c.lineTo(x, Y(tot[k])); last = px; mn = mx = tot[k]; continue; } if (px !== last) { if (last >= 0) { c.lineTo(last + .5, Y(mx)); c.lineTo(last + .5, Y(mn)); c.lineTo(last + .5, Y(tot[k - 1])); } last = px; mn = mx = tot[k]; } else { if (tot[k] < mn) mn = tot[k]; if (tot[k] > mx) mx = tot[k]; } } c.lineTo(X(upto), Y(tot[upto])); c.lineJoin = 'round'; c.strokeStyle = col; c.lineWidth = w; c.stroke(); }

  /* ---------- 4.19 the cliff ---------- */
  B.cliff = function (c, W, H, V, S) {
    if (V.grid > 0 && S.att) return stones(c, W, H, V, S);
    const { e, x, d } = S.pos, f = 1 / x, gy = H - 40, X = v => W / 2 + (v - V.cx) / V.hx * W / 2, Y = v => gy / 2 - (v - V.cy) / V.hy * gy / 2, lo = S.compact ? S.a : 0, iX = p => V.cx + (p - W / 2) / (W / 2) * V.hx;
    c.save(); c.beginPath(); c.rect(0, 0, W, gy); c.clip();
    // the hill under the curve
    c.beginPath(); let first = true; const L0 = Math.max(lo, 1e-9); for (let p = 0; p <= W; p += 2) { const t = iX(p); if (t < L0 || t > 1) continue; const yy = Math.max(-60, Y(1 / t)); if (first) { c.moveTo(p, gy); first = false; } c.lineTo(p, yy); } c.lineTo(Math.min(W, X(1)), gy); c.closePath(); c.fillStyle = TONE.blue.pale; c.fill();
    if (S.showE) { const y1 = Y(f + e), y2 = Y(f - e); c.beginPath(); c.rect(0, y1, W, y2 - y1); c.fillStyle = MEAN.eps; c.fill(); }
    const l = X(Math.max(x - d, lo)), r = X(Math.min(x + d, 1)); if (d) { c.beginPath(); c.rect(l, 0, r - l, gy); c.fillStyle = MEAN.gate; c.fill(); }
    if (S.showE) { line(c, -5, Y(f + e), W + 5, Y(f + e), INK, 2); line(c, -5, Y(f - e), W + 5, Y(f - e), INK, 2); } if (d) for (const g of [l, r]) line(c, g, -5, g, gy + 5, MEAN.gateLine, 2.4);
    let cur = null, pr = null; const flush = () => { if (cur) { c.lineCap = 'round'; c.strokeStyle = cur.col; c.lineWidth = cur.w; c.stroke(); } cur = null; }, pts = []; for (let p = 0; p <= W; p += 1.5) pts.push(iX(p)); if (d) for (const s of [-1, 1]) pts.push(x + s * d); for (const t of [f + e, f - e]) if (t > 0) pts.push(1 / t); pts.sort((p, q) => p - q);
    for (const t of pts) { if (t <= L0 - 1e-12 || t > 1) { pr = null; flush(); continue; } const v = 1 / t; if (pr) { const mid = (pr.t + t) / 2, inW = d && Math.abs(mid - x) < d, ok = Math.abs(1 / mid - f) < e, k = !inW ? 'o' : ok ? 'w' : 'k'; if (!cur || cur.k !== k) { flush(); cur = { k, col: k === 'k' ? INK : MEAN.curve, w: k === 'o' ? 2.6 : k === 'w' ? 4.6 : 7.5 }; c.beginPath(); c.moveTo(X(pr.t), Math.max(-40, Y(pr.v))); } c.lineTo(X(t), Math.max(-40, Y(v))); } pr = { t, v }; } flush();
    if (S.showX) guy(c, 'emu', S.t != null ? 'sad' : 'ok', X(x), Y(f) + 5, H < 280 ? 62 : 78);
    if (S.t != null) { const sd = S.t < x ? -1 : 1, px = X(S.t), py = Math.max(10, Math.min(gy - 6, Y(1 / S.t))), ax = Math.max(34, Math.min(W - 34, px + sd * 46)), yy = Math.max(74, Math.min(gy - 2, py + 34)); dot(c, px, py, 9, A.yellow); guy(c, 'any', 'happy', ax, yy, 72); T(c, '_t_ = ' + nice(S.t), ax, yy + 16 > gy - 12 ? yy - 84 : yy + 16, { size: 15, al: 'center', bg: INK, col: MILK, max: W - 6 }); }
    c.restore();
    axis(c, 0, gy, W, Math.max(0, X(lo)), Math.min(W, X(1)));
    if (X(lo) > -9) dot(c, X(lo), gy + 7, 8, S.compact ? INK : B.F, !S.compact); if (X(1) < W + 9) dot(c, X(1), gy + 7, 8, INK);
    if (X(lo) > 4 && X(lo) < W - 30 && (!S.showX || Math.abs(X(lo) - X(x)) > 60)) T(c, S.compact ? '_a_ = 0.1' : '0', X(lo), gy + 28, { size: 15, al: 'center', max: W }); if (X(1) < W - 4) T(c, '1', X(1), gy + 28, { size: 15, al: 'center', max: W - 2 }); if (S.showX) T(c, '_x_ = ' + nice(x), X(x), gy + 28, { size: 15, al: 'center', max: W - 2 });
    if (S.cover) { const phi = p => .5 * e * p * p / (1 + .5 * e * p), U = []; let L = S.a; while (L < 1 && U.length < 60) { let p = L; for (let k = 0; k < 40; k++) p = L + phi(p) * .47; U.push([p, phi(p) / 2]); L = p + phi(p) * .47; } if (S.cover === 1) for (let p = S.a; p < 1; p *= 1.11) canopy(c, X(p - phi(p) / 2), X(p + phi(p) / 2), gy - 2, Math.max(3, phi(p) / 2 * W / V.hx * .42), false, 0); else U.forEach(([p, r], i) => canopy(c, X(p - r), X(p + r), gy - 2, Math.max(3, r * W / 2 / V.hx * .85), true, i)); if (S.cover === 3) { const px = X(U[0][0]); line(c, px, gy - 14, px, gy - 64, INK, 4); T(c, 'the narrowest one', px, gy - 78, { size: 15, bg: '#fff', max: W - 6 }); } }
    if (S.showE) T(c, '_ε_ = ' + nice(e), W - 8, Y(f + e) - 18 < 16 ? Y(f - e) + 18 : Y(f + e) - 18, { size: 15, al: 'right', bg: INK, col: MILK }); if (d) { T(c, '_δ_ = ' + nice(d), Math.min(r, W) + 8, 20, { size: 15, bg: '#fff', max: W - 6 }); if (S.grab) for (const g of r - l < 38 ? [(Math.max(0, l) + Math.min(W, r)) / 2] : [Math.max(16, l), Math.min(W - 16, r)]) { box(c, g - 16, gy - 42, 32, 33, 10, A.yellow, { lip: 4 }); T(c, '↔', g, gy - 28, { size: 15, al: 'center', col: INK }); } }
    B.dAt = px => Math.abs(iX(px) - x);
  };

  Object.assign(B, { NIGHT, block, shade, axis, TONE, thin, flat, canopy, INK, MILK, SAND, SANDLIP, mix, lite, dark, pt, paint, rr, box, line, dot, T, comma, nice, guy, hills, road });
  G.Boards = B;
})(typeof globalThis !== 'undefined' ? globalThis : this);
