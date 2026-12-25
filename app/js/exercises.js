/* exercises.js: Rudin's 287 exercises. One line each in our own words, a first step if you want one, and a place for
   your notes. The app can't read a proof, so you decide when one is solved. The data comes from content/exercises.md. */
(function () {
  'use strict';
  const g = Game, { $, nb } = g, ALL = window.Exercises || {}, LEVEL = ['', 'A short walk', 'A proper walk', 'A climb'], WHO = ['', 'orange', 'cloud', 'snail', 'crab', 'camera', 'slab', 'worm', 'fork', 'kite', 'rope', 'mote'];
  const of = id => { const [n, k] = id.split('.').map(Number), c = ALL[n], e = c && c.list[k - 1]; return e ? { id, n, k, page: c.page, level: e[0], items: e[1].split(' '), task: e[2], hint: e[3] } : null; };
  const mine = id => Save.d.x[id] || {}, look = id => ({ 1: 'half', 2: 'on' }[mine(id).s] || ''), ids = n => ALL[n].list.map((_, k) => `${n}.${k + 1}`), solved = n => ids(n).filter(id => mine(id).s === 2).length;
  const said = id => ({ 1: ', you’re on it', 2: ', solved' }[mine(id).s] || '');

  /* ---------- on the chapter page: one button per exercise ---------- */
  function strip(n) {
    if (!ALL[n]) return ''; const d = solved(n);
    return `<section class="ib"><h2>Rudin’s exercises</h2><p>${ALL[n].list.length} tasks, from page ${ALL[n].page} on. ${d ? `${d} solved.` : 'Pen and paper, and no clock.'}</p><div class="nos xn">${ids(n).map(id => `<button type="button" class="${look(id)}" data-x="${id}" aria-label="Exercise ${id.split('.')[1]}${said(id)}">${id.split('.')[1]}</button>`).join('')}</div><p class="go"><a class="btn w" href="#x${n}">Read them as a list</a></p></section>`;
  }

  /* ---------- a page of its own: all of them as a list ---------- */
  function page(n) {
    const c = ALL[n], d = solved(n), first = c.pick.map(k => `${n}.${k}`), rest = ids(n).filter(id => !first.includes(id)), open = first.concat(rest).find(id => mine(id).s !== 2);
    const row = id => { const e = of(id); return `<li><button type="button" class="xr ${look(id)}" data-x="${id}"><b class="no" aria-label="Exercise ${e.k}${said(id)}">${e.k}</b><span class="book">${nb(e.task)}</span><small>${LEVEL[e.level]}${mine(id).t ? ', with notes' : ''}</small></button></li>`; };
    $('#exercises').innerHTML = `<div class="wrap" data-ch="${n}"><header class="pg xh"><a class="rb w" href="#ch${n}" aria-label="Back to the chapter">${Icon('back')}</a><h1 class="sign">Exercises</h1><p class="book">Rudin’s, for chapter ${n}. Here they stand in short words. The exact task is in the book, from page ${c.page} on.</p>${Art.guy(WHO[n], 'happy', '', 'l')}</header>
      <section class="pan due"><div><h2 class="book">${d ? `${d} of ${c.list.length} solved` : 'None solved yet'}</h2><p>Nobody checks your proof but you. Any would like to, but the paper is yours.</p></div>${open ? `<button type="button" class="btn" data-x="${open}">${d ? 'Go on' : 'Start'} with number ${open.split('.')[1]}</button>` : ''}</section>
      <section class="ib"><h2>Good ones to start with</h2><ol class="xs">${first.map(row).join('')}</ol></section><section class="ib"><h2>All the others</h2><ol class="xs">${rest.map(row).join('')}</ol></section></div>`;
  }

  /* ---------- one exercise, on the sheet that also shows the cards ---------- */
  function open(id) {
    const e = of(id), s = $('#sheet'); if (!e) return; Sound.play('page');
    s.innerHTML = `<div class="sheet" data-ch="${e.n}"><header>${Pict.glyph(e.n)}<b>${e.k}</b><button class="rb w x" type="button" aria-label="Close">${Icon('close')}</button></header><div class="bd"><p class="kd">Exercise ${e.k} of chapter ${e.n}. ${LEVEL[e.level]}</p><p id="sheetT" class="says book">${nb(e.task)}</p>
      <div class="lean"><h3>You’ll need</h3><div class="nos">${e.items.map(i => `<button type="button" class="${g.own(i) ? 'on' : ''}" data-id="${i}">${i}</button>`).join('')}</div></div>
      <div class="step"><button type="button" class="btn w small" data-a="step">Show a first step</button><p class="hint" hidden>${nb(e.hint)}</p></div>
      <label class="nt"><h3>Your notes</h3><textarea rows="4" placeholder="What have you tried?">${(mine(id).t || '').replace(/&/g, '&amp;').replace(/</g, '&lt;')}</textarea></label>
      <div class="row btns"><button type="button" class="btn w small" data-s="1">I’m on it</button><button type="button" class="btn w small" data-s="2">Solved</button></div></div></div>`;
    const mark = () => s.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-pressed', mine(id).s === +b.dataset.s)); mark();
    if (!s.open) s.showModal(); s.scrollTop = 0;
    s.querySelector('textarea').oninput = v => Save.ex(id, { t: v.target.value });
    s.onclick = v => {
      const b = v.target.closest('button'); if (v.target === s) return s.close(); if (!b) return;
      if (b.classList.contains('x')) s.close(); else if (b.dataset.id) g.card(b.dataset.id, [`Back to exercise ${e.k}`, () => open(id)]);
      else if (b.dataset.a === 'step') { b.hidden = true; b.nextElementSibling.hidden = false; }
      else if (b.dataset.s) { const to = mine(id).s === +b.dataset.s ? 0 : +b.dataset.s; Save.ex(id, { s: to }); mark(); Sound.play(to === 2 ? 'stamp' : 'tap'); if (to === 2) Sound.buzz(14); }
    };
    // the page behind shows the new state as soon as the sheet is gone
    s.onclose = () => { s.onclose = null; document.querySelectorAll(`[data-x="${id}"]`).forEach(b => { b.classList.remove('on', 'half'); if (look(id)) b.classList.add(look(id)); }); if (!$('#exercises').hidden) { const y = scrollY; page(e.n); scrollTo(0, y); } };
  }
  document.addEventListener('click', e => { const b = e.target.closest('[data-x]'); if (b) open(b.dataset.x); });
  g.ex = { strip, page, open, of, solved, ALL };
})();
