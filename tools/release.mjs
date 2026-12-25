// release.mjs: puts the finished app into dist/, ready for any web host that serves files. Run it with: npm run release
// It copies app/ and nothing else, so the book, the Lean project and your reference pictures never leave your computer.
// The Lean statements (data/lean.js) aren't ours: they stay out, and the button with them, unless you say --with-lean.
import fs from 'node:fs'; import path from 'node:path'; import { createHash } from 'node:crypto'; import { ROOT } from './serve.mjs';
const APP = path.join(ROOT, 'app'), OUT = path.join(ROOT, 'dist'), walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? walk(path.join(d, f.name)) : [path.join(d, f.name)]));
fs.rmSync(OUT, { recursive: true, force: true }); fs.cpSync(APP, OUT, { recursive: true, filter: f => !path.basename(f).startsWith('.') });
if (!process.argv.includes('--with-lean') || !fs.existsSync(path.join(OUT, 'data', 'lean.js'))) { fs.rmSync(path.join(OUT, 'data', 'lean.js'), { force: true }); const f = path.join(OUT, 'index.html'), a = fs.readFileSync(f, 'utf8'), b = a.replace(' data-lean="data/lean.js"', ''); if (a === b) throw new Error('index.html has changed: data-lean was not found.'); fs.writeFileSync(f, b); }
const files = walk(OUT).map(f => path.relative(OUT, f).split(path.sep).join('/')).sort(), hash = createHash('sha256'); for (const f of files) hash.update(f).update(fs.readFileSync(path.join(OUT, f)));
const version = hash.digest('hex').slice(0, 10), list = ['./', ...files.filter(f => f !== 'sw.js' && !/^OFL|\/OFL|LICENSE/.test(f) && f !== 'index.html')], sw = path.join(OUT, 'sw.js'), src = fs.readFileSync(sw, 'utf8'), done = src.replace("'any-and-some-dev', FILES = []", `'any-and-some-${version}', FILES = ${JSON.stringify(list)}`);
if (done === src) throw new Error('sw.js has changed: the line with CACHE and FILES was not found.'); fs.writeFileSync(sw, done);
const size = files.reduce((a, f) => a + fs.statSync(path.join(OUT, f)).size, 0); console.log(`dist/ is ready: ${files.length} files, ${(size / 1048576).toFixed(1)} MB, version ${version}.\nTry it with: node tools/serve.mjs dist`);
