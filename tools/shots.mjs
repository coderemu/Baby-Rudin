// shots.mjs: takes the pictures in design/screens/: the screens on a phone and on a computer, the cast, and the sheets
// of the design system. Run it with: npm run shots. It needs a browser, like the tests.
import fs from 'node:fs'; import path from 'node:path'; import { open, shut, ROOT } from '../tests/browser.mjs';
const JPG = { type: 'jpeg', quality: 88 }, OUT = path.join(ROOT, 'design', 'screens'), only = process.argv[2] || ''; fs.mkdirSync(path.join(OUT, 'phone'), { recursive: true }); fs.mkdirSync(path.join(OUT, 'desktop'), { recursive: true });
// a player in the middle of Chapter 2, so that the pages have something to show
const FILL = () => { if (Object.keys(Save.d.s).length > 5) return; Game.scenes.slice(0, 26).forEach((s, i) => { Save.d.s[s.id] = 1 + (i * 7) % 3; }); Save.d.t = { y: 128, a: 97 }; const t = Save.day(); Save.d.w = [t - 6, t - 5, t - 3, t - 2, t - 1, t]; Game.scenes.filter(s => s.fromData && !s.gate).slice(0, 12).forEach((s, i) => { Save.d.n[`${s.id}#${i % 4}`] = { b: (i * 5) % 7, d: t - 1 + (i % 12 > 4 ? 1 + i : 0), x: 1 + i % 2 }; }); Save.write(); };
const GO = ([k, n, js]) => { const d = Game.debug, L = d.sc.steps.map((s, i) => [s, i]).filter(([s]) => (k === 'walk' ? s.k === 'play' && s.board === 'walk' : k === 'duel' ? s.k === 'play' && s.board !== 'walk' : s.k === k)); d.mount(L[n][1]); if (js) (0, eval)(js); Game.render(true); };
const PICK = ok => { const R = Game.debug.K.quiz.R; if (R.type === 'num') { Game.debug.K.quiz.a = ok ? R.right : R.right + 1; Game.debug.K.quiz.live(); document.querySelector('#main').click(); return; } document.querySelectorAll('#ctl .pick')[R.opts.findIndex(x => (x[1] === R.right) === ok)].click(); };
// name: [address, step to go to, answer (true: right, false: wrong), script]
const S = {
  '01-first-visit': [''], '02-map': ['book'], '03-chapter': ['ch2'], '04-story': ['settle'], '05-duel-with-a-slider': ['arrive', ['duel', 0, 'Game.S.N=2;Game.tick()']], '06-question': ['settle', ['quiz', 0]], '07-right': ['settle', ['quiz', 0], true], '08-wrong': ['settle', ['quiz', 0], false],
  '09-proof': ['settle', ['walk', 0]], '10-keep-card': ['settle', ['keep', 0]], '11-umbrellas': ['umbrellas', ['duel', 0]], '12-map-of-the-plane': ['stretch9', ['duel', 0, 'Game.S.i=2;Game.debug.st.deal(Game.S)']], '13-tunes': ['tunes', ['duel', 0, 'Game.S.i=2;Game.debug.st.deal(Game.S);Game.S.c=[-1,2,1]']],
  '14-notebook': ['notebook'], '15-cards': ['cards'], '16-one-card': ['cards', null, null, "Game.card('2.41')"], '17-settings': ['settings']
};
async function screens(dir, o, names) {
  const p = await open(o); for (const n of names) {
    const [hash, go, pick, js] = S[n]; if (hash) await p.evaluate(FILL); await p.evaluate(h => { location.hash = '#x'; location.hash = h; }, hash || 'book'); await p.waitForTimeout(450); if (go) { await p.evaluate(GO, go); await p.waitForTimeout(300); } if (pick != null) await p.evaluate(PICK, pick); if (js) await p.evaluate(js); await p.waitForTimeout(800); /* the ring is for the keyboard */ await p.evaluate(() => document.activeElement && document.activeElement.blur()); await p.waitForTimeout(60); await p.screenshot({ path: path.join(OUT, dir, n + '.jpg'), ...JPG });
  } if (p.errs.length) throw new Error(p.errs[0]); await p.context().close();
}
const all = Object.keys(S); if (!only || only === 'phone') await screens('phone', { w: 390, h: 844, touch: true, rm: true, scale: 2 }, all); if (!only || only === 'desktop') await screens('desktop', { w: 1440, h: 810, rm: true, scale: 1.5 }, all.filter(n => !/settings|one-card/.test(n)));
if (!only || only === 'sheets') {
  const p = await open({ w: 1500, h: 1000, page: 'design/ui-kit.html', rm: true, scale: 1.5 });
  await p.addStyleTag({ content: '#kn{display:none!important}#km{margin-left:0!important}' });
  // the cast on one sheet
  await p.evaluate(() => { const N = { emu: 'Emu', any: 'Any', parcel: 'Parcel', orange: 'Orange', crab: 'Crab', snail: 'Snail', beet: 'Beet', jar: 'Jar', postbox: 'Postbox', cloud: 'Cloud', domino: 'Domino', slab: 'Slab', camera: 'Flash', worm: 'Inch', fork: 'Fork', kite: 'Kite', rope: 'Rope', mote: 'Mote' }, d = document.createElement('div'); d.id = 'castsheet'; d.style.cssText = 'width:1500px;padding:36px 30px 30px;display:grid;grid-template-columns:repeat(6,1fr);gap:22px 14px;background:var(--iso),var(--paper)'; d.innerHTML = Object.keys(N).map((k, i) => `<div style="text-align:center">${Art.guy(k, k === 'any' ? 'smug' : ['happy', 'talk', 'ok', 'wow'][i % 4], '', i % 6 > 2 ? 'l' : 'r')}<b style="display:block;margin-top:2px;font-size:22px;font-weight:760">${N[k]}</b></div>`).join(''); document.body.append(d); });
  await (await p.$('#castsheet')).screenshot({ path: path.join(OUT, 'cast.jpg'), ...JPG }); await p.evaluate(() => document.querySelector('#castsheet').remove());
  for (const [id, f] of [['cast', 'cast-moods'], ['places', 'places'], ['boards', 'boards'], ['pictures', 'pictures'], ['slabs', 'buttons'], ['controls', 'controls'], ['scene', 'play-card-parts'], ['colour', 'colours'], ['solids', 'solids'], ['type', 'type'], ['rules', 'rules']]) { const e = await p.$('#' + id); await e.evaluate(async n => { const h = n.getBoundingClientRect().height; for (let y = 0; y < h; y += 600) { scrollTo(0, scrollY + n.getBoundingClientRect().top + y); await new Promise(k => setTimeout(k, 90)); } }); await p.waitForTimeout(400); await e.screenshot({ path: path.join(OUT, f + '.jpg'), ...JPG }); }
  if (p.errs.length) throw new Error(p.errs[0]);
}
await shut(); const list = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? list(path.join(d, f.name)) : [path.join(d, f.name)])); const F = list(OUT); console.log(`${F.length} pictures in design/screens, ${Math.round(F.reduce((a, f) => a + fs.statSync(f).size, 0) / 1048576 * 10) / 10} MB`);
