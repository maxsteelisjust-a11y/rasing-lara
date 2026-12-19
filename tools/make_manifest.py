#!/usr/bin/env python3
# Rebuilds assets/manifest.js from the .webp files in assets/<group>/ (skips assets/incoming).
# Run from the repo root: python3 tools/make_manifest.py   (needs Pillow: pip install pillow)
# Keeps `frames`/`frameW` for animated sheets: taken from the old manifest if present, otherwise
# guessed for sheets that are 96 px tall and a multiple of 96 wide (fx sheets are 8 frames of 96x96).
import json, os, re, sys
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
ASSETS = os.path.join(ROOT, 'assets')
OUT = os.path.join(ASSETS, 'manifest.js')
HEADER = '// Generated list of every image: group -> name -> {file,w,h,frames?}. Do not edit by hand.\n'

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
        if not fn.endswith('.webp'):
            continue
        name = fn[:-5]
        if not re.fullmatch(r'[A-Za-z0-9_]+', name):
            sys.exit(f'Bad file name (use letters, digits, underscore only): {group}/{fn}')
        with Image.open(os.path.join(gdir, fn)) as im:
            w, h = im.size
        e = {'file': f'assets/{group}/{fn}', 'w': w, 'h': h}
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
print(f'Wrote {OUT}: {sum(len(g) for g in manifest.values())} images in {len(manifest)} groups')
