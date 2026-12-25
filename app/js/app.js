/* app.js: the engine. Every scene has the same rhythm: story, try, inspection or play, keep.
   A scene is { id, no, name, friend, hue, wall, place, items, steps }. Steps come from story.js and levels.js. */
(function () {
  'use strict';
  /* boards.js decides once whether the page keeps still (system setting or the switch in Settings) */
  const { complete, fits } = Core, B = Boards, { nice, comma } = B, $ = s => document.querySelector(s);
  const RM = B.still;
  const NAMES = { emu: 'You', any: 'Any', parcel: 'Parcel', orange: 'Orange', crab: 'Crab', snail: 'Snail', beet: 'Beet', jar: 'Jar', postbox: 'Postbox', cloud: 'Cloud', domino: 'Domino', slab: 'Slab', camera: 'Flash', worm: 'Inch', fork: 'Fork', kite: 'Kite', rope: 'Rope', mote: 'Mote' };
  const el = (t, p = {}, ...kids) => { const n = document.createElement(t); for (const k in p) { if (k === 'html') n.innerHTML = p[k]; else if (k === 'on') for (const e in p.on) n.addEventListener(e, p.on[e]); else if (k in n && k !== 'style' && k !== 'list') n[k] = p[k]; else n.setAttribute(k, p[k]); } n.append(...kids.filter(x => x != null)); return n; };
  const clone = o => Object.fromEntries(Object.entries(o || {}).map(([k, v]) => [k, Array.isArray(v) ? v.map(x => (Array.isArray(x) ? x.slice() : x && x.constructor === Object ? { ...x } : x)) : v && v.constructor === Object ? { ...v } : v]));
  const STAR = on => Icon('star', 'star' + (on ? ' on' : '')), stars = n => [0, 1, 2].map(k => STAR(k < n)).join('');
  const TICK = ok => Icon(ok ? 'yes' : 'no');
  // formulas stay in one piece: no line break around + − = < and friends
  const deep = a => lean(a).replace(/\{([^}]+)\}/g, '<sub>$1</sub>');
  const lean = a => a.replace(/(?<![A-Za-z])([a-zA-Z])(?![A-Za-z])/g, '<i>$1</i>'), small = t => B.flat(String(t)).replace(/\^([^^<>]+)\^/g, (m, a) => `<sup>${deep(a)}</sup>`).replace(/~([^~<>]+)~/g, (m, a) => `<sub>${deep(a)}</sub>`);
  // a short bracket stays on one line, and so does a dash with its bracket: [A, B], (t − α), f′(x)
  const hold = h => h.replace(/[([](?:[^()[\]]|\([^()]*\))*[)\]]/g, m => (m.replace(/<[^>]+>|&\w+;/g, '').length <= 14 ? m.replace(/ (?![^<]*>)/g, '\u00a0') : m)).replace(/([′″])\(/g, '$1\u2060(');
  const nb = t => hold(small(t)).replace(/(\([^()\s]{1,14},) (?=[^()\s]{1,14}\))/g, '$1\u00a0').replace(/ ([−+=×÷≤≥·∈∉∩∪]|&lt;|&gt;)(?= )/g, '\u00a0$1').replace(/([−+=×÷≤≥·∈∉∩∪]|&lt;|&gt;) (?=\S)/g, '$1\u00a0');
  const g = window.Game = { scenes: [], by: {}, V: {}, S: null };
  const V = g.V;

  /* ---------- clock and canvas ---------- */
  let sc = null, i = 0, st = null, vd = null, score = { you: 0, any: 0, wrong: 0, won: 0, lost: 0 }, hinted = false, timers = [], raf = 0, slow = 0; const tw = new Map();
  const later = g.later = (ms, f) => { const me = st, s0 = sc; timers.push(setTimeout(() => { if (st === me && sc === s0) f(); }, ms)); };
  const ease = u => 1 - (1 - u) ** 3;
  const to = g.to = (k, v, ms = 600, e = ease) => { if (RM || !ms || V[k] === undefined) { V[k] = v; tw.delete(k); } else tw.set(k, { a: V[k], b: v, t0: performance.now(), ms, e }); kick(); };
  const kick = g.kick = () => { if (!raf) raf = requestAnimationFrame(frame); };
  const cv = $('#cv'), ctx = cv.getContext('2d'); let W = 0, H = 0;
  const board = () => (st.k === 'talk' ? 'stage' : g.S && g.S.R && g.S.R.board) || st.board;
  function frame(t) {
    raf = 0; if (!st || st.k === 'keep') return;
    for (const [k, o] of tw) { const u = Math.min(1, Math.max(0, (t - o.t0) / o.ms)); V[k] = o.a + (o.b - o.a) * o.e(u); if (u >= 1) tw.delete(k); }
    draw(t); clearTimeout(slow); if (tw.size) kick(); else if (!RM && !document.hidden && (st.k === 'talk' || board() === 'umbrellas')) slow = setTimeout(kick, st.k === 'talk' ? 30 : 0);
  }
  function draw(t) { if (!W || !g.S || !st || st.k === 'keep') return; const d = Math.min(3, devicePixelRatio || 1); ctx.setTransform(d, 0, 0, d, 0, 0); ctx.clearRect(0, 0, W, H); B.F = B.HUE[sc.hue]; if (g.S.before) g.S.before(); ctx.save(); B[board()](ctx, W, H, V, g.S, t || 0); ctx.restore(); } // save: a gradient left over from the last frame would make the first pattern slow
  new ResizeObserver(() => { const r = $('#tray').getBoundingClientRect(), d = Math.min(3, devicePixelRatio || 1); W = r.width; H = r.height; cv.width = Math.round(W * d); cv.height = Math.round(H * d); draw(performance.now()); }).observe($('#tray'));
  document.addEventListener('visibilitychange', kick); Art.onready = kick; Icon.fill();
  g.size = () => [W, H]; g.draw = draw;

  /* ---------- controls ---------- */
  let live = [];
  const btn = g.btn = (label, f, o = {}) => { const b = el('button', { className: 'btn w' + (o.cls ? ' ' + o.cls : ''), type: 'button', html: `<span>${nb(label)}</span>`, disabled: !!o.off, on: { click: f } }); if (o.on) live.push(() => b.setAttribute('aria-pressed', !!o.on())); if (o.lock) live.push(() => { b.disabled = !!o.lock(); }); return b; };
  // press and hold repeats
  const pm = (t, label, f) => { let hold, rep, n = 0; const b = el('button', { type: 'button', className: 'pm', innerHTML: t, 'aria-label': label, on: { click: () => { if (n < 2) f(); n = 0; }, pointerdown: () => { n = 0; hold = setTimeout(() => { rep = setInterval(() => { if (b.disabled) return stop(); n += 2; f(); }, 80); }, 380); } } }), stop = () => { clearTimeout(hold); clearInterval(rep); }; for (const e of ['pointerup', 'pointercancel', 'pointerleave']) b.addEventListener(e, stop); return b; };
  const U = g.U = {
    btn, to, later, set: (k, v) => { V[k] = v; tw.delete(k); kick(); }, bump: () => { g.S._k = (g.S._k || 0) + 1; if (st.after) st.after(g.S); render(); },
    step(label, get, set, min, max, cap, fmt = v => v) { const out = el('output', { 'aria-live': 'polite' }), lim = () => (cap ? Math.min(max, cap()) : max), go = d => () => { const v = get() + d; if (v >= min && v <= lim()) { set(v); tick(); } }, m = pm('−', label + ': less', go(-1)), p = pm('+', label + ': more', go(1)); live.push(() => { const v = get(); out.innerHTML = small(fmt(v)); out.className = out.textContent.length > 4 ? 't' : ''; m.disabled = v <= min; p.disabled = v >= lim(); }); const words = max - min < 40 && [...Array(max - min + 1)].some((_, i) => String(fmt(min + i)).replace(/[_~^]|<[^>]+>/g, '').length > 5); return el('div', { className: words ? 'stp line' : 'stp', role: 'group', 'aria-label': label }, el('span', { html: label }), el('div', { className: 'n' }, m, out, p)); },
    toggle(label, get, set) { return btn(label, () => { set(!get()); }, { on: get }); },
    range: (label, get, set, min, max, step, fmt = v => v) => U.rng({ label, get, set, min, max, step, fmt }),
    // o: label, get, set, min, max, and one of step (even steps) or log (whole numbers on a stretched scale)
    rng(o) {
      const N = o.log ? 1000 : Math.round((o.max - o.min) / o.step), f = p => (o.log ? Math.round(o.min * (o.max / o.min) ** (p / N)) : o.min + (o.max - o.min) * p / N), h = v => (o.log ? Math.log(Math.max(v, o.min) / o.min) / Math.log(o.max / o.min) * N : (v - o.min) / (o.max - o.min) * N), id = 'r' + Math.random().toString(36).slice(2, 7);
      const inp = el('input', { type: 'range', id, min: 0, max: N, step: 1, value: h(o.get()) }), out = el('output', { htmlFor: id }), d = o.log ? 1 : (o.max - o.min) / N * (o.nudge || 1), put = v => { o.set(Math.max(o.min, Math.min(o.max, v))); tick(); };
      inp.addEventListener('input', () => { o.set(f(+inp.value)); tick(inp); }); live.push(src => { if (src !== inp) inp.value = h(o.get()); out.innerHTML = small(o.fmt(o.get())); inp.setAttribute('aria-valuetext', out.textContent); });
      return el('div', { className: 'rng' }, el('label', { htmlFor: id }, el('span', { html: o.label }), out), pm('−', 'Less', () => put(o.get() - d)), inp, pm('+', 'More', () => put(o.get() + d)));
    },
    // a number you can type; big: thousands and × 10
    num(name, get, set, o = {}) {
      const min = o.min == null ? 0 : o.min, max = o.max == null ? 1e12 : o.max, show = v => comma(v).replace('-', '−'), inp = el('input', { inputMode: min < 0 ? 'text' : 'numeric', autocomplete: 'off', 'aria-label': name, value: show(get()) }), put = v => { set(Math.max(min, Math.min(max, Math.round(v)))); tick(); };
      inp.addEventListener('input', () => { const neg = /[-−]/.test(inp.value), d = inp.value.replace(/\D/g, ''); set(Math.max(min, Math.min(max, (neg ? -1 : 1) * (d ? +d : 0)))); tick(inp); }); inp.addEventListener('blur', () => { inp.value = show(get()); }); inp.addEventListener('focus', () => inp.select()); inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.stopPropagation(); $('#main').click(); } });
      const m = pm('−', name + ': one less', () => put(get() - 1)), p = pm('+', name + ': one more', () => put(get() + 1)); live.push(src => { if (src !== inp) inp.value = show(get()); m.disabled = get() <= min; p.disabled = get() >= max; });
      return el('div', { className: 'num' + (o.big ? ' big' : '') }, m, inp, p, o.big ? el('button', { type: 'button', className: 'pm t', textContent: '×10', 'aria-label': name + ': times 10', on: { click: () => put(get() * 10 || 10) } }) : null);
    },
    seg: (label, opts, get, set) => { const bs = opts.map(([v, t]) => el('button', { type: 'button', className: 'key', textContent: t, on: { click: () => { set(v); tick(); } } })); live.push(() => bs.forEach((b, k) => { const on = get() === opts[k][0]; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); })); return el('div', { className: 'seg', role: 'group', 'aria-label': label }, el('span', { textContent: label }), el('div', {}, ...bs)); },
    tiles: (label, keys, get, set) => { const bs = keys.map(t => el('button', { type: 'button', className: 'key', html: letter(t), on: { click: () => { set(t); tick(); } } })); live.push(() => bs.forEach((b, k) => b.classList.toggle('on', get() === keys[k]))); return el('div', { className: 'keys', role: 'group', 'aria-label': label }, el('span', { textContent: label, style: 'font-weight:700' }), ...bs); },
    lines(list, get, set, cls) { return el('ol', { className: 'lines' }, ...list.map((t, k) => { const n = el('li', {}, el('button', { type: 'button', html: nb(t), on: { click: () => { set(k); tick(); } } })); live.push(() => { const was = n.className; n.className = cls || (get() === k ? 'on' : k < get() ? 'past' : 'wait'); if (was === 'wait' && n.className === 'on') requestAnimationFrame(() => n.scrollIntoView({ block: 'nearest', behavior: RM ? 'auto' : 'smooth' })); }); return n; })); },
    // the rule builder of 1.20(b)
    builder(KEYS, get, edited) {
      const slot = el('span', { className: 'slot', 'aria-live': 'polite' }), press = t => { const r = get(); if (t === '⌫') r.pop(); else if (t === 'C') r.length = 0; else if (fits(r, t)) r.push(t); else return; edited(); tick(); }, keys = KEYS.map(t => el('button', { type: 'button', className: 'key', html: letter(t), on: { click: () => press(t) } }));
      live.push(() => { const r = get(); slot.innerHTML = r.map(t => `<span>${letter(t)}</span>`).join('') + '<span class="caret"></span>'; keys.forEach((k, n) => { k.disabled = !fits(r, KEYS[n]); }); });
      U.key = e => { const m = { '*': '×', '/': '÷', '-': '−', Backspace: '⌫' }[e.key] || e.key; if (m === '⌫' || KEYS.includes(m)) { e.preventDefault(); press(m); return true; } return false; };
      return [el('div', { className: 'rule' }, el('span', { html: '<i>q</i> = round up' }), slot), el('div', { className: 'keys' }, ...keys, el('button', { type: 'button', className: 'key', textContent: '⌫', 'aria-label': 'Delete the last tile', on: { click: () => press('⌫') } }), el('button', { type: 'button', className: 'key', textContent: 'Clear', on: { click: () => press('C') } }))];
    },
    live: f => live.push(f), el
  };
  const letter = g.letter = t => (/^[a-zεδ]$/.test(t) ? `<i>${t}</i>` : t);

  /* ---------- the kinds of step ---------- */
  const next = g.next = () => { Sound.play('page'); if (i + 1 < sc.steps.length) mount(i + 1); else location.hash = sc.last ? sc.last[1] : 'book'; };
  const set = g.set = p => { Object.assign(g.S, p); render(); };
  const K = {
    talk: {
      mount(back) { g.S = { place: st.place || sc.place, seed: sc.seed, line: back ? st.lines.length - 1 : 0 }; this.go(g.S.line); },
      go(j) {
        const S = g.S, cast = st.cast.map(([who, x]) => ({ who, x, mood: 'ok' })); S.line = j; S.prop = 0; S.from = ''; S.on = -1;
        for (let k = 0; k <= j; k++) { const [who, mood, , o = {}] = st.lines[k]; if (o.add) cast.push({ who: o.add[0], x: o.add[1], mood: 'ok', fresh: k === j }); if (k < j) continue; S.on = o.from ? -1 : cast.findIndex(c => c.who === who); if (S.on >= 0) cast[S.on].mood = mood || 'ok'; for (const w in o.react || {}) { const c = cast.find(z => z.who === w); if (c) c.mood = o.react[w]; } S.prop = o.prop || 0; S.from = o.from || ''; }
        S.cast = cast; cast.forEach((c, k) => { if (c.fresh) { V['x' + k] = c.x > .5 ? 1.25 : -.25; to('x' + k, c.x, 620); } else V['x' + k] = c.x; }); V.in = 0; to('in', 1, 620, u => u); { const [w, , t] = st.lines[j]; if (w !== 'n') Sound.voice(w, t); }
      },
      view() { const S = g.S, [who, mood, t] = st.lines[S.line], end = S.line === st.lines.length - 1 && i === sc.steps.length - 1; return { say: who === 'n' ? ['', '', t] : [who, mood, t, S.from], tx: S.on >= 0 ? S.cast[S.on].x : null, key: 'l' + S.line, pop: 1, main: end && sc.last ? [sc.last[0], next] : ['Next', () => { if (S.line + 1 < st.lines.length) { this.go(S.line + 1); render(); } else next(); }] }; },
      back() { if (g.S.line > 0) { this.go(g.S.line - 1); render(); return true; } return false; }
    },
    toy: {
      mount() { g.S = clone(st.init); Object.assign(V, st.v || {}); if (st.start) st.start(g.S, U); if (st.after) st.after(g.S); },
      view() { const S = g.S, done = !!st.done(S), k = S._k || 0; if (done && !S.was) { S.was = true; hop('you'); } return { say: [st.who, done ? 'happy' : 'ok', st.say(S)], tell: st.tell(S), ctl: () => st.ctl(S, U), key: k, grab: st.grab, main: done || S.was ? ['Next', next] : ['Skip this', next, 'quiet'] }; }
    },
    quiz: {
      n: 0, old: [], mount() { this.n = 0; this.old = []; if (!st.fixed) { score.you = score.any = score.won = score.lost = 0; } this.goal = st.goal || 3; this.ask(); },
      ask() { let R, sig, tries = 0; do { R = st.fixed ? st.fixed[this.n] : st.gen(this.n, Core.rng((Date.now() + this.n * 7919 + tries * 104729) >>> 0)); sig = JSON.stringify([R.ask, R.a, R.b, R.c, R.l, R.r, R.pt]); } while (!st.fixed && this.old.includes(sig) && ++tries < 40); this.old.push(sig); this.R = R; this.a = R.type === 'pick' ? null : Array.isArray(R.start) ? R.start.slice() : R.start; hinted = false; for (const k in V) delete V[k]; tw.clear(); Object.assign(V, { flip: 1, tilt: 0, fall: 0, max: R.vmax || 4 }, R.v); g.S = { R, place: sc.place, seed: sc.seed, who: sc.friend, seen: [], said: {}, shown: false, ...clone(R.sets), blind: R.blind, target: R.target, span: R.span, light: R.light, level: R.level }; if (R.s0) g.S.s = R.s0; this.live(); },
      live() { const S = g.S, a = this.a, R = this.R; if (R.type === 'frac') [S.p, S.q] = a; if (R.type === 'band') [S.c, S.r] = a; if (R.live) R.live(S, a); },
      ctl() {
        const R = this.R, me = this, set = v => { me.a = v; me.live(); };
        const short = R.type === 'pick' && R.opts.every(([t]) => t.replace(/&\w+;|<[^>]+>/g, '.').length < 6); if (R.type === 'pick') return R.opts.map(([t, v]) => el('button', { type: 'button', className: 'btn w pick' + (R.wide ? ' wide' : '') + (short ? ' sym' : '') + (R.opts.length === 3 ? ' tri' : ''), html: `<span>${t}</span>`, on: { click: () => me.check(v) } }));
        if (R.type === 'num') return [U.num('Your answer', () => me.a, set, { min: R.min, max: R.max })];
        if (R.type === 'frac') return [U.step('Top', () => me.a[0], v => set([v, me.a[1]]), 0, 24, () => me.a[1]), U.step('Bottom', () => me.a[1], v => set([Math.min(me.a[0], v), v]), 1, 24)];
        if (R.type === 'band') return [U.step('Centre', () => me.a[0], v => set([v, me.a[1]]), -4, 8, null, Story.mi), U.step('Reach', () => me.a[1], v => set([me.a[0], v]), 1, 5)];
        return [U.range('Side', () => me.a, v => set(Math.round(v * 1000) / 1000), R.min, R.max, R.step, v => v.toFixed(3))];
      },
      check(v) {
        if (vd || this.over) return; const R = this.R, S = g.S, a = v === undefined ? this.a : v, args = Array.isArray(a) ? a : [a], ok = R.check ? !!R.check(...args) : a === R.right; Save.note(R.id || `${sc.id}~${i}`, ok); S.shown = true; this.a = a; if (R.type !== 'pick') this.live(); else if (R.live) R.live(S, a);
        if (typeof R.show === 'function') { const d = R.show(S, a); to('tilt', Math.max(-.17, Math.min(.17, -d * .035)), 700); } if (R.shownPts) S.pts = R.shownPts; if (R.after) R.after(S, ok, a, U); if (R.k === 'row') { V.fall = 0; to('fall', 9, 1500, u => u); }
        g.round(ok, R.why(ok, ...args), () => { this.n++; if (st.fixed ? this.n >= st.fixed.length : score.won >= this.goal) return next(); if (!st.fixed && score.lost >= this.goal) { this.over = true; hop('any'); return render(); } this.ask(); render(); }, { btn: 'Continue' });
      },
      view() {
        if (this.over) return { say: ['any', 'happy', `${this.goal === 3 ? 'Three' : 'Five'} points for me. This stretch stays closed.`], tell: '<p>You get new questions, and you keep everything you learned. Try again.</p>', key: 'over', pop: 1, main: ['Play again', () => { this.over = false; this.mount(); render(); }] };
        const R = this.R, wait = R.type === 'pick'; return { say: [R.who || st.who || 'any', R.mood || 'talk', R.ask], hint: R.hint, ctl: () => this.ctl(), key: 'q' + this.n, pop: 1, main: wait ? null : ['Check', () => this.check()], lab: st.fixed ? `Question ${this.n + 1} of ${st.fixed.length}` : `First to ${this.goal}` };
      }
    },
    play: { mount() { st.start(); }, view() { return st.ui(); } },
    keep: { mount() { g.S = {}; const n = !score.wrong ? 3 : score.wrong < 3 ? 2 : 1; if (!sc.free) Save.star(sc.id, n); else Save.walk(); keepCard(n); }, view() { const k = sc.free ? g.by[sc.after] : g.scenes[g.scenes.indexOf(sc) + 1]; return { main: k ? [`Next: ${k.name}`, () => { location.hash = k.id; }] : ['Back to the map', () => { location.hash = 'book'; }] }; } }
  };

  function mount(n, back) {
    timers.forEach(clearTimeout); timers = []; tw.clear(); clearTimeout(slow); for (const k in V) delete V[k]; vd = null; hinted = false; lastKey = null; U.key = null; i = n; st = sc.steps[n]; K.quiz.over = false; $('#mark').classList.remove('go'); K[st.k].mount(back); render(true); if (scrollY > 60) scrollTo(0, 0);
  }

  /* ---------- a round is decided ---------- */
  // ok: did you win it? why: the reason in one or two sentences. o.word replaces "Wrong" where no move could have won.
  g.round = (ok, why, then, o = {}) => {
    const pts = Save.rest() ? 2 : 1; if (ok) { score.you += pts; score.won++; Save.points(pts, 0); } else { score.any++; score.lost++; Save.points(0, 1); if (!o.word) score.wrong++; } g.S.busy = true;
    vd = { ok, why, word: ok ? 'Right' : o.word || 'Wrong', btn: o.btn || (ok || o.word ? 'Continue' : 'Try again'), go: () => { vd = null; g.S.busy = false; then(); } };
    const m = $('#mark'); m.innerHTML = (ok ? Pict.confetti() : '') + TICK(ok); m.style.background = ok ? 'var(--yes)' : 'var(--no)'; m.classList.remove('go'); void m.offsetWidth; m.classList.add('go'); feel(ok); Sound.play(st.board === 'walk' ? (ok ? 'stone' : 'crack') : ok ? 'right' : 'wrong'); Sound.buzz(ok ? 14 : [30, 50, 30]); render(); later(320, () => $('#main').focus({ preventScroll: true }));
  };
  g.award = (y, a) => { score.you += y; score.any += a; feel(y >= a); };
  g.finishRound = () => {};
  let mood = ['ok', 'ok'], moodT = 0;
  function feel(ok) { mood = ok ? ['happy', 'sad'] : ['sad', 'happy']; faces(); hop(ok ? 'you' : 'any'); clearTimeout(moodT); moodT = setTimeout(() => { mood = ['ok', 'ok']; faces(); }, 2600); }
  function faces() { $('#bY').innerHTML = Art.bust('emu', mood[0]) + '<span>You</span>'; $('#bT').innerHTML = Art.bust('any', mood[1], '', 'l') + '<span>Any</span>'; $('#sideL').innerHTML = Art.guy('emu', mood[0]); $('#sideR').innerHTML = Art.guy('any', mood[1]); }
  function hop(who) { if (RM) return; const n = $(who === 'you' ? '#bY' : '#bT'), s = $(who === 'you' ? '#sideL .guy' : '#sideR .guy'); n.classList.remove('hop'); void n.offsetWidth; n.classList.add('hop'); if (s) s.classList.add('go'); }

  /* ---------- drawing the page ---------- */
  let lastKey = null, u = {};
  const chipOf = (s, n) => s.steps[n].chip || { talk: n ? null : 'Story', toy: 'Try', quiz: 'Inspection', play: 'Play', keep: 'Keep' }[s.steps[n].k];
  function pips() { const names = []; let cur = 0; sc.steps.forEach((s, n) => { let c = chipOf(sc, n); if (!c) { let m = n; while (m < sc.steps.length && !(c = chipOf(sc, m))) m++; c = c || 'Story'; } if (names[names.length - 1] !== c) names.push(c); if (n === i) cur = names.length - 1; }); $('#pips').innerHTML = names.map((c, n) => `<li class="${n === cur ? 'now' : n < cur ? 'past' : ''}"></li>`).join(''); return names[cur]; }
  function render(force) {
    if (!sc) return; u = K[st.k].view(); const keep = st.k === 'keep'; $('#card').dataset.k = st.k;
    $('#keep').hidden = !keep; $('#tray').hidden = keep; $('#ctl').hidden = keep;
    const s = `${comma(score.you)}<s>:</s>${comma(score.any)}`; if ($('#sc').innerHTML !== s) $('#sc').innerHTML = s; $('#sc').className = 'sc' + (String(score.you).length + String(score.any).length > 4 ? ' long' : ''); $('#sc').setAttribute('aria-label', `You ${score.you}, Any ${score.any}`);
    const chip = pips(); $('#lab').textContent = u.lab || (st.k === 'talk' ? 'Story' : st.k === 'toy' ? 'Practice' : keep ? 'Final score' : chip);
    const n = !score.wrong ? 3 : score.wrong < 3 ? 2 : 1; $('#x2').hidden = !Save.rest(); $('#stars').innerHTML = stars(n); $('#stars').setAttribute('aria-label', n + ' of 3 stars left');
    cards(u); words(u, true); if (keep) { bar(u); return; }
    const key = i + '|' + (vd ? 'vd' : '') + '|' + (u.key || '');
    if (key !== lastKey || force) { const box = $('#ctl'), foc = box.contains(document.activeElement) ? [...box.querySelectorAll('button,input')].indexOf(document.activeElement) : -1; lastKey = key; live = []; U.key = null; box.replaceChildren(...(vd || !u.ctl ? [] : u.ctl()).flat().filter(Boolean)); if (foc >= 0) { const t = box.querySelectorAll('button,input')[foc]; if (t) t.focus({ preventScroll: true }); } }
    cv.classList.toggle('drag', !!u.grab && !vd); bar(u); live.forEach(f => f()); kick();
  }
  g.render = render;
  function tick(src) { if (st.after) st.after(g.S); live.forEach(f => f(src)); u = K[st.k].view(); words(u); bar(u); values(u); kick(); }
  g.tick = tick;
  let lastSay = '';
  function words(u, full) {
    const box = $('#talk'); if (vd) { const h = `<div class="vd${vd.ok ? ' ok' : ''}"><span class="ic">${TICK(vd.ok)}</span><div><strong>${vd.word}</strong><p>${nb(vd.why)}</p></div></div>`; if (lastSay !== h) { box.innerHTML = h; lastSay = h; } return; }
    box.hidden = !u.say; if (!u.say) { box.innerHTML = lastSay = ''; return; } const [who, m, t, from] = u.say, tell = (u.tell || '') + (hinted && u.hint ? `<p class="hint"><b>Hint:</b> ${u.hint}</p>` : ''), id = who + '|' + m + '|' + t + '|' + tell; if (id === lastSay) return; lastSay = id;
    let bub = box.querySelector('.bub'); const pic = who + m; if (!bub || bub.dataset.w !== pic || full) { box.innerHTML = `<div class="bub ${!who ? 'nar' : who === 'any' || who === 'emu' ? who : 'fr'} ${full && u.pop && !RM ? 'in' : ''} ${u.tx != null ? 'on' : ''}" data-w="${pic}"${u.tx != null ? ` style="--tx:${(u.tx * 100).toFixed(1)}%"` : ''}>${who ? Art.bust(who, m).replace('<svg', `<svg style="--fb:${Tokens.friend[who]}"`) : ''}<div>${who ? `<span class="nm">${from || NAMES[who]}</span>` : ''}<p class="t"></p></div></div><div class="tell"></div>`; bub = box.querySelector('.bub'); }
    bub.querySelector('.t').innerHTML = nb(t); box.querySelector('.tell').innerHTML = nb(tell); box.querySelector('.tell').hidden = !tell;
  }
  function bar(u) {
    const m = $('#main'), a = vd ? [vd.btn, vd.go] : u.main; m.hidden = !a; if (a) { const h = `<span>${a[0]}</span>`; if (m.innerHTML !== h) m.innerHTML = h; m.onclick = a[1]; m.disabled = !!(a[2] && a[2] !== 'quiet'); m.classList.toggle('quiet', a[2] === 'quiet'); }
    const h = $('#hint'); h.hidden = !!vd || !u.hint; h.onclick = () => { hinted = true; words(u); };
    const b = $('#back'), keep = st.k === 'keep'; b.setAttribute('aria-label', keep ? 'Play this scene again' : 'Back'); b.innerHTML = Icon(keep ? 'again' : 'prev'); b.hidden = !!vd || (!keep && !i && !(st.k === 'talk' && g.S.line)); b.onclick = () => { if (keep) return start(sc.id); if (K[st.k].back && K[st.k].back()) return; if (i) mount(i - 1, true); };
  }
  function keepCard(n) { const F = sc.friend; $('#keep').innerHTML = `<div class="big" role="img" aria-label="${n} of 3 stars">${[0, 1, 2].map(k => Pict.thing(k < n ? 'star' : 'off')).join('')}</div><article class="tool"><header>${Pict.confetti()}${Art.guy(F, 'happy')}<span class="stamp">PASSED</span></header><h2>${sc.tool || sc.name}</h2><ul>${st.lines.map(t => `<li>${nb(t)}</li>`).join('')}</ul>${st.show ? `<p class="show">${hold(st.show)}</p>` : ''}${sc.items && sc.items.length ? `<div class="got" aria-label="Your new cards">${sc.items.slice(0, 18).map(x => `<span class="id">${x}</span>`).join('')}</div>` : ''}<div class="bk">${sc.free ? '' : '<b>In the book</b>'}${st.sym ? `<p class="sym">${nb(st.sym)}</p>` : ''}${nb(st.book)}</div></article>`; feel(true); for (let k = 0; k < n; k++) later(120 + k * 150, () => Sound.play('star', k)); later(620, () => Sound.play('stamp')); }

  /* ---------- the sentence tiles ---------- */
  const by = c => (c.who === 'goal' ? null : c.by || (c.who === 'any' ? 'any' : 'emu'));
  function values(u) { for (const k of u.cards || []) { const v = document.querySelector(`.tile[data-k=${k.id}] .v`); if (v && k.v != null) { const h = small(k.v); if (v.dataset.h !== h) { v.dataset.h = h; v.innerHTML = h; } } } }
  function cards(u) {
    const ol = $('#cards'), list = u.cards || []; ol.hidden = !list.length; ol.classList.toggle('many', list.length > 4); if (!list.length) { ol.replaceChildren(); return; }
    const old = new Map([...ol.children].map(n => [n.dataset.k, n.getBoundingClientRect()])), who = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.k : 0;
    ol.replaceChildren(...list.map((k, n) => { const li = el('li', { className: `tile ${k.who}${u.now === n && !vd ? ' now' : ''}${k.mv ? ' mv call' : ''}`, html: (by(k) ? Art.bust(by(k), 'ok') : '') + `<span>${nb(k.t).replace(/\b(any|some)\b/, '<b class="q">$1</b>')}</span>` + (k.v != null ? `<span class="v">${small(k.v)}</span>` : '') }); li.dataset.k = k.id; if (k.mv) grab(li, k.mv); return li; })); void who;
    if (RM) return; for (const n of ol.children) { const o = old.get(n.dataset.k); if (!o || !o.width) continue; const r = n.getBoundingClientRect(), dx = o.left - r.left, dy = o.top - r.top; if (Math.abs(dx) + Math.abs(dy) > 3) n.animate([{ transform: `translate(${dx}px,${dy}px)` }, { transform: 'none' }], { duration: 520, easing: 'cubic-bezier(.3,1.25,.5,1)' }); }
  }
  function grab(li, mv) {
    li.addEventListener('pointerdown', e => {
      const x0 = e.clientX, y0 = e.clientY, sibs = [...$('#cards').children], me = sibs.indexOf(li); li.setPointerCapture(e.pointerId); li.classList.remove('call'); li.style.zIndex = 5; li.style.position = 'relative'; let over = -1;
      const move = ev => { li.style.transform = `translate(${ev.clientX - x0}px,${ev.clientY - y0}px) rotate(-1.5deg)`; over = -1; sibs.forEach((n, k) => { if (k < me) { const r = n.getBoundingClientRect(); if (ev.clientX > r.left - 40 && ev.clientX < r.right && ev.clientY > r.top - 24 && ev.clientY < r.bottom + 24) over = k; } n.style.marginLeft = ''; }); if (over >= 0) sibs[Math.max(over, mv.to)].style.marginLeft = '26px'; };
      const up = () => { li.removeEventListener('pointermove', move); sibs.forEach(n => { n.style.marginLeft = ''; }); li.style.zIndex = ''; if (over >= 0) mv.go(); else { li.style.transform = ''; li.classList.add('call'); } };
      li.addEventListener('pointermove', move); li.addEventListener('pointerup', up, { once: true }); li.addEventListener('pointercancel', up, { once: true });
    });
  }

  /* ---------- touching the board ---------- */
  let held = false; const at = e => { const r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  const touch = (type, e) => { if (!st || !st.point || vd || (g.S && g.S.busy)) return false; const [x, y] = at(e); if (st.k === 'play') return st.point(type, x, y); st.point(g.S, type, x, y, U); if (!st.tap) tick(); return !st.tap; };
  cv.addEventListener('pointerdown', e => { if (st && st.k === 'talk') return $('#main').click(); if (touch('down', e)) { held = true; cv.setPointerCapture(e.pointerId); touch('move', e); } });
  cv.addEventListener('pointermove', e => { if (held) touch('move', e); });
  for (const t of ['pointerup', 'pointercancel']) cv.addEventListener(t, () => { if (held) { held = false; if (st) render(); } });
  document.addEventListener('keydown', e => {
    if (!sc || e.ctrlKey || e.metaKey || e.altKey || e.target.matches('input')) return; if (U.key && !vd && U.key(e)) return;
    if (st.k === 'talk' && e.key === 'ArrowLeft') return $('#back').click(); if ((st.k === 'talk' && e.key === 'ArrowRight') || (e.key === 'Enter' && document.activeElement === document.body)) { e.preventDefault(); $('#main').click(); }
  });

  /* ---------- routes ---------- */
  function start(id) { sc = g.by[id]; g.page(null); score = { you: 0, any: 0, wrong: 0, won: 0, lost: 0 }; mood = ['ok', 'ok']; $('#play').hidden = false; skin(sc.hue); $('#name').textContent = sc.name; $('#no').textContent = sc.no; $('#top .home').href = sc.free || sc.ch == null ? (/^c\d+$/.test(id) ? '#ch' + id.slice(1) : '#book') : '#ch' + sc.ch; cv.setAttribute('aria-label', 'The board for ' + sc.name + '. The text below it says what happens.'); faces(); mount(0); }
  // the ground is the same everywhere; a scene only brings its accent
  function skin(hue) { const r = document.documentElement.style; r.setProperty('--g', Tokens.pale[hue]); r.setProperty('--loud', Tokens.loud[hue]); }
  function route() {
    const id = location.hash.slice(1); timers.forEach(clearTimeout); timers = []; tw.clear(); clearTimeout(slow);
    if (id === 'today' && g.today) g.add(g.today(), true); if (g.by[id]) start(id); else { sc = st = null; g.S = null; $('#play').hidden = true; g.page(id || 'book'); } scrollTo(0, 0);
  }
  if (!RM) setInterval(() => { if (document.hidden) return; const es = [...document.querySelectorAll('.bust,.guy,.pic .fr')].filter(n => n.getClientRects().length && n.getBoundingClientRect().top < innerHeight), n = es[Math.floor(Math.random() * es.length)]; if (n) { n.classList.add('blink'); setTimeout(() => n.classList.remove('blink'), 150); } }, 1500);
  g.add = (s, extra) => { if (!extra) g.scenes.push(s); g.by[s.id] = s; }; g.addOpen = s => { g.by[s.id] = s; };
  g.boot = () => {
    Art.mount(document.body); if (g.sort) g.sort(); addEventListener('hashchange', route); const hot = window.claude && window.claude.hot; if (hot && hot.snapshot) hot.snapshot(() => ({ i })); const go = d => { route(); if (d && d.i && sc && d.i < sc.steps.length) mount(d.i); }; if (hot && hot.ready) hot.ready(go); else go(hot && hot.data);
    if (document.fonts && document.fonts.load) Promise.all(['720 20px Archivo', 'italic 600 20px "STIX Two Text"', '20px "AS Math"'].map(f => document.fonts.load(f))).then(kick, () => {});
  };
  g.debug = { get i() { return i; }, get st() { return st; }, get sc() { return sc; }, get vd() { return vd; }, get score() { return score; }, K, mount, get prog() { return Save.d.s; } };
  Object.assign(g, { el, nb, small, stars, STAR, NAMES, skin, TICK, $ });
})();
