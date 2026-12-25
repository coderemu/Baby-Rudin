// content.mjs: is the content complete, and does it fit together? No browser needed.
import { execFileSync } from 'node:child_process'; import fs from 'node:fs'; import path from 'node:path'; import { suite, load, text, plain, ROOT } from './lib.mjs'; import { all as leans, there } from '../tools/lean.mjs';
const is = suite('content'), G = load('js/tokens.js', 'js/icons.js', 'js/core.js', 'js/expr.js', 'js/signs.js', 'js/iso.js', 'js/cast.js', 'js/cast2.js', 'js/props.js', 'js/places.js', 'js/art.js', 'data/scenes.js', 'data/items.js', 'data/exercises.js', 'data/letters.js'), D = G.SceneData, meta = JSON.parse(text('content', 'book', 'meta.json')), ids = Object.keys(meta);

/* ---------- made files are up to date ---------- */
for (const t of ['tokens', 'build-content']) { let ok = true; try { execFileSync(process.execPath, [path.join(ROOT, 'tools', t + '.mjs'), '--check'], { stdio: 'pipe' }); } catch (e) { ok = false; console.log('  ' + String(e.stderr).trim()); } is(`tools/${t}.mjs --check`, ok); }

/* ---------- the book: every number, in order ---------- */
const COUNT = [38, 47, 55, 34, 19, 27, 33, 22, 43, 51, 45]; // how many numbers each chapter of the third edition has
is('414 numbers', ids.length === 414, ids.length);
COUNT.forEach((n, k) => is(`chapter ${k + 1} has ${n} numbers, without a gap`, ids.filter(i => i.startsWith(k + 1 + '.')).join() === [...Array(n)].map((_, j) => `${k + 1}.${j + 1}`).join()));
ids.reduce((last, i) => { is(`${i} is not on an earlier page than the number before it`, meta[i].page >= last, `${meta[i].page} after ${last}`); return meta[i].page; }, 1);
for (const i of ids) { const c = G.Items[i]; is(`${i} has a statement and a kind`, c && c.says && c.kind); is(`${i} has a name in the Lean project`, meta[i].lean && meta[i].lean.length > 0); }

