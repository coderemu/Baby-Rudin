/* iso.js: small solids in isometric view, painted without outlines. Every picture of the app is made of them.
   The light falls from the left: tops are lightest, a left side is lighter than a right one. The colours are ramps of five
   tones (design/tokens.json → hue). The projection is that of Anatomy's iso-kit (MIT, © 2026 Ryan): 45° round, 30° up.

     x runs to the lower right, y to the lower left, z up.   at(x, y, z) → a point of the picture.
     A thing that looks "l" shows its front on the left side (largest y), one that looks "r" on the right side (largest x).

   Every function returns SVG text. Put it down back to front. Gradients are collected by themselves (Iso.need). */
(function (G) {
  'use strict';
  const S = Math.SQRT1_2, V = .866, RAMP = G.Tokens.ramp;
  const at = (x, y, z = 0) => [(x - y) * S, (x + y) * S / 2 - z * V], depth = (x, y, z = 0) => (x + y) * S * V + z / 2;

  /* ---------- numbers and paths, as short as they can be ---------- */
  const n1 = v => String(Math.round(v * 10) / 10).replace(/^(-?)0\./, '$1.'), n3 = v => String(Math.round(v * 1000) / 1000).replace(/^(-?)0\./, '$1.');
  function path(pts, close = true) {
    let d = '', x = 0, y = 0, first = true;
    for (const [a, b] of pts) { const X = Math.round(a * 10), Y = Math.round(b * 10); if (!d) { d = `M${n1(X / 10)} ${n1(Y / 10)}`; x = X; y = Y; continue; } if (X === x && Y === y) continue; const p = n1((X - x) / 10), q = n1((Y - y) / 10); d += (first ? 'l' : p[0] === '-' ? '' : ' ') + p + (q[0] === '-' ? '' : ' ') + q; first = false; x = X; y = Y; }
    return d + (close ? 'z' : '');
  }

  /* ---------- colour ---------- */
  const rgb = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (a, b, t) => { if (t <= 0) return a; if (t >= 1) return b; const p = rgb(a), q = rgb(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
  const ramp = c => { const r = typeof c === 'string' ? RAMP[c] : c; if (!r) throw new Error('Iso: no colour ' + c); return r; };
  // the colour of a side whose normal is (nx, ny): the left front is lit, the right front lies in the shade
  const side = (R, nx, ny) => { const l = Math.hypot(nx, ny) || 1, k = (ny - nx) / l * .5 + .5; return mix(R.right, R.left, k); };

  /* ---------- gradients: one copy each, shared by everything that uses the same tones ---------- */
  const defs = new Map(); let live = null;
  const hash = s => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
  function define(id, markup) { if (!defs.has(id)) { defs.set(id, markup); if (live) live.insertAdjacentHTML('beforeend', markup); } return `url(#${id})`; }
  function grad(kind, attrs, stops) { const m = stops.map(([o, c, a]) => `<stop offset="${n3(o)}" stop-color="${c}"${a == null ? '' : ` stop-opacity="${n3(a)}"`}/>`).join(''), id = 'i' + hash(kind + attrs + m); return define(id, `<${kind} id="${id}"${attrs}>${m}</${kind}>`); }
  const across = stops => grad('linearGradient', '', stops), down = stops => grad('linearGradient', ' x2="0" y2="1"', stops);
  // the definitions one piece of SVG needs, to make it stand alone
  const need = svg => { const ids = new Set([...svg.matchAll(/url\(#(i[a-z0-9]+)\)/g)].map(m => m[1])); return [...ids].map(i => defs.get(i) || '').join(''); };
  const mount = el => { live = el; el.insertAdjacentHTML('beforeend', [...defs.values()].join('')); };

  /* ---------- outlines on the floor, or in the plane of a plate ---------- */
  function rect(x, y, w, d, r = 0, steps = 5) {
    r = Math.max(0, Math.min(r, w / 2, d / 2)); if (r < .3) return [[x + w, y], [x + w, y + d], [x, y + d], [x, y]]; const out = [];
    for (const [cx, cy, a0] of [[x + w - r, y + r, -90], [x + w - r, y + d - r, 0], [x + r, y + d - r, 90], [x + r, y + r, 180]]) for (let i = 0; i <= steps; i++) { const a = (a0 + 90 * i / steps) * Math.PI / 180; out.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]); }
    return out;
  }
  const oval = (cx, cy, rx, ry = rx, n = 28) => [...Array(n)].map((_, i) => [cx + rx * Math.cos(i / n * 2 * Math.PI), cy + ry * Math.sin(i / n * 2 * Math.PI)]);
  const card = (w, h, r = 0, u = -w / 2, v = 0, steps = 5) => rect(u, v, w, h, r, steps);
  // softens the corners of any outline
  function soft(pts, r = 4, n = 4) { const out = [], m = pts.length; pts.forEach(([x, y], i) => { const [ax, ay] = pts[(i + m - 1) % m], [bx, by] = pts[(i + 1) % m], la = Math.hypot(ax - x, ay - y), lb = Math.hypot(bx - x, by - y), k = Math.min(r, la * .48, lb * .48), p = [x + (ax - x) / la * k, y + (ay - y) / la * k], q = [x + (bx - x) / lb * k, y + (by - y) / lb * k]; for (let j = 0; j <= n; j++) { const t = j / n, u = 1 - t; out.push([u * u * p[0] + 2 * u * t * x + t * t * q[0], u * u * p[1] + 2 * u * t * y + t * t * q[1]]); } }); return out; }
  const bounds = r => { const xs = r.map(p => p[0]), ys = r.map(p => p[1]); return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)]; };
  const grow = (ring, by) => { const [a, b, c, d] = bounds(ring), x0 = (a + c) / 2, y0 = (b + d) / 2, kx = (c - a + 2 * by) / (c - a), ky = (d - b + 2 * by) / (d - b); return ring.map(([x, y]) => [x0 + (x - x0) * kx, y0 + (y - y0) * ky]); };
  function hull(p) { const s = [...p].sort((a, b) => a[0] - b[0] || a[1] - b[1]), c = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), half = q => { const h = []; for (const t of q) { while (h.length > 1 && c(h[h.length - 2], h[h.length - 1], t) <= 0) h.pop(); h.push(t); } h.pop(); return h; }; return [...half(s), ...half(s.reverse())]; }

  /* ---------- a prism: a convex outline on the floor, pulled up. o.b rounds the upper edge, o.top gives the lid its own colour ---------- */
  function prism(ring, z, h, colour, o = {}) {
    ring = ring.filter(([x, y], i) => { const [a, b] = ring[(i + ring.length - 1) % ring.length]; return Math.hypot(x - a, y - b) > 1e-3; }); // no edge without a length
    const R = ramp(colour), n = ring.length, b = Math.min(o.b || 0, h * .8), z1 = z + h - b, up = b ? grow(ring, -b * (o.bi || .9)) : ring; let out = '';
    const nor = ring.map(([ax, ay], i) => { const [bx, by] = ring[(i + 1) % n]; return [by - ay, ax - bx]; }), seen = nor.map(([x, y]) => x + y > 1e-6), k0 = seen.findIndex((s, i) => s && !seen[(i + n - 1) % n]), chain = [];
    for (let k = 0; k < n && seen[(k0 + k) % n]; k++) chain.push((k0 + k) % n); const idx = [...chain, (chain[chain.length - 1] + 1) % n]; // from the right end to the left one
    const band = (lo, hi, low, high, lift) => {
      const T = idx.map(i => at(high[i][0], high[i][1], hi)), B = idx.map(i => at(low[i][0], low[i][1], lo)), xs = [...T, ...B].map(p => p[0]), x0 = Math.min(...xs), w = Math.max(...xs) - x0 || 1, st = [];
      chain.forEach((i, k) => { const c = lift ? mix(side(R, ...nor[i]), R.glow, lift) : side(R, ...nor[i]), a = (B[k][0] - x0) / w, e = (B[k + 1][0] - x0) / w; if (a - e > .14) st.push([e, c], [a, c]); else if (a - e > .004) st.push([(a + e) / 2, c]); });
      st.sort((p, q) => p[0] - q[0]); const one = st.length && st.every(s => s[1] === st[0][1]), col = one ? st[0][1] : across(st); return `<path d="${path([...T, ...B.reverse()])}" fill="${col}"${lift ? ` stroke="${col}" stroke-width=".7"` : ''}/>`;
    };
    if (h > 0) out += band(z, z1, ring, ring, 0);
    if (b) { const m = o.round || 1, q = o.hi == null ? .5 : o.hi; for (let j = 1, za = z1, ra = ring; j <= m; j++) { const t = j / m * Math.PI / 2, zb = z1 + b * Math.sin(t), rb = j === m ? up : grow(ring, -b * (o.bi || .9) * (1 - Math.cos(t))); out += band(za, zb, ra, rb, m === 1 ? q : q * 1.5 * (j - .35) / m); za = zb; ra = rb; } }
    const L = o.top ? ramp(o.top) : R; return out + `<path d="${path(up.map(([x, y]) => at(x, y, z + h)))}" fill="${o.flat ? L.top : down([[0, L.glow], [1, L.top]])}"/>`;
  }
  const box = (x, y, z, w, d, h, c, o = {}) => prism(rect(x, y, w, d, o.r || 0, o.s || 5), z, h, c, o);
  const mid = (cx, cy, z, w, d, h, c, o) => box(cx - w / 2, cy - d / 2, z, w, d, h, c, o); // the same, by its middle
  const drum = (cx, cy, z, r, h, c, o = {}) => prism(oval(cx, cy, r, r, o.n || 36), z, h, c, o);

  /* ---------- a body turned on a lathe, standing up: [[z, r], …] from bottom to top ---------- */
  const ringAt = (cx, cy, z, r, n = 32) => { const [x, y] = at(cx, cy, z); return [...Array(n)].map((_, i) => { const a = i / n * 2 * Math.PI; return [x + r * Math.cos(a), y + r / 2 * Math.sin(a)]; }); };
  function turned(cx, cy, prof, colour, o = {}) {
    const R = ramp(colour); let out = '';
    for (let k = 0; k + 1 < prof.length; k++) {
      const [z0, r0] = prof[k], [z1, r1] = prof[k + 1], lift = Math.max(-1, Math.min(1, Math.atan2(r0 - r1, Math.max(.01, z1 - z0)) / (Math.PI / 2))), t = c => (lift >= 0 ? mix(c, R.glow, lift * .8) : mix(c, R.deep, -lift * .55));
      out += `<path d="${path(hull([...ringAt(cx, cy, z0, r0), ...ringAt(cx, cy, z1, r1)]))}" fill="${across([[0, t(mix(R.left, R.right, .3))], [.27, t(mix(R.left, R.top, .7))], [.6, t(mix(R.left, R.right, .55))], [1, t(R.right)]])}"/>`;
    }
    const [zt, rt] = prof[prof.length - 1], L = o.top ? ramp(o.top) : R; if (rt > .3 && !o.open) out += `<path d="${path(ringAt(cx, cy, zt, rt))}" fill="${L.top}"/>`; return out;
  }

  /* ---------- a ball; c gives it another height ---------- */
  function ball(x, y, z, r, colour, o = {}) {
    const R = ramp(colour), [cx, cy] = at(x, y, z), rv = Math.sqrt((r * .5) ** 2 + ((o.c || r) * V) ** 2) * (o.c ? 1 : 1 / Math.sqrt(.25 + V * V));
    return `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(r)}" ry="${n1(rv)}" fill="${grad('radialGradient', ' cx=".33" cy=".26" r=".76"', [[0, R.glow], [.28, R.top], [.56, R.left], [.84, R.right], [1, mix(R.right, R.deep, .5)]])}"/>`;
  }

  /* ---------- a plate that stands up: any outline in its own plane, with a thickness behind it ----------
     pts are [u, v]: u to the right as you see it, v up; dir says which way it looks. */
  const spot = (dir, [x, y, z], u, v, back = 0) => (dir === 'l' ? at(x + u, y - back, z + v) : at(x - back, y - u, z + v));
  const step5 = h => '#' + rgb(h).map(v => Math.min(255, Math.round(v / 6) * 6).toString(16).padStart(2, '0')).join('');
  function plate(dir, o0, pts, t, colour, o = {}) {
    const R = ramp(colour), holes = o.holes || [], own = dir === 'l' ? R.left : R.right, far = dir === 'l' ? R.right : R.left; let out = '';
    const rim = (ring, inside) => {
      const area = ring.reduce((a, [x, y], i) => { const [X, Y] = ring[(i + 1) % ring.length]; return a + x * Y - X * y; }, 0), s = (area > 0 ? 1 : -1) * (inside ? -1 : 1), runs = [];
      ring.forEach(([u, v], i) => {
        const [U, W] = ring[(i + 1) % ring.length], nu = (W - v) * s, nv = (u - U) * s, l = Math.hypot(nu, nv); if (l < .01) return; if (.612 * (dir === 'l' ? nu : -nu) / l + .5 * nv / l < 1e-6) return;
        const k = nv / l, col = step5(k < 0 ? mix(far, R.deep, -k * .6) : mix(far, R.top, k * k)), q = [spot(dir, o0, u, v), spot(dir, o0, U, W), spot(dir, o0, U, W, t), spot(dir, o0, u, v, t)], last = runs[runs.length - 1];
        if (last && last.col === col && last.i === i - 1) { last.a.push(q[1]); last.b.push(q[2]); last.i = i; } else runs.push({ col, i, a: [q[0], q[1]], b: [q[3], q[2]] });
      });
      return runs.map(r => `<path d="${path([...r.a, ...r.b.reverse()])}" fill="${r.col}" stroke="${r.col}" stroke-width=".4"/>`).join('');
    };
    out += holes.map(h => rim(h, true)).join('') + rim(pts, false); const e = o.b || 0, d = r => path(r.map(([u, v]) => spot(dir, o0, u, v)));
    if (e) out += `<path fill-rule="evenodd" d="${d(pts)}${holes.map(d).join('')}" fill="${mix(own, R.glow, .55)}"/>`;
    const inner = e ? [grow(pts, -e), ...holes.map(h => grow(h, e))] : [pts, ...holes], own2 = o.face ? ramp(o.face)[dir === 'l' ? 'left' : 'right'] : own;
    return out + `<path fill-rule="evenodd" d="${inner.map(d).join('')}" fill="${o.flat ? own2 : down([[0, mix(own2, R.top, .35)], [1, own2]])}"/>`;
  }
  // ordinary flat SVG in the plane of such a plate (or of the side of a box); there v counts downwards, as in any SVG
  const on = (dir, [x, y, z], svg, k = 1) => { const [e, f] = at(x, y, z), s = dir === 'l' ? .5 : -.5; return `<g transform="matrix(${n3(S * k)} ${n3(S * s * k)} 0 ${n3(V * k)} ${n1(e)} ${n1(f)})">${svg}</g>`; };
  // the same on an upright surface that is turned towards you: turn 0 is the plane above, 45 faces the viewer. Good for faces on balls
  const facing = (dir, turn = 0) => (dir === 'l' ? 90 - turn : turn) * Math.PI / 180;
  const onTurned = (dir, [x, y, z], turn, svg, k = 1) => { const [e, f] = at(x, y, z), a = facing(dir, turn), s = Math.sin(a), c = Math.cos(a); return `<g transform="matrix(${n3((s + c) * S * k)} ${n3((s - c) * S / 2 * k)} 0 ${n3(V * k)} ${n1(e)} ${n1(f)})">${svg}</g>`; };
  // the same on the floor or on a lid: to the right along x, down along y
  const lay = ([x, y, z], svg, k = 1) => { const [e, f] = at(x, y, z); return `<g transform="matrix(${n3(S * k)} ${n3(S / 2 * k)} ${n3(-S * k)} ${n3(S / 2 * k)} ${n1(e)} ${n1(f)})">${svg}</g>`; };

  /* ---------- a round bar through points in space: necks, arms, ropes, stems ---------- */
  const curve = (p, k = 1) => { let d = `M${n1(p[0][0])} ${n1(p[0][1])}`; for (let i = 0; i + 1 < p.length; i++) { const a = p[i - 1] || p[i], b = p[i], c = p[i + 1], e = p[i + 2] || c, t = k / 6; d += `C${n1(b[0] + (c[0] - a[0]) * t)} ${n1(b[1] + (c[1] - a[1]) * t)} ${n1(c[0] - (e[0] - b[0]) * t)} ${n1(c[1] - (e[1] - b[1]) * t)} ${n1(c[0])} ${n1(c[1])}`; } return d; };
  const stroke = (d, c, w, o = {}) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${n1(w)}" stroke-linecap="${o.cap || 'round'}" stroke-linejoin="round"${o.t ? ` transform="translate(${n1(o.t[0])} ${n1(o.t[1])})"` : ''}${o.dash ? ` stroke-dasharray="${o.dash}"` : ''}${o.a ? ` opacity="${o.a}"` : ''}/>`;
  function tube(pts3, r, colour, o = {}) { const R = ramp(colour), d = curve(pts3.map(p => at(...p)), o.k == null ? 1 : o.k); return stroke(d, R.right, 2 * r, o) + stroke(d, R.left, 1.44 * r, { ...o, t: [-r * .24, -r * .1] }) + (r > 1.4 ? stroke(d, R.top, .56 * r, { ...o, t: [-r * .38, -r * .22] }) : ''); }

  /* ---------- small things ---------- */
  const NIGHT = '#4a3f63';
  const shadow = (x, y, rx, ry = rx, a = .26) => { const [cx, cy] = at(x, y, 0); return `<ellipse class="sh" cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry / 2)}" fill="${grad('radialGradient', '', [[0, NIGHT, a], [.55, NIGHT, a * .8], [1, NIGHT, 0]])}"/>`; };
  const disc = ([x, y, z], r, colour) => { const [cx, cy] = at(x, y, z); return `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(r)}" ry="${n1(r / 2)}" fill="${colour}"/>`; };
  const group = (svg, x, y, k = 1) => `<g transform="translate(${n1(x)} ${n1(y)})${k === 1 ? '' : ` scale(${n3(k)})`}">${svg}</g>`;
  // letters and signs as outlines (signs.js), because a canvas and a single file know no fonts. x is the middle of the
  // word, y the line it stands on; font: ui (labels), book (italic letters of the book), and wide, slim, and (the name)
  const word = (s, x, y, size, c, o = {}) => {
    const set = G.Signs[o.font || 'ui'], k = size / 1000, gap = (o.gap || 0) / k; let w = 0, d = '';
    for (const ch of String(s)) { const g = set[ch]; if (!g) throw new Error(`No outline for "${ch}" (${o.font || 'ui'}): add it to tools/signs.py`); d += `M${Math.round(w)} 0${g[1]}`; w += g[0] + gap; }
    return `<path transform="translate(${n1(x - (w - gap) * k / 2)} ${n1(y)}) scale(${n3(k)})" d="${d}" fill="${c}"/>`;
  };
  // paints a list of [x, y, z, svg] from back to front
  const sorted = list => list.map(([x, y, z, s], i) => [depth(x, y, z), i, s]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).map(p => p[2]).join('');

  G.Iso = { S, V, at, depth, path, n1, mix, ramp, across, down, grad, define, need, mount, defs, rect, oval, card, soft, grow, hull, bounds, prism, box, mid, drum, turned, ringAt, ball, plate, spot, on, onTurned, facing, lay, tube, curve, stroke, shadow, disc, group, word, sorted };
})(typeof globalThis !== 'undefined' ? globalThis : this);
