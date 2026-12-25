/* art.js: how the pictures get into the page. The drawing itself is in cast.js (friends), props.js and places.js, and all
   of it is made of the solids in iso.js.
     Art.guy(who, mood, cls, dir)   a whole friend as inline SVG, looking to the right front ("r") or the left front ("l")
     Art.bust(who, mood, cls, dir)  the head only, for name tags, speech and lists
     Art.put(c, key, box, svg, x, y, k)  the same drawings on a canvas, kept as pictures so that a board can move */
(function (G) {
  'use strict';
  const I = G.Iso, { draw, CAST } = G.Cast, BOX = [-6, -8, 212, 234], ROOM = [-6, -8, 212, 238]; // the frame of a friend in the page; and with everything that sticks out, for canvas and files
  // where the face is when a friend looks to the left front: x, y, size. Looking the other way it is mirrored
  const BUST = {
    emu: [44, 2, 92], any: [21, 46, 128], parcel: [18, 84, 112], orange: [26, 60, 112], crab: [24, 68, 128], snail: [8, 98, 100], beet: [16, 98, 108], jar: [30, 74, 116], postbox: [28, 52, 104], cloud: [12, 74, 128], domino: [28, 38, 96],
    slab: [18, 84, 118], camera: [16, 66, 118], worm: [8, 90, 104], fork: [32, 82, 106], kite: [30, 46, 112], rope: [18, 94, 118], mote: [20, 68, 128]
  };
  const mirror = [100, 100]; // friends turn around the middle of their box
  const attrs = cls => ` class="${cls}" aria-hidden="true"`;
  const shadow = who => I.group(I.shadow(0, 0, who === 'snail' ? 66 : who === 'kite' ? 40 : 58), 100, 196);
  const guy = (who, mood = 'ok', cls = '', dir = who === 'any' ? 'l' : 'r') => `<svg${attrs('guy ' + cls)} viewBox="${BOX.join(' ')}">${shadow(who)}${draw(who, mood, dir)}</svg>`;
  function bust(who, mood = 'ok', cls = '', dir = 'r') { const [x, y, s] = BUST[who], X = dir === 'l' ? x : 2 * mirror[0] - x - s; return `<svg${attrs('bust ' + cls)} viewBox="${X} ${y} ${s} ${s}">${draw(who, mood, dir)}</svg>`; }
  // any drawing as a picture of its own: box is [x, y, width, height]
  const svg = (inner, box, cls = 'pic', label = '') => `<svg class="${cls}" viewBox="${box.join(' ')}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;
  // the same as a file that stands alone
  const file = (inner, box, scale = 1) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${box.join(' ')}" width="${box[2] * scale}" height="${box[3] * scale}"><defs>${I.need(inner)}</defs>${inner}</svg>`;

  /* ---------- on a canvas ----------
     A drawing is turned into a picture once per size and then only copied, so a moving board stays quick. */
  const kept = new Map(); let count = 0;
  function put(c, key, box, make, x, y, k) {
    const m = c.getTransform ? c.getTransform().a || 1 : 1, step = Math.max(.5, Math.ceil(k * m * 4) / 4), id = key + '@' + step; let p = kept.get(id);
    if (!p) {
      p = { ok: false, at: 0 }; kept.set(id, p); const im = new Image(), w = Math.ceil(box[2] * step), h = Math.ceil(box[3] * step);
      im.onload = () => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; cv.getContext('2d').drawImage(im, 0, 0, w, h); p.cv = cv; p.ok = true; if (G.Art.onready) G.Art.onready(); };
      im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(file(make(), box, step));
      if (kept.size > 60) { const old = [...kept].filter(e => e[1].ok).sort((a, b) => a[1].at - b[1].at)[0]; if (old) kept.delete(old[0]); }
    }
    p.at = ++count; if (p.ok && !(m > 0 && c.setTransform && exact(c, p, m, x, y, box, k))) c.drawImage(p.cv, x, y, box[2] * k, box[3] * k); return p.ok;
  }
  // Shrinking a big picture again for every frame is slow. A size that comes back gets a copy with exactly as many pixels as it needs, put on whole pixels.
  // A friend who breathes goes through a few sizes again and again. On a screen with big pixels those steps could be seen, so there only what keeps its size is copied
  function exact(c, p, m, x, y, box, k) {
    const h = Math.round(box[3] * k * m), w = Math.round(h * box[2] / box[3]), q = c.getTransform(), same = p.h === h && (m >= 2 || p.k === k); p.h = h; p.k = k;
    if (q.b || q.c || q.a !== q.d || !w || !h || (m < 2 && !same)) return false; const fits = p.fits || (p.fits = new Map()); let f = fits.get(h);
    if (!f) { if (!same) return false; f = document.createElement('canvas'); f.width = w; f.height = h; const d = f.getContext('2d'); d.imageSmoothingQuality = 'high'; d.drawImage(p.cv, 0, 0, w, h); if (fits.size > 9) fits.delete(fits.keys().next().value); fits.set(h, f); }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(f, Math.round(q.e + x * m), Math.round(q.f + y * m)); c.setTransform(q); return true;
  }
  // what stands still behind a moving thing is painted once, with exactly as many pixels as the board has, and copied from then on.
  // No letters in here: a font that comes late would be missing for good. No Art.put either, for the same reason
  let ground = null;
  function behind(c, key, paint) {
    const m = c.getTransform && c.canvas && typeof document !== 'undefined' ? c.getTransform() : null; if (!m || !c.canvas.width) return paint(c);
    const w = c.canvas.width, h = c.canvas.height, id = [key, w, h, m.a, m.b, m.c, m.d, m.e, m.f].join();
    if (!ground || ground.id !== id) { ground = { id }; return paint(c); } // it may be moving, so wait for a second frame that's the same
    if (!ground.cv) { const cv = document.createElement('canvas'), d = cv.getContext('2d'); cv.width = w; cv.height = h; d.setTransform(m); paint(d); ground.cv = cv; }
    c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(ground.cv, 0, 0); c.setTransform(m);
  }
  // a friend with the feet on (x, floor), h high; still: without the shadow
  function stand(c, who, mood, x, floor, h, o = {}) { const k = h / BOX[3], dir = o.dir || 'r'; return put(c, `${who}-${mood}-${dir}${o.noshade ? '-n' : ''}`, ROOM, () => (o.noshade ? '' : shadow(who)) + draw(who, mood, dir), x - 106 * k, floor - h * .963 + (o.dy || 0), k); }

  // definitions that inline pictures share; must be in the page before the first picture
  function mount(root) { const s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); for (const [k, v] of [['width', 0], ['height', 0], ['aria-hidden', 'true']]) s.setAttribute(k, v); s.style.position = 'absolute'; const d = document.createElementNS('http://www.w3.org/2000/svg', 'defs'); s.append(d); root.prepend(s); I.mount(d); }

  G.Art = { C: G.Tokens.cast, BOX, ROOM, BUST, CAST, draw, guy, bust, svg, file, put, behind, stand, mount, ready: () => [...kept.values()].every(p => p.ok) };
})(typeof globalThis !== 'undefined' ? globalThis : this);
