#!/usr/bin/env python3
# Lara's blink: for every pose in EYES two small pictures, assets/blink/<pose>_half.webp and _shut.webp, as big as the pose and empty but for her eyelids (actors/laraBlink.js lays them over her).
# The eye with its lashes goes under fur in the colours round it; then one soft line in the colour of her lashes: thick in the middle, a small flick at the outer corner, tilted with her head.
# Run from the repo root, then tools/make_manifest.py. `--look out.png` also draws open, half and shut at 4 x size. Needs Pillow + numpy.
import os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
Z = 8   # drawn this much bigger, then made small: smooth lines
# Per eye, in pixels of the pose: `eye` = all of it, lashes too; shut / half = the lash line from the outer to the inner corner and how far its middle hangs down (less than 0: it arches up).
# thick = the line at its thickest. rim = how far round the eye its white edge reaches: fur goes over that too, but not over the brow and the cheek in the boxes `keep`. stop = [from, to] in x: an ear line stands there.
EYES = {
    'idle': {'thick': 5.6, 'rim': 3.4, 'keep': [(136, 93, 151, 102.5), (192, 84, 205, 94.5), (117, 141, 144, 156), (211, 127, 235, 143)], 'eyes': [
        {'eye': [(104, 127), (110, 121.5), (115, 113), (124, 103.5), (138, 101), (150, 103.5), (155, 110), (157.5, 119), (157, 130), (153.5, 138), (146.5, 143), (138, 142.8), (125.5, 141.5), (113, 134.5)],
         'shut': [(112, 128.5), (154, 124), 7.5], 'half': [(110, 127), (156, 117.5), -3.5], 'stop': [103.6, 999]},
        {'eye': [(193, 101.5), (195, 95.5), (203, 90.5), (217, 89.5), (229, 93), (235, 101), (244, 105), (241.5, 113), (229, 125), (223, 130), (215, 133), (206.5, 132.5), (199, 127), (193.5, 116)],
         'shut': [(236, 114), (196.5, 119.5), 7.5], 'half': [(238.5, 110), (194, 110), -3.5]}]},
    'look': {'thick': 3.7, 'rim': 2.4, 'keep': [(84, 46, 92, 50), (111, 36, 116.8, 41.5), (83, 74, 94, 79)], 'eyes': [
        {'eye': [(71, 70), (75, 66), (75.5, 60), (78.5, 54.5), (84, 50.5), (91, 50), (95.8, 52.5), (98.4, 59), (99, 65), (97, 70), (91.5, 73.2), (86, 72.8), (83.5, 74.6), (78, 73)],
         'shut': [(75.5, 68.5), (97, 61.5), 4], 'half': [(75, 67), (98.5, 59), -2], 'stop': [70.8, 999]},
        {'eye': [(113, 47), (113.8, 42.5), (116.3, 38.3), (120, 36.4), (124.5, 36.9), (128.5, 39.2), (130.6, 40.5), (130.6, 45), (130.4, 51.6), (129, 52.4), (127.7, 56), (124, 59.8), (120, 59.7), (116.3, 57.2), (114, 53)],
         'shut': [(129.3, 48.5), (115.5, 53), 3], 'half': [(129.5, 46), (113.8, 48), -1.6], 'stop': [0, 131]}]},
    'tilt': {'thick': 3.9, 'rim': 2.4, 'keep': [(68, 55, 77, 59.6), (98, 41, 104.5, 47), (70, 84, 83, 89)], 'eyes': [
        {'eye': [(58.3, 80.6), (61.7, 77.5), (61.7, 72), (63.7, 66), (68, 61), (74, 59.5), (80, 61), (82, 63.6), (85.2, 70), (85.4, 76), (83.4, 80.8), (79, 83.5), (74, 83), (70.3, 84.8), (64, 83)],
         'shut': [(62.8, 79), (84, 71.5), 4], 'half': [(62, 77.5), (84.8, 68.5), -2], 'stop': [58.6, 999]},
        {'eye': [(99.6, 50.8), (101, 46.2), (104.8, 42.6), (110, 41.5), (116, 42.5), (121, 45.5), (125.6, 46.4), (124.4, 51), (123.2, 59.2), (121.3, 60), (119, 60.8), (116.9, 65.3), (112, 67.5), (107, 66.5), (102.7, 62.3), (100.5, 56)],
         'shut': [(122.4, 54.5), (103, 60.5), 4], 'half': [(123, 52), (101, 55), -2]}]},
}


