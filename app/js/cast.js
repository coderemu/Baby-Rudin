/* cast.js: the characters, built from the solids in iso.js. Each stands on the point (0, 0, 0) and looks to the left front
   ("l") or to the right front ("r"). Inside a character, s runs along its front, f runs forward and z up, so one
   description gives both directions. Style: toys on a table. No outlines, one or two colours each, small close-set
   faces, ink shoes. Any is the only one with triangle eyes, and Any's body is the sign ∀. */
(function (G) {
  'use strict';
  const I = G.Iso, { ramp, mix, stroke, n1 } = I, R = c => ramp(c), INK = R('ink').left, BLUSH = R('rose').left, LIP = R('berry').left;
  const el = (cx, cy, rx, ry, c, more = '') => `<ellipse cx="${n1(cx)}" cy="${n1(cy)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="${c}"${more}/>`, fill = (d, c, more = '') => `<path d="${d}" fill="${c}"${more}/>`;
  const L = (d, c, w, o) => stroke(d, c, w, o);

  /* ---------- the frame of one character ---------- */
  function frame(dir) {
    const l = dir === 'l', w = (s, f, z = 0) => (l ? [s, f, z] : [f, s, z]), other = l ? 'r' : 'l', F = { dir, l, w };
    F.box = (s, f, z, ws, df, h, c, o) => (l ? I.mid(s, f, z, ws, df, h, c, o) : I.mid(f, s, z, df, ws, h, c, o));
    F.drum = (s, f, z, r, h, c, o) => I.drum(...w(s, f).slice(0, 2), z, r, h, c, o);
    F.turned = (s, f, prof, c, o) => I.turned(...w(s, f).slice(0, 2), prof, c, o);
    F.ball = (s, f, z, r, c, o) => I.ball(...w(s, f, z), r, c, o);
    F.tube = (pts, r, c, o) => I.tube(pts.map(p => w(...p)), r, c, o);
    F.plate = (s, f, z, pts, t, c, o) => I.plate(dir, w(s, f, z), pts, t, c, o);          // looks forward
    // the side you see besides the front: there the first number runs backwards, away from the face
    F.flank = (s, f, z, pts, t, c, o) => I.plate(other, w(s, f, z), l ? pts : pts.map(([b, v]) => [-b, v]).reverse(), t, c, o);
    F.on = (s, f, z, svg, k) => I.on(dir, w(s, f, z), svg, k);
    F.onSide = (s, f, z, svg, k) => I.on(other, w(s, f, z), l ? svg : `<g transform="scale(-1 1)">${svg}</g>`, k);
    // on a round body: r in front of its axis, turned a little towards the viewer
    F.onBall = (s, f, z, r, svg, k = 1, turn = 20) => { const a = I.facing(dir, turn), [x, y] = w(s, f); return I.onTurned(dir, [x + r * Math.cos(a), y + r * Math.sin(a), z], turn, svg, k); };
    // the point r ahead of an axis and `side` to the right, in the same turned view
    F.ahead = (s, f, z, r, side = 0, turn = 20) => { const a = I.facing(dir, turn), [x, y] = w(s, f); return [x + r * Math.cos(a) + side * Math.sin(a), y + r * Math.sin(a) - side * Math.cos(a), z]; };
    F.lay = (s, f, z, svg, k) => I.lay(w(s, f, z), svg, k);
    // a round bar along f: lenses, buttons, wheels
    F.pipe = (s, z, r, f0, f1, c, o = {}) => { const P = f => I.oval(0, 0, r, r, 32).map(([u, v]) => I.spot(dir, w(s, f, z), u, v)), T = R(c), far = l ? T.right : T.left, own = l ? T.left : T.right; return fill(I.path(I.hull([...P(f0), ...P(f1)])), I.down([[0, mix(far, T.glow, .75)], [.5, far], [1, mix(far, T.deep, .6)]])) + fill(I.path(P(f1)), o.face || I.down([[0, mix(own, T.top, .5)], [1, own]])); };
    F.shoe = (s, f = 0, k = 1, c = 'ink') => F.box(s, f + 6 * k, 0, 26 * k, 39 * k, 4 * k, c === 'ink' ? 'slate' : 'white', { r: 13 * k, s: 7 }) + F.box(s, f + 6 * k, 4 * k, 24 * k, 37 * k, 13 * k, c, { r: 12 * k, s: 7, b: 10 * k, bi: .85, round: 3 });
    // two shoes with short legs up to height h
    F.legs = (gap, h = 26, o = {}) => { const one = s => F.shoe(s, o.f || 0, o.k || 1, o.shoe) + F.tube([[s, o.f || 0, 14 * (o.k || 1)], [s, o.f || 0, h]], o.r || 6, o.leg || 'ink'); return one(-gap) + one(gap); };
    return F;
  }

  /* ---------- faces: flat SVG, laid on a front ---------- */
  function face(m, o = {}) {
    const { gap = 13, ink = INK, lip = LIP, blush = BLUSH, cheeks = 1, y = 0, mouth = 1 } = o, e = s => el(s, 0, m === 'wow' ? 6.4 : 5.6, m === 'wow' ? 9.8 : 8.2, ink) + el(s + 1.9, -3.2, 1.9, 2.1, '#fff');
    const shut = s => L(`M${s - 6.5} 2.5q6.5 -9 13 0`, ink, 4), eyes = m === 'happy' ? shut(-gap) + shut(gap) : m === 'wink' ? e(-gap) + L(`M${gap - 6} 1h12`, ink, 4) : m === 'smug' ? e(-gap) + e(gap) + L(`M${-gap - 8} -12l14 3M${gap + 8} -12l-14 3`, ink, 3.4) : e(-gap) + e(gap);
    const M = { ok: L('M-7 15q7 7 14 0', ink, 3.4), wink: L('M-7 15q7 8 15 -1', ink, 3.4), smug: L('M-7 17q9 5 15 -4', ink, 3.4), talk: fill('M-8.500 13.500h17q-.5 12.500 -8.500 12.500t-8.500 -12.500z', lip), happy: fill('M-11 12.500h22q-.5 15.500 -11 15.500t-11 -15.500z', lip) + fill('M-6.500 24q6.500 -5 13 0q-2.600 4 -6.500 4t-6.500 -4z', mix(lip, '#ffffff', .45)), sad: L('M-7 21q7 -8 14 0', ink, 3.4), wow: el(0, 20, 5.4, 7.4, lip) }[m];
    return `<g${y ? ` transform="translate(0 ${y})"` : ''}>${cheeks ? el(-gap - 12, 12, 7, 4.8, blush, ' opacity=".85"') + el(gap + 12, 12, 7, 4.8, blush, ' opacity=".85"') : ''}<g class="blk">${eyes}</g>${mouth ? M : ''}${m === 'sad' ? fill(`M${gap + 6} 9q6 9 0 12q-6 -3 0 -12z`, R('blue').left) : ''}</g>`;
  }
  // a rounded strip of ribbon or paint across a surface, as flat SVG
  const strip = (x, y, w, h, c, r = 0) => `<rect x="${n1(x)}" y="${n1(y)}" width="${n1(w)}" height="${n1(h)}"${r ? ` rx="${r}"` : ''} fill="${c}"/>`;

  // the bill of the bird: two wedges, the lower one opens
  function beak(F, f, z, r, m, turn) {
    const wedge = (z0, hw, hh, r1, z1, c, up) => { const base = I.oval(0, 0, hw, hh, 24).map(([u, v]) => I.at(...F.ahead(0, f, z0 + v, r, u, turn))), tip = I.at(...F.ahead(0, f, z1, r1, 0, turn)), T = R(c), own = F.l ? T.left : T.right, far = F.l ? T.right : T.left, end = [[-2.6, .6], [2.6, .6], [0, -2.2]].map(([a, b]) => [tip[0] + a, tip[1] + b]); return fill(I.path(I.hull([...base, ...end])), up ? I.across(F.l ? [[0, own], [.5, T.top], [1, far]] : [[0, far], [.5, T.top], [1, own]]) : mix(own, T.deep, .45)); };
    const open = { happy: 9, talk: 9, wow: 12 }[m] || 0; return wedge(z - 6 - open * .4, 8, 4, r + 20, z - 13 - open, 'orange', 0) + wedge(z, 10, 7.5, r + 31, z - 8, 'orange', 1);
  }

  const CAST = {
    // you: a flightless bird, so no steps can be skipped
    emu(m, F) {
      const c = R('cream'), T = 24, tuft = (u, z, k = 1) => { const q = 1 - (u / 47) ** 2 - ((z - 68) / 39) ** 2; return q < .06 ? '' : F.onBall(0, 0, z, Math.sqrt(q) * 46, `<g transform="translate(${u} 0)">${L(`M${-5 * k} -3q${5 * k} ${11 * k} ${10 * k} 0`, c.deep, 2.4, { a: .5 })}</g>`, 1, T); };
      const eyes = m === 'happy' ? L('M-21 2q6.500 -9 13 0M8 2q6.500 -9 13 0', INK, 4) : [-14.5, 14.5].map(x => (m === 'wink' && x > 0 ? L('M8 1h13', INK, 4) : el(x, 0, m === 'wow' ? 6.4 : 5.6, m === 'wow' ? 10 : 8.4, INK) + el(x + 1.9, -3.3, 1.9, 2.2, '#fff'))).join('');
      return F.legs(16, 46, { r: 5, f: 0 }) + F.ball(4, -42, 66, 15, 'sand', { c: 14 }) + F.ball(0, 0, 68, 47, 'cream', { c: 38 }) + [[-28, 70], [-12, 62], [5, 70], [20, 60], [34, 70], [-20, 48], [-3, 46], [14, 44], [30, 48], [-33, 54]].map(([u, z]) => tuft(u, z)).join('') +
        F.onSide(45, -4, 72, fill('M-30 -10C-26 -24 14 -26 28 -10C35 0 36 12 32 20C27 14 24 14 21 24C16 16 12 17 9 26C-10 22 -32 8 -30 -10Z', F.l ? R('sand').right : R('sand').left) + L('M-16 -6q16 -9 34 2M-12 4q14 -6 28 5', R('sand').deep, 2.4, { a: .55 })) +
        F.turned(0, 10, [[90, 17], [93, 24], [98, 26], [104, 23], [107, 16]], 'coral', { top: 'tomato' }) + F.onBall(0, 10, 98, 27, `<g transform="translate(-13 0)">${fill('M-7 -4L8 -2L11 34L-6 36Z', R('coral').left)}${fill('M-6.700 9l15.600 .6v5.600l-15.200 -.400zM-6.300 22l15.800 .6v5.600l-15.500 -.400z', '#fff', ' opacity=".6"')}</g>`, 1, T) +
        F.tube([[0, 10, 104], [0, 16, 124], [0, 12, 152]], 11.5, 'sky', { cap: 'butt' }) +
        F.tube([[0, 4, 190], [1, -6, 212]], 2.8, 'wood') + F.tube([[-6, 8, 190], [-14, 2, 209]], 2.8, 'wood') + F.tube([[7, 6, 190], [15, 0, 206]], 2.8, 'wood') + F.ball(0, 12, 172, 29, 'cream', { c: 25 }) +
        F.onBall(0, 12, 178, 24, `<g class="blk">${eyes}</g>${m === 'smug' ? L('M-22 -12l13 3M22 -12l-13 3', INK, 3.4) : ''}${el(-19, 14, 6, 4.4, BLUSH)}${el(19, 14, 6, 4.4, BLUSH)}${m === 'sad' ? fill('M20 9q6 9 0 12q-6 -3 0 -12z', R('blue').left) : ''}`, 1, T) + beak(F, 12, 169, 24, m, T);
    },
    // the inspector: ∀ on legs
    any(m, F) {
      const body = I.soft([[-70, 130], [-35, 136], [-15, 94], [15, 94], [35, 136], [70, 130], [17, 0], [-17, 0]], 9), tilt = { ok: 10, smug: 17, talk: 10, happy: 20, wow: 0, sad: -20, wink: 12 }[m], sc = m === 'wow' ? 1.16 : 1, low = m === 'smug' || m === 'happy';
      const tri = (x, a, shut) => `<g transform="translate(${x} 0) rotate(${a}) scale(${sc})">${shut ? L('M-10 0h20', '#fff', 4.5) : `<path d="M-14 -10H14L0 14Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round"/><path class="pup" d="M-4.600 ${low ? -2 : -5}h9.200l-4.600 8z" fill="${INK}" stroke="${INK}" stroke-width="2.600" stroke-linejoin="round"/>${low ? `<path d="M-18 -14H18V-6H-18Z" fill="${INK}"/>` : ''}`}</g>`;
      const mouth = { ok: L('M-10 0h20', '#fff', 4), wink: L('M-10 0q10 6 20 -3', '#fff', 4), smug: L('M-11 1q12 7 22 -5', '#fff', 4), happy: fill('M-14 -6h28q-2 15 -14 15t-14 -15z', '#fff') + L('M-7 -6v8M0 -6v10M7 -6v8', INK, 2), talk: fill('M-11 -6h22q-2 14 -11 14t-11 -14z', R('coral').left) + strip(-9, -6, 18, 3.6, '#fff'), wow: el(0, 2, 6, 8, R('coral').left), sad: L('M-10 5q10 -10 20 0', '#fff', 4) }[m];
      const arm = (s, up) => F.tube([[s, 0, 116 - Math.abs(s) * .3], [s * 1.34, 6, 82], [s * 1.18, 30, up]], 5.4, 'ink') + F.ball(s * 1.18, 32, up - 2, 8, 'ink');
      return F.legs(13, 34, { shoe: 'sun', r: 5.6 }) + arm(-56, 62) + F.plate(0, 18, 26, body, 36, 'ink', { b: 1.6 }) +
        F.on(0, 18.4, 26, `<g opacity=".16" fill="#fff">${[[-58, -118], [-46, -122], [-52, -106], [46, -122], [58, -118], [52, -106], [-40, -110], [40, -110], [-6, -8], [6, -8]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.600"/>`).join('')}</g>`) +
        F.on(0, 18.4, 26 + 70, `<g class="blk">${tri(-20, tilt)}${tri(20, -tilt, m === 'wink')}</g>` + `<g transform="translate(0 29)">${mouth}</g>`) + F.plate(0, 25, 26 + 87, I.card(94, 10, 5), 7, 'coral', { b: 1.200 }) +
        F.plate(0, 21, 26, I.soft([[-5, 30], [5, 30], [8, 10], [0, 1], [-8, 10]], 1.5), 3, 'sun') + F.on(0, 21.2, 26, fill('M-5 -30h10l-1.500 6h-7z', R('sun').deep, ' opacity=".5"')) +
        arm(56, 70) + F.box(66, 32, 44, 26, 18, 7, 'coral', { r: 3, b: 1.500 }) + F.turned(66, 32, [[51, 5], [58, 4], [64, 8], [70, 9], [75, 5]], 'wood') + F.ball(66, 34, 64, 8, 'ink');
    },
    parcel(m, F) {
      const c = R('coral'), k = R('kraft'), side = F.l ? 'right' : 'left', loop = s => F.tube([[0, 0, 116], [s * 24, -8, 138], [s * 34, 2, 128], [s * 22, 8, 116], [0, 0, 116]], 4.6, 'coral');
      return F.legs(24, 26) + F.box(0, 0, 24, 98, 84, 62, 'kraft', { r: 2 }) + F.onSide(49, 0, 24, strip(-8, -62, 16, 62, c[side]) + strip(-34, -16, 14, 9, k.glow, 1) + L('M-31 -11.500h8', k.deep, 1.6)) + F.on(0, 42, 24, L('M-44 -5h20M-44 -10h12', k.deep, 1.8, { a: .5 })) +
        F.box(0, 0, 84, 104, 90, 22, 'kraft', { r: 3, b: 2 }) + F.onSide(52, 0, 84, strip(-8, -20, 16, 20, c[side])) + F.lay(0, 0, 106.2, F.l ? strip(-50, -8, 100, 16, c.top) : strip(-8, -50, 16, 100, c.top)) +
        loop(-1) + loop(1) + F.ball(0, 0, 116, 8, 'coral') +
        F.tube([[31, 45, 97], [35, 48, 88]], 1.2, 'wood') + F.plate(35, 49, 60, I.soft([[-16, 0], [16, 0], [16, 22], [8, 30], [-8, 30], [-16, 22]], 2), 2, 'white') + F.on(35, 49.2, 60, `<circle cx="0" cy="-24.500" r="2.200" fill="${k.deep}"/>${I.word('x', 0, -5, 23, INK, { font: 'book' })}`) +
        F.on(-14, 42.4, 60, face(m, { gap: 14 }), 1.08);
    },
    orange(m, F) {
      const o = R('orange'), pulp = mix(o.left, o.top, .3), seg = [...Array(8)].map((_, i) => { const a = i * Math.PI / 4 + .07, b = a + Math.PI / 4 - .14, r = 41, q = (a + b) / 2; return `<path d="M${n1(7 * Math.cos(q))} ${n1(7 * Math.sin(q))}L${n1(r * Math.cos(a))} ${n1(r * Math.sin(a))}A${r} ${r} 0 0 1 ${n1(r * Math.cos(b))} ${n1(r * Math.sin(b))}Z" fill="${pulp}" stroke="${pulp}" stroke-width="3.400" stroke-linejoin="round"/>`; }).join('');
      return F.legs(20, 34) + F.plate(0, 20, 84, I.oval(0, 0, 58, 58, 48), 40, 'orange', { b: 2 }) + F.on(0, 20.4, 84, `<circle r="50" fill="${R('cream').top}"/>${seg}` + [[-30, -20, 30], [31, -14, -40], [-28, 26, 120], [26, 29, 60]].map(([x, y, a]) => `<path d="M-3 0q3 -4.500 6 0q-3 2 -6 0z" transform="translate(${x} ${y}) rotate(${a})" fill="${R('cream').glow}"/>`).join('')) +
        F.tube([[0, 0, 141], [2, -2, 150], [8, -4, 157]], 3.2, 'wood') + F.flank(8, 0, 148, I.soft([[-4, 0], [8, 12], [30, 14], [46, 4], [30, -4], [10, -5]], 6), 3, 'leaf') + F.onSide(8.4, 0, 148, L('M0 -2Q20 -7 40 -4', R('leaf').deep, 1.8, { a: .7 })) +
        F.on(0, 20.6, 88, face(m, { gap: 14, blush: R('coral').left }), 1.2);
    },
    crab(m, F) {
      const c = R('coral'), T = 22, leg = (s, f) => F.tube([[s * 34, f * .7, 34], [s * 52, f, 30], [s * 56, f * 1.1, 3]], 4.6, 'tomato');
      const claw = s => F.tube([[s * 40, 2, 46], [s * 62, 0, 50], [s * 66, 0, 78]], 6.6, 'coral') + F.tube([[s * 60, -2, 100], [s * 46, -2, 116], [s * 50, -2, 134]], 7.5, 'coral') + F.ball(s * 66, 0, 96, 19, 'coral') + F.tube([[s * 76, 0, 102], [s * 84, 0, 122], [s * 68, 0, 140]], 9, 'coral');
      const eye = s => F.tube([[s * 14, 14, 62], [s * 15, 16, 90]], 5, 'coral') + F.ball(s * 15, 16, 100, 15, 'white') + F.onBall(s * 15, 16, 100, 13, m === 'happy' ? L('M-7 3q7 -10 14 0', INK, 4) : m === 'wink' && s > 0 ? L('M-7 0h14', INK, 4) : `<g class="blk">${el(0, 1, m === 'wow' ? 7 : 6, m === 'wow' ? 8.500 : 7.8, INK)}${el(2.2, -2, 1.9, 2.2, '#fff')}</g>`, 1, T);
      const mouth = { ok: L('M-10 0q10 10 20 0', INK, 3.8), wink: L('M-10 0q10 10 20 0', INK, 3.8), smug: L('M-9 3q10 7 19 -5', INK, 3.8), sad: L('M-9 8q9 -9 18 0', INK, 3.8), wow: el(0, 4, 6, 8, c.deep) }[m] || fill('M-13 -3h26q-1 16 -13 16t-13 -16z', c.deep) + fill('M-7 8q7 -5 14 0q-3 5 -7 5t-7 -5z', R('rose').left);
      return leg(-1, -20) + leg(1, -20) + leg(-1, 0) + claw(-1) + F.ball(0, 0, 42, 55, 'coral', { c: 33 }) + F.lay(0, -6, 74, [[-16, -10, 5.500], [10, -18, 4.500], [22, 4, 5], [-26, 10, 4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c.glow}" opacity=".75"/>`).join('')) + leg(-1, 20) + leg(1, 0) + leg(1, 20) +
        eye(-1) + eye(1) + F.onBall(0, 0, 42, 50, el(-25, -2, 8, 5.500, R('rose').top, ' opacity=".85"') + el(25, -2, 8, 5.500, R('rose').top, ' opacity=".85"') + mouth, 1, T) + claw(1);
    },
    // chapter 3: the snail shows its shell, so it is drawn along its way
    snail(m, F) {
      const c = R('lilac'), T = 22, coat = [['plum', 40], ['rose', 31], ['butter', 21], ['coral', 11]], eye = s => F.tube([[s * 9, 46, 62], [s * 12, 48, 88]], 4, 'lilac') + F.ball(s * 12, 48, 95, 10.5, 'white') + F.onBall(s * 12, 48, 95, 9, m === 'happy' ? L('M-5 2.500q5 -8 10 0', INK, 3.4) : m === 'wink' && s > 0 ? L('M-5 0h10', INK, 3.4) : `<g class="blk">${el(0, .500, 4.6, 6, INK)}${el(1.8, -2, 1.500, 1.8, '#fff')}</g>`, 1, T);
      const mouth = { sad: L('M-7 7q7 -8 14 0', INK, 3.6), wow: el(0, 4, 4.6, 6.6, LIP), talk: fill('M-8 -1h16q-1 11 -8 11t-8 -11z', LIP), happy: fill('M-9 -1h18q-1 13 -9 13t-9 -13z', LIP), smug: L('M-7 4q8 5 15 -4', INK, 3.6) }[m] || L('M-8 1q8 8 16 0', INK, 3.6);
      return F.box(0, -2, 0, 40, 124, 11, 'lilac', { r: 20, s: 8, b: 8, round: 3 }) + F.box(0, -4, 8, 32, 100, 9, 'lilac', { r: 16, s: 8, b: 8, round: 3 }) +
        F.flank(20, -16, 58, I.oval(0, 0, 45, 45, 44), 40, 'plum', { b: 2 }) + F.onSide(20.4, -16, 58, coat.map(([k, r], i) => `<circle cx="${-i * 1.6}" cy="${i * 1.8}" r="${r}" fill="${i ? R(k).left : R('plum').left}"/>`).join('') + L('M-1 5a7 7 0 1 1 -9 5a14 14 0 1 1 22 2a24 24 0 1 1 -8 -32', R('plum').deep, 2.6, { a: .35 }) + L('M-24 -31a40 40 0 0 1 22 -9', '#fff', 4, { a: .5 })) +
        F.ball(0, 36, 26, 20, 'lilac', { c: 22 }) + F.ball(0, 46, 46, 24, 'lilac', { c: 22 }) + eye(-1) + eye(1) + F.onBall(0, 46, 48, 23, el(-14, 0, 5, 3.6, BLUSH) + el(14, 0, 5, 3.6, BLUSH) + mouth, 1, T);
    },
    beet(m, F) {
      const c = R('beet'), leaf = (s, f, a, h, k) => { const t = a * Math.PI / 180, p = I.soft([[-3, 0], [-12 * k, h * .4], [-10 * k, h * .78], [0, h], [10 * k, h * .78], [12 * k, h * .4], [3, 0]], 9).map(([u, v]) => [u * Math.cos(t) + v * Math.sin(t), v * Math.cos(t) - u * Math.sin(t)]); return F.plate(s, f, 108, p, 3, 'leaf') + F.on(s, f + .2, 108, `<g transform="rotate(${a})">${L(`M0 -4V${-h * .8}M0 ${-h * .35}l-6 -7M0 ${-h * .35}l6 -7M0 ${-h * .58}l-5 -6M0 ${-h * .58}l5 -6`, R('berry').top, 2.6)}</g>`); };
      return F.legs(24, 26) + leaf(-16, -12, -26, 66, 1.3) + F.box(0, 0, 24, 92, 86, 86, 'beet', { r: 20, s: 8, b: 14, round: 4, bi: .95 }) + F.on(0, 43.2, 24, L('M-26 -8h52M-32 -15h16M18 -15h16', c.deep, 2.4, { a: .45 })) + F.onSide(46.2, 0, 24, L('M-26 -10h40M-20 -17h22M-28 -58q0 -12 12 -12', c.top, 2.4, { a: .5 })) +
        leaf(14, -10, 24, 60, 1.2) + leaf(-1, 4, -2, 74, 1.4) + F.turned(0, 0, [[106, 13], [111, 10], [113, 4]], 'beet') + F.on(0, 43.4, 66, face(m, { gap: 15, lip: R('rose').left, blush: R('rose').left }), 1.16);
    },
    jar(m, F) {
      const g = R('glass'), col = ['sun', 'coral', 'sky', 'mint', 'rose', 'orange', 'lilac'], bed = [[-22, -20], [6, -26], [26, -8], [-30, 4], [-2, -2], [24, 18], [-14, 24], [8, 26]], more = [[-14, -12], [14, -14], [-20, 10], [16, 8], [0, 18]], marb = (list, z, k) => I.sorted(list.map(([s, f], i) => [...F.w(s, f, z), F.ball(s, f, z, 11.5, col[(i * 3 + k) % 7])]));
      const wall = (a, b) => fill(I.path(I.hull([...I.ringAt(...F.w(0, 0).slice(0, 2), 30, 46), ...I.ringAt(...F.w(0, 0).slice(0, 2), 104, 46)])), I.across([[0, g.right, a], [.18, g.glow, b], [.5, g.glow, b * .6], [.82, g.right, b], [1, g.right, a]]));
      return F.legs(22, 28) + F.turned(0, 0, [[24, 38], [30, 46]], 'glass') + fill(I.path(I.ringAt(0, 0, 30, 45)), g.right) + wall(.7, .6) + marb(bed, 41, 0) + marb(more, 56, 2) + wall(.75, .3) + F.turned(0, 0, [[104, 46], [114, 38], [118, 38]], 'glass') +
        F.drum(0, 0, 116, 42, 7, 'blue') + F.drum(0, 0, 123, 42, 11, 'blue', { b: 3 }) + [...Array(15)].map((_, i) => { const a = (F.l ? -38 : -38) + i * 12, t = a * Math.PI / 180, x = 42 * Math.cos(t), y = 42 * Math.sin(t); return x + y > 4 ? L(I.path([I.at(x, y, 117), I.at(x, y, 129)], false), R('blue').deep, 1.4, { a: .35 }) : ''; }).join('') + F.lay(0, 0, 134.2, `<circle r="28" fill="none" stroke="${R('blue').left}" stroke-width="2.500" opacity=".7"/>`) +
        F.onBall(0, 0, 91, 45, face(m, { gap: 15 }), 1.12, 20) + L('M37 -62V-30', '#fff', 5, { a: .7 }) + L('M37 -21v3', '#fff', 5, { a: .7 });
    },
    postbox(m, F) {
      const c = R('tomato'), arch = [[-40, 0], [40, 0]]; for (let i = 0; i <= 16; i++) { const a = i / 16 * Math.PI; arch.push([40 * Math.cos(a), 84 + 40 * Math.sin(a)]); }
      return F.legs(22, 26) + F.box(0, 0, 22, 90, 78, 9, 'ink', { r: 6, b: 2 }) + F.plate(0, 34, 31, arch, 68, 'tomato', { b: 2 }) + F.onSide(40, 0, 31, L('M-28 -10V-78M28 -10V-78M-28 -10H28', c.deep, 1.8, { a: .4 }) + fill('M-12 -52h24v12h-24z', c.left, ' opacity=".5"')) +
        F.on(0, 34.2, 31, L('M-31 -8V-82A31 31 0 0 1 31 -82V-8Z', c.deep, 1.8, { a: .35 }) + strip(-24, -52, 48, 9, R('ink').left, 4)) + F.plate(0, 38, 46, I.card(34, 34, 2), 1.500, 'white') + F.on(0, 38.4, 46, L('M-16 -33L0 -17L16 -33', R('blue').left, 2.4) + strip(-24, -39, 48, 4, R('ink').left)) + F.plate(0, 41, 86, I.card(54, 5, 2), 8, 'tomato', { b: .8 }) + F.plate(0, 36, 34, I.card(38, 10, 3), 2, 'sun') + F.on(0, 36.2, 34, L('M-12 -5h24', R('sun').deep, 2.4)) +
        F.on(0, 34.6, 116, face(m, { gap: 14, mouth: m === 'ok' || m === 'smug' ? 0 : 1, blush: R('rose').left }), 1.02);
    },
    cloud(m, F) {
      const p = [[-30, -8, 74, 28], [30, -14, 74, 30], [-4, -10, 104, 32], [28, -2, 98, 22], [-36, 10, 62, 22], [0, 4, 70, 40], [38, 8, 60, 22], [-24, 14, 92, 26]], drop = (s, f, z) => { const [x, y] = I.at(...F.w(s, f, z)); return `<path d="M${n1(x)} ${n1(y - 9)}q8 11 0 16q-8 -5 0 -16z" fill="${R('blue').left}"/>` + el(x - 1.6, y + 1, 1.2, 2.2, '#fff', ' opacity=".7"'); };
      return F.legs(20, 44, { shoe: 'sun', leg: 'slate', r: 5.500 }) + drop(-52, 4, 30) + drop(48, 14, 30) + drop(-34, 26, 14) + I.sorted(p.map(([s, f, z, r]) => [...F.w(s, f, 0), F.ball(s, f, z, r, 'cloud')])) + F.onBall(0, 4, 80, 38, face(m, { gap: 14 }), 1.2, 24);
    },
    domino(m, F) {
      const pip = (x, y, c) => `<circle cx="${x}" cy="${y}" r="8.500" fill="${R(c).left}"/><path d="M${x - 6.500} ${y - 3}a7.200 7.200 0 0 1 13 0" fill="none" stroke="${R(c).deep}" stroke-width="2" opacity=".5" stroke-linecap="round"/>`;
      return F.legs(18, 26) + F.plate(0, 17, 24, I.card(82, 146, 16, -41, 0, 8), 34, 'cream', { b: 2.4 }) + F.on(0, 17.3, 24, L('M-29 -72H29', R('ink').left, 3.6) + pip(-20, -54, 'coral') + pip(20, -54, 'blue') + pip(0, -36, 'sun') + pip(-20, -18, 'teal') + pip(20, -18, 'lilac')) + F.on(0, 17.4, 24 + 110, face(m, { gap: 14 }), 1.14);
    }
  };

  const ORIGIN = [100, 196];
  const KEY = {}; // finished drawings, by who + mood + direction
  function draw(who, mood = 'ok', dir = 'l') { const k = `${who}-${mood}-${dir}`; return KEY[k] || (KEY[k] = I.group(CAST[who](mood, frame(dir)), ...ORIGIN)); }
  G.Cast = { CAST, draw, frame, face, strip, el, fill, L, ORIGIN };
})(typeof globalThis !== 'undefined' ? globalThis : this);
