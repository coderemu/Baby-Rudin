/* save.js: what the app remembers. Everything stays in this browser (localStorage key "any-some-2").
   { s: stars per scene, t: points in all, n: Any's notebook, x: exercises, l: letters you have read, w: days with a walk, o: settings }
   The notebook is spaced review: a question that beat you comes back tomorrow, one you answered waits longer each time. */
(function (G) {
  'use strict';
  const KEY = 'any-some-2', WAIT = [1, 1, 3, 7, 16, 35, 90], DEF = { sound: true, buzz: true, calm: false, big: false };
  const blank = () => ({ s: {}, t: { y: 0, a: 0 }, n: {}, x: {}, l: [], w: [], o: { ...DEF } });
  let d = blank();
  // whatever is loaded, from the browser or from a file, only values of the right kind get in
  const num = (v, lo = 0, hi = 1e9) => (Number.isFinite(+v) ? Math.max(lo, Math.min(hi, Math.round(+v))) : lo), each = (o, f) => Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k]) => /^[\w#~.-]{1,60}$/.test(k)).map(([k, v]) => [k, f(v || {})])), list = (a, f) => (Array.isArray(a) ? a.filter(f) : []);
  const clean = p => { const t = p.t || {}, o = p.o || {}; return { ...blank(), s: each(p.s, v => num(v, 0, 3)), t: { y: num(t.y), a: num(t.a) }, n: Object.fromEntries(Object.entries(each(p.n, v => ({ b: num(v.b, 0, WAIT.length - 1), d: num(v.d), x: num(v.x) }))).map(([k, v]) => [k.replace(/#\d+\./, '#'), v])), x: each(p.x, v => ({ ...(num(v.s, 0, 2) ? { s: num(v.s, 0, 2) } : {}), ...(v.t ? { t: String(v.t).slice(0, 2e4) } : {}) })), l: list(p.l, v => /^\w+$/.test(v)), w: list(p.w, Number.isInteger).slice(-400), ...(p.rest ? { rest: num(p.rest, 0, 3) } : {}), o: Object.fromEntries(Object.keys(DEF).map(k => [k, typeof o[k] === 'boolean' ? o[k] : DEF[k]])) }; };
  const read = () => { try { d = clean(JSON.parse(localStorage.getItem(KEY) || '{}')); const old = JSON.parse(localStorage.getItem('any-some-done') || '{}'); for (const k in old) if (!d.s[k]) d.s[k] = 1; } catch (e) { d = blank(); } };
  const write = () => { try { localStorage.setItem(KEY, JSON.stringify(d)); } catch (e) { /* a private window: play on without saving */ } };
  // days are counted in the player's own time zone
  let now = () => new Date(); const day = (t = now()) => Math.floor((t.getTime() - t.getTimezoneOffset() * 6e4) / 864e5);
  read();
  const S = G.Save = {
    get d() { return d; }, write, day, WAIT, clock(f) { now = f; },
    stars: id => d.s[id] || 0,
    star(id, n) { d.s[id] = Math.max(d.s[id] || 0, n); S.walk(); write(); },
    points(y, a) { d.t.y += y; d.t.a += a; write(); },
    opt: k => d.o[k], setOpt(k, v) { d.o[k] = v; write(); },
    // one answer: right moves the question one box up, wrong sends it back to the start
    note(id, ok) { const e = d.n[id], b = ok ? Math.min(WAIT.length - 1, e ? e.b + 1 : 2) : 0; d.n[id] = { b, d: day() + WAIT[b], x: (e ? e.x : 0) + (ok ? 0 : 1) }; write(); },
    due: () => Object.entries(d.n).filter(([, e]) => e.d <= day()).sort((p, q) => p[1].b - q[1].b || q[1].x - p[1].x || p[1].d - q[1].d).map(([id]) => id),
    beaten: () => Object.values(d.n).filter(e => e.b === 0).length, known: () => Object.values(d.n).filter(e => e.b >= 4).length,
    read(id) { if (!d.l.includes(id)) { d.l.push(id); write(); } },
    // an exercise: { s: 1 on it, 2 solved; t: your notes }. Nothing is kept for one you haven't touched
    ex(id, p) { const e = { ...d.x[id], ...p }; if (!e.s) delete e.s; if (!e.t) delete e.t; if (Object.keys(e).length) d.x[id] = e; else delete d.x[id]; write(); if (p.s === 2) S.walk(); },
    // a walk: at least one scene or one notebook round on that day
    walk() { const t = day(); if (d.w[d.w.length - 1] !== t) { d.rest = S.rest(); d.w.push(t); if (d.w.length > 400) d.w = d.w.slice(-400); write(); } },
    week: () => { const t = day(), s = new Set(d.w); return [...Array(7)].map((_, i) => ({ on: s.has(t - 6 + i), today: i === 6, day: (t - 6 + i + 4) % 7 })); },
    // days in a row; one missed day in any seven doesn't break the row
    row() { const s = new Set(d.w); let t = day(), n = 0, last = -99; if (!s.has(t)) t--; for (; ; t--) { if (s.has(t)) n++; else if (n && s.has(t - 1) && (last === -99 || last - t >= 7)) last = t; else break; } return n; },
    // days away are never lost: up to three of them come back as double points on the next walk
    rest: () => { if (!d.w.length) return 0; const l = d.w[d.w.length - 1], t = day(); return l === t ? d.rest || 0 : Math.max(0, Math.min(3, t - l - 1)); },
    out: () => JSON.stringify(d), into(t) { const p = JSON.parse(t); if (!p || typeof p.s !== 'object') throw new Error('This is not a saved game.'); d = clean(p); write(); },
    reset() { d = { ...blank(), o: d.o }; try { localStorage.removeItem('any-some-done'); } catch (e) { /* nothing to remove */ } write(); }
  };
})(typeof globalThis !== 'undefined' ? globalThis : this);