/* ---------- every number is played in some scene ---------- */
const hand = [...text('app', 'js', 'levels.js').matchAll(/id: '(\w+)', no: '[^']*', items: (?:items\((\d+), (\d+), (\d+)\)|\[([^\]]*)\])/g)].map(m => [m[1], m[5] ? m[5].match(/\d+\.\d+/g) : [...Array(m[4] - m[3] + 1)].map((_, k) => `${m[2]}.${+m[3] + k}`)]);
const played = new Map(); for (const [id, list] of [...hand, ...D.filter(s => !s.opener).map(s => [s.id, s.items])]) for (const i of list) played.set(i, (played.get(i) || []).concat(id));
for (const i of ids) is(`${i} is played somewhere`, played.has(i)); for (const i of played.keys()) is(`${i} exists in the book`, meta[i]);

/* ---------- scenes ---------- */
const strings = []; const collect = (v, at) => { if (typeof v === 'string') strings.push([v, at]); else if (Array.isArray(v)) v.forEach((x, k) => collect(x, at)); else if (v && typeof v === 'object') for (const k in v) if (!['fig', 'f', 'fn', 'seq', 'to', 'id', 'board', 'k', 'type', 'who', 'hue', 'wall', 'place', 'friend', 'on', 'y', 'eps', 'at', 'pts', 'watch', 'cap', 'mode', 'set', 'm', 'more', 'cast', 'items', 'rounds', 'lay', 'view', 'pool', 'no', 'after', 'unit', 'least', 'either'].includes(k) || (k === 'pool' && typeof v[k][0] === 'object')) { if (k === 'name' && v.k === 'duel') continue; collect(['show', 'sym'].includes(k) ? JSON.parse(JSON.stringify(v[k]).replace(/ {2,}/g, ' ')) : v[k], at); } };
for (const s of D) {
  const last = s.steps[s.steps.length - 1], quiz = s.steps.find(x => x.k === 'quiz'); is(`${s.id} ends with a card`, last.k === 'keep' && last.lines.length > 0 && last.lines.length <= 4, last.lines && last.lines.length); is(`${s.id} starts with a story`, s.steps[0].k === 'talk'); is(`${s.id} asks something`, !!quiz);
  is(`${s.id}: the friend can be drawn`, G.Art.CAST[s.friend]); is(`${s.id}: the ground exists`, G.Tokens.ground[s.hue]); collect(s, s.id);
  for (const t of s.steps) {
    if (t.k === 'talk') for (const l of t.lines) is(`${s.id}: a line of speech has at most 45 words`, plain(l[2]).split(/\s+/).length <= 45, plain(l[2]));
    if (t.k === 'quiz' && typeof t.pool[0] === 'object') for (const q of t.pool) { is(`${s.id}: a question ends with a full stop or a question mark`, /[.?!…:)”]$/.test(plain(q.ask).trim()), plain(q.ask)); if (q.opts.length) { const o = q.opts.map(x => plain(x.t)); is(`${s.id}: no answer twice`, new Set(o).size === o.length, o); } if (q.num) is(`${s.id}: the right number can be reached`, q.num[0] >= q.num[1] && q.num[0] <= q.num[2] && q.num[1] < q.num[2], q.num); }
    if (t.k === 'walk') for (const x of t.decoys) is(`${s.id}: a wrong stone says why`, x.why);
  }
  if (s.gate) is(`${s.id} asks from the whole chapter`, new Set(quiz.pool.map(q => q.split('#')[0])).size === D.filter(o => o.ch === s.ch && !o.gate && o.steps.some(x => x.k === 'quiz')).length && quiz.goal === 5);
}
for (const [i, c] of Object.entries(G.Items)) strings.push([c.says, i], [c.why || '', i]);

/* ---------- exercises and letters ---------- */
const EX = [20, 30, 25, 26, 29, 19, 26, 31, 31, 32, 18]; is('287 exercises', EX.every((n, k) => G.Exercises[k + 1].list.length === n));
for (const [n, c] of Object.entries(G.Exercises)) { c.list.forEach((e, k) => strings.push([e[2], `exercise ${n}.${k + 1}`], [e[3], `exercise ${n}.${k + 1}`])); is(`chapter ${n}: the first exercises exist`, c.pick.every(k => c.list[k - 1])); const g = D.find(s => s.id === 'gate' + n).steps.find(x => x.k === 'keep').book, said = (plain(g).match(/(?:try|now are) ([\d, and]+)/) || ['', ''])[1].match(/\d+/g); if (said) is(`chapter ${n}: the gate names the same exercises`, said.join() === c.pick.join(), said); }
is('twelve letters, one per gate', G.Letters.map(l => l.at).join() === ['bigger', ...EX.map((_, k) => 'gate' + (k + 1))].join()); for (const l of G.Letters) l.text.forEach(t => strings.push([t, 'letter ' + l.at]));

/* ---------- no slips in the texts ---------- */
for (const [t, at] of strings) { const s = plain(t), bad = s.match(/—|--|"|\s'|'\s|\*\*|~|(?<![\w²)])\^|\bundefined\b|\bNaN\b| ,| \.(?!\d|\.)|\.\.(?!\.)|  |[\u{1F300}-\u{1FAFF}]/u); is(`${at}: clean text`, !bad, bad && `“${bad[0]}” in: ${s.slice(Math.max(0, bad.index - 30), bad.index + 30)}`); }

/* ---------- lists that live in two places ---------- */
const tool = text('tools', 'build-content.mjs'), words = n => tool.match(new RegExp(n + " = '([^']+)'"))[1].split(' ').sort().join(), KINDS = Function('return ' + text('app', 'js', 'figs.js').match(/B\.fig\.KINDS = (\{[^}]+\})/)[1])(), FIG = Function('return ' + tool.match(/const FIG = (\{[^}]+\})/)[1])();
is('the friends are the same in the tool and in the drawings', words('FRIENDS') === Object.keys(G.Art.CAST).sort().join()); is('every friend has a ground', Object.keys(G.Art.CAST).every(k => G.Tokens.friend[k])); is('every friend has a bust', Object.keys(G.Art.CAST).every(k => G.Art.BUST[k]));
is('the grounds are the same', words('GROUNDS') === Object.keys(G.Tokens.ground).sort().join()); is('the figures are the same', JSON.stringify(KINDS) === JSON.stringify(FIG));
const places = Object.keys(G.Places.PLACE).sort().join(); is('the places are the same', words('PLACES') === places, places);

