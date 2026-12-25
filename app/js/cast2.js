/* cast2.js: the friends of the later chapters. Same rules as cast.js. */
(function (G) {
  'use strict';
  const I = G.Iso, { ramp: R, mix, n1 } = I, { CAST, face, strip, el, fill, L } = G.Cast, INK = R('ink').left;
  Object.assign(CAST, {
    // chapter 6: a paving slab with a builder's helmet
    slab(m, F) {
      const c = R('stone'), crack = 'M0 0l5 9l-4 7l6 10';
      return F.legs(25, 24) + F.box(0, 0, 22, 104, 84, 20, 'stone', { r: 5, b: 2 }) + F.box(-2, -1, 42, 98, 80, 52, 'stone', { r: 5, b: 3 }) + F.on(-2, 39.200, 42, L('M-40 -44l5 8l-3 6l5 7M30 -8l4 -7l-3 -5', c.deep, 2, { a: .55 }) + [[-42, -8], [-30, -5], [38, -40], [42, -30], [10, -5]].map(([x, y]) => el(x, y, 1.8, 1.5, c.deep, ' opacity=".5"')).join('')) + F.onSide(47.200, -1, 42, L(crack, c.deep, 2, { a: .4 }) + L('M-24 -40l6 8M16 -14l8 5', c.deep, 2, { a: .4 })) + F.on(0, 42.200, 22, L('M-38 -9h14M-18 -9h5M24 -9h16', c.deep, 2, { a: .4 })) +
        F.turned(-2, 0, [[94, 50], [98, 50]], 'orange') + F.turned(-2, 0, [[98, 39], [108, 38], [120, 32], [129, 22], [134, 9]], 'orange') + F.tube([[-2, 37, 101], [-2, 34, 114], [-2, 20, 129], [-2, 0, 136], [-2, -16, 133]], 4.500, 'sun') + F.on(-2, 41, 104, strip(-9, -8, 18, 10, '#fff', 2) + L('M-5 -3h10', R('blue').left, 2.4)) +
        F.on(-2, 39.4, 70, face(m, { gap: 15 }), 1.16);
    },
    // chapter 5: the speed camera, Flash
    camera(m, F) {
      const lit = m === 'wow' || m === 'happy', v = R('lilac'), ray = lit ? [[-24, 12], [24, 12], [0, 20]].map(([s, z]) => F.tube([[s * .9, 8, 146 + z * .5], [s * 1.4, 8, 146 + z * 1.300]], 2.4, 'sun')).join('') : '';
      return F.legs(22, 30) + F.box(0, 0, 28, 106, 60, 82, 'lilac', { r: 12, b: 4 }) + F.onSide(52.200, 0, 28, L('M-18 -12V-62M-10 -12V-62M-2 -12V-62', v.deep, 2.4, { a: .35 }) + `<circle cx="14" cy="-58" r="5" fill="${v.deep}" opacity=".5"/>`) +
        F.box(-28, 0, 110, 26, 26, 9, 'ink', { r: 6, b: 2 }) + F.drum(-28, 0, 119, 8, 6, 'coral', { b: 1.500 }) + F.box(14, 0, 110, 46, 34, 26, 'ink', { r: 5, b: 2 }) + F.plate(14, 18, 115, I.card(36, 16, 3), 1.500, lit ? 'butter' : 'glass') + F.on(14, 18.200, 115, L('M-9 -2V-14M0 -2V-14M9 -2V-14', '#fff', 2.4, { a: .7 })) + ray +
        F.pipe(12, 54, 23, 30, 37, 'ink') + F.pipe(12, 54, 20.500, 37, 48, 'slate') + F.pipe(12, 54, 18.500, 48, 51, 'ink') + F.on(12, 51.200, 54, `<circle r="14.500" fill="${R('blue').deep}"/><circle r="11" fill="${R('blue').left}"/><circle r="5.500" fill="${R('ink').right}"/>` + el(-4.600, -4.600, 3.4, 2.800, '#fff') + el(4.200, 4.600, 1.700, 1.400, '#fff', ' opacity=".7"')) +
        F.on(-38, 30.200, 40, `<circle r="4.500" fill="${R('coral').left}"/>`) + F.on(-4, 30.4, 92, face(m, { gap: 16, mouth: 0 }), 1.18) + ({ talk: 1, happy: 1, sad: 1, ok: 1, wink: 1, smug: 1, wow: 1 }[m] ? F.on(-28, 30.4, 66, { sad: L('M-6 3q6 -6 12 0', INK, 3.4), wow: el(0, 0, 4, 5.500, R('berry').left), ok: L('M-6 -1q6 6 12 0', INK, 3.4), wink: L('M-6 -1q6 6 12 0', INK, 3.4), smug: L('M-6 1q7 4 13 -3', INK, 3.4) }[m] || fill('M-8 -4h16q-1 11 -8 11t-8 -11z', R('berry').left)) : '');
    },
    // chapter 7: Inch, who has a new shape every night
    worm(m, F) {
      const way = t => { const a = Math.PI * (1 - t); return [-24 + 80 * t, 14 - 38 * t, 14 + 88 * Math.sin(a) ** .8]; }, p = []; let last = way(0), gone = 0, next = 0; for (let i = 0; i <= 400; i++) { const q = way(i / 400); gone += Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]); last = q; if (gone >= next) { p.push([...q, 21 - 6 * i / 400]); next += 19 - 5 * i / 400; } }
      const bits = p.slice(2).map(([s, f, z, r], i) => [...F.w(s, f, 0), F.ball(s, f, z, r, i % 2 ? 'mint' : 'leaf')]), [hs, hf, hz] = [-34, 22, 52];
      return I.sorted(bits) + F.drum(-30, 16, 0, 19, 6, 'leaf', { b: 2 }) + F.ball(-30, 16, 20, 21, 'leaf') + F.tube([[hs - 6, hf - 4, hz + 20], [hs - 14, hf - 4, hz + 38]], 2.6, 'wood') + F.ball(hs - 14, hf - 4, hz + 40, 5, 'sun') + F.tube([[hs + 7, hf - 4, hz + 20], [hs + 12, hf - 6, hz + 38]], 2.6, 'wood') + F.ball(hs + 12, hf - 6, hz + 40, 5, 'sun') + F.ball(hs, hf, hz, 31, 'leaf') + F.onBall(hs, hf, hz + 4, 28, face(m, { gap: 12 }), 1, 22);
    },
    // chapter 8: Fork, a tuning fork
    fork(m, F) {
      const U = [[-38, 140], [-38, 34], [-30, 20], [-8, 14], [-8, 0], [8, 0], [8, 14], [30, 20], [38, 34], [38, 140], [18, 140], [18, 78], [12, 70], [-12, 70], [-18, 78], [-18, 140]], hum = m === 'happy' || m === 'talk' || m === 'wow' ? F.on(-52, 0, 146, L('M0 -18q-8 9 0 18M-9 -22q-12 13 0 26', R('sky').right, 3)) + F.on(56, 0, 146, L('M0 -18q8 9 0 18M9 -22q12 13 0 26', R('sky').right, 3)) : '';
      return F.legs(17, 26) + F.ball(0, 0, 32, 11, 'sun') + F.plate(0, 12, 34, I.soft(U, 6), 24, 'azure', { b: 1.500 }) + F.on(0, 12.200, 34, L('M-28 -128V-90M28 -128V-90', '#fff', 3, { a: .5 }) + L('M-29 -46V-36', '#fff', 3, { a: .5 })) + hum + F.on(0, 12.4, 84, face(m, { gap: 14, blush: R('rose').left }), 1.06);
    },
    // chapter 9: Kite, four numbers in a square
    kite(m, F) {
      const D = [[0, 142], [64, 78], [0, 0], [-64, 78]], q = (a, c) => `<path d="M0 -78L${a[0][0]} ${-a[0][1]}L${a[1][0]} ${-a[1][1]}Z" fill="${R(c)[F.l ? 'left' : 'right']}"/>`, z0 = 48, bow = (s, f, z, c, k) => F.ball(s - 7, f, z + 1, 6 * k, c) + F.ball(s + 7, f, z - 1, 6 * k, c) + F.ball(s, f, z, 4 * k, 'white');
      return F.tube([[0, 4, z0 + 2], [10, 2, 38], [-6, 10, 26], [14, 14, 14], [32, 20, 8]], 2.2, 'wood') + bow(3, 4, 40, 'coral', 1) + bow(2, 10, 22, 'sun', 1) + bow(24, 18, 10, 'blue', .9) + F.plate(0, 6, z0, D, 8, 'cream', { b: 1.500 }) + F.on(0, 6.200, z0, q([D[3], D[0]], 'coral') + q([D[0], D[1]], 'sun') + q([D[1], D[2]], 'blue') + q([D[2], D[3]], 'teal') + L('M0 -4V-138M-60 -78H60', R('wood').left, 3.6)) + F.on(0, 6.600, z0 + 80, face(m, { gap: 16 }), 1.3) + F.ball(0, 6, z0 + 144, 4.500, 'wood');
    },
    // chapter 10: Rope, a coil with a loop
    rope(m, F) {
      const c = R('kraft'), twist = (z, r) => [...Array(12)].map((_, i) => { const a = (-40 + i * 15.5) * Math.PI / 180, b = a + .1, p = I.at((r - .5) * Math.cos(a), (r - .5) * Math.sin(a), z + 4), q = I.at((r - .5) * Math.cos(b), (r - .5) * Math.sin(b), z + 19); return L(`M${n1(p[0])} ${n1(p[1])}Q${n1((p[0] + q[0]) / 2 + 3)} ${n1((p[1] + q[1]) / 2)} ${n1(q[0])} ${n1(q[1])}`, c.deep, 2, { a: .45 }); }).join('');
      const turnOf = (z, r, s = 0) => F.turned(s, 0, [[z, r - 5], [z + 4, r - .5], [z + 11, r], [z + 18, r - 1.500], [z + 22, r - 6]], 'kraft') + (s ? '' : twist(z, r));
      return F.legs(22, 26) + turnOf(24, 54) + turnOf(45, 54) + turnOf(66, 53) + turnOf(87, 51) + (() => { const [x, y] = I.at(0, 0, 109); return el(x, y, 27, 13.500, c.deep) + el(x, y + 3, 24, 11, mix(c.deep, '#2b2a4a', .4)); })() +
        F.tube([[-30, -18, 108], [-26, -14, 128], [-14, -10, 158], [10, -8, 168], [24, -4, 150], [10, 2, 130], [-10, 6, 120], [-30, 14, 112]], 7.500, 'kraft') + F.ball(-15, -10, 124, 10, 'coral') + F.tube([[50, 12, 32], [62, 8, 18], [66, -10, 9]], 7.500, 'kraft') + F.ball(66, -11, 9, 9, 'coral') +
        F.onBall(0, 0, 76, 53, face(m, { gap: 15 }), 1.2, 22);
    },
    // chapter 11: Mote, a speck that weighs nothing
    mote(m, F) {
      const V = [], N = 26; for (let i = 0; i < N; i++) { const y = 1 - 2 * (i + .5) / N, r = Math.sqrt(1 - y * y), a = i * 2.39996; V.push([r * Math.cos(a), r * Math.sin(a), y]); }
      const Z = 82, r0 = 42, spike = ([a, b, c], i) => { const k = r0 + (i % 3 ? 17 : 23), p = [a * r0 * .8, b * r0 * .8, Z + c * r0 * .8], q = [a * k, b * k, Z + c * k]; return [a, b, c * .6, I.tube([p, q], 5, 'mauve') + I.ball(...q, 5.4, i % 3 ? 'lilac' : 'sky')]; }, list = V.map(spike), at = ([a, b, c]) => a * .612 + b * .612 + c * .5;
      return F.legs(17, 48) + list.filter(x => at(x) <= .1).sort((a, b) => at(a) - at(b)).map(x => x[3]).join('') + I.ball(0, 0, Z, 46, 'mauve') + list.filter(x => at(x) > .1 && at(x) < .62).sort((a, b) => at(a) - at(b)).map(x => x[3]).join('') + F.onBall(0, 0, Z + 6, 44, face(m, { gap: 14, ink: '#1c1a36', blush: R('rose').left }), 1.18, 26);
    }
  });
})(typeof globalThis !== 'undefined' ? globalThis : this);
