// build-content.mjs: turns the texts in content/ into the files in app/data/.
// Run it with: npm run content. It stops with a line number when a script doesn't make sense.
// With --check it writes nothing and complains if app/data/ is out of date.
// The format is explained in docs/03-writing-scenes.md.
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url'; import path from 'node:path';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), at = (...p) => path.join(ROOT, ...p);
const FRIENDS = 'emu any parcel orange crab snail beet jar postbox cloud domino slab camera worm fork kite rope mote'.split(' '), MOODS = 'ok talk happy sad wow smug wink'.split(' ');
const PLACES = 'home grove beach miles garden stall street rain row gate pit works sky cliff open quarry night harbour country lake dunes fire lamps'.split(' '), GROUNDS = 'violet blue pink orange orchid teal sky gold grey'.split(' ');
const SPOT = { 1: [.5], 2: [.26, .74], 3: [.18, .5, .82] };
const FIG = { plot: 'on y f hill fill slabs band win tube v h fam chord tan dot ring x at nox', seq: 's t n y band from h', line: 'view inf iv ball pts mark pt ptup', plane: 'view bare grid noaxes disc ell box poly curve seg arrow field pt txt', map: 'A B to la lb', table: 'row hi hirow diag path', tiles: 'row ring twist', cover: '', cantor: 'n pt', bars: 'f n sum h lab', ask: '' };
// single letters in small raised and lowered text lean like all letters in formulas
const slant = t => t.replace(/(<\/?\w+>)|(?<![A-Za-zα-ω])([a-zA-Zα-ω]{1,2})(?![A-Za-zα-ω])/g, (m, tag, l) => (tag ? tag : `<i>${l}</i>`));
// _x_ italic, **bold**, ~n~ below the line, ^n^ above it
export const md = t => t.replace(/&(?!\w+;)/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>').replace(/_([^_]+)_/g, '<i>$1</i>').replace(/~([^~\s][^~]*)~/g, (m, a) => `<sub>${slant(a).replace(/\{([^}]+)\}/g, '<sub>$1</sub>')}</sub>`).replace(/\^([^^\s][^^]*)\^/g, (m, a) => `<sup>${slant(a)}</sup>`).replace(/(\w)'(\w)/g, '$1’$2').replace(/'/g, '’').replace(/"([^"]*)"/g, '“$1”');
let file = '', ln = 0; const fail = m => { throw new Error(`${file}:${ln}: ${m}`); }, pair = (s, sep) => { const i = s.indexOf(sep); return i < 0 ? [s.trim(), ''] : [s.slice(0, i).trim(), s.slice(i + sep.length).trim()]; };
export const span = s => (s || '').split(/[ ,]+/).filter(Boolean).flatMap(r => { const [a, b] = r.split('-'); if (!b) return [a]; const [c, x] = a.split('.').map(Number), y = +(b.split('.')[1] || b); return [...Array(y - x + 1)].map((_, i) => `${c}.${x + i}`); });
function checkFig(s) { const parts = s.split(';').map(p => p.trim()).filter(Boolean), [kind, ...h] = parts[0].split(/\s+/); if (!(kind in FIG)) fail(`no figure called "${kind}"`); const ok = FIG[kind].split(' '); if (h.length) parts[0] = h.join(' '); else parts.shift(); for (const p of parts) { const w = p.split(/\s+/)[0]; if (!ok.includes(w)) fail(`a ${kind} has no part "${w}"`); } return s; }

export function read(text, name) {
  file = name; ln = 0; const out = [], cards = []; let sc = null, step = null, q = null; const ch = +(name.match(/ch(\d+)/) || [])[1];
  const talk = () => { step = { k: 'talk', cast: null, lines: [] }; sc.steps.push(step); return step; };
  for (const raw of text.split('\n')) {
    ln++; const l = raw.trim(); if (!l || l.startsWith('<!--') || /^# Chapter/.test(l)) continue;
    let m;
    if ((m = l.match(/^## (.+)$/))) {
      const f = m[1].split('|').map(s => s.trim()); step = q = null; if (f[0] === 'cards') { sc = null; continue; }
      if (f.length < 6) fail('a scene line needs: id | numbers | name | tool | friend place ground | items'); const [friend, place, hue] = f[4].split(/\s+/);
      if (!FRIENDS.includes(friend)) fail(`no friend "${friend}"`); if (!PLACES.includes(place)) fail(`no place "${place}"`); if (!GROUNDS.includes(hue)) fail(`no ground "${hue}"`);
      sc = { id: f[0], ch, no: f[1], name: md(f[2]), tool: md(f[3]), friend, place, hue, seed: 3 + [...f[0]].reduce((a, c) => a + c.charCodeAt(0), 0) % 40, items: span(f[5]), steps: [] }; if (f[0].startsWith('gate')) sc.gate = true; if (f[6]) sc.after = f[6]; out.push(sc); continue;
    }
    if ((m = l.match(/^### (\w+)\s*(.*)$/))) {
      const [, kind, rest] = m; q = null; if (kind === 'Cards') { step = { k: 'cards' }; continue; } if (!sc) fail('a step before the first scene');
      if (kind === 'Story') { talk(); step.first = true; } else if (kind === 'Quiz') { step = { k: 'quiz', pool: [] }; if (rest) step.chip = rest; sc.steps.push(step); } else if (kind === 'Big') { step = { k: 'quiz', pool: [], goal: 5, whole: true, chip: 'Inspection' }; sc.steps.push(step); }
      else if (kind === 'Duel') { step = { k: 'duel', type: rest.split(' ')[0], rules: [] }; sc.steps.push(step); } else if (kind === 'Proof') { const [n, g] = pair(rest, ':'); step = { k: 'walk', name: n, goal: md(g), lines: [], decoys: [] }; sc.steps.push(step); } else if (kind === 'Keep') { step = { k: 'keep', lines: [] }; sc.steps.push(step); } else fail(`no step "${kind}"`);
      continue;
    }
    if (!step) fail(`text outside a step: ${l}`);
    if (step.k === 'talk') {
      if ((m = l.match(/^cast: (.+)$/))) { if (step.lines.length) talk(); const c = m[1].split(',').map(s => s.trim().split(/\s+/)); step.cast = c.map(([w, x], i) => { if (!FRIENDS.includes(w)) fail(`no friend "${w}"`); return [w, x ? +x : SPOT[c.length][i]]; }); continue; }
      if (!(m = l.match(/^(\w+)(?: (\w+))?(?: \+(\.?\d+))?(?: @(letter))?: (.+)$/))) fail(`not a line of talk: ${l}`); const [, who, mood, x, prop, t] = m; if (who !== 'n' && !FRIENDS.includes(who)) fail(`no friend "${who}"`); if (mood && !MOODS.includes(mood)) fail(`no mood "${mood}"`);
      if (!step.cast) step.cast = [['emu', .26], [sc.friend === 'any' ? 'any' : sc.friend, .74]]; if (who !== 'n' && !x && !step.cast.some(c => c[0] === who) && !step.lines.some(k => k[3] && k[3].add && k[3].add[0] === who)) fail(`${who} speaks but is not on stage`);
      const L = [who, who === 'n' ? '' : mood || 'talk', md(t)]; if (x || prop) L.push({ ...(x ? { add: [who, +x] } : {}), ...(prop ? { prop, from: 'The letter says' } : {}) }); step.lines.push(L); continue;
    }
    if (step.k === 'quiz') {
      if (l.startsWith('? ')) { q = { ask: md(l.slice(2)), opts: [], why: '' }; step.pool.push(q); continue; } if (!q) fail('an answer before a question');
      if (l.startsWith('* ')) { const [t, w] = pair(l.slice(2), '::'); q.opts.push({ t: md(t), ok: true, ...(w ? { why: md(w) } : {}) }); } else if (l.startsWith('- ')) { const [t, w] = pair(l.slice(2), '::'); q.opts.push({ t: md(t), ...(w ? { why: md(w) } : {}) }); }
      else if ((m = l.match(/^# (-?\d+) \[(-?\d+)\.\.(-?\d+)\]$/))) q.num = m.slice(1).map(Number); else if (l.startsWith('= ')) q.why = md(l.slice(2)); else if (l.startsWith('~ ')) q.hint = md(l.slice(2)); else if (l.startsWith('fig: ')) q.fig = checkFig(l.slice(5)); else if (l.startsWith('show: ')) (q.show = q.show || []).push(...l.slice(6).split(/\s+\|\s+/)); else fail(`not part of a question: ${l}`); continue;
    }
    if (step.k === 'duel') {
      if (/^[*-] /.test(l)) { const f = l.slice(2).split(/\s\|(?=\s|$)/).map(s => s.trim()); /* |x| is no separator */ step.rules.push({ t: md(f[0]), f: f[1] || '', ...(l[0] === '*' ? { ok: true } : {}), ...(f[2] ? { why: md(f[2]) } : {}) }); continue; }
      const [k, v] = pair(l, ':'); if (!v) fail(`not a setting: ${l}`); if (['eps', 'on', 'y', 'at', 'pts', 'watch'].includes(k)) step[k] = v.split(/\s+/); else if (k === 'round') { const [a, t] = pair(v, '|'); (step.rounds = step.rounds || []).push({ ...Object.fromEntries(a.split(/\s+/).map(p => p.split('='))), ...(t ? { t: md(t), name: t } : {}) }); } else if (k === 'map') (step.maps = step.maps || []).push(v.split(/\s+/).map(Number)); else if (k === 'want') { const [a, t] = pair(v, '|'), w = a.split(/\s+/); (step.want = step.want || []).push(w[0] === 'det' ? { det: +w[1], t: md(t) } : { m: w.map(Number), t: md(t) }); } else if (k === 'back') { const [a, t] = pair(v, '|'); (step.want = step.want || []).push({ back: a.split(/\s+/).map(Number), t: md(t) }); } else if (k === 'lay') { const [a, t] = pair(v, '|'); (step.lay = step.lay || []).push({ m: a.split(/\s+/), t: md(t) }); } else if (['why', 'lead', 'goal', 'hint', 'never', 'askrule', 'setname', 'sayx', 'sayn', 'value', 'toname'].includes(k)) step[k] = md(v); else if (['rounds', 'cap', 'max', 'n', 'show', 'notes'].includes(k)) step[k] = +v; else step[k] = v; continue;
    }
    if (step.k === 'walk') {
      if ((m = l.match(/^\d+\. (.+)$/))) { const [t, w] = pair(m[1], '::'); if (!w) fail('a stone needs a reason after ::'); step.lines.push({ t: md(t), why: md(w) }); } else if (l.startsWith('x ')) { const [t, w] = pair(l.slice(2), '::'); step.decoys.push({ t: md(t), why: md(w) }); } else if (l.startsWith('~ ')) step.lines[step.lines.length - 1].hint = md(l.slice(2)); else if (/^(ask|end): /.test(l)) { const [k, v] = pair(l, ':'); step[k] = md(v); } else fail(`not a stone: ${l}`); continue;
    }
    if (step.k === 'keep') { if (l.startsWith('- ')) step.lines.push(md(l.slice(2))); else if ((m = l.match(/^(show|sym|book): (.+)$/))) step[m[1]] = md(m[2]); else fail(`not part of a keep card: ${l}`); continue; }
    if (step.k === 'cards') { if (!(m = l.match(/^(\d+\.\d+) (.+)$/))) fail(`not a card: ${l}`); const [says, why] = pair(m[2], '::'); cards.push({ id: m[1], says: md(says), why: md(why) }); }
  }
  for (const s of out) for (const st of s.steps) {
    file = `${name} (${s.id})`; ln = 0; if (st.k === 'talk' && !st.lines.length) fail('an empty story'); delete st.first;
    if (st.k === 'quiz' && !st.whole) { if (st.pool.length < 4) fail(`only ${st.pool.length} questions; write at least 4`); for (const x of st.pool) { if (!x.why) fail(`no reason for: ${x.ask}`); if (!x.num && (x.opts.filter(o => o.ok).length !== 1 || x.opts.length < 2 || x.opts.length > 4)) fail(`needs one right answer and 1 to 3 wrong ones: ${x.ask}`); } }
    if (st.k === 'walk' && (st.lines.length < 3 || st.lines.length > 8)) fail(`a proof has 3 to 8 stones, this one has ${st.lines.length}`);
    if (st.k === 'duel') { if (!st.rules.length) delete st.rules; else if (st.rules.filter(r => r.ok).length !== 1) fail('a duel needs exactly one right rule'); }
  }
  for (const s of out) if (!s.steps.length || s.steps[s.steps.length - 1].k !== 'keep') { file = `${name} (${s.id})`; fail('a scene ends with ### Keep'); }
  return { scenes: out, cards };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const dir = at('content', 'scenes'), scenes = [], cards = {}; for (const f of readdirSync(dir).filter(f => /^ch\d+\.md$/.test(f)).sort()) { const r = read(readFileSync(path.join(dir, f), 'utf8'), f); scenes.push(...r.scenes); for (const c of r.cards) { if (cards[c.id]) throw new Error(`${f}: card ${c.id} is written twice`); cards[c.id] = c; } }
  // the big inspection at a gate asks questions from every scene of its chapter
  for (const s of scenes) for (const st of s.steps) if (st.whole) { st.pool = scenes.filter(o => o.ch === s.ch && !o.gate).flatMap(o => { let n = 0; return o.steps.flatMap(x => (x.k === 'quiz' ? x.pool.map(() => `${o.id}#${n++}`) : [])); }); delete st.whole; }
  const ids = new Set(); for (const s of scenes) { if (ids.has(s.id)) throw new Error(`Two scenes are called ${s.id}`); ids.add(s.id); }
  const meta = JSON.parse(readFileSync(at('content', 'book', 'meta.json'), 'utf8')), items = {}; for (const [id, m] of Object.entries(meta)) items[id] = { kind: m.kind, page: m.page, ...(cards[id] ? { says: cards[id].says, ...(cards[id].why ? { why: cards[id].why } : {}) } : {}), lean: (m.lean || []).slice(0, 3), ...(m.leanFile && m.leanFile[0] ? { at: `${m.leanFile[0].split('/').pop()}, line ${m.leanLine}` } : {}) };
  // the exercises: # chapter | page | start with …, then one line each
  const ex = {}; let cur = null; readFileSync(at('content', 'exercises.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).split('\n').forEach((l, k) => {
    file = 'exercises.md'; ln = k + 1; if (!(l = l.trim())) return; const h = l.match(/^# (\d+) \| page (\d+) \| start with ([\d ]+)$/); if (h) { cur = ex[h[1]] = { page: +h[2], pick: h[3].split(' ').map(Number), list: [] }; return; }
    const f = l.split(' | ').map(t => t.trim()); if (!cur || f.length !== 5) fail('an exercise needs: number | level | numbers | task | first step'); if (+f[0] !== cur.list.length + 1) fail(`exercise ${cur.list.length + 1} is missing`); if (!/^[123]$/.test(f[1])) fail('the level is 1, 2 or 3'); for (const i of f[2].split(' ')) if (!meta[i]) fail(`the book has no number ${i}`); cur.list.push([+f[1], f[2], md(f[3]), md(f[4])]);
  });
  // Any's letters: # the scene that brings it, then one paragraph per line
  const letters = []; readFileSync(at('content', 'letters.md'), 'utf8').replace(/<!--[\s\S]*?-->/g, m => m.replace(/[^\n]/g, '')).split('\n').forEach((l, k) => { file = 'letters.md'; ln = k + 1; if (!(l = l.trim())) return; const h = l.match(/^# (\w+)$/); if (h) letters.push({ at: h[1], text: [] }); else if (!letters.length) fail('text before the first letter'); else letters[letters.length - 1].text.push(md(l)); });
  for (const l of letters) { const n = l.text.join(' ').split(/\s+/).length; if (n > 95) { file = 'letters.md'; fail(`the letter for ${l.at} has ${n} words`); } }
  const js = (name, v) => `/* Made by tools/build-content.mjs. Change the files in content/, not this one. */\nwindow.${name} = ${JSON.stringify(v).replace(/\u2028|\u2029/g, ' ')};\n`;
  const check = process.argv.includes('--check'); for (const [f, name, v] of [['scenes', 'SceneData', scenes], ['items', 'Items', items], ['exercises', 'Exercises', ex], ['letters', 'Letters', letters]]) { const to = at('app', 'data', f + '.js'), t = js(name, v); if (!check) writeFileSync(to, t); else if (!existsSync(to) || readFileSync(to, 'utf8') !== t) { console.error(`app/data/${f}.js is out of date. Run: npm run content`); process.exitCode = 1; } }
  const n = scenes.reduce((a, s) => a + s.steps.filter(x => x.k === 'quiz' && !s.gate).reduce((b, x) => b + x.pool.length, 0), 0), w = scenes.reduce((a, s) => a + s.steps.filter(x => x.k === 'walk').length, 0), d = scenes.reduce((a, s) => a + s.steps.filter(x => x.k === 'duel').length, 0);
  console.log(`${scenes.length} scenes, ${n} questions, ${w} proofs, ${d} duels, ${Object.keys(cards).length} of ${Object.keys(meta).length} cards, ${Object.values(ex).reduce((a, c) => a + c.list.length, 0)} exercises, ${letters.length} letters`);
}
