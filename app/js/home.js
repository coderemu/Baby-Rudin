/* home.js: the pages around the scenes. The front page with its signpost, one page per chapter, Any's notebook
   (spaced review), the cards (every number of the book) and the settings. All of them are made fresh when opened. */
(function () {
  'use strict';
  const g = Game, B = Boards, { el, $, stars, STAR, skin, nb } = g, { comma } = B, { picture, glyph, thing, view, logo } = Pict;
  const HUE = ['violet', 'violet', 'blue', 'pink', 'orange', 'gold', 'orchid', 'teal', 'sky', 'gold', 'teal', 'blue'], KIND = { d: 'Duel', b: 'Build', m: 'Note' };
  const I = { go: Icon('go'), back: Icon('back'), x: Icon('close') };
  const esc = t => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;'), plural = (n, a, b = a + 's') => `${n} ${n === 1 ? a : b}`, info = id => (window.Items && Items[id]) || {};
  let filter = { ch: 0, q: '' };

  /* which scene plays an item, and which scene comes next */
  let cov = null; const covers = () => { if (!cov) { cov = {}; for (const s of g.scenes) for (const id of s.items || []) if (!cov[id]) cov[id] = s; } return cov; };
  const next = () => g.scenes.find(s => !Save.stars(s.id)), done = s => Save.stars(s.id) > 0, mine = n => g.scenes.filter(s => s.ch === n), part = n => { const m = mine(n), d = m.filter(done).length; return { m, d, all: d > 0 && d === m.length }; };
  const own = id => { const s = covers()[id]; return s && done(s); };

  /* ============================== the front page ============================== */
  function front() {
    const nxt = next(), at = nxt || g.scenes[0], got = g.scenes.filter(done).length, st3 = g.scenes.reduce((a, s) => a + Save.stars(s.id), 0), t = Save.d.t, due = Save.due().filter(find).length, rest = Save.rest(), row = Save.row(), D = ['S', 'M', 'T', 'W', 'T', 'F', 'S'], cards = Book.all.filter(x => own(x.id)).length;
    document.body.classList.toggle('fresh', !got);
    if (!got) { $('#front').innerHTML = `<header class="poster"><div class="im">${picture(1)}${view('gate', [['emu', 'wow', .27], ['any', 'smug', .74]], { k: .8, box: [2, 14, 396, 326] })}${picture(2)}</div><div class="ti"><h1>${logo()}</h1><p class="book">Learn the full book <i>Principles of Mathematical Analysis</i> in short scenes. You are Emu. The inspector Any checks each step.</p><a class="btn" href="#${at.id}">Start</a></div></header>`; return; }
    const stop = ([title], n) => { const { m, d, all } = part(n), now = nxt && nxt.ch === n; return `<a class="isle${now ? ' now' : ''}" data-ch="${n}" href="#ch${n}"><span class="im">${picture(n, now ? { emu: 1 } : {})}</span><span class="tx"><span class="nn">${n}</span><span class="sign">${title}</span><span class="bar" style="--w:${(100 * d / m.length).toFixed(0)}%">${all ? `${STAR(1)}<span>All ${m.length}</span>` : `<i></i><span aria-label="${d} of ${m.length} scenes done">${d}/${m.length}</span>`}</span>${now ? '<span class="go">Continue</span>' : ''}</span>${n < 11 ? Pict.way() : ''}</a>`; };
    const trail = `<section class="trail" aria-label="The chapters"><h2 class="sr">The chapters</h2>${Story.SPINE.map(stop).join('')}</section>`;
    $('#front').innerHTML = `<header class="hi"><h1 class="logo"><span class="a">Any</span><span class="and book">and</span><span class="s">Some</span></h1><div class="sc2" role="img" aria-label="All rounds so far: you ${t.y}, Any ${t.a}">${Art.bust('emu', 'ok')}<b>${comma(t.y)}</b><s>:</s><b>${comma(t.a)}</b>${Art.bust('any', 'ok', '', 'l')}</div></header>
      <div class="lay"><div class="bento">
        <a class="nx" href="#${at.id}"><span class="im">${view(at.place || 'open', at.friend === 'any' || at.gate ? [['emu', 'ok', .27], ['any', 'smug', .74]] : [['emu', 'happy', .27], [at.friend, 'happy', .73]])}<span class="pill">${nxt ? 'Next scene' : 'Play again'}</span></span><span class="tx"><span><small>${at.gate ? `Gate of chapter ${at.ch}` : at.no}</small><strong class="book">${at.name}</strong></span><span class="btn">${nxt ? 'Continue' : 'Play again'}</span></span></a>
        ${g.post.tile()}<section class="tl today"><h2 class="pill">${rest ? 'Rested' : 'Today'}</h2><p class="big">${row > 1 ? `${row}<small>days in sequence</small>` : `${row}<small>${row ? 'day' : 'One scene a day is enough'}</small>`}</p><ol class="feet" aria-label="The last seven days">${Save.week().map(d => `<li class="${d.on ? 'on' : ''}${d.today ? ' now' : ''}">${Icon('foot')}<span aria-hidden="true">${D[d.day]}</span><span class="sr">${d.on ? 'walked' : 'rested'}</span></li>`).join('')}</ol>${rest ? '<p class="nt">Every point counts double today.</p>' : ''}</section>
        <a class="tl bk" href="#${due ? 'today' : 'notebook'}"><h2 class="pill">Any’s notebook</h2>${thing('notebook')}<p class="big">${due}<small>${due === 1 ? 'question' : 'questions'} for today</small></p></a>
        <a class="tl cs" href="#cards"><h2 class="pill">Cards</h2>${thing('cards')}<p class="big">${cards}<small>of 414</small></p></a>
        <div class="tl st"><h2 class="pill">Stars</h2>${thing('star')}<p class="big">${st3}<small>of ${g.scenes.length * 3}</small></p></div>
      </div>${trail}</div>`;
  }

  /* ============================== one page per chapter ============================== */
  function chapter(n) {
    const { m, d } = part(n), nxt = next(), story = g.by['c' + n], bk = Book.CH.find(c => c.n === n), [title, hook] = Story.SPINE[n], items = bk ? bk.items : [], pages = items.map(x => info(x.id).page).filter(Boolean);
    const row = s => { const now = s === nxt, ok = done(s); return `<a class="rw${now ? ' now' : ''}${s.gate ? ' gate' : ''}" href="#${s.id}"><span class="tx"><small>${s.gate ? 'End of the chapter' : s.no}</small><strong>${s.name}</strong>${ok ? `<span class="ss" role="img" aria-label="${Save.stars(s.id)} of 3 stars">${stars(Save.stars(s.id))}</span>` : now ? '<span class="pill">Next</span>' : ''}</span>${Art.guy(s.gate ? 'any' : s.friend, s.gate ? (ok ? 'sad' : 'smug') : ok ? 'happy' : 'ok', '', 'l')}</a>`; };
    $('#chapter').innerHTML = `<div class="wrap" data-ch="${n}"><header class="chh"><div class="im">${picture(n)}</div><a class="rb w" href="#book" aria-label="Back to the map">${I.back}</a><div class="tx"><p class="nn">${n}</p><h1 class="book">${title}</h1><p class="book hook">${hook}</p><div class="mt" role="img" aria-label="${d} of ${m.length} scenes done"><i style="width:${(100 * d / m.length).toFixed(1)}%"></i></div><p class="src">${bk ? `Rudin, chapter ${n}: ${bk.title}${pages.length ? `, pages ${Math.min(...pages)} to ${Math.max(...pages)}` : ''}` : 'What you need before page 1'}</p></div></header>
      <div class="ls">${story ? `<a class="rw story" href="#c${n}"><span class="tx"><small>Story</small><strong>How it starts</strong></span>${Art.guy(story.friend, 'talk', '', 'l')}</a>` : ''}${m.map(row).join('')}</div>
      ${items.length ? `<section class="ib"><h2>In the book</h2><p>All numbers of the chapter, in the order of the book. If a number has a colour, you played its scene.</p><div class="nos">${items.map(x => `<button type="button" class="${own(x.id) ? 'on' : ''}" data-id="${x.id}" title="${esc(x.label)}">${x.id}</button>`).join('')}</div></section>` : ''}
      ${g.ex.strip(n)}
      <nav class="pn" aria-label="Other chapters">${n ? `<a class="btn w" href="#ch${n - 1}">Chapter ${n - 1}</a>` : '<span></span>'}${n < 11 ? `<a class="btn w" href="#ch${n + 1}">Chapter ${n + 1}</a>` : ''}</nav></div>`;
  }
  $('#chapter').addEventListener('click', e => { const b = e.target.closest('.nos [data-id]'); if (b) card(b.dataset.id); });

  /* ============================== Any's notebook ============================== */
  // an id is "scene#7", the seventh written question of a scene counted from 0, or "scene~2" for one that step 2 makes up on the spot
  function find(id) { const m = id.match(/^(.+?)([#~])(\d+)$/), s = m && g.by[m[1]]; if (!s) return null; if (m[2] === '#') { const q = Duels.all(s)[+m[3]]; return q ? { s, q, st: s.steps.find(x => x.pool && x.pool.includes(q)) } : null; } const st = s.steps[+m[3]]; return st && st.k === 'quiz' ? { s, st } : null; }
  function ask(id) { const f = find(id); if (!f) return null; const r = Core.rng((Date.now() + id.length * 7919) >>> 0), R = f.q ? Duels.question(f.q, r, id) : f.st.fixed ? { ...f.st.fixed[Math.floor(r() * f.st.fixed.length)] } : f.st.gen(1, r); return { ...R, id, board: R.board || f.st.board, who: R.who || f.st.who || 'any', from: f.s }; }
  g.today = () => {
    const list = Save.due().map(ask).filter(Boolean).slice(0, 5), nxt = next(), rest = Save.rest(), n = list.length;
    const steps = [{ k: 'talk', cast: [['emu', .26], ['any', .76]], lines: [n ? ['any', 'smug', `Today you have ${n === 1 ? 'one question' : n + ' questions'} from scenes that you played.`] : ['any', 'ok', 'There are no questions today. Play a new scene.'], ...(rest ? [['emu', 'happy', 'I rested. So today I get two points for each right answer.']] : [])], chip: 'Notebook' }];
    if (n) steps.push({ k: 'quiz', board: 'fig', fixed: list, chip: 'Notebook' });
    steps.push({ k: 'keep', lines: n ? ['The ones you got right come back later and later. The ones you missed come back tomorrow.'] : ['Nothing to take back today.'], book: nxt ? `Next on the road: ${nxt.no}, ${nxt.name}.` : 'You have walked the whole Line.' });
    return { id: 'today', no: 'Notebook', name: 'Any’s notebook', tool: 'Questions of today', friend: 'any', hue: 'teal', place: 'street', seed: 8, free: true, steps, after: nxt && nxt.id };
  };
  const ring = b => `<svg class="rg" viewBox="0 0 40 40" role="img" aria-label="Step ${b} of 6"><circle cx="20" cy="20" r="15"/><circle class="f" cx="20" cy="20" r="15" pathLength="6" stroke-dasharray="${b} 6"/></svg>`;
  function notebook() {
    const N = Save.d.n, all = Object.entries(N).filter(([id]) => find(id)), due = Save.due().filter(find), t = Save.day(), when = d => (d <= t ? 'today' : d === t + 1 ? 'tomorrow' : `in ${d - t} days`), hard = all.filter(([, e]) => e.x > 0).sort((a, b) => a[1].b - b[1].b || b[1].x - a[1].x || a[1].d - b[1].d).slice(0, 24), at = next() || g.scenes[0];
    $('#notebook').innerHTML = `<div class="wrap"><header class="pg"><h1 class="sign">Any’s notebook</h1><p class="book">Any writes down each question that you play. You get it again after some days. If your answer is wrong, you get it again sooner.</p>${Art.guy('any', due.length ? 'smug' : 'ok')}</header>
      <section class="pan due"><div><h2 class="book">${due.length ? `${plural(due.length, 'question')} for today` : 'No questions today'}</h2><p>${due.length ? 'You answer five questions at a time.' : all.length ? 'You can continue with the next scene.' : 'Play a scene first. Then its questions are in the notebook.'}</p></div>${due.length ? '<a class="btn" href="#today">Answer five questions</a>' : `<a class="btn" href="#${at.id}">Next scene</a>`}</section>
      <div class="nums"><div><b>${all.length}</b>questions played</div><div><b>${Save.beaten()}</b>wrong last time</div><div><b>${Save.known()}</b>learned</div></div>
      ${hard.length ? `<section class="pan"><h2 class="book">Questions with a wrong answer</h2><p>If the ring is full, you learned the question.</p><ol class="notes">${hard.map(([id, e]) => { const f = find(id); return `<li>${ring(e.b)}<span class="q book">${f.q ? nb(f.q.ask) : f.s.name}</span><small><b>${f.s.no}</b>${when(e.d)}</small></li>`; }).join('')}</ol></section>` : ''}${g.post.shelf()}</div>`;
  }

  /* ============================== the cards ============================== */
  function cards() {
    $('#album').innerHTML = `<div class="wrap"><header class="pg"><h1 class="sign">Your cards</h1><p class="book">There is one card for each number in the book. If you play a scene, you get its cards. You can read all cards at any time.</p>${Art.guy('postbox', 'happy', '', 'l')}</header><div class="find"><input id="q" type="search" placeholder="Find a word or a number" aria-label="Find a card" value="${esc(filter.q)}"><div class="chips" role="group" aria-label="Chapter"><button type="button" data-c="0" aria-pressed="${!filter.ch}">All</button>${Book.CH.map(c => `<button type="button" data-c="${c.n}" aria-pressed="${filter.ch === c.n}">${c.n}</button>`).join('')}</div></div><p class="sr" id="found" aria-live="polite"></p><div class="deck" id="deck"></div></div>`;
    $('#q').addEventListener('input', e => { filter.q = e.target.value; deck(); }); $('#album .chips').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; filter.ch = +b.dataset.c; $('#album').querySelectorAll('.chips button').forEach(x => x.setAttribute('aria-pressed', x === b)); deck(); }); $('#deck').addEventListener('click', e => { const b = e.target.closest('.cd'); if (b) card(b.dataset.id); }); deck();
  }
  function deck() {
    const q = filter.q.trim().toLowerCase(), hit = Book.all.filter(x => (!filter.ch || +x.id.split('.')[0] === filter.ch) && (!q || x.id.startsWith(q) || x.label.toLowerCase().includes(q) || (info(x.id).says || '').replace(/<[^>]+>/g, '').toLowerCase().includes(q))); $('#found').textContent = plural(hit.length, 'card');
    $('#deck').innerHTML = hit.map(x => { const n = +x.id.split('.')[0], ok = own(x.id); return `<button type="button" class="cd${ok ? '' : ' no'}" data-id="${x.id}" data-ch="${n}"><span class="hd">${glyph(n)}<b>${x.id}</b></span><span class="lb book">${x.label}</span><small>${info(x.id).kind || KIND[x.mode]}</small></button>`; }).join('') || `<div class="none">${Art.guy('snail', 'sad')}<p class="book">No card says that. Try a number like 2.41, or one word.</p></div>`;
  }
  // the statement in Lean: loaded with a script tag at the first tap, because the page has to work by double click. A release without the file has no data-lean on <html>, so no button
  const LEAN = document.documentElement.dataset.lean;
  function lean(id, box) {
    const put = () => { const t = window.Lean && window.Lean[id]; box.replaceChildren(t ? el('pre', { tabIndex: 0, role: 'region', ariaLabel: `${id} in Lean`, textContent: t }) : el('p', { textContent: 'The Lean file is not on this device. Make it with “npm run lean”.' })); box.className = t ? 'lean4' : ''; if (t) box.firstChild.focus({ preventScroll: true }); };
    if (window.Lean) return put(); const s = el('script', { src: LEAN }); s.onload = put; s.onerror = () => { s.remove(); put(); }; document.head.append(s);
  }
  // back: [text, what to do] adds a way back to where the card was opened from
  function card(id, back) {
    const x = Book.all.find(y => y.id === id), c = info(id), s = covers()[id], d = $('#sheet'), n = +id.split('.')[0]; if (!x) return; Sound.play('page');
    d.innerHTML = `<div class="sheet" data-ch="${n}"><header>${glyph(n)}<b>${id}</b><button class="rb w x" type="button" aria-label="Close">${I.x}</button></header><div class="bd"><p class="kd">${c.kind || KIND[x.mode]}${c.page ? `, page ${c.page}` : ''}</p><h2 id="sheetT" class="book">${x.label}</h2>${c.says ? `<p class="says book">${nb(c.says)}</p>` : ''}${c.why ? `<h3>Why it is true</h3><p class="book">${nb(c.why)}</p>` : ''}${c.lean && c.lean.length ? `<h3>Checked by a computer</h3><p class="ln">In your Lean project: ${c.lean.map(l => `<code>${l}</code>`).join(', ')}${c.at ? `. ${c.at}` : ''}</p>${LEAN ? '<div class="row btns" id="lean"><button type="button" class="btn w small" data-lean>Show it in Lean</button></div>' : ''}` : ''}<div class="row btns">${s ? `<a class="btn small" href="#${s.id}">${done(s) ? 'Play it again' : 'Play the scene'}</a>` : ''}${back ? `<button type="button" class="btn w small" data-back>${back[0]}</button>` : ''}</div></div></div>`;
    if (!d.open) d.showModal(); d.scrollTop = 0; d.querySelector('.x').onclick = () => d.close(); d.onclick = e => { if (e.target.closest('button[data-lean]')) return lean(id, d.querySelector('#lean')); if (e.target.closest('[data-back]')) return back[1](); if (e.target === d || e.target.closest('a')) d.close(); };
  }
  Object.assign(g, { card, own });

  /* ============================== the settings ============================== */
  function settings() {
    const sw = (k, t, s) => `<button type="button" class="sw" role="switch" data-k="${k}" aria-checked="${Save.opt(k)}"><span>${t}</span><small>${s}</small><span class="k" aria-hidden="true"></span></button>`;
    $('#settings').innerHTML = `<div class="wrap"><header class="pg"><h1 class="sign">Settings</h1><p class="book">Your progress and your settings stay on this device.</p>${Art.guy('jar', 'ok', '', 'l')}</header><section class="pan"><h2 class="book">Playing</h2><div class="sets">${sw('sound', 'Sounds', 'A sound for a right answer, a wrong answer and speech.')}${sw('buzz', 'Shake', 'The phone shakes after an answer, if it can.')}${sw('calm', 'No movement', 'The pictures do not move. The setting of your device also has this effect.')}${sw('big', 'Bigger text', 'All text is larger.')}</div></section><section class="pan"><h2 class="book">Your progress</h2><p>Your progress is only in this browser. To keep a copy, save it to a file. You can load the file on a different device.</p><div class="btns"><button type="button" class="btn w" data-a="file">Save to a file</button><button type="button" class="btn w" data-a="open">Load a file</button><button type="button" class="btn w" data-a="reset">Start over</button></div><details><summary>Or move it as text</summary><textarea id="dump" aria-label="Your saved game" spellcheck="false"></textarea><div class="btns"><button type="button" class="btn w small" data-a="copy">Copy my progress</button><button type="button" class="btn w small" data-a="load">Load the text in the box</button></div></details></section></div>`;
  }
  let sure = 0;
  $('#settings').addEventListener('click', e => {
    const s = e.target.closest('.sw'), a = e.target.closest('[data-a]'); if (s) { const v = !Save.opt(s.dataset.k); Save.setOpt(s.dataset.k, v); s.setAttribute('aria-checked', v); look(); Sound.play('tap'); if (s.dataset.k === 'calm') toast('This starts when you open the app again.'); return; }
    if (!a) return; const box = $('#dump'), take = t => { try { Save.into(t); settings(); look(); toast('Loaded.'); } catch (x) { toast('This file or text is not a saved game.'); } };
    if (a.dataset.a === 'file') { const l = el('a', { href: URL.createObjectURL(new Blob([Save.out()], { type: 'application/json' })), download: 'any-and-some.json' }); l.click(); setTimeout(() => URL.revokeObjectURL(l.href), 2000); toast('Saved.'); }
    if (a.dataset.a === 'open') { const f = el('input', { type: 'file', accept: '.json,application/json' }); f.onchange = () => { if (f.files[0]) f.files[0].text().then(take); }; f.click(); }
    if (a.dataset.a === 'copy') { box.value = Save.out(); box.select(); const ok = () => toast('Copied.'), no = () => toast('Select the text in the box and copy it.'); if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(ok, no); else no(); }
    if (a.dataset.a === 'load') take(box.value);
    if (a.dataset.a === 'reset') { if (Date.now() - sure > 4000) { sure = Date.now(); a.textContent = 'Tap again to delete'; setTimeout(() => { a.textContent = 'Start over'; }, 4000); } else { Save.reset(); sure = 0; toast('Your progress is deleted.'); a.textContent = 'Start over'; } }
  });
  const look = () => { document.documentElement.classList.toggle('big', !!Save.opt('big')); document.documentElement.classList.toggle('calm', !!Save.opt('calm')); };
  let tt = 0; function toast(t) { let n = $('#toast'); if (!n) { n = el('div', { id: 'toast' }); n.setAttribute('role', 'status'); document.body.append(n); } n.textContent = t; clearTimeout(tt); tt = setTimeout(() => n.remove(), 2600); }
  g.toast = toast;

  /* ============================== moving between the pages ============================== */
  const TABS = [['book', 'Map', 'map'], ['notebook', 'Notebook', 'notebook'], ['cards', 'Cards', 'cards'], ['settings', 'Settings', 'settings']];
  const PAGE = { book: front, notebook, cards, settings };
  g.page = name => {
    const m = /^(ch|x)(\d+)$/.exec(name || ''), n = m && +m[2] < 12 && (m[1] === 'ch' || g.ex.ALL[m[2]]) ? +m[2] : null, list = n != null && m[1] === 'x', tab = n != null ? 'book' : name && PAGE[name] ? name : name ? 'book' : null, show = list ? 'exercises' : n != null ? 'chapter' : tab;
    document.querySelectorAll('.page').forEach(p => { p.hidden = p.dataset.page !== show; }); $('#tabs').hidden = !name; document.body.classList.remove('fresh'); if (!name) return; const s = $('#sheet'); if (s.open) s.close();
    look(); skin({ book: 'violet', notebook: 'teal', cards: 'pink', settings: 'grey' }[tab]); if (list) g.ex.page(n); else if (n != null) chapter(n); else PAGE[tab]();
    const due = Save.due().filter(find).length; $('#tabs').innerHTML = TABS.map(([k, t, d]) => `<a href="#${k}"${k === tab ? ' aria-current="page"' : ''}>${Icon(d)}${t}${k === 'notebook' && due ? `<span class="dot">${Math.min(99, due)}<span class="sr"> waiting</span></span>` : ''}</a>`).join('');
  };
  g.sort = () => { const at = {}; Book.all.forEach((x, i) => { at[x.id] = i; }); g.scenes.forEach((s, i) => { s.ord = s.ch * 1e4 + (s.gate ? 9e3 : s.after != null && at[s.after] != null ? at[s.after] + .5 + i / 1e3 : s.items && s.items.length ? at[s.items[0]] : i); }); g.scenes.sort((a, b) => a.ord - b.ord); };
  look();
})();
