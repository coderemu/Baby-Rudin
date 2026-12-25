/* core.js: exact arithmetic, the rule language, and Any's attacks.
   No screen code in here, so it can be tested on its own (see test.js notes at the end).
   Every win or loss in the game is decided with exact fractions, never with rounded decimals. */
(function (G) {
  'use strict';

  /* ---------- exact fractions ---------- */
  const abs = a => (a < 0n ? -a : a);
  const gcd = (a, b) => { a = abs(a); b = abs(b); while (b) [a, b] = [b, a % b]; return a; };
  class Q {
    constructor(n, d = 1n) {
      if (d === 0n) throw new RangeError('divide by zero');
      if (d < 0n) { n = -n; d = -d; }
      const g = gcd(n, d) || 1n;
      this.n = n / g; this.d = d / g;
    }
    static of(v) {
      if (v instanceof Q) return v;
      if (typeof v === 'bigint') return new Q(v);
      const s = String(v), m = /^(-?)(\d*)\.?(\d*)(?:e(-?\d+))?$/i.exec(s);
      if (!m) throw new TypeError('not a number: ' + s);
      let n = BigInt((m[2] || '0') + m[3]), d = 10n ** BigInt(m[3].length);
      if (m[4]) { const e = BigInt(m[4]); if (e < 0n) d *= 10n ** -e; else n *= 10n ** e; }
      return new Q(m[1] ? -n : n, d);
    }
    add(b) { return new Q(this.n * b.d + b.n * this.d, this.d * b.d); }
    sub(b) { return new Q(this.n * b.d - b.n * this.d, this.d * b.d); }
    mul(b) { return new Q(this.n * b.n, this.d * b.d); }
    div(b) { return new Q(this.n * b.d, this.d * b.n); }
    cmp(b) { const t = this.n * b.d - b.n * this.d; return t < 0n ? -1 : t > 0n ? 1 : 0; }
    floor() { return this.n >= 0n ? this.n / this.d : -((-this.n + this.d - 1n) / this.d); }
    ceil() { return -new Q(-this.n, this.d).floor(); }
    num() { return Number(this.n) / Number(this.d); }
  }
  const q = (a, b = 1) => new Q(BigInt(a), BigInt(b));

  /* ---------- the rule language ----------
     A rule is a list of tiles: numbers, letters, + − × ÷ and brackets.
     The keypad only offers tiles that fit, so a rule can be unfinished but never garbled. */
  const isVal = t => /^[\w.εδ]+$/.test(t);
  function fits(tiles, t) {
    const last = tiles[tiles.length - 1];
    const open = tiles.filter(k => k === '(').length - tiles.filter(k => k === ')').length;
    const afterVal = last !== undefined && (isVal(last) || last === ')');
    if (t === ')') return open > 0 && afterVal;
    if (t === '(' || isVal(t)) return !afterVal;
    return afterVal; // + − × ÷
  }
  function parse(tiles) {
    let i = 0;
    const peek = () => tiles[i];
    function sum() { let a = prod(); while (peek() === '+' || peek() === '−') { const o = tiles[i++]; a = { o, a, b: prod() }; } return a; }
    function prod() { let a = atom(); while (peek() === '×' || peek() === '÷') { const o = tiles[i++]; a = { o, a, b: atom() }; } return a; }
    function atom() {
      const t = tiles[i++];
      if (t === '(') { const a = sum(); if (tiles[i++] !== ')') throw new SyntaxError('bracket'); return a; }
      if (t === undefined || !isVal(t)) throw new SyntaxError('unfinished');
      return /^[\d.]+$/.test(t) ? { k: Q.of(t) } : { v: t };
    }
    const a = sum();
    if (i !== tiles.length) throw new SyntaxError('extra');
    return a;
  }
  const complete = tiles => { try { parse(tiles); return true; } catch (e) { return false; } };
  function run(a, env) {
    if (a.k) return a.k;
    if (a.v) return env[a.v];
    const x = run(a.a, env), y = run(a.b, env);
    return a.o === '+' ? x.add(y) : a.o === '−' ? x.sub(y) : a.o === '×' ? x.mul(y) : x.div(y);
  }
  const uses = (a, v) => (a.v ? a.v === v : a.k ? false : uses(a.a, v) || uses(a.b, v));

  /* ---------- a small proof checker for "rule > 1/w for every w > 0" ----------
     The rule becomes a quotient of two polynomials in w. If every coefficient of the
     difference is 0 or more, the difference is positive for every positive w. That is a proof,
     not a test. If the check does not settle it, the game says so. */
  const Z = q(0), ONE = q(1);
  const trim = p => { while (p.length > 1 && p[p.length - 1].n === 0n) p.pop(); return p; };
  const pad = (p, q2, f) => trim(Array.from({ length: Math.max(p.length, q2.length) }, (_, i) => f(p[i] || Z, q2[i] || Z)));
  const padd = (p, r) => pad(p, r, (a, b) => a.add(b)), psub = (p, r) => pad(p, r, (a, b) => a.sub(b));
  const pmul = (p, r) => { const o = Array(p.length + r.length - 1).fill(Z); p.forEach((a, i) => r.forEach((b, j) => { o[i + j] = o[i + j].add(a.mul(b)); })); return trim(o); };
  const isZero = p => p.every(c => c.n === 0n);
  function ratio(a) {
    if (a.k) return [[a.k], [ONE]];
    if (a.v) return [[Z, ONE], [ONE]];
    const [p1, q1] = ratio(a.a), [p2, q2] = ratio(a.b);
    if (a.o === '×') return [pmul(p1, p2), pmul(q1, q2)];
    if (a.o === '÷') { if (isZero(p2)) throw new RangeError('divide by zero'); return [pmul(p1, q2), pmul(q1, p2)]; }
    return [(a.o === '+' ? padd : psub)(pmul(p1, q2), pmul(p2, q1)), pmul(q1, q2)];
  }
  const allPos = p => p.every(c => c.n >= 0n) && !isZero(p);
  function proveGapRule(a) {
    if (uses(a, 'x') || uses(a, 'y')) return { proved: false };
    let P, D;
    try { [P, D] = ratio(a); } catch (e) { return { proved: false }; }
    const W = [Z, ONE];
    let num = psub(pmul(W, P), D), den = pmul(W, D);
    if (den.every(c => c.n <= 0n)) { num = num.map(c => new Q(-c.n, c.d)); den = den.map(c => new Q(-c.n, c.d)); }
    if (!allPos(num) || !allPos(den)) return { proved: false };
    // write the difference out when the bottom is a single power of w
    const nz = den.map((c, i) => [c, i]).filter(([c]) => c.n !== 0n);
    let extra = null;
    if (nz.length === 1) {
      const [c, k] = nz[0];
      extra = num.map((v, i) => [v.div(c), i - k]).filter(([v]) => v.n !== 0n).map(([v, e]) => {
        const s = v.d === 1n ? String(v.n) : v.n + '/' + v.d;
        if (e === 0) return s;
        const pw = Math.abs(e) === 1 ? 'w' : 'w^' + Math.abs(e);
        return e > 0 ? (s === '1' ? pw : s + pw) : s + '/' + pw;
      }).join(' + ');
    }
    return { proved: true, extra };
  }

  /* ---------- Any's attacks ---------- */
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  // The gap. Exact: is there a whole number p with x < p/q < y ?
  function cutInGap(x, y, cuts) {
    const p = x.mul(new Q(cuts)).floor() + 1n;             // first cut strictly after x
    return new Q(p, cuts).cmp(y) < 0 ? p : null;
  }
  function gapRounds(seed = 7) {
    const r = rng(seed), out = [];
    const ri = (a, b) => a + Math.floor(r() * (b - a + 1));
    for (let i = 0; i < 700; i++) {                         // gaps of every ordinary size
      const x = q(ri(-5e6, 5e6), 1e6), w = new Q(BigInt(ri(100, 999)), 10n ** BigInt(ri(2, 11)));
      out.push([x, x.add(w)]);
    }
    for (let i = 0; i < 200; i++) {                         // very small gaps
      const x = new Q(BigInt(ri(1, 1e9)), 10n ** 9n), w = new Q(BigInt(ri(1, 99)), 10n ** BigInt(ri(12, 24)));
      out.push([x, x.add(w)]);
    }
    for (let i = 0; i < 100; i++) {                         // the nasty ones: both ends sit on cuts
      const n = [4, 2, 5, 1, 3, 10, 8, 100, 7, 64][i % 10] * (1 + Math.floor(i / 10)), j = ri(-3, 3) * (i % 3) + 1;
      out.push([q(j, n), q(j + 1, n)]);
    }
    return out;
  }
  // The same crack, shown with the simplest numbers that still break the rule.
  let easy;
  function easyGaps() {
    if (easy) return easy;
    easy = [];
    for (const n of [2, 4, 3, 5, 10, 1, 8, 6]) for (const j of [1, 0, 2, 3]) for (const k of [1, 2]) easy.push([q(j, n), q(j + k, n)]);
    for (let k = 1; k <= 26; k++) for (const x of ['0.3', '0.41421356', '0']) easy.push([Q.of(x), Q.of(x).add(new Q(1n, 10n ** BigInt(k)))]);
    return easy;
  }
  const play = (a, x, y) => {
    const w = y.sub(x); let cuts, bad = false;
    try { cuts = run(a, { x, y, w }).ceil(); } catch (e) { cuts = 1n; bad = true; }
    if (cuts < 1n) cuts = 1n;
    return cutInGap(x, y, cuts) === null ? { x, y, w, q: cuts, bad, step: new Q(1n, cuts).cmp(w) } : null;
  };
  function attackGapRule(tiles, seed) {
    const a = parse(tiles), rounds = gapRounds(seed);
    for (let i = 0; i < rounds.length; i++) {
      const hit = play(a, rounds[i][0], rounds[i][1]);
      if (!hit) continue;
      let show = hit;
      for (const [x, y] of easyGaps()) { const e = play(a, x, y); if (e) { show = e; break; } }
      return { ok: false, round: i + 1, total: rounds.length, ...show };
    }
    return { ok: true, total: rounds.length };
  }

  // The window, for f(x) = 1/x. The widest δ that still wins is εx²/(1 + εx).
  const widest = (e, x) => e.mul(x).mul(x).div(ONE.add(e.mul(x)));
  // Is δ safe at x? All t in the domain with |t − x| < δ must give |1/t − 1/x| < ε.
  const safe = (e, x, d) => d.cmp(widest(e, x)) <= 0;
  // One t that beats a δ that is too wide.
  function killer(e, x, d, lo = Z) {
    const edge = x.sub(widest(e, x)), left = x.sub(d), from = left.cmp(lo) > 0 ? left : lo;
    return from.add(edge).div(q(2));
  }
  /* h is what the player put in the empty slot of δ = ε·h² ÷ (1 + ε·h).
     order 'late': x is on the table before δ. order 'early': δ comes first, so Any sees δ, then picks x. */
  function attackWindowRule(h, order, lo, seed = 11) {
    const r = rng(seed), total = 1000, sci = (a, b) => { const e = a + r() * (b - a), m = 1 + Math.floor(r() * 9), k = Math.floor(e); return k < 0 ? new Q(BigInt(m), 10n ** BigInt(-k)) : new Q(BigInt(m) * 10n ** BigInt(k)); };
    for (let i = 0; i < total; i++) {
      const e = i ? sci(-4, 2) : q(1, 2);
      let x;
      if (order === 'early') {
        const hv = h === 'a' ? lo : h === 'ε' ? e : Q.of(h);
        x = lo.n === 0n ? hv.div(q(2)) : lo;                // Any's best answer
        if (x.cmp(ONE) > 0) x = ONE;
        if (i % 2 && lo.n !== 0n) x = lo.add(ONE.sub(lo).mul(q(Math.floor(r() * 1000), 1000)));
      } else {
        x = sci(-6, -0.01); if (x.cmp(ONE) > 0) x = ONE;
        if (x.cmp(lo) < 0) x = lo;
      }
      const hv = h === 'x' ? x : h === 'a' ? lo : h === 'ε' ? e : Q.of(h);
      const d = widest(e, hv);
      if (!safe(e, x, d)) return { ok: false, round: i + 1, total, e, x, d, t: killer(e, x, d, lo) };
    }
    return { ok: true, total };
  }

  // Umbrellas. Keep the first N of (1/(n+2), 1/n) plus the big one; r is the reach of the one over 0 (or null).
  function wetPart(K, N, r) {
    if (K === 'unbounded') return [N ? N - 0.2 : 0, Infinity];
    const from = r || 0, to = N ? 1 / (N + 1) : 1;
    return r && N && r > to ? null : [from, to];            // r = 1/(N+1) exactly still leaves one wet point
  }

  // Steering a sum. nums 'h': 1, −1/2, 1/3, …   nums 's': 1, −1/4, 1/9, …
  function steer(lo, hi, K, nums, below = '+', above = '−') {
    const p = nums === 's' ? 2 : 1, out = new Float64Array(K + 1), sign = new Int8Array(K + 1);
    let s = 0, odd = 1, even = 2, up = true;
    for (let k = 1; k <= K; k++) {
      if (up && s > hi) up = false; else if (!up && s < lo) up = true;
      const plus = (up ? below : above) === '+';
      if (plus) { s += 1 / odd ** p; odd += 2; } else { s -= 1 / even ** p; even += 2; }
      out[k] = s; sign[k] = plus ? 1 : -1;
    }
    return { tot: out, sign, odd, even };
  }

  G.Core = { Q, q, fits, parse, complete, run, uses, proveGapRule, cutInGap, gapRounds, attackGapRule, widest, safe, killer, attackWindowRule, wetPart, steer, rng };
})(typeof globalThis !== 'undefined' ? globalThis : this);
