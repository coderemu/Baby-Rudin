// tokens.mjs: writes app/css/tokens.css and app/js/tokens.js from design/tokens.json. Run it with: npm run tokens
// With --check it writes nothing and complains if the two files are out of date.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('..', import.meta.url), T = JSON.parse(readFileSync(new URL('design/tokens.json', root)));
const own = g => Object.entries(T[g]).filter(([k]) => k[0] !== '$'), each = (g, f) => own(g).map(([k, x]) => f(k, x)).join('\n');
const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16)), mix = (h, w, t) => { const a = hex(h), b = hex(w); return '#' + a.map((n, i) => Math.round(n + (b[i] - n) * t).toString(16).padStart(2, '0')).join(''); };
// OKLCH → a colour the screen can show, then the five tones of a solid: a little yellower in the light, a little bluer in the shade
const lin = v => (v <= .0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - .055);
export function oklch(L, C, h) { const go = c => { const a = c * Math.cos(h * Math.PI / 180), b = c * Math.sin(h * Math.PI / 180), l = (L + .3963377774 * a + .2158037573 * b) ** 3, m = (L - .1055613458 * a - .0638541728 * b) ** 3, s = (L - .0894841775 * a - 1.291485548 * b) ** 3; return [4.0767416621 * l - 3.3077115913 * m + .2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - .3413193965 * s, -.0041960863 * l - .7034186147 * m + 1.707614701 * s]; }; let c = C, x = go(c); while (c > 0 && x.some(q => q < -.0005 || q > 1.0005)) x = go(c = Math.max(0, c - .004)); return '#' + x.map(q => Math.round(lin(Math.max(0, Math.min(1, q))) * 255).toString(16).padStart(2, '0')).join(''); }
const turn = (h, to, by) => { const d = ((to - h + 540) % 360) - 180; return h + Math.sign(d) * Math.min(Math.abs(d), by); };
export const ramp = ([L, C, h, k = 1]) => ({ glow: oklch(Math.min(.985, L + .115 * k), C * .72, turn(h, 95, 6)), top: oklch(Math.min(.975, L + .065 * k), C * .9, turn(h, 95, 4)), left: oklch(L, C, h), right: oklch(L - .095 * k, C * 1.03, turn(h, 285, 7)), deep: oklch(Math.max(.2, L - .23 * k), C * .98, turn(h, 285, 12)), pale: oklch(.955, Math.min(.034, C * .34), h) });
const RAMP = Object.fromEntries(own('hue').map(([k, x]) => [k, ramp(x)]));
// a value, or a tone of a solid such as sun.left
const tone = s => { const m = /^([a-z]+)\.([a-z]+)$/.exec(s); if (!m) return s; const c = RAMP[m[1]] && RAMP[m[1]][m[2]]; if (!c) throw new Error('tokens.json: no tone ' + s); return c; }, v = x => tone(typeof x === 'object' ? x.value : x);
const BOARD = v(T.color.board);
const css = `/* Made by tools/tokens.mjs from design/tokens.json. Change the JSON, not this file. */
:root{
  color-scheme:light;
  /* colour */
${each('color', (k, x) => `  --${k}:${v(x)};`)}
  /* accents of the scenes: loud marks where you are, pale is a breath of it on paper */
${each('ground', (k, x) => `  --g-${k}:${RAMP[x.hue].pale}; --g-${k}-loud:${RAMP[x.hue].left}; --g-${k}-lip:${RAMP[x.hue].right};`)}
  /* the accent of the current scene; the engine changes these */
  --g:var(--g-violet); --loud:var(--g-violet-loud); --glip:var(--g-violet-lip);
  /* small wells behind pictures */
${each('tile', (k, x) => `  --tile-${k}:${tone(x)};`)}
  /* type */
${each('font', (k, x) => `  --font-${k}:${x};`)}
${each('text', (k, x) => `  --t-${k}:${v(x)};`)}
${each('weight', (k, x) => `  --w-${k}:${x};`)}
${each('width', (k, x) => `  --st-${k}:${x};`)}
  /* space, radius, lip */
${each('space', (k, x) => `  --s${k}:${x};`)}
${each('radius', (k, x) => `  --r-${k}:${v(x)};`)}
${each('lip', (k, x) => `  --lip-${k}:${x};`)}
  /* isometric paper: the only pattern, hardly visible */
  --iso:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='56' height='28'%3E%3Cpath d='M0 14L28 0L56 14L28 28z' fill='none' stroke='%234a3f63' stroke-opacity='.045'/%3E%3C/svg%3E");
  /* shadows */
${each('shadow', (k, x) => `  --sh-${k}:${x};`)}
  /* motion */
${each('motion', (k, x) => `  --m-${k}:${v(x)};`)}
}
/* one colour per chapter */
${each('plate', (k, x) => `[data-ch="${k}"]{--p:${RAMP[x.hue].left};--pf:${x.fg};--pl:${RAMP[x.hue].right};--pt:${RAMP[x.hue].pale}}`)}
html.big{font-size:112.5%}
`;
const map = (g, f = x => v(x)) => Object.fromEntries(own(g).map(([k, x]) => [k, f(x)]));
const js = `/* Made by tools/tokens.mjs from design/tokens.json, for everything that is drawn. Change the JSON, not this file. */\nglobalThis.Tokens = ${JSON.stringify({ color: map('color'), ground: map('ground', () => BOARD), loud: map('ground', x => RAMP[x.hue].left), pale: map('ground', x => RAMP[x.hue].pale), ramp: RAMP, plate: own('plate').map(([, x]) => ({ hue: x.hue, bg: RAMP[x.hue].left, lip: RAMP[x.hue].right, pale: RAMP[x.hue].pale, fg: x.fg })), cast: map('cast'), friend: map('friend'), font: map('font', x => x) }, null, 1)};\n`;
for (const [f, t] of [['app/css/tokens.css', css], ['app/js/tokens.js', js]]) { const u = new URL(f, root); if (!process.argv.includes('--check')) { writeFileSync(u, t); console.log(f, t.length, 'bytes'); } else if (readFileSync(u, 'utf8') !== t) { console.error(`${f} is out of date. Run: npm run tokens`); process.exitCode = 1; } }
