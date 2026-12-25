// offline.mjs: builds dist/, opens it once, switches the network off and opens it again.
import fs from 'node:fs'; import os from 'node:os'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { open, shut, ROOT } from './browser.mjs'; import { suite } from './lib.mjs';
const is = suite('offline'), had = fs.existsSync(path.join(ROOT, 'dist')); execFileSync(process.execPath, [path.join(ROOT, 'tools', 'release.mjs')], { stdio: 'pipe' });
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'any-and-some-')); fs.cpSync(path.join(ROOT, 'dist'), dir, { recursive: true }); if (!had) fs.rmSync(path.join(ROOT, 'dist'), { recursive: true });
const all = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(f => (f.isDirectory() ? all(path.join(d, f.name)) : [path.relative(dir, path.join(d, f.name))])); const files = all(dir); is('nothing from the book, the Lean project or the references is in dist/', !files.some(f => /\.pdf$|\.lean$|reference|\.md$/i.test(f)), files.filter(f => /\.pdf$|\.lean$|reference|\.md$/i.test(f)));
is('nor are the statements in Lean, and no button asks for them', !files.some(f => /lean/i.test(f)) && !/data-lean/.test(fs.readFileSync(path.join(dir, 'index.html'), 'utf8')));
const p = await open({ page: '', dir, w: 390, h: 844, touch: true, rm: true });
// the app registers its worker only on https; here we do it by hand
await p.evaluate(async () => { await navigator.serviceWorker.register('sw.js'); await navigator.serviceWorker.ready; }); await p.waitForTimeout(700); const base = p.url().split('#')[0];
await p.context().setOffline(true); await p.goto(base + '#settle'); await p.reload(); await p.waitForTimeout(700);
is('a scene opens without a connection', await p.evaluate(() => !!(window.Game && Game.debug.sc && Game.debug.sc.id === 'settle'))); is('with its letters', await p.evaluate(async () => { await document.fonts.load('900 20px Archivo'); await document.fonts.load('500 20px "STIX Two Text"'); return document.fonts.check('900 20px Archivo') && [...document.fonts].filter(f => f.status === 'loaded').length >= 2; }));
await p.evaluate(() => { location.hash = '#cards'; }); await p.waitForTimeout(300); is('and all the cards', await p.locator('.cd').count() === 414); await p.context().setOffline(false); await shut(); fs.rmSync(dir, { recursive: true, force: true }); is.end();
