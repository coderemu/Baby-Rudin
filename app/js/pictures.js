/* pictures.js: what the pages show, built from props.js and places.js. One island per chapter for the map, the view of a
   place with its friends for the front page, a few things for the tiles, the name as a block, and one flat sign per chapter. */
(function (G) {
  'use strict';
  const I = G.Iso, P = G.Props, L = G.Places, A = G.Art, { ramp: R, at, n1, path, stroke: S } = I, { floor, pool, text, sh, fill } = P, own = (x, y, svg) => [x, y, 0, svg], put = (f, x, y, ...a) => [x, y, 0, P[f](x, y, ...a)];

  // a friend on an island; k 1 is the size of cast.js
  const stand = (who, mood, dir, x, y, k = .5) => { const [X, Y] = at(x, y); return own(x, y, I.shadow(x, y, 60 * k, 60 * k, .24) + `<g transform="translate(${n1(X - 100 * k)} ${n1(Y - 196 * k)}) scale(${k})">${G.Cast.draw(who, mood, dir)}</g>`); };

  /* ---------- the twelve islands of the map ----------
     On the map they stand left and right in turn. The road comes in from the island before and goes out to the next one:
     even ones from the upper right to the lower right, odd ones from the upper left to the lower left. */
  const H = 96, W = 19, BOX = [0, 0, 300, 268], MID = [150, 160];
  function ground(n, o = {}) {
    const top = o.top || 'grass', soil = o.soil || 'kraft', road = o.road || 'sand', q = R(road), plan = I.rect(-H, -H, 2 * H, 2 * H, 20, 7), rnd = P.rnd(n + 40), even = n % 2 === 0; let s = I.shadow(8, 8, 142, 146, .2) + I.prism(I.grow(plan, -2), -24, 13, soil) + I.prism(plan, -11, 11, top, { b: 2.500, flat: 1 });
    for (const d of ['l', 'r']) for (let i = 0; i < 4; i++) { const u = -76 + rnd() * 152, v = -20 + rnd() * 6, a = 2.500 + rnd() * 2; s += I.on(d, d === 'l' ? [u, H - 2, v] : [H - 2, u, v], `<rect x="${n1(-a)}" y="-2" width="${n1(2 * a)}" height="3.600" rx="1.800" fill="${R(soil).deep}" opacity=".32"/>`); }
    if (o.under) s += o.under; const strip = (x0, y0, x1, y1, c) => floor([[x1, y0], [x1, y1], [x0, y1], [x0, y0]], c), e = 2.500;
    if (road) { // the first island has no way in, the last one no way out
      const a = even ? [-W, n ? -H : -W, W, W] : [-H, -W, W, W], b = even ? [-W, -W, H, W] : [-W, -W, W, n === 11 ? W : H]; for (const [k, c] of [[0, q.left], [e, q.top]]) for (const [x0, y0, x1, y1] of [a, b]) s += strip(x0 + (x0 === -H ? 0 : k), y0 + (y0 === -H ? 0 : k), x1 - (x1 === H ? 0 : k), y1 - (y1 === H ? 0 : k), c);
      if (even) s += I.on('r', [H, 0, 0], `<rect x="${-W}" y="0" width="${2 * W}" height="4.500" fill="${q.right}"/>`); else if (n !== 11) s += I.on('l', [0, H, 0], `<rect x="${-W}" y="0" width="${2 * W}" height="4.500" fill="${q.left}"/>`);
      for (let i = 1; i < 5; i++) { const t = 12 + i * 17; s += (even ? floor([[t + 1, W - 9], [t + 1, W - e - 1], [t - 1, W - e - 1], [t - 1, W - 9]], q.deep) : n === 11 ? '' : floor([[W - e - 1, t - 1], [W - e - 1, t + 1], [W - 9, t + 1], [W - 9, t - 1]], q.deep)).replace('/>', ' opacity=".5"/>'); }
    }
    return s;
  }
  const NIGHT = { top: 'dusk', soil: 'slate', road: 'haze' }, inside = svg => `<g clip-path="${P.clip(I.rect(-H, -H, 2 * H, 2 * H, 20, 7).map(([x, y]) => at(x, y, 0)))}">${svg}</g>`;
  // a balance: the beam leans by t, both pans are drawn
  function balance(x, y, t = 6) { const z = 74, a = [x - 34, y + 0, z + t], b = [x + 34, y, z - t], pan = ([px, py, pz], load) => S(path([at(px, py, pz), at(px - 14, py, pz - 34)], false), R('slate').left, 1.200) + S(path([at(px, py, pz), at(px + 14, py, pz - 34)], false), R('slate').left, 1.200) + I.turned(px, py, [[pz - 38, 9], [pz - 34, 17]], 'sun', { open: 1 }) + pool(px, py, 17, 17, R('sun').deep, pz - 34) + load(px, py, pz - 34); return sh(x, y, 30, .2) + I.drum(x, y, 0, 20, 5, 'wood', { b: 1.500 }) + I.turned(x, y, [[5, 7], [9, 4], [z, 2.600]], 'slate') + I.ball(x, y, z + 3, 5, 'sun') + I.tube([a, [x, y, z], b], 2.200, 'slate', { k: 0 }) + pan(a, (px, py, pz) => I.turned(px, py, [[pz, 13], [pz + 7, 8], [pz + 11, 1]], 'sand')) + pan(b, (px, py, pz) => I.drum(px, py, pz, 8, 11, 'ink', { b: 1.500 })); }
  const CH = [
    // 0: a letter after seven years
    () => ground(0) + I.sorted([put('house', -56, -28, 50, 44, 34, 'cream', 'coral'), put('tree', -66, -84, .72), put('bush', -78, 40, .7), put('flower', -38, 40, 'rose', .9), put('flower', -56, 60, 'sun', .9), put('tuft', 40, -50), own(48, -58, P.sh(48, -58, 10, .2) + I.drum(48, -58, 0, 1.800, 26, 'wood') + I.plate('l', [48, -52, 26], I.soft([[-11, 0], [11, 0], [11, 9], [7, 14], [-7, 14], [-11, 9]], 3), 18, 'blue', { b: 1 })), put('bush', 76, 60, .7), own(-4, 58, P.letter(-4, 58, 10, .62))]),
    // 1: the hole at √2
    () => ground(1) + P.pit(-46, 0, 26, 2 * W, 48) + I.sorted([own(-46, -34, P.sh(-46, -34, 10, .2) + I.drum(-46, -34, 0, 2, 34, 'wood') + I.plate('l', [-46, -31, 26], I.card(38, 19, 4), 3, 'sun', { b: .8 }) + I.on('l', [-46, -30.700, 26], text('√2', 0, -5, 14, R('ink').left))), put('cone', -70, -24, .72), put('cone', -22, -24, .72), put('cone', -68, 27, .72), put('tree', 34, -70, .85), put('pine', 74, -72, .8), put('pine', 78, -30, .68), put('bush', 60, 34, .8), put('rock', -72, 66, .8), put('flower', -40, 74, 'rose', .9), put('tuft', 70, 70)]),
    // 2: umbrella season
    () => ground(2, { top: 'wet', soil: 'slate', road: 'stone', under: P.puddle(56, 56, 15) + P.puddle(-48, 62, 18) }) + I.sorted([own(-62, -46, P.parasol(-62, -46, .95, ['coral', 'white'], 48, 27)), own(-50, 22, P.parasol(-50, 22, .85, ['sun', 'white'], 40, 27)), own(58, -56, P.parasol(58, -56, .8, ['lilac', 'white'], 44, 25)), put('bush', -78, 74, .6, 'teal')]) + [...Array(12)].map((_, i) => { const r = P.rnd(i + 11); return P.drop((r() * 2 - 1) * 84, (r() * 2 - 1) * 84, 40 + r() * 66, .62); }).join('') + P.cloud(-52, -60, 98, .72, 0) + P.cloud(40, -66, 96, .6, 0),
    // 3: half, a quarter, an eighth …
    () => ground(3) + I.sorted([...[[60, -68, 32, 48], [60, -35, 24, 36], [60, -10, 17, 26], [60, 9, 12, 18], [60, 24, 8, 12]].map(([x, y, w, h], i) => own(x, y, P.sh(x, y, w * .7, .18) + I.mid(x, y, 0, w, w, h, ['coral', 'sun', 'teal', 'blue', 'lilac'][i], { r: 2, b: 1 }))), stand('snail', 'happy', 'l', 56, 66, .42), put('tree', -66, -70, .8), put('pine', -10, -78, .7), put('flower', -64, 40, 'sun', .9), put('bush', -70, 74, .7), put('tuft', 40, 74)]),
    // 4: hills without cliffs
    () => ground(4) + I.sorted([put('hill', -52, -20, 36, 5, 11), put('hill', -66, 56, 22, 3, 8), put('pine', -78, -78, .85), put('tree', -34, -80, .7), put('pine', 74, -72, .8), put('bush', 50, -52, .8), put('flower', 46, 52, 'rose', .9), put('flower', 70, 68, 'sun', .9), put('rock', -20, 76, .7)]) + I.group(L.flag(0, 0, 30, 'coral', '')[3], ...at(-58, -26, 55)),
    // 5: a set square on a slope
    () => ground(5) + I.sorted([own(58, -46, P.sh(56, -46, 40, .2) + I.plate('l', [60, -24, 0], [[-40, 0], [36, 0], [36, 46]], 40, 'orange', { b: 1.200 }) + I.on('l', [60, -23.700, 0], S('M-22 -4.500V-11M-10 -4.500V-9M2 -4.500V-11M14 -4.500V-9M26 -4.500V-11', R('orange').deep, 1.600)) + I.ball(86, -44, 51, 8, 'sky')), stand('camera', 'ok', 'l', 62, 42, .4), put('tree', -66, -72, .8), put('bush', -66, 44, .8), put('flower', -44, 70, 'sun', .9), put('rock', -76, 74, .7)]),
    // 6: slabs under a hill
    () => ground(6, { top: 'sand', soil: 'kraft', road: 'stone' }) + I.sorted([...[22, 40, 58, 66, 58, 40, 24].map((h, i) => { const y = -70 + i * 21; return own(-56, y, (i ? '' : P.sh(-50, -8, 74, .16)) + I.mid(-56, y, 0, 26, 20, h, i % 2 ? 'butter' : 'sun', { b: 0 })); }), put('slabs', 62, -58, 4, 34), put('cone', 40, -40, .7), put('rock', 60, 60, .9)]) + S(I.curve([[-84, 12], [-70, 32], [-49, 52], [-28, 62], [-7, 52], [14, 34], [34, 14]].map(([y, z]) => at(-42, y + 7, z + 7))), R('coral').left, 3),
    // 7: one road, night after night
    () => ground(7, NIGHT) + I.sorted([put('lamp', 34, -64, 62), put('lamp', -62, -48, 54), put('pine', 78, -78, .9, 'teal'), ...[[22, 'lilac', 3], [38, 'rose', 6], [54, 'orange', 10], [70, 'sun', 15]].map(([x, c, a]) => own(x + 26, -34 + 0, I.tube([...Array(15)].map((_, i) => [x + 8, -52 + i * 9, 5 + a + a * Math.sin(i * .9)]), 2.600, c))), stand('worm', 'happy', 'r', -58, 56, .42), put('rock', -76, 84, .6, 'slate'), put('tuft', 40, 84, 'teal')]) + P.moon(66, -92, 104, 11) + P.star(-60, -30, 110, .8, 'sun') + P.star(-10, -84, 104, .7, 'butter'),
    // 8: pipes that hum, one wave each
    () => ground(8) + I.sorted([own(-54, -34, P.sh(-54, -20, 52, .18) + I.box(-74, -82, 0, 40, 124, 8, 'wood', { r: 3, b: 1.500 }) + [0, 1, 2, 3, 4, 5].map(i => { const y = -70 + i * 20, h = 86 - i * 12; return I.drum(-54, y, 8, 8, h, i % 2 ? 'sky' : 'teal', { n: 26 }) + pool(-54, y, 5.600, 5.600, R('ink').left, 8 + h) + I.on('r', [-46, y, 14], `<rect x="-3.500" y="-12" width="7" height="6" rx="2.500" fill="${R('ink').left}"/>`); }).join('')), stand('fork', 'happy', 'r', -52, 66, .42), put('tree', 62, -66, .8), put('bush', 60, 56, .7), put('flower', 42, -44, 'rose', .9)]),
    // 9: off the Line
    () => ground(9) + I.sorted([put('hill', 62, -60, 32, 3, 10), put('sign', -58, -46, [['∂x', 'coral', 1], ['∂y', 'blue', -1]], .8), put('pine', -10, -78, .8), put('bush', -78, -74, .6), put('flower', -62, 42, 'sun', .9), put('tuft', -50, 72), stand('kite', 'happy', 'l', 64, 40, .5), put('flower', 58, 80, 'rose', .9)]),
    // 10: around the lake
    () => { const cx = -44, cy = 12, rx = 38, ry = 66, post = [...Array(18)].map((_, i) => { const a = i / 18 * 2 * Math.PI, x = cx + (rx + 7) * Math.cos(a), y = cy + (ry + 7) * Math.sin(a); return own(x, y, I.drum(x, y, 0, 1.700, 13, 'white', { b: .7 })); }), rail = f => I.tube([...Array(11)].map((_, i) => { const a = (f + i / 10) * Math.PI - .785; return [cx + (rx + 7) * Math.cos(a), cy + (ry + 7) * Math.sin(a), 9]; }), 1.500, 'kraft', { cap: 'butt' }); return ground(10, { under: inside(pool(cx, cy, rx, ry, R('sea').right) + pool(cx - 1, cy - 1, rx - 3, ry - 3, R('sea').left) + pool(cx - 6, cy - 12, rx * .55, ry * .5, R('sea').top)) }) + rail(1) + I.sorted([...post, put('tree', 62, -66, .85), put('pine', 50, -84, .6), stand('rope', 'ok', 'l', 66, 62, .4), put('flower', 40, -44, 'rose', .9)]) + rail(0); },
    // 11: how heavy is dust?
    () => ground(11, { top: 'sand', soil: 'kraft', road: 'cream' }) + I.sorted([own(60, -40, balance(60, -40, 7)), put('hill', -58, -68, 24, 1, 14, 'sand'), own(-62, -62, L.cactus(-62, -62, .7)[3]), stand('mote', 'happy', 'l', 46, 54, .42), own(-58, 62, L.cactus(-58, 62, .6)[3]), put('rock', 0, 74, .8, 'kraft')]) + [...Array(12)].map((_, i) => { const r = P.rnd(i + 21), [X, Y] = at((r() * 2 - 1) * 80, (r() * 2 - 1) * 80, 40 + r() * 70); return P.dot(X, Y, 1 + r() * 1.300, R(['lilac', 'orange', 'sky'][i % 3]).left, .9); }).join('')
  ];
  const kept = {}, chapter = n => kept[n] || (kept[n] = I.group(CH[n](), ...MID)), picture = (n, o = {}) => A.svg(chapter(n) + (o.emu ? I.group(stand('emu', 'happy', n % 2 ? 'l' : 'r', 0, 0, .56)[3], ...MID) : ''), BOX, 'pic isl', o.label);
  // the stones from one island to the next, drawn once per stop: 1000 units are the width of the map, an island is 560 wide
  function way() { const u = 560 / 300, a = [(MID[0] + H * I.S) * u + 10, (MID[1] + H * I.S / 2) * u + 8], b = [440 + (MID[0] - H * I.S) * u - 8, 420 + (MID[1] - H * I.S / 2) * u - 2], p = [a, [a[0] + 118, a[1] + 60], [b[0] - 118, b[1] - 62], b], q = t => [0, 1].map(k => (1 - t) ** 3 * p[0][k] + 3 * (1 - t) ** 2 * t * p[1][k] + 3 * (1 - t) * t * t * p[2][k] + t ** 3 * p[3][k]); return `<svg class="way" viewBox="0 0 1000 1000" aria-hidden="true">${[.1, .3, .5, .7, .9].map(t => I.group(I.shadow(3, 3, 34, 34, .2) + I.mid(0, 0, -9, 40, 40, 9, 'sand', { r: 7, b: 1.500 }), ...q(t))).join('')}</svg>`; }

  /* ---------- a place with its friends, as one drawing: front page, next stop, notes ----------
     cast: [who, mood, x], x from 0 (left) to 1 (right), as on the stage */
  function view(place, cast = [], o = {}) {
    const k = o.k || .74, [mx, my] = L.MID, s = cast.map(([who, mood, x]) => { const px = (x - .5) * 388, X = mx + px, Y = my + px * .17, dir = x > .51 ? 'l' : 'r'; return [Y, `<g class="fr" transform="translate(${n1(X - 100 * k)} ${n1(Y - 196 * k)}) scale(${k})">${I.group(I.shadow(0, 0, 58), 100, 196)}${G.Cast.draw(who, mood, dir)}</g>`]; }).sort((a, b) => a[0] - b[0]).map(e => e[1]).join('');
    const sheet = o.letter ? I.group(P.letter(0, 0, 0, 1), mx + (o.letter === 1 ? 0 : o.letter), my - 146) : ''; return A.svg(L.draw(place, 'back') + s + L.draw(place, 'front') + sheet, o.box || [8, 18, 384, 322], 'pic view', o.label);
  }

  /* ---------- a day on the Line, for the cloud's promise (0.8) ----------
     rain: 1 yes, 0 sun, −1 nobody knows; wet: 1, 0 or −1. What nobody knows stays empty; the board writes a question mark there. */
  const DAY = [-96, -122, 192, 192];
  function day(rain, wet) {
    const h = 64, w = 21, e = 3, plan = I.rect(-h, -h, 2 * h, 2 * h, 14, 6), q = R(wet === 1 ? 'sea' : wet === 0 ? 'sand' : 'stone'), strip = (d, c) => floor([[h, -w + d], [h, w - d], [-h, w - d], [-h, -w + d]], c), rnd = P.rnd(7);
    let s = I.shadow(6, 6, 100, 102, .2) + I.prism(I.grow(plan, -2), -17, 11, 'kraft') + I.prism(plan, -7, 7, 'grass', { b: 2, flat: 1 }) + strip(0, wet === 1 ? q.left : q.left) + strip(e, q.top) + I.on('r', [h, 0, 0], `<rect x="${-w}" y="0" width="${2 * w}" height="5" fill="${q.right}"/>`);
    if (wet === 1) s += [[-44, -8, 24], [-14, 7, 20], [16, -9, 26], [40, 8, 18]].map(([x, y, l]) => { const [X, Y] = at(x, y); return S(`M${n1(X - l / 2)} ${n1(Y - l / 8)}q${n1(l / 4)} -3 ${n1(l / 2)} ${n1(l / 8)}t${n1(l / 2)} ${n1(l / 8)}`, '#ffffff', 2.200, { a: .85 }); }).join('') + P.puddle(-34, 42, 12) + P.puddle(38, -42, 10);
    else for (let i = -2; i <= 2; i++) s += floor([[i * 24 + 1.200, w - 12], [i * 24 + 1.200, w - 4], [i * 24 - 1.200, w - 4], [i * 24 - 1.200, w - 12]], q.deep);
    if (rain === 1) { for (let i = 0; i < 13; i++) { const x = (rnd() * 2 - 1) * 46, y = (rnd() * 2 - 1) * 46; s += P.drop(x, y, 8 + rnd() * 34, .86); } const k = .5, [X, Y] = at(0, 0, 50); s += `<g transform="translate(${n1(X - 100 * k)} ${n1(Y - 196 * k)}) scale(${k})">${G.Cast.draw('cloud', wet === 1 ? 'happy' : 'ok', 'r')}</g>`; }
    if (rain === 0) { const [X, Y] = at(0, 0, 84), r = 17; s += [...Array(8)].map((_, i) => { const a = i * Math.PI / 4 + .2, c = Math.cos(a), d = Math.sin(a); return S(`M${n1(X + c * r * 1.38)} ${n1(Y + d * r * 1.38)}L${n1(X + c * r * 1.78)} ${n1(Y + d * r * 1.78)}`, R('sun').left, 4); }).join('') + I.ball(0, 0, 84, r, 'sun'); }
    return s;
  }

  /* ---------- things for the tiles of the front page ---------- */
  const star = (on = 1, k = 1) => I.shadow(0, 2, 20 * k, 20 * k, .18) + (() => { const p = []; for (let i = 0; i < 10; i++) { const a = Math.PI / 2 + i * Math.PI / 5, r = (i % 2 ? 15 : 31) * k; p.push([r * Math.cos(a), r * Math.sin(a)]); } return I.plate('l', [0, 5 * k, 31 * k], I.soft(p, 5 * k), 11 * k, on ? 'sun' : 'stone', { b: 1.500 * k }); })();
  const book = (x, y, z, w, d, c, page = 1) => I.box(x, y, z, w, d, 2.500, c, { r: 3 }) + I.box(x + 2, y + 2, z + 2.500, w - 5, d - 4, 9, 'white', { r: 1 }) + [4.500, 7, 9.500].map(q => I.on('l', [x + w / 2, y + d - 2, z + q], S(`M${-(w - 9) / 2} 0h${w - 10}`, R('stone').left, .900))).join('') + I.box(x, y, z + 11.500, w, d, 2.500, c, { r: 3, b: .8 });
  const THING = {
    notebook: [[-62, -58, 124, 106], () => I.shadow(2, 4, 62, 62, .22) + book(-32, -42, 0, 64, 84, 'ink') + I.lay([0, 0, 14.200], `<rect x="-20" y="-27" width="40" height="26" rx="4" fill="${R('cream').top}"/>${I.word('∀', 0, -7, 21, R('ink').left)}<rect x="17" y="-42" width="5" height="84" fill="${R('coral').top}"/>`) + I.on('l', [19.500, 42.200, 0], `<rect x="-2.500" y="-14" width="5" height="14" fill="${R('coral').left}"/>`) + I.tube([[-30, 20, 18], [10, 38, 18]], 2.800, 'sun', { cap: 'butt' }) + I.tube([[10, 38, 18], [15, 40.200, 18]], 2, 'kraft', { cap: 'butt' }) + I.tube([[15, 40.200, 18], [17, 41, 18]], .9, 'ink')],
    cards: [[-60, -56, 120, 100], () => I.shadow(2, 4, 58, 58, .2) + [['lilac', -4, 5, 0], ['sky', 4, -3, 5], ['rose', -3, -2, 10]].map(([c, dx, dy, z]) => I.mid(dx, dy, z, 54, 74, 4, c, { r: 6 })).join('') + I.mid(0, 0, 15, 54, 74, 4, 'white', { r: 6, b: .8 }) + I.lay([0, 0, 19.200], `<rect x="-22" y="-32" width="44" height="24" rx="4" fill="${R('sun').left}"/>${I.word('2.41', 0, -14, 17, R('ink').left)}<path d="M-20 2h40M-20 10h40M-20 18h26" stroke="${R('stone').left}" stroke-width="3" stroke-linecap="round"/>`)],
    star: [[-44, -66, 88, 84], () => star()], off: [[-44, -66, 88, 84], () => star(0)],
    letter: [[-40, -76, 82, 92], () => P.letter(0, 0, 0, 1)]
  };
  const thing = (n, cls = '') => A.svg(THING[n][1](), THING[n][0], 'pic th ' + cls);

  /* ---------- the name as a block: Any on one side, Some on the other ---------- */
  function sign(o = {}) {
    const a = 104, b = 134, h = 58, word = (t, c, font) => I.word(t, 0, -15, 43, c, { font, gap: -1.300 }), i = R('ink'), s = R('sun');
    const left = path([at(0, b, 0), at(a, b, 0), at(a, b, h), at(0, b, h)]), right = path([at(a, b, 0), at(a, 0, 0), at(a, 0, h), at(a, b, h)]), top = path([at(0, 0, h), at(a, 0, h), at(a, b, h), at(0, b, h)]);
    return I.shadow(a / 2 + 4, b / 2 + 6, 112, 118, .24) + fill(left, I.down([[0, i.top], [1, i.left]])) + fill(right, I.down([[0, s.top], [1, s.left]])) + fill(top, I.across([[0, R('rose').top], [1, R('rose').glow]])) + I.on('l', [a / 2, b, 0], word('Any', '#ffffff', 'wide')) + I.on('r', [a, b / 2, 0], word('Some', '#2b2a4a', 'slim')) + I.lay([a / 2, b / 2, h], I.word('and', 0, 12, 38, '#2b2a4a', { font: 'and' })) + (o.more || '');
  }
  const logo = (cls = '') => A.svg(sign(), [-100, -58, 180, 150], 'pic lg ' + cls, 'Any and Some');

  /* ---------- the sign of the app: a cube, ∀ on one side and ∃ on the other ---------- */
  function cube(k = 1) { const a = 62 * k, i = R('ink'), s = R('sun'), t = (g, c) => I.word(g, 0, -13 * k, 50 * k, c); const f = (p, c) => fill(path(p.map(q => at(...q))), c); return f([[0, a, 0], [a, a, 0], [a, a, a], [0, a, a]], I.down([[0, i.top], [1, i.left]])) + f([[a, a, 0], [a, 0, 0], [a, 0, a], [a, a, a]], I.down([[0, s.top], [1, s.left]])) + f([[0, 0, a], [a, 0, a], [a, a, a], [0, a, a]], I.across([[0, R('rose').top], [1, R('rose').glow]])) + I.on('l', [a / 2, a, 0], t('∀', '#ffffff')) + I.on('r', [a, a / 2, 0], t('∃', '#2b2a4a')); }

  /* ---------- small cubes that fly when an answer is right ---------- */
  const BIT = [[-88, -22, 'sun', 9], [-70, -70, 'coral', 7], [-26, -96, 'teal', 9], [34, -92, 'lilac', 7], [76, -58, 'sun', 8], [92, -4, 'blue', 9], [70, 56, 'coral', 7], [22, 92, 'sun', 9], [-36, 88, 'blue', 7], [-80, 44, 'lilac', 9], [-104, 14, 'teal', 5], [104, -40, 'rose', 5]];
  const confetti = cls => A.svg(BIT.map(([x, y, c, a]) => `<g transform="translate(${x} ${y})"><g class="bit">${I.mid(0, 0, -a / 2, a, a, a, c)}</g></g>`).join(''), [-120, -120, 240, 240], 'pic cf ' + (cls || ''));

  const GL = [
    '<path d="M3 8.500a2 2 0 0 1 2-2h22a2 2 0 0 1 2 2L16 18.500z"/><path d="M3 13v11.500a2 2 0 0 0 2 2h22a2 2 0 0 0 2-2V13l-13 9z"/>',
    '<path fill-rule="evenodd" d="M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26zm0 7.500a5.500 5.500 0 1 0 0 11 5.500 5.500 0 0 0 0-11z"/>',
    '<path d="M3 16.500A13 13 0 0 1 14.700 3.600V2.500a1.300 1.300 0 0 1 2.600 0v1.100A13 13 0 0 1 29 16.500q-2.200-2-4.300 0t-4.300 0-3.100-1V25a4 4 0 0 1-8 0 1.300 1.300 0 0 1 2.600 0 1.400 1.400 0 0 0 2.800 0v-9.500q-1.500 0-3.100 1t-4.300 0-4.300 0z"/>',
    '<path d="M3 4h12.500v24H3zM17.500 4H29v11H17.500zM17.500 17H23v11h-5.500zM25 17h4v5h-4zM25 24h2v4h-2z"/>',
    '<path d="M2 26c4 0 6-3 8-8s5-9 9-9 6 6 11 7v12H2z"/><circle cx="25" cy="7" r="3.500"/>',
    '<path fill-rule="evenodd" d="M3 28L29 5v23zM16 23.500h8.500V16z"/>',
    '<path d="M3 19h5.500v9H3zM10 11h5.500v17H10zM17 4h5.500v24H17zM24 14h5v14h-5z"/>',
    '<path d="M20 3a13 13 0 1 0 9 17A10.500 10.500 0 0 1 20 3z"/>',
    '<path d="M8 2.500h4V14a4 4 0 0 0 8 0V2.500h4V14a8 8 0 0 1-6 7.700V27a2 2 0 0 1-4 0v-5.300A8 8 0 0 1 8 14z"/>',
    '<path d="M17 2L4 13l12-.500zM18.500 2.200L17.800 12.500l11.200-.500zM15.800 14.200L4.500 14.700 14 26zM17.600 14l-2 12L28.500 13.600z"/><path d="M14 27.500l-3.500 3.300 5.500-.300z"/>',
    '<path fill-rule="evenodd" d="M16 3a13 13 0 1 1 0 26 13 13 0 0 1 0-26zm0 9a4 4 0 1 0 0 8 4 4 0 0 0 0-8zM14.800 4.500l2.400 0-.4 5h-1.600zM4.500 14.800l5 .4v1.600l-5 .4zM22.500 15.200l5-.4v2.400l-5-.4zM15.200 22.500h1.600l.4 5h-2.400z"/>',
    '<path d="M14.700 3.500a1.300 1.300 0 0 1 2.600 0V6H27a1.200 1.200 0 0 1 0 2.400h-1.200L30 18q-1 4-5 4t-5-4l4.200-9.600h-6.900V26H22v3H10v-3h4.700V8.400H7.800L12 18q-1 4-5 4t-5-4l4.200-9.600H5A1.200 1.200 0 0 1 5 6h9.700zM7 11.500L4.500 17.500h5zM25 11.500l-2.500 6h5z"/>'
  ];
  const glyph = n => `<svg class="gl" viewBox="0 0 32 32" fill="currentColor" aria-hidden="true">${GL[n]}</svg>`;


  // isometric paper as a background for pages
  const paper = (col = 'rgba(74,63,99,.06)') => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="56" height="28"><path d="M0 14L28 0L56 14L28 28z" fill="none" stroke="${col}"/></svg>`)}")`;

  G.Pict = { picture, way, chapter, view, day, DAY, thing, THING, logo, sign, cube, star, confetti, glyph, paper, CH, BOX, MID, GL };
})(typeof globalThis !== 'undefined' ? globalThis : this);