def drawn(size, paint):
    im = Image.new('L', (size[0] * Z, size[1] * Z), 0)
    paint(ImageDraw.Draw(im))
    return np.array(im.resize(size, Image.LANCZOS)).astype(float) / 255


def curve(a, b, hang):
    """Points of the lash line: a quadratic curve whose middle lies `hang` below the straight line."""
    (ax, ay), (bx, by) = a, b
    n = np.array([-(by - ay), bx - ax]) / np.hypot(bx - ax, by - ay)
    if n[1] < 0: n = -n
    c = np.array([(ax + bx) / 2, (ay + by) / 2]) + n * 2 * hang
    t = np.linspace(0, 1, 90)[:, None]
    return (1 - t) ** 2 * np.array(a) + 2 * t * (1 - t) * c + t ** 2 * np.array(b)


def line(d, a, b, hang, thick):
    """The lash line: thin at the inner corner, full from the outer third on, and a small flick outwards and up."""
    pts = curve(a, b, hang)
    for i, (x, y) in enumerate(pts):
        t = i / (len(pts) - 1)
        r = thick / 2 * Z * (0.62 + 0.38 * min(1, t / .22) if t < .5 else 1 - .5 * ((t - .5) / .5) ** 1.4)
        d.ellipse([x * Z - r, y * Z - r, x * Z + r, y * Z + r], fill=255)
    out = np.array(a) - np.array(b)
    out = out / np.hypot(*out)
    tip = np.array(a) + out * thick * 1.15 + np.array([0, -thick * .55])
    for i in range(40):
        t = i / 39
        x, y = np.array(a) * (1 - t) + tip * t
        r = thick / 2 * Z * (.62 * (1 - t) + .16 * t)
        d.ellipse([x * Z - r, y * Z - r, x * Z + r, y * Z + r], fill=255)


def pink(rgb, more=44):
    return (rgb[..., 0] - rgb[..., 1] > more) & (rgb @ [.3, .59, .11] > 120)   # her brows and cheeks


