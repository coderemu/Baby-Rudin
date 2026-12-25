#!/usr/bin/env python3
"""signs.py: turns the letters and signs that stand in the isometric drawings into outlines (app/js/signs.js).

A drawing on a canvas, or an SVG file opened in a drawing program, does not know the fonts of the page. With outlines it
looks the same everywhere. Run this only when a drawing needs a sign that is not in the list below:

    pip install fonttools brotli && python3 tools/signs.py
"""
import json, pathlib
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.recordingPen import DecomposingRecordingPen
from fontTools.pens.transformPen import TransformPen

ROOT = pathlib.Path(__file__).resolve().parent.parent
F = ROOT / 'app' / 'fonts'
SETS = {  # name: [(font file, instance, signs), …]; the first file that has a sign wins
    'ui':   [('archivo-latin.woff2', {'wght': 840, 'wdth': 100}, '0123456789.,+−/=xyABCNoab'), ('as-math-sans.woff2', None, '∂∞')],
    'wide': [('archivo-latin.woff2', {'wght': 900, 'wdth': 112}, 'Any')],
    'slim': [('archivo-latin.woff2', {'wght': 900, 'wdth': 92}, 'Some')],
    'book': [('stix-two-text-latin-italic.woff2', {'wght': 700}, 'xyznpqabcfs'), ],
    'and':  [('stix-two-text-latin-italic.woff2', {'wght': 600}, 'and')],
}

# ∀ is an A turned round and ∃ an E in a mirror: made from Archivo they are as bold as the words next to them
TURN = {'∀': ('A', 1), '∃': ('E', 0)}

# the root sign of a maths font is too thin next to Archivo, so this one is drawn by hand: width, corners
HAND = {'√': (600, [(14, 318), (142, 392), (252, 150), (452, 790), (640, 790), (640, 686), (536, 686), (312, -14), (196, -14), (98, 214), (54, 190)])}

def outline(glyphs, name, turn=None):
    pen = DecomposingRecordingPen(glyphs)
    if turn is None: glyphs[name].draw(pen)
    else:  # 686 is the height of Archivo's capitals
        w = glyphs[name].width; glyphs[name].draw(TransformPen(pen, (-1, 0, 0, -1, w, 686) if turn else (-1, 0, 0, 1, w, 0)))
    d, x, y, sx, sy, last = '', 0, 0, 0, 0, ''
    def put(cmd, *pts):
        nonlocal d, x, y, last
        nums = [str(v) for px, py in pts for v in (round(px) - x, -round(py) - y)]
        s = ''.join(n if n[0] == '-' or i == 0 else ' ' + n for i, n in enumerate(nums))
        d += (s if s[0] == '-' else ' ' + s) if cmd == last and cmd != 'm' else cmd + s
        last = cmd; x, y = round(pts[-1][0]), -round(pts[-1][1])
    for op, a in pen.value:
        if op == 'moveTo': put('m', a[0]); sx, sy = x, y
        elif op == 'lineTo': put('l', a[0])
        elif op == 'curveTo': put('c', *a)
        elif op == 'qCurveTo':  # several off-curve points: put the points in between back in
            pts = list(a)
            if pts[-1] is None: raise SystemExit('closed curve without a point on it: ' + name)
            for i in range(len(pts) - 1):
                c = pts[i]; e = pts[i + 1] if i == len(pts) - 2 else ((pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2)
                put('q', c, e)
        elif op == 'closePath': d += 'z'; x, y, last = sx, sy, ''
    return d

out = {}
for key, sources in SETS.items():
    out[key] = {}
    for file, inst, signs in sources:
        font = TTFont(F / file)
        if inst: font = instantiateVariableFont(font, inst)
        cmap, gs = font.getBestCmap(), font.getGlyphSet()
        for ch in signs:
            if ch in out[key]: continue
            if ord(ch) not in cmap: raise SystemExit(f'{file} has no {ch}')
            g = cmap[ord(ch)]; out[key][ch] = [gs[g].width, outline(gs, g)]
        if key == 'ui':
            for ch, (w, pts) in HAND.items():
                x, y = 0, 0; d = ''
                for i, (px, py) in enumerate(pts): d += f"{'m' if i == 0 else 'l'}{px - x} {-py - y}"; x, y = px, -py
                out[key][ch] = [w, d + 'z']
            for ch, (a, turn) in TURN.items():
                if ch not in out[key]: out[key][ch] = [gs[cmap[ord(a)]].width, outline(gs, cmap[ord(a)], turn)]
text = '/* Made by tools/signs.py: the signs in the drawings as outlines, 1000 units high. [width, path]. Archivo, STIX Two Text and Noto Sans Math, SIL Open Font License. */\nglobalThis.Signs = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')).replace('},"', '},\n"') + ';\n'
(ROOT / 'app' / 'js' / 'signs.js').write_text(text); print('app/js/signs.js', len(text), 'characters,', sum(len(v) for v in out.values()), 'signs')
