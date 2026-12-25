// lean.mjs: takes the statements (not the proofs) out of the Lean project and writes app/data/lean.js, for “Show it in Lean” on a card.
// Run it with: npm run lean. It only reads reference/. The project has no licence, so the file it makes stays on this computer:
// .gitignore keeps it out of the repository, tools/release.mjs out of dist/. Without the file the button isn't there.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { ROOT } from './serve.mjs';
const HOME = path.join(ROOT, 'reference', 'rudin-lean'), KIND = '(?:theorem|lemma|def|abbrev|structure|class|inductive|instance)';
export const there = () => fs.existsSync(HOME);
// comments become spaces of the same length, so that lines stay where they are; -- and /- … -/, which may lie in each other
export function bare(s) { let out = '', deep = 0; for (let i = 0; i < s.length; i++) { const two = s.slice(i, i + 2); if (two === '/-') { deep++; out += '  '; i++; } else if (deep && two === '-/') { deep--; out += '  '; i++; } else if (deep) out += s[i] === '\n' ? '\n' : ' '; else if (two === '--') { while (i < s.length && s[i] !== '\n') { out += ' '; i++; } out += '\n'; } else out += s[i]; } return out; }
// where a declaration ends: at the next line that starts in the first column
const block = (s, at) => { const m = /\n(?=[^\s)}\]⟩])/.exec(s.slice(at)); return s.slice(at, m ? at + m.index : s.length); };
// a theorem says what it says before its “:=”; one inside brackets belongs to a condition. For a definition the part after it is what counts
export function statement(b) {
  let deep = 0, cut = b.length; for (let i = 0; i < b.length; i++) { if ('([{⟨⦃'.includes(b[i])) deep++; else if (')]}⟩⦄'.includes(b[i])) deep--; else if (!deep && b.startsWith(':=', i)) { cut = i; break; } }
  const head = b.slice(0, cut), rest = b.slice(cut), isDef = /^(?:@\[[^\]]*\]\s*)?(?:(?:private|protected|noncomputable)\s+)*(?:def|abbrev|structure|class|inductive)\b/.test(b);
  return (isDef && !/:=\s*by\b/.test(rest) ? head + rest : head).split('\n').map(l => l.trimEnd()).filter(Boolean).join('\n').trim();
}
export function all() {
  const meta = JSON.parse(fs.readFileSync(path.join(ROOT, 'content', 'book', 'meta.json'), 'utf8')), kept = new Map(), read = f => { if (!kept.has(f)) kept.set(f, bare(fs.readFileSync(path.join(HOME, f), 'utf8'))); return kept.get(f); }, out = {}, lost = [];
  for (const [id, m] of Object.entries(meta)) {
    const L = (m.lean || []).slice(0, 3).map(name => { const last = name.split('.').pop(), re = new RegExp(`^(?:@\\[[^\\]]*\\]\\s*)?(?:(?:private|protected|noncomputable)\\s+)*${KIND}\\s+(?:[\\w.]+\\.)?${last}(?![\\w'.])`, 'm'); for (const f of m.leanFile) { const s = read(f), q = re.exec(s); if (q) return statement(block(s, q.index)); } lost.push(`${id} ${name}`); return ''; }).filter(Boolean); out[id] = L.join('\n\n');
  }
  return { out, lost };
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  if (!there()) { console.error('reference/rudin-lean/ isn’t here, so there’s nothing to read.'); process.exit(1); }
  const { out, lost } = all(), text = `/* Made by tools/lean.mjs from the Lean project in reference/. Not ours, so it stays on this computer. */\nwindow.Lean = ${JSON.stringify(out)};\n`; fs.writeFileSync(path.join(ROOT, 'app', 'data', 'lean.js'), text);
  console.log(`${Object.values(out).filter(Boolean).length} of ${Object.keys(out).length} statements, ${Math.round(Buffer.byteLength(text) / 1024)} KB${lost.length ? `\nNot found: ${lost.join(', ')}` : ''}`);
}