def fur(rgb, eye):
    """The picture with fur where the eye is: colours flow in from all round it (never from a dark line, a brow or a cheek), then even out."""
    col, h, w = rgb.copy(), *eye.shape
    known = ~eye & (rgb @ [.3, .59, .11] > 178) & ~pink(rgb)
    todo = eye.copy()
    around = [(dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx]
    while todo.any():
        total, n = np.zeros_like(col), np.zeros((h, w))
        for d in around:
            k = np.roll(known, d, (0, 1))
            total += np.roll(col, d, (0, 1)) * k[..., None]
            n += k
        new = todo & (n > 0)
        if not new.any(): break   # a speck between a cheek and a line: it stays as it is
        col[new] = total[new] / n[new][:, None]
        known, todo = known | new, todo & ~new
    ok = known
    ys, xs = np.where(eye & known)
    for _ in range(400):
        total, n = np.zeros((len(ys), 3)), np.zeros(len(ys))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            y, x = np.clip(ys + dy, 0, h - 1), np.clip(xs + dx, 0, w - 1)
            total += col[y, x] * ok[y, x][:, None]
            n += ok[y, x]
        col[ys, xs] = total / np.maximum(n, 1)[:, None]
    return col


def along(poly):
    """Points all the way round a shape."""
    for (ax, ay), (bx, by) in zip(poly, poly[1:] + poly[:1]):
        n = max(2, int(np.hypot(bx - ax, by - ay) * 2))
        for i in range(n):
            yield ax + (bx - ax) * i / n, ay + (by - ay) * i / n


def lids(pose, spec, step):
    im = Image.open(os.path.join(ROOT, f'assets/lara/{pose}.webp')).convert('RGBA')
    size, px = im.size, np.array(im).astype(float)
    rgb = px[..., :3]
    out, alpha = rgb.copy(), np.zeros((size[1], size[0]))
    for e in spec['eyes']:
        whole = drawn(size, lambda d: d.polygon([(x * Z, y * Z) for x, y in e['eye']], fill=255))
        r = spec['rim']
        wide = drawn(size, lambda d: [d.ellipse([(x - r) * Z, (y - r) * Z, (x + r) * Z, (y + r) * Z], fill=255) for x, y in along(e['eye'])] and d.polygon([(x * Z, y * Z) for x, y in e['eye']], fill=255))
        lo, hi = e.get('stop', [0, 999])
        wide *= (np.arange(size[0]) >= lo) & (np.arange(size[0]) <= hi)
        kept = np.zeros(whole.shape, bool)
        for x0, y0, x1, y1 in spec['keep']: kept[int(y0):int(y1) + 1, int(x0):int(x1) + 1] = True
        wide = np.where((whole < .5) & kept & pink(rgb, 30), 0, wide)
        clean = fur(rgb, wide > .02)
        a, b, hang = e[step]
        cover = wide if step == 'shut' else drawn(size, lambda d: d.polygon([(x * Z, y * Z) for x, y in [*curve(a, b, hang), *lid_top(e, a, b)]], fill=255)) * wide
        lash = drawn(size, lambda d: line(d, a, b, hang, spec['thick']))
        dark = rgb[(whole > .9) & (rgb @ [.3, .59, .11] < 75)]
        ink = np.median(dark, axis=0) * .86 + np.array([150, 90, 150]) * .14   # her lashes, a little softer
        near = np.clip(cover * 1.6, 0, 1)
        out = out * (1 - near[..., None]) + clean * near[..., None]
        out = out * (1 - lash[..., None]) + ink * lash[..., None]
        alpha = np.maximum(alpha, np.maximum(near, lash))
    alpha = np.array(Image.fromarray((np.clip(alpha * 1.4, 0, 1) * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(.6)))
    alpha = np.minimum(alpha, px[..., 3])
    out[alpha == 0] = 0
    return im, Image.fromarray(np.dstack([np.clip(out, 0, 255), alpha]).astype(np.uint8), 'RGBA')


def lid_top(e, a, b):
    """From the inner corner back to the outer one, far above the eye and a little past both, so nothing of the open lashes stays."""
    top, out = min(y for _, y in e['eye']) - 6, 9 if a[0] > b[0] else -9
    return [(b[0] - out, b[1]), (b[0] - out, top), (a[0] + out, top), (a[0] + out, a[1] - 1)]


os.makedirs(os.path.join(ROOT, 'assets/blink'), exist_ok=True)
rows = []
for pose, spec in EYES.items():
    row = []
    for step in ('half', 'shut'):
        im, lid = lids(pose, spec, step)
        lid.save(os.path.join(ROOT, f'assets/blink/{pose}_{step}.webp'), lossless=True, exact=False)
        if not row: row.append(im)
        row.append(Image.alpha_composite(im, lid))
    pts = [p for e in spec['eyes'] for p in e['eye']]
    box = [int(min(x for x, _ in pts)) - 14, int(min(y for _, y in pts)) - 14, int(max(x for x, _ in pts)) + 14, int(max(y for _, y in pts)) + 16]
    rows.append([r.crop(box) for r in row])
print(f'{len(EYES) * 2} pictures in assets/blink')
if '--look' in sys.argv:
    k = 4
    w, h = max(sum(r.width * k + 10 for r in row) for row in rows), sum(row[0].height * k + 10 for row in rows)
    sheet, y = Image.new('RGB', (w, h), (250, 214, 226)), 0
    for row in rows:
        x = 0
        for r in row:
            big = r.resize((r.width * k, r.height * k), Image.BICUBIC)
            sheet.paste(big, (x, y), big)
            x += big.width + 10
        y += row[0].height * k + 10
    sheet.save(sys.argv[sys.argv.index('--look') + 1])