/* ---------- the statements in Lean: only where the Lean project is, because it isn't in the repository ---------- */
if (there()) { const { out, lost } = leans(), L = Object.entries(out); is('414 statements in Lean, in the order of the book', Object.keys(out).join() === ids.join(), L.length); is('every name of the Lean project was found', !lost.length, lost); for (const [i, t] of L) { is(`${i} has a statement in Lean`, /^(?:@\[|(?:private |protected |noncomputable )*(?:theorem|lemma|def|abbrev|structure|class|inductive|instance)\b)/.test(t), t.slice(0, 60)); is(`${i}: the statement, not the proof, and no comment`, !/:=\s*by\b|\/-|-\/|--/.test(t)); is(`${i}: every bracket is closed`, ['()', '[]', '{}', '⟨⟩', '⦃⦄'].every(([a, b]) => t.split(a).length === t.split(b).length)); }
  is('2.41 is closed and bounded, compact, and a limit point for every endless part', /IsClosed E ∧ Bornology\.IsBounded E/.test(out['2.41']) && /RudinCompact E ↔ InfiniteSubsetAccumulation E/.test(out['2.41'])); }
else console.log('  The Lean project isn’t on this computer, so its statements weren’t checked.');

/* ---------- files that must be there ---------- */
for (const f of ['CLAUDE.md', 'README.md', 'PROMPT.md', 'app/index.html', 'app/sw.js', 'app/manifest.webmanifest', 'design/ui-kit.html', 'design/tokens.json', 'design/svg/name/name-block.svg', 'design/objects.js', 'content/notation.md', 'content/exercises.md', 'content/letters.md', ...['01-product', '02-story', '03-writing-scenes', '04-gameplay', '05-architecture', '06-design-system', '07-boards', '08-maths', '09-testing', '10-build-plan', '11-engagement', '12-decisions'].map(d => `docs/${d}.md`)]) is(`${f} is there`, fs.existsSync(path.join(ROOT, f)));
// links between the documents. Some files come later: the pictures of a test, and what the build plan is going to make
const LATER = ['tests/shots/', 'app/data/lean.js', 'tests/speed.mjs', 'docs/13-checked.md', 'content/scenes/chNN.md'], BOOK = fs.existsSync(path.join(ROOT, 'reference')); // the book isn't in the repository
const md = d => (fs.existsSync(path.join(ROOT, d)) ? fs.readdirSync(path.join(ROOT, d), { withFileTypes: true }).flatMap(e => (e.isDirectory() ? md(d + '/' + e.name) : e.name.endsWith('.md') ? [d + '/' + e.name] : [])) : []);
for (const f of ['CLAUDE.md', 'README.md', 'PROMPT.md', ...md('docs'), ...md('.claude')].filter(f => fs.existsSync(path.join(ROOT, f)))) for (const m of text(f).matchAll(/`((?:docs|app|content|design|tools|tests|reference)\/[\w./-]+)`|\]\(((?!http|#)[^)]+)\)/g)) { const to = m[1] || path.join(path.dirname(f), m[2]); is(`${f} → ${to}`, fs.existsSync(path.join(ROOT, to.replace(/[.,]$/, ''))) || (/^reference\//.test(to) && !BOOK) || LATER.includes(to)); }
is.end();
