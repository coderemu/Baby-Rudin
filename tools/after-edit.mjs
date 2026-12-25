// after-edit.mjs: Claude Code runs this after every edit (see .claude/settings.json). When a text in content/ or the
// tokens have changed, it makes the files in app/ again, so the page is never older than its sources. If a script
// doesn't make sense, Claude reads the reason at once.
import { spawnSync } from 'node:child_process'; import path from 'node:path'; import { ROOT } from './serve.mjs';
let raw = ''; for await (const c of process.stdin) raw += c;
let file = ''; try { file = JSON.parse(raw).tool_input.file_path || ''; } catch (e) { process.exit(0); }
const f = path.relative(ROOT, file).split(path.sep).join('/'), tool = f === 'design/tokens.json' ? 'tokens.mjs' : /^content\/(scenes\/.+\.md|exercises\.md|letters\.md|book\/meta\.json)$/.test(f) ? 'build-content.mjs' : '';
if (tool) { const r = spawnSync(process.execPath, [path.join(ROOT, 'tools', tool)], { cwd: ROOT, encoding: 'utf8' }); if (r.status) { const why = r.stderr.match(/Error: (.+)/); console.error(`tools/${tool}: ${why ? why[1] : r.stderr}`); process.exit(2); } }
