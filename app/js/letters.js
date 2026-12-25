/* letters.js: after every gate Any writes you a letter. A new one waits on the front page, the read ones stay
   in the notebook. The texts come from content/letters.md. */
(function () {
  'use strict';
  const g = Game, { $, nb } = g, ALL = window.Letters || [], here = l => Save.stars(l.at) > 0, fresh = () => ALL.find(l => here(l) && !Save.d.l.includes(l.at));
  const gate = l => { const s = g.by[l.at]; return s && s.ch ? `the gate of Chapter ${s.ch}` : 'the first gate'; };

  function open(at) {
    const k = ALL.findIndex(l => l.at === at), l = ALL[k], s = $('#sheet'); if (!l || !here(l)) return; Save.read(at); Sound.play('page'); Sound.voice('any', 'A letter of about sixty letters, read in a low voice.');
    const [to, ...rest] = l.text, ps = rest.filter(t => /^PS/.test(t)), body = rest.filter(t => !/^PS/.test(t) && t !== 'Any');
    s.innerHTML = `<div class="sheet let"><header>${Art.guy('postbox', 'happy')}<span class="stamp">No. ${k + 1}</span><button class="rb w x" type="button" aria-label="Close">${Icon('close')}</button></header><div class="bd book"><h2 id="sheetT" class="book">${nb(to)}</h2>${body.map(t => `<p>${nb(t)}</p>`).join('')}<p class="sig">${Art.bust('any', 'ok')}<b>Any</b></p>${ps.map(t => `<p>${nb(t)}</p>`).join('')}</div></div>`;
    if (!s.open) s.showModal(); s.scrollTop = 0; s.onclick = e => { if (e.target === s || e.target.closest('.x')) s.close(); };
    s.onclose = () => { s.onclose = null; const n = document.querySelector('.tl.lt'); if (n && !fresh()) n.remove(); const b = document.querySelector(`.env [data-l="${at}"]`); if (b) b.classList.remove('new'); };
  }
  // the tile on the front page, only while a letter is waiting
  const tile = () => { const l = fresh(); return l ? `<button type="button" class="tl lt" data-l="${l.at}"><span class="pill">Post</span><span class="big">A letter from Any<small>It came after ${gate(l)}</small></span>${Art.guy('postbox', 'talk', '', 'l')}</button>` : ''; };
  // the row of envelopes in the notebook
  const shelf = () => `<section class="pan"><h2 class="book">Letters from Any</h2><p>One comes after every gate.</p><div class="env">${ALL.map((l, k) => `<button type="button" data-l="${l.at}" class="${here(l) ? (Save.d.l.includes(l.at) ? 'on' : 'on new') : ''}" ${here(l) ? '' : 'disabled'} aria-label="Letter ${k + 1}${here(l) ? '' : `, comes after ${gate(l)}`}">${Pict.glyph(0)}<b>${k + 1}</b></button>`).join('')}</div></section>`;
  document.addEventListener('click', e => { const b = e.target.closest('[data-l]'); if (b) open(b.dataset.l); });
  g.post = { open, tile, shelf, fresh, ALL };
})();
