#!/usr/bin/env python3
# Rebuilds assets/manifest.js from the .webp files in assets/<group>/ and the .ogg files in assets/sounds/ (skips assets/incoming).
# Run from the repo root: python3 tools/make_manifest.py   (needs Pillow: pip install pillow)
# Keeps `frames`/`frameW` for animated sheets: taken from the old manifest if present, otherwise
# guessed for sheets that are 96 px tall and a multiple of 96 wide (fx sheets are 8 frames of 96x96).
# `ink` = [x0, y0, x1, y1] of the visible (non-transparent) pixels, for furniture / visitors / items / scenery / odin: core/layout.js uses it so the
# safe-zone check measures the real picture, not its empty margin.
import json, os, re, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ASSETS, 'manifest.js')
HEADER = '// Generated list of every image: group -> name -> {file,w,h,frames?,ink?,light?}, and every sound: sounds -> name -> {file}. Do not edit by hand.\n'
INK_GROUPS = ('furniture', 'visitors', 'items', 'scenery', 'odin')
GRID = 14   # samples per side when measuring a place's light


def light(im):
    """Average colours of a place's picture: all of it, its top edge, its bottom edge (scenes/roomBackdrop.js)."""
    rgb, (w, h), out = im.convert('RGB'), im.size, []
    for y0, y1 in ((0, 1), (0, 0.01), (0.99, 1)):
        px = [rgb.getpixel((int((i + 0.5) / GRID * w), int((y0 + (j + 0.5) / GRID * (y1 - y0)) * h))) for i in range(GRID) for j in range(GRID)]
        out += [round(sum(p[c] for p in px) / len(px), 1) for c in range(3)]
    return out


old = {}
if os.path.exists(OUT):
    txt = open(OUT, encoding='utf-8').read()
    try:
        old = json.loads(txt[txt.index('export default') + len('export default'):].strip().rstrip(';'))
    except Exception:
        old = {}

manifest = {}
for group in sorted(os.listdir(ASSETS)):
    gdir = os.path.join(ASSETS, group)
    if not os.path.isdir(gdir) or group == 'incoming':
        continue
    entries = {}
    for fn in sorted(os.listdir(gdir)):
        if not fn.endswith(('.webp', '.ogg')):
            continue
        name = os.path.splitext(fn)[0]
        if not re.fullmatch(r'[A-Za-z0-9_]+', name):
            sys.exit(f'Bad file name (use letters, digits, underscore only): {group}/{fn}')
        if fn.endswith('.ogg'):
            entries[name] = {'file': f'assets/{group}/{fn}'}
            continue
        ink = None
        with Image.open(os.path.join(gdir, fn)) as im:
            w, h = im.size
            if group in INK_GROUPS and im.mode in ('RGBA', 'LA', 'P'):
                bb = im.convert('RGBA').getchannel('A').point(lambda a: 255 if a > 40 else 0).getbbox()
                if bb: ink = list(bb)
            lit = light(im) if group == 'rooms' else None
        e = {'file': f'assets/{group}/{fn}', 'w': w, 'h': h}
        if lit: e['light'] = lit
        if ink: e['ink'] = ink
        prev = old.get(group, {}).get(name, {})
        if 'frames' in prev and 'frameW' in prev and prev.get('w') == w:
            e['frames'], e['frameW'] = prev['frames'], prev['frameW']
        elif group == 'fx' and h == 96 and w > 96 and w % 96 == 0:
            e['frames'], e['frameW'] = w // 96, 96
        entries[name] = e
    if entries:
        manifest[group] = entries

with open(OUT, 'w', encoding='utf-8') as f:
    f.write(HEADER + 'export default ' + json.dumps(manifest, separators=(',', ':')) + ';\n')
print(f'Wrote {OUT}: {sum(len(g) for g in manifest.values())} images and sounds in {len(manifest)} groups')
