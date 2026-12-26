/* story.js: the words. One story runs through the whole book:
   Emu can't fly, so every step needs ground under it. Any, the inspector, wants to close the Line, the road of all numbers.
   A scene is a list of steps: talk (story), toy (try it with a friend), quiz (Any's inspection, first to 3), keep (what you take with you).
   Scenes from the book itself live in levels.js. */
(function (G) {
  'use strict';
  const { nice, comma } = G.Boards, x = '<i>x</i>', mi = v => String(v).replace('-', '−');

  /* one title and one hook per chapter; chapters 1 to 11 keep Rudin's order */
  const SPINE = [
    ['Seven years later', 'Emu gets a letter. Nine old friends, nine tools, one gate.'],
    ['The hole in the road', 'The Line is paved with fractions, and there is a hole at √2. Fill every hole.'],
    ['Umbrella season', 'It rains on the Line. Which stretches stay dry with only finitely many umbrellas?'],
    ['Walks that arrive', 'Endless steps, each smaller than the last. When do they get somewhere?'],
    ['Hills without cliffs', 'The road starts to climb. A small step must never mean a big drop.'],
    ['How steep?', 'Any asks for the slope at one single spot.'],
    ['Paving the hills', 'How much paving fits under a curve? Emu counts it in slabs.'],
    ['The road that changes shape', 'One road slowly turns into another. What survives the change?'],
    ['Famous roads', '<i>e</i>, sine and cosine, and how to build almost any tune out of waves.'],
    ['Leaving the Line', 'One direction is no longer enough. Emu walks into open country.'],
    ['Around the edge', 'What happens inside gets settled at the edge.'],
    ['Weighing dust', 'How long is a road made of dust? Any brings the scales.']
  ];

  const pickFrom = (a, r) => a[Math.floor(r() * a.length)], int = (r, a, b) => a + Math.floor(r() * (b - a + 1));
  const gcd = (a, b) => (b ? gcd(b, a % b) : a), lcm = (a, b) => a / gcd(a, b) * b;

  const SCENES = [
    /* ---------------- 0.1 ---------------- */
    { id: 'letter', no: '0.1', name: 'The letter', tool: 'Letters', friend: 'parcel', hue: 'violet', steps: [
      { k: 'talk', cast: [['emu', .3]], lines: [
        ['n', '', 'This is Emu, and Emu is you. Emus can’t fly, so every single step needs ground under it.'],
        ['n', '', 'The ground is a long road called the Line. It has one spot for every number. Emu used to walk it every day. That was seven years ago.'],
        ['parcel', 'talk', 'Special delivery! You might want to sit down.', { add: ['parcel', .72] }],
        ['any', 'smug', 'The Line has a hole in it. I am closing the whole road, unless you can prove it’s safe. Every step of it.', { prop: 'letter', from: 'The letter says' }],
        ['emu', 'sad', 'Prove it? I don’t even remember what <i>x</i> is.'],
        ['parcel', 'happy', 'I’m <i>x</i>! There’s a number inside me, and you just don’t know it yet. That’s all a letter ever is.']] },
      { k: 'toy', board: 'scale', who: 'parcel', init: { a: 2, b: 1, c: 7 },
        say: S => S.a === 1 && !S.b ? 'It was 3 all along!' : 'Two of me and 1 brick weigh the same as 7 bricks. What’s inside me?',
        tell: S => S.a === 1 && !S.b ? 'You never opened the parcel. You only kept the scale level.' : 'Do the same thing to both sides, and the scale stays level.',
        ctl: (S, U) => [U.btn(S.b === .5 ? 'Take half a brick off both sides' : 'Take 1 brick off both sides', () => { S.c -= S.b; S.b = 0; U.bump(); }, { off: !S.b }), U.btn('Cut both sides in half', () => { S.a /= 2; S.b /= 2; S.c /= 2; U.bump(); }, { off: S.a !== 2 })],
        after: S => { S.open = S.a === 1 && !S.b ? S.c : null; }, done: S => S.a === 1 && !S.b },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'talk', 'You opened a parcel. Adorable. Now open mine. First to three points wins.']] },
      { k: 'quiz', board: 'scale', gen(i, r) {
        const half = i === 1, a = half ? .5 : i ? int(r, 3, 5) : int(r, 2, 3), v = half ? 2 * int(r, 2, 6) : int(r, 2, i ? 9 : 6), b = int(r, 1, i ? 9 : 5), c = a * v + b, eq = `${half ? `half of ${x}, plus ${b}, is ${c}` : `${a}${x} + ${b} = ${c}`}`;
        return { a: half ? 0 : a, half, b, c, weights: true, type: 'num', min: 0, max: 20, start: 1, right: v, ask: half ? `Half a parcel and ${b} bricks weigh ${c}. What number is ${x}?` : `${eq}. What number is ${x}?`, hint: half ? `Take ${b} off both sides. That leaves half of ${x}.` : `Take ${b} off both sides first. Then split what’s left into ${a} equal parts.`,
          show: (S, n) => { S.R.open = n; return (half ? n / 2 : a * n) + b - c; }, why: (ok, n) => ok ? `${half ? `Half of ${n}` : `${a} × ${n}`} plus ${b} is ${c}. The scale is level.` : `With ${n} inside, the left side weighs ${nice((half ? n / 2 : a * n) + b)}, not ${c}. Take ${b} off both sides and ${half ? `half of ${x} is ${c - b}, so ${x} is ${v}` : `${a}${x} = ${c - b}, so ${x} = ${v}`}.` }; } },
      { k: 'keep', lines: ['A letter is a number you haven’t met yet.', 'Do the same thing to both sides, and an equation stays true.'], show: `3${x} + 2 = 14 → 3${x} = 12 → ${x} = 4`, book: 'Rudin uses letters for numbers and for sets from the first page on, and for functions a little later.' }] },

    /* ---------------- 0.2 ---------------- */
    { id: 'parts', no: '0.2', name: 'Equal parts', tool: 'Fractions', friend: 'orange', hue: 'blue', steps: [
      { k: 'talk', cast: [['emu', .28]], lines: [
        ['n', '', 'Emu set off the same morning. The first friend was already waiting by the road.'],
        ['orange', 'happy', 'Emu! Seven years! Do you still remember fractions?', { add: ['orange', .72] }],
        ['emu', 'ok', 'There’s a top, a bottom and a line. That’s all I’ve got.'],
        ['orange', 'talk', 'That’s most of it. The bottom says how many equal parts you cut. The top says how many you take.']] },
      { k: 'toy', board: 'slices', who: 'orange', init: { p: 1, q: 2, seen: [] },
        say: S => S.p * 2 === S.q && S.q !== 2 ? `${S.p}/${S.q} and 1/2. Same spot, different name.` : 'You’re standing at 1/2. Find another name for the same spot.',
        tell: S => S.p * 2 === S.q && S.q !== 2 ? `Cut each half into ${S.q / 2}, and you get ${S.q} parts. You still take the same amount of orange.` : 'Change the bottom number, then the top. Watch the marker on the road.',
        ctl: (S, U) => [U.step('Top: parts you take', () => S.p, v => { S.p = v; }, 0, 12, () => S.q), U.step('Bottom: parts you cut', () => S.q, v => { S.q = v; if (S.p > v) S.p = v; }, 1, 12)], done: S => S.p * 2 === S.q && S.q !== 2 },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'smug', 'Same spot, different name. Very sweet. Let’s see you tell two spots apart.']] },
      { k: 'quiz', board: 'slices', gen(i, r) {
        if (i % 3 === 2) { const [l, h] = pickFrom([[[1, 2], [2, 3]], [[1, 3], [1, 2]], [[2, 3], [3, 4]], [[3, 4], [4, 5]], [[1, 4], [1, 3]]], r), a = l[0] / l[1], b = h[0] / h[1], w = b - a, m = lcm(l[1], h[1]) * 2; return { k: 'btw', l, r: h, view: [a - w * 1.1, b + w * 1.1], type: 'frac', start: [1, 2], ask: `Name a fraction between ${l.join('/')} and ${h.join('/')}.`, hint: `Cut both into ${m} parts: ${l.join('/')} is ${l[0] * m / l[1]}/${m}, and ${h.join('/')} is ${h[0] * m / h[1]}/${m}. What sits between?`, check: (p, q) => p / q > a + 1e-12 && p / q < b - 1e-12, why: (ok, p, q) => ok ? `${p}/${q} lands on the yellow part, between ${l.join('/')} and ${h.join('/')}.` : `${p}/${q} is ${Math.abs(p / q - a) < 1e-9 || Math.abs(p / q - b) < 1e-9 ? 'exactly on the edge' : p / q < a ? 'too small' : 'too big'}. Cut both into ${m} parts and take ${l[0] * m / l[1] + 1}/${m}.` }; }
        const [l, h] = pickFrom([[[3, 4], [2, 3]], [[2, 3], [5, 8]], [[3, 8], [1, 3]], [[5, 6], [3, 4]], [[2, 5], [1, 2]], [[3, 5], [2, 3]], [[1, 6], [1, 4]], [[4, 5], [3, 4]]], r), d = lcm(l[1], h[1]), big = l[0] / l[1] > h[0] / h[1] ? 0 : 1;
        return { k: 'cmp', l, r: h, lcd: d, type: 'pick', opts: [[l.join('/'), 0], [h.join('/'), 1]], right: big, ask: 'Which one is more orange?', hint: `Cut both into ${d} parts. Then you can count.`, why: () => `Cut both into ${d} parts: ${l.join('/')} is ${l[0] * d / l[1]}/${d} and ${h.join('/')} is ${h[0] * d / h[1]}/${d}.` }; } },
      { k: 'keep', lines: ['<i>p</i>/<i>q</i> means: cut into <i>q</i> equal parts and take <i>p</i>.', 'To compare two fractions, cut both into the same number of parts.', 'Between any two fractions there is always another one. Halfway works.'], show: '1/2 = 6/12 &lt; 7/12 &lt; 8/12 = 2/3', book: 'Chapter 1 starts with fractions and asks if they are enough to pave the whole Line.' }] },

    /* ---------------- 0.3 ---------------- */
    { id: 'claw', no: '0.3', name: 'The open claw', tool: 'Order', friend: 'crab', hue: 'teal', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['n', '', 'The road ran along the beach, and something on the beach was waving. With both claws.'],
        ['crab', 'talk', 'Careful! My claws only open one way: toward the bigger number.', { add: ['crab', .72] }],
        ['emu', 'ok', 'Always?'],
        ['crab', 'happy', '2 &lt; 5. See? The wide side faces the 5, and the point pokes the 2.']] },
      { k: 'toy', board: 'claws', who: 'crab', init: { a: 2, b: 5, neg: false, flips: 0 }, v: { flip: 1 }, grab: true,
        say: S => S.neg ? 'Everyone traded places! The bigger one is the smaller one now.' : S.flips ? 'And back again.' : 'Move the two markers. My claw follows the bigger one.',
        tell: S => S.flips ? 'Multiplying by −1 turns the whole Line around 0. So the order flips too. Forget that, and Any wins.' : 'Then multiply both by −1 and watch the road turn around.',
        ctl: (S, U) => [U.step('First', () => S.a, v => { S.a = v; }, -6, 6, null, mi), U.step('Second', () => S.b, v => { S.b = v; }, -6, 6, null, mi), U.btn('Multiply both by −1', () => { S.neg = !S.neg; S.flips++; U.to('flip', S.neg ? -1 : 1, 900); U.bump(); })],
        point: (S, type, px) => { const v = Math.max(-6, Math.min(6, Math.round(G.Boards.vAt(px)))) * (S.neg ? -1 : 1); if (type === 'down') S.h = Math.abs(v - S.a) <= Math.abs(v - S.b) ? 'a' : 'b'; S[S.h] = v; }, done: S => S.flips > 0 },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'talk', 'Pointy things. Finally, something I like. My turn to point.']] },
      { k: 'quiz', board: 'claws', gen(i, r) {
        const P = [
          () => { const a = -int(r, 1, 5), b = -int(r, 1, 6); return a === b ? P[0]() : { la: mi(a), lb: mi(b), a, b, sign: a < b ? '<' : '>', ask: 'Which way does the claw open?', why: `${mi(Math.max(a, b))} is further right on the road, so it is the bigger one.` }; },
          () => { const n = int(r, 2, 5), e = n - 2; return { la: '−x', lb: '−' + n, a: -e, b: -n, hide: 1, sign: '>', ask: `${x} is less than ${n}. What about −${x} and −${n}?`, why: `The road turns around, so ${x} &lt; ${n} becomes −${x} &gt; −${n}. The picture shows ${x} = ${e}.` }; },
          () => { const n = pickFrom([4, 5, 10], r); return { la: '1/x', lb: '1/' + n, sign: '<', ask: `${x} is bigger than ${n}. What about 1/${x} and 1/${n}?`, why: `A bigger bottom means more cuts, so each part gets smaller. That makes 1/${x} the smaller one.` }; },
          () => ({ la: '1/10', lb: '1/50', sign: '>', ask: 'Which way does the claw open?', why: 'One orange cut into 10 gives bigger parts than one orange cut into 50.' }),
          () => { const n = int(r, 1, 2); return { la: '−2x', lb: '−' + 2 * n, a: -2 * (n + 1), b: -2 * n, hide: 1, sign: '<', ask: `${x} is bigger than ${n}. What about −2${x} and −${2 * n}?`, why: `Times 2 keeps the order. The minus flips it. The picture shows ${x} = ${n + 1}.` }; },
          () => { const n = int(r, 1, 3), m = int(r, 1, 3); return { la: 'x + ' + m, lb: String(n + m), a: n + m - 1.5, b: n + m, hide: 1, sign: '<', ask: `${x} is less than ${n}. What about ${x} + ${m} and ${n + m}?`, why: `Both take ${m} steps to the right. Nobody overtakes anybody.` }; }];
        const R = P[[0, 1, 2, 5, 4, 3][i % 6]](); return { ...R, why: () => R.why, type: 'pick', opts: [['&lt;', '<'], ['&gt;', '>']], right: R.sign, hint: 'Further right on the road is bigger. A minus turns the road around.' }; } },
      { k: 'keep', lines: ['&lt; opens toward the bigger number.', 'Add the same to both sides: the order stays. Multiply by a minus: it flips.', 'Bigger bottom, smaller fraction.'], show: `${x} &lt; 4 → −${x} &gt; −4 &nbsp; and &nbsp; 1/50 &lt; 1/10`, book: '1.17 and 1.18 turn these into rules. Many proofs in the book are chains of &lt;.' }] },

    /* ---------------- 0.4 ---------------- */
    { id: 'far', no: '0.4', name: 'How far?', tool: 'Distance', friend: 'snail', hue: 'orchid', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['n', '', 'Emu meets Snail on the road. The distance from one mark to the next mark is 1 step.'],
        ['snail', 'talk', 'I walk from 2 to 7. I count 5 steps.', { add: ['snail', .7] }],
        ['emu', 'ok', 'How many steps are there from 7 to 2?'],
        ['snail', 'happy', 'There are 5 steps again. The number of steps is the <b>distance</b>. The direction does not change the distance.']] },
      { k: 'toy', board: 'trail', who: 'snail', init: { a: 1, b: 3 }, grab: true, point: (S, type, px) => { const v = Math.max(-4, Math.min(8, Math.round(G.Boards.tAt(px)))); if (type === 'down') S.h = Math.abs(v - S.a) <= Math.abs(v - S.b) ? 'a' : 'b'; S[S.h] = v; },
        say: S => Math.abs(S.a - S.b) === 5 ? 'The distance is 5 steps.' : S.was ? 'Move the flags again, or go to the next page.' : 'Move the flags. Make the distance 5 steps.',
        tell: S => { const d = S.a - S.b, w = `${mi(S.a)} − ${S.b < 0 ? `(${mi(S.b)})` : S.b}`; return `The distance from ${mi(S.a)} to ${mi(S.b)} is ${Math.abs(d)}. We write |${w}| = ${Math.abs(d)}. ${d < 0 ? 'The two bars remove the minus sign.' : 'The two bars mean “distance”.'}`; },
        ctl: (S, U) => [U.step('First flag', () => S.a, v => { S.a = v; }, -4, 8, null, mi), U.step('Second flag', () => S.b, v => { S.b = v; }, -4, 8, null, mi)], done: S => Math.abs(S.a - S.b) === 5 },
      // the quiz has to stay the fifth step: the notebook knows its questions by that place
      { k: 'toy', board: 'trail', who: 'snail', init: { a: 4, b: 5, near: 3, seen: [5] }, grab: true, point: (S, type, px) => { S.b = Math.max(-4, Math.min(8, Math.round(G.Boards.tAt(px)))); }, after: S => { if (!S.seen.includes(S.b)) S.seen.push(S.b); },
        say: S => S.seen.some(v => v <= 1) && S.seen.some(v => v >= 7) ? 'I can be at each position between 1 and 7. I cannot be at 1 or at 7.' : S.seen.some(v => v >= 7) ? 'The limit on the right is 7. Now move me to the left until the distance is 3.' : S.seen.some(v => v <= 1) ? 'The limit on the left is 1. Now move me to the right until the distance is 3.' : 'My distance to the flag must be less than 3. Move me to the right until the distance is 3.',
        tell: S => S.seen.some(v => v <= 1) && S.seen.some(v => v >= 7) ? `We write |${x} − 4| &lt; 3. The letter ${x} is the position of Snail. Read: “The distance from ${x} to 4 is less than 3.”` : `Snail is at ${mi(S.b)}. The distance is |${mi(S.b)} − 4| = ${Math.abs(S.b - 4)}. ${Math.abs(S.b - 4)} is ${Math.abs(S.b - 4) < 3 ? '' : 'not '}less than 3. This position is ${Math.abs(S.b - 4) < 3 ? '' : 'not '}permitted.`,
        ctl: (S, U) => [U.step('Snail', () => S.b, v => { S.b = v; }, -4, 8, null, mi)], done: S => S.seen.some(v => v <= 1) && S.seen.some(v => v >= 7) },
      { k: 'toy', board: 'trail', who: 'snail', init: { band: true, c: -2, r: 1, goal: [2, 3] },
        say: S => S.c === 2 && S.r === 3 ? 'The stretch is correct. The centre is 2, and the reach is 3.' : S.was ? 'Set a different centre or reach. Then read the formula.' : 'Make a stretch from −1 to 5. Set the centre and the reach.',
        tell: S => `Your stretch is |${x} ${S.c < 0 ? '+ ' + -S.c : '− ' + S.c}| &lt; ${S.r}. ${S.c < 0 ? `The centre is ${mi(S.c)}, and ${x} − (${mi(S.c)}) is equal to ${x} + ${-S.c}.` : 'The centre is the middle position. The reach is the distance from the centre to each end.'}`,
        ctl: (S, U) => [U.step('Centre', () => S.c, v => { S.c = v; }, -4, 8, null, mi), U.step('Reach', () => S.r, v => { S.r = v; }, 1, 5)], done: S => S.c === 2 && S.r === 3 },
      { k: 'quiz', board: 'trail', gen(i, r) {
        if (i % 3 === 0) { const a = -int(r, 1, 4), b = int(r, 1, 7), sw = r() < .5, [p, q] = sw ? [b, a] : [a, b]; return { k: 'dist', a: p, b: q, type: 'num', min: 0, max: 14, start: 0, right: b - a, ask: `Calculate |${mi(p)} − ${q < 0 ? '(' + mi(q) + ')' : q}|.`, hint: 'Count the steps between the two flags.', why: () => `The distance from ${mi(a)} to ${b} is ${b - a} steps. The direction does not change the distance.` }; }
        const c = i % 3 === 1 ? int(r, 2, 5) : -int(r, 1, 2), rr = int(r, 1, 2); return { k: 'band', c, r: rr, type: 'band', start: [1, 1], ask: `Set the stretch for |${x} ${c < 0 ? '+ ' + -c : '− ' + c}| &lt; ${rr}.`, hint: c < 0 ? `${x} + ${-c} is equal to ${x} − (${mi(c)}). The number after that minus sign is the centre. The number after &lt; is the reach.` : `The number after the minus sign is the centre. The number after &lt; is the reach.`, check: (a, b) => a === c && b === rr, why: () => `The centre is ${mi(c)}, and the reach is ${rr}. The stretch goes from ${mi(c - rr)} to ${mi(c + rr)}. The two ends are not in the stretch.` }; } },
      { k: 'keep', lines: ['|<i>a</i> − <i>b</i>| is the distance from <i>a</i> to <i>b</i>.', `|${x} − 3| &lt; 2 means: the distance from ${x} to 3 is less than 2.`, `|${x} + 3| is the distance from ${x} to −3.`], show: `|${x} − 3| &lt; 2 → 1 &lt; ${x} &lt; 5`, book: 'Rudin uses the letter ε for the reach.' }] },

    /* ---------------- 0.5 ---------------- */
    { id: 'root', no: '0.5', name: 'The square beet', tool: 'Squares and roots', friend: 'beet', hue: 'orange', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['beet', 'talk', 'I’m a square root.', { add: ['beet', .7] }],
        ['emu', 'ok', 'You’re a beet.'],
        ['beet', 'wink', 'A square one. With a root. And I only grow in square beds.']] },
      { k: 'toy', board: 'bed', who: 'beet', init: { s: 3 }, v: { max: 5 }, after: S => { S.txt = String(S.s); S.area = String(S.s * S.s); S.mood = S.s === 4 ? 'happy' : 'ok'; },
        say: S => S.s === 4 ? 'Side 4, area 16. So 4 is the square root of 16.' : `Side ${S.s}, area ${S.s * S.s}. Now make me a bed with area 16.`, tell: S => S.s === 4 ? 'Squaring goes from the side to the area. The root goes back.' : 'The area is the side times itself: we write <i>s</i>².',
        ctl: (S, U) => [U.step('Side', () => S.s, v => { S.s = v; }, 1, 5)], done: S => S.s === 4 },
      { k: 'toy', board: 'bed', who: 'beet', init: { s: 1.3, target: 2, span: .32 }, v: { max: 2.1 }, after: S => { S.txt = S.s.toFixed(3); S.area = (S.s * S.s).toFixed(4); S.mood = Math.abs(S.s * S.s - 2) < .001 ? 'wow' : 'ok'; },
        say: S => Math.abs(S.s * S.s - 2) < .001 ? 'So close! But not exactly 2. Try the next one up.' : 'Now the awkward order: a bed with area exactly 2.', tell: S => Math.abs(S.s * S.s - 2) < .001 ? '1.414 gives 1.999396. 1.415 gives 2.002225. Add more decimals and you get closer, but you never land on 2.' : 'Drag the side. Use − and + for the last little steps.',
        ctl: (S, U) => [U.range('Side', () => S.s, v => { S.s = Math.round(v * 1000) / 1000; }, 1.3, 1.5, .001, v => v.toFixed(3))], done: S => Math.abs(S.s * S.s - 2) < .001 },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'happy', 'There it is. That’s my hole! The spot is called √2, and no fraction will ever stand on it.'], ['emu', 'wow', 'None at all?'], ['any', 'smug', 'None. I’ll prove that to you in Chapter 1. First, three points.']] },
      { k: 'quiz', board: 'bed', gen(i, r) {
        if (i % 3 === 0) { const n = int(r, 6, 12); return { type: 'num', min: 1, max: 13, start: 5, right: n, s0: 5, vmax: 13, ask: `I want a bed with area ${n * n}. How long is the side?`, hint: `Which number times itself is ${n * n}?`, live: (S, a) => { S.s = a; S.txt = String(a); S.area = S.shown ? String(a * a) : '?'; }, why: (ok, a) => ok ? `${n} × ${n} = ${n * n}, so √${n * n} = ${n}.` : `${a} × ${a} is ${a * a}. The one you want is ${n}, because ${n} × ${n} = ${n * n}.` }; }
        if (i % 3 === 1) { const s = pickFrom([1.5, 1.4, 1.42, 1.41, 1.45], r), a = +(s * s).toFixed(4); return { type: 'pick', opts: [['Less than 2', 0], ['More than 2', 1]], right: a > 2 ? 1 : 0, s0: s, target: 2, span: .45, vmax: 2.1, ask: `The side is ${s}. Is the area more or less than 2?`, hint: `Work out ${s} × ${s}.`, live: S => { S.s = s; S.txt = String(s); S.area = S.shown ? String(a) : '?'; }, blind: true, why: () => `${s} × ${s} = ${a}.` }; }
        return { type: 'dec', min: 1.38, max: 1.45, step: .001, start: 1.39, target: 2, span: .06, vmax: 2.1, ask: 'Give me a side whose area is less than 0.01 away from 2.', hint: 'Try something a little above 1.41.', live: (S, a) => { S.s = a; S.txt = a.toFixed(3); S.area = S.shown ? (a * a).toFixed(4) : '?'; }, blind: true, check: a => Math.abs(a * a - 2) < .01, why: (ok, a) => `${a.toFixed(3)} × ${a.toFixed(3)} = ${(a * a).toFixed(4)}. That is ${Math.abs(a * a - 2).toFixed(4)} away from 2${ok ? ', close enough.' : '.'}` }; } },
      { k: 'keep', lines: ['<i>s</i>² is the area of a square with side <i>s</i>. The square root goes back from the area to the side.', '√2 is the side when the area is 2. Fractions get as close as you like, but never land on it.'], show: '1.414² = 1.999396 &lt; 2 &lt; 2.002225 = 1.415²', book: 'This is Example 1.1, the very first thing Rudin proves.' }] },

    /* ---------------- 0.6 ---------------- */
    { id: 'jar', no: '0.6', name: 'In or out', tool: 'Sets', friend: 'jar', hue: 'pink', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['jar', 'talk', 'I hold things. That’s my whole personality.', { add: ['jar', .7] }],
        ['emu', 'ok', 'What kind of things?'],
        ['jar', 'happy', 'Any kind! Numbers, points, other jars. If 6 is in me, you write 6 ∈ Jar. If not, then not.']] },
      { k: 'toy', board: 'hoops', who: 'jar', init: { nameA: 'A: even', nameB: 'B: 3 times table', todo: [4, 9, 6, 7, 12, 3], placed: [], cur: 4 }, tap: true,
        say: S => S.cur == null ? 'Lovely. Everything in its place.' : S.oops ? `Hm, no. ${S.oops}` : `Where does ${S.cur} go?`, tell: S => S.cur == null ? '6 and 12 are in <b>both</b> hoops. We write <i>A</i> ∩ <i>B</i> for that part. In <b>at least one</b> hoop is <i>A</i> ∪ <i>B</i>.' : 'Tap the right part of the picture, or use the buttons.',
        ctl: (S, U) => (S.cur == null ? [] : [['Only A', 'A'], ['Both', 'AB'], ['Only B', 'B'], ['Outside', 'O']].map(([t, z]) => U.btn(t, () => SCENES.find(s => s.id === 'jar').steps[1].put(S, z, U), { key: 1 }))),
        put(S, z, U) { const n = S.cur, e = n % 2 === 0, t = n % 3 === 0, right = e && t ? 'AB' : e ? 'A' : t ? 'B' : 'O'; if (z === right) { S.placed.push([n, z]); S.oops = ''; S.cur = S.todo[S.placed.length] ?? null; } else S.oops = `${n} is ${e ? 'even' : 'not even'}, and it is ${t ? '' : 'not '}in the 3 times table.`; U.bump(); }, point(S, type, px, py, U) { if (type === 'down' && S.cur != null && py > 48) this.put(S, G.Boards.zone(px, py), U); }, done: S => S.cur == null },
      { k: 'talk', cast: [['emu', .28], ['jar', .72]], lines: [['jar', 'talk', 'Stretches of road are sets too. A square bracket keeps the end, and a round one drops it.'], ['jar', 'ok', 'So [0, 1] has both ends, and (0, 1] has 1 but not 0. One missing point. You’d be amazed how much trouble that makes.']] },
      { k: 'quiz', board: 'stretch', gen(i, r) {
        if (i % 3 === 2) { const both = r() < .5, pl = Array.from({ length: 12 }, (_, k) => k + 1).filter(n => n % 2 === 0 || n % 3 === 0); return { board: 'hoops', type: 'num', min: 0, max: 12, start: 0, right: both ? 2 : 8, sets: { nameA: 'A: even', nameB: 'B: 3 times table', placed: pl.map(n => [n, n % 6 === 0 ? 'AB' : n % 2 === 0 ? 'A' : 'B']), cur: null }, light: n => (both ? n % 6 === 0 : true), ask: `Numbers from 1 to 12. How many are in <i>A</i> ${both ? '∩' : '∪'} <i>B</i>?`, hint: both ? '∩ means in both hoops at once.' : '∪ means in at least one hoop. Count each number once.', why: () => both ? 'Only 6 and 12 are in both hoops. That makes 2.' : '2, 3, 4, 6, 8, 9, 10 and 12 are in at least one hoop. That makes 8.' }; }
        const lo = int(r, 0, 2), hi = lo + int(r, 1, 3), lc = r() < .5, hc = i ? !lc : r() < .5, end = r() < .5, pt = end ? hi : lo, yes = end ? hc : lc, name = `${lc ? '[' : '('}${lo}, ${hi}${hc ? ']' : ')'}`; return { lo, hi, lc, hc, pt, yes, name, type: 'pick', opts: [['Yes', true], ['No', false]], right: yes, ask: `Is ${pt} in ${name}?`, hint: 'Square bracket: the end is in. Round bracket: the end is out.', why: () => `The bracket at ${pt} is ${yes ? 'square, so the end is in' : 'round, so the end is out'}.` }; } },
      { k: 'keep', lines: [`${x} ∈ <i>A</i> means ${x} is in <i>A</i>.`, '<i>A</i> ∪ <i>B</i>: in at least one. <i>A</i> ∩ <i>B</i>: in both.', '[0, 1] keeps its ends. (0, 1) drops them.'], show: '1 ∈ (0, 1] &nbsp; but &nbsp; 0 ∉ (0, 1]', book: 'Chapter 2 asks which sets keep their edges. That one missing point comes back there.' }] },

    /* ---------------- 0.7 ---------------- */
    { id: 'post', no: '0.7', name: 'One letter, one house', tool: 'Functions', friend: 'postbox', hue: 'sky', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['postbox', 'talk', 'Put a number in. I send it to one address. Always one. Never two.', { add: ['postbox', .72] }],
        ['emu', 'ok', 'What if I post the same number twice?'],
        ['postbox', 'happy', 'Same address. I’m boring like that. People love me for it.']] },
      { k: 'toy', board: 'post', who: 'postbox', init: { f: v => 2 * v + 1, rule: '2_x_ + 1', x: 0, pts: [], yl: -7, yh: 9, curve: false },
        after: S => { S.curve = S.pts.length >= 4; S.pmood = S.curve ? 'happy' : 'ok'; },
        say: S => S.curve ? 'Join the dots and you see every letter at once. That’s a graph.' : S.pts.length ? `${mi(S.last)} went to house ${mi(2 * S.last + 1)}. Post another.` : 'My rule today: double it, then add 1. Post four different numbers.', tell: S => S.curve ? 'We write <i>f</i>(<i>x</i>) = 2<i>x</i> + 1. Read it as: <i>f</i> sends <i>x</i> to 2<i>x</i> + 1.' : 'Along the bottom is what you post. Up the side is where it goes.',
        ctl: (S, U) => [U.step('Your number', () => S.x, v => { S.x = v; }, -3, 3, null, mi), U.btn('Post it', () => { if (!S.pts.includes(S.x)) S.pts.push(S.x); S.last = S.x; const next = [0, 1, -1, 2, -2, 3, -3].find(v => !S.pts.includes(v)); if (next != null) S.x = next; U.bump(); }, { key: 1 })], done: S => S.curve },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'talk', 'A machine that never surprises anyone. How dreadful. Let me ask it something.']] },
      { k: 'quiz', board: 'post', gen(i, r) {
        if (i % 3 === 1) { const M = [[[0, 0], [1, 1], [2, 2]], [[0, 1], [1, 1], [2, 1]], [[0, 0], [0, 1], [1, 2], [2, 2]]], o = [0, 1, 2].sort(() => r() - .5), maps = o.map(k => M[k]), right = o.indexOf(2); return { k: 'map', maps, right, type: 'pick', opts: [['A', 0], ['B', 1], ['C', 2]], ask: 'Which one is <b>not</b> a function?', hint: 'Look for a marble with two arrows.', why: () => `In ${'ABC'[right]}, one marble goes to two houses. Three marbles sharing one house is fine.` }; }
        if (i % 3 === 2) return { sets: { f: v => v * v, rule: '_x_²', yl: -1.4, yh: 9.6, curve: true, x: null }, level: 4, shownPts: [2, -2], type: 'pick', opts: [['Only 2', 0], ['2 and −2', 1], ['16', 2]], right: 1, ask: `<i>f</i>(${x}) = ${x}². Which numbers go to house 4?`, hint: 'The dashed line is house 4. Where does the curve cross it?', why: () => '2 × 2 is 4, and (−2) × (−2) is 4 too. Two letters may share a house.' };
        const sq = r() < .55, a = -int(r, 2, 3), f = sq ? v => v * v : v => 3 * v - 1, rule = sq ? '_x_²' : '3_x_ − 1'; return { sets: { f, rule, yl: sq ? -1.4 : -11, yh: sq ? 9.6 : 9, curve: false, x: null }, shownPts: [a], type: 'num', min: -12, max: 12, start: 0, right: f(a), ask: `<i>f</i>(${x}) = ${sq ? `${x}²` : `3${x} − 1`}. Where does ${mi(a)} go?`, hint: sq ? 'A minus times a minus is a plus.' : `First 3 × (${mi(a)}). Then take away 1.`, why: () => sq ? `(${mi(a)}) × (${mi(a)}) = ${f(a)}. Two minuses make a plus.` : `3 × (${mi(a)}) = ${mi(3 * a)}, and one less is ${mi(f(a))}.` }; } },
      { k: 'keep', lines: ['<i>f</i>(<i>x</i>) is the place where <i>f</i> sends <i>x</i>.', 'One input has exactly one output. Two inputs may share one.'], show: '<i>f</i>(<i>x</i>) = <i>x</i>² → <i>f</i>(3) = 9 = <i>f</i>(−3)', book: 'This is Definition 2.1. Chapter 4 asks: does a small step in always give a small step out?' }] },

    /* ---------------- 0.8 ---------------- */
    { id: 'cloud', no: '0.8', name: 'The cloud’s promise', tool: 'If and then', friend: 'cloud', hue: 'blue', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['cloud', 'talk', 'I’ll make you a promise. <b>If</b> I rain, <b>then</b> the road gets wet.', { add: ['cloud', .7] }],
        ['emu', 'ok', 'And if you don’t rain?'],
        ['cloud', 'ok', 'Then I promised you nothing.']] },
      { k: 'toy', board: 'promise', who: 'cloud', init: { said: {} }, tap: true, bg: 1,
        say: S => S.sel === 1 ? 'That’s the only one! I rained, and the road stayed dry. Liar, liar.' : S.sel === 0 ? 'No, that’s me keeping my word.' : S.sel === 2 ? 'I didn’t rain. Someone washed the road. I never said I was the only way.' : S.sel === 3 ? 'No rain, no wet road. Nothing broken.' : 'Four pictures. Which one would make me a liar?', tell: S => S.sel === 1 ? 'A promise “if <i>P</i>, then <i>Q</i>” breaks in one way only: <i>P</i> happens and <i>Q</i> doesn’t.' : 'Tap a picture.',
        ctl: (S, U) => ['Rain, wet road', 'Rain, dry road', 'Sun, wet road', 'Sun, dry road'].map((t, i) => U.btn(t, () => SCENES.find(s => s.id === 'cloud').steps[1].hit(S, i, U), { key: 1, on: () => S.sel === i })), hit(S, i, U) { S.sel = i; S.said[i] = ['kept', 'liar', 'no promise', 'no promise'][i]; U.bump(); }, point(S, type, px, py, U) { if (type === 'down') { const i = G.Boards.cardAt(px, py); if (i >= 0) this.hit(S, i, U); } }, done: S => S.sel === 1 },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'happy', 'Promises! I live for broken promises. Which ones are broken?']] },
      { k: 'quiz', board: 'promise', gen(i, r) {
        const YN = [['Yes', 'y'], ['No', 'n'], ['Can’t tell', '?']], BF = [['Broken', 'b'], ['Still fine', 'f']], P = [
          { rain: -1, rain2: -1, wet: 1, opts: YN, right: '?', ask: 'The road is wet. Did it rain?', hint: 'The promise says what rain does. Does it say what a wet road means?', why: 'Rain makes the road wet, but so does a hose. The promise doesn’t run backwards.' },
          { rain: -1, rain2: 0, wet: 0, opts: YN, right: 'n', ask: 'The road is dry. Did it rain?', hint: 'Suppose it had rained. What would the road look like?', why: 'If it had rained, the road would be wet. It’s dry, so it didn’t rain. That turn always works.' },
          { num: '35', opts: BF, right: 'f', ask: '“If a number ends in 0, it divides by 5.” But 35 divides by 5 and doesn’t end in 0. Broken?', hint: 'Which numbers is the promise about?', why: 'The promise is only about numbers that end in 0. 35 isn’t one of them.' },
          { num: '_x_ = 1/2', opts: BF, right: 'b', ask: `“If ${x} &gt; 0, then ${x}² ≥ ${x}.” Try ${x} = 1/2. Broken?`, hint: 'Half of a half is a quarter.', why: '1/2 is above 0, but its square is 1/4, which is smaller than 1/2. One broken case is enough.' },
          { num: '_x_ = −3', opts: BF, right: 'f', ask: `“If ${x} &gt; 2, then ${x}² &gt; 4.” Here ${x} = −3, and ${x}² = 9. Broken?`, hint: `Is ${x} = −3 even covered by the promise?`, why: '−3 is not above 2, so the promise says nothing about it.' }];
        const R = P[[r() < .5 ? 0 : 1, 3, r() < .5 ? 1 : 2, 4, 0, 2][i % 6]]; return { ...R, type: 'pick', why: () => R.why }; } },
      { k: 'keep', lines: ['“If <i>P</i>, then <i>Q</i>” breaks in one way only: <i>P</i> happens and <i>Q</i> doesn’t.', 'No <i>Q</i>? Then no <i>P</i>. That turn always works.', '“If <i>Q</i>, then <i>P</i>” is a different promise.'], show: 'rain → wet &nbsp; so &nbsp; dry → no rain', book: 'Every theorem is a promise like this one. A single broken case kills it.' }] },

    /* ---------------- 0.9 ---------------- */
    { id: 'domino', no: '0.9', name: 'All of them, forever', tool: 'Induction', friend: 'domino', hue: 'violet', steps: [
      { k: 'talk', cast: [['emu', .26]], lines: [
        ['domino', 'happy', 'There’s no end to us! Want to knock over every single one?', { add: ['domino', .7] }],
        ['emu', 'sad', 'All of you? I only have two feet.'],
        ['domino', 'talk', 'Then you need two things. Push the first one. And stand us close enough.']] },
      { k: 'toy', board: 'fall', who: 'domino', init: { push: false, reach: false, tried: '' }, v: { fall: 0 },
        say: S => S.tried === 'all' ? 'All of us! Number 10, number 1,000, every one!' : S.tried === 'far' ? 'The first one fell. The second never felt a thing.' : S.tried === 'none' ? 'Nobody moved.' : 'Set us up, then let go.', tell: S => S.tried === 'all' ? 'You didn’t knock over infinitely many dominoes. You did <b>two</b> things, and the rest followed.' : 'Which two things do you need, so that every domino falls?',
        ctl: (S, U) => [U.toggle('Push the first one', () => S.push, v => { S.push = v; U.to('fall', 0, 0); S.tried = ''; U.bump(); }), U.toggle('Stand them close', () => S.reach, v => { S.reach = v; U.to('fall', 0, 0); S.tried = ''; U.bump(); }), U.btn('Let go', () => { U.set('fall', 0); if (S.push) U.to('fall', S.reach ? 9 : 1.2, S.reach ? 1700 : 700, u => u); U.later(S.push ? (S.reach ? 1500 : 800) : 200, () => { S.tried = !S.push ? 'none' : S.reach ? 'all' : 'far'; U.bump(); }); }, { key: 1 })], done: S => S.tried === 'all' },
      { k: 'toy', board: 'fall', who: 'domino', init: { sq: true, n: 1 },
        say: S => `${Array.from({ length: S.n }, (_, k) => 2 * k + 1).join(' + ')} = ${S.n * S.n}. ${S.n < 5 ? 'Add a layer.' : 'A square. Every time.'}`, tell: S => S.n < 5 ? 'Same trick with numbers: 1 + 3 + 5 + … Each new layer wraps around the last one.' : `A square with side <i>n</i> needs 2<i>n</i> + 1 more tiles to become the next square. That’s the push from each one to the next.`,
        ctl: (S, U) => [U.btn(`Add ${2 * S.n + 1} tiles`, () => { S.n++; U.bump(); }, { key: 1, off: S.n > 5 })], done: S => S.n >= 5 },
      { k: 'talk', cast: [['emu', .28], ['any', .74]], lines: [['any', 'smug', '“And so on, forever.” Everybody says that. I like to check one in the middle.']] },
      { k: 'quiz', board: 'fall', gen(i, r) {
        if (i % 3 === 0) { const n = int(r, 4, 6); return { k: 'sq', n, still: 1, type: 'num', min: 0, max: 50, start: 10, right: n * n, ask: `${Array.from({ length: n }, (_, k) => 2 * k + 1).join(' + ')}. How much is that?`, hint: `It makes a square. How long is its side?`, why: () => `${n} layers make a square with side ${n}, and ${n} × ${n} = ${n * n}.` }; }
        if (i % 3 === 1) { const n = int(r, 4, 6); return { k: 'sq', n, type: 'num', min: 0, max: 25, start: 5, right: 2 * n + 1, ask: `This square is ${n} by ${n}. How many tiles turn it into ${n + 1} by ${n + 1}?`, hint: `One more column, one more row, and the corner.`, why: () => `${n} for the new column, ${n} for the new row, and 1 for the corner: ${2 * n + 1}.` }; }
        const n = int(r, 5, 9); return { k: 'row', n, type: 'pick', opts: [['All of them', 0], [`Only 1 to ${n - 1}`, 1], ['None', 2]], right: 1, ask: `The first one falls. They stand close. But I glued number ${n} to the floor. Which ones fall?`, hint: 'What does each domino need, to fall?', why: () => `The chain stops at number ${n}. “Each one knocks over the next” has to hold for every single one.` }; } },
      { k: 'keep', lines: ['Show it for the first one.', 'Show that each one gives the next one.', 'Then it is true for all of them.'], show: '<i>n</i>² + (2<i>n</i> + 1) = (<i>n</i> + 1)²', book: 'This is called induction. Rudin uses it quietly all through the book.' }] }
  ];

  G.Story = { SPINE, SCENES, mi };
})(typeof globalThis !== 'undefined' ? globalThis : this);
