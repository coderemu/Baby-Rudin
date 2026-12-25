// browser.mjs: opens the app in Chromium. Used by every test that needs a real page.
// Playwright comes from node_modules (npm install). CHROME=/path/to/chrome picks another browser.
import fs from 'node:fs'; import path from 'node:path'; import { serve, ROOT } from '../tools/serve.mjs';
export { serve, ROOT }; export const SHOTS = path.join(ROOT, 'tests', 'shots');
let server = null, browser = null;
export async function open({ w = 700, h = 900, hash = '', page = 'app/', touch = false, rm = false, scale = 1, state = null, dir = null } = {}) {
  const { chromium } = await import(process.env.PLAYWRIGHT || 'playwright').catch(() => { throw new Error('Playwright is missing. Run: npm install && npx playwright install chromium'); });
  server = server || await serve(dir || ROOT); browser = browser || await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME, args: ['--no-sandbox'] } : {});
  const c = await browser.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale, hasTouch: touch, isMobile: touch, reducedMotion: rm ? 'reduce' : 'no-preference' }); if (state) await c.addInitScript(s => { if (!localStorage.getItem('any-some-2')) localStorage.setItem('any-some-2', JSON.stringify(s)); }, state);
  const p = await c.newPage(); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('console', m => { if ((m.type() === 'error' || m.type() === 'warning') && !/AudioContext|vibrate/.test(m.text())) p.errs.push(m.text()); });
  await p.goto(`http://localhost:${server.address().port}/${page}#${hash}`); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(200); return p;
}
export const shut = async () => { if (browser) await browser.close(); if (server) server.close(); browser = server = null; };
export const shot = async (p, name, o = {}) => { fs.mkdirSync(SHOTS, { recursive: true }); const f = path.join(SHOTS, name + '.png'); await p.screenshot({ path: f, ...o }); return f; };
