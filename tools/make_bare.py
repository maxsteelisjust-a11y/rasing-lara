#!/usr/bin/env python3
# Lara without the bow painted on her neck. Makes two sets of pictures (run from the repo root, then tools/make_manifest.py and tools/check_fit.py):
#   assets/bare/<pose>.webp                the pixels that change on a pose with a `bib`: the bow becomes plain neck fur, and the dark line under her chin
#                                          (data/laraChin.js) is drawn on where the bow lay over it. Above that line nothing changes. laraLook.js lays it on a copy of the pose.
#   assets/accessories/collarN_front.webp  a ring collar without the back of its band: Lara.js draws the whole ring behind her and this part in front.
# Needs Pillow + numpy.
import math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from check_fit import MARKS, POSES, ROOT, art, front_mask

SHADE = np.array([196, 166, 222.])     # the soft lilac under her chin
INK = np.array([44, 22, 58.])          # the outline of the collars
# The upper rim of each ring collar in percent of the picture: left end, right end, height of the ends, lowest point. True = something beside the ring stands higher (wings, fluff).
RIM = {12: (5, 95, 18, 38), 14: (6, 94, 19, 37), 17: (8, 92, 22, 46), 20: (6, 94, 22, 40), 13: (6, 94, 18, 38), 15: (11, 89, 22, 42), 16: (12.5, 87.5, 18, 52, True),
       18: (7, 94, 22, 41), 21: (20.5, 79.5, 18, 36, True), 22: (13, 87, 33, 47, True), 23: (14, 87, 16, 39, True)}


def grow(m, r):
    """A mask grown by a round brush."""
    r, out, (h, w) = max(1, round(r)), np.zeros_like(m), m.shape
    for dy in range(-r, r + 1):
        dx, row = int((r * r - dy * dy) ** .5), np.zeros_like(m)
        a, b = max(0, dy), h + min(0, dy)
        row[a:b] = m[a - dy:b - dy]
        c = np.cumsum(np.pad(row.astype(np.int32), ((0, 0), (dx + 1, dx))), axis=1)
        out |= (c[:, 2 * dx + 1:] - c[:, :-2 * dx - 1]) > 0
    return out


def shrink(m, r):
    return ~grow(~m, r)


def soft(m, r):
    return np.array(Image.fromarray((m * 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(r))).astype(float) / 255


def spread(col, known, todo):
    """Colour the `todo` pixels from the known ones around them, ring by ring, then even it out."""
    h, w = todo.shape
    ys, xs = np.where(todo)
    while todo.any():
        total, n = np.zeros_like(col), np.zeros((h, w))
        for dy, dx in ((dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx):
            k = np.roll(known, (dy, dx), (0, 1))
            total += np.roll(col, (dy, dx), (0, 1)) * k[..., None]
            n += k
        new = todo & (n > 0)
        if not new.any():   # an island: the usual colour of her neck
            col[todo] = np.median(col[known], axis=0)
            known |= todo
            break
        col[new] = total[new] / n[new][:, None]
        known |= new
        todo = todo & ~new
    for _ in range(220):
        total, n = np.zeros((len(ys), 3)), np.zeros(len(ys))
        for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
            y, x = np.clip(ys + dy, 0, h - 1), np.clip(xs + dx, 0, w - 1)
            total += col[y, x] * known[y, x][:, None]
            n += known[y, x]
        col[ys, xs] = total / np.maximum(n, 1)[:, None]


def bare(pose):
    im = art(POSES[pose]['img'])
    w, h = im.size
    u, a = max(w, h) / 100, np.array(im).astype(float)
    rgb, alpha = a[:, :, :3], a[:, :, 3]
    hue, sat, val = np.moveaxis(np.array(im.convert('RGB').convert('HSV')).astype(float), 2, 0)
    hue, sat, val = hue * 360 / 255, sat / 255, val / 255
    head, own = (np.array(front_mask(pose, (w, h), part, 0.4)) > 127 for part in ('head', 'body'))   # her face and ears; a paw or the bowl
    # the bow: pink and gold round its marked box, all that hangs together with it, and its dark lines
    b = MARKS[pose]['bow']
    near, box = np.zeros((h, w), bool), np.zeros((h, w), bool)
    near[max(0, int((b[1] - 0.09) * h)):int((b[3] + 0.03) * h), max(0, int((b[0] - 0.12) * w)):int((b[2] + 0.12) * w)] = True
    box[int(b[1] * h):int(b[3] * h), int(b[0] * w):int(b[2] * w)] = True
    pink, gold = (hue >= 307) & (hue <= 354) & (sat > 0.21) & (val > 0.55), (hue >= 24) & (hue <= 60) & (sat > 0.19) & (val > 0.6)
    bow = (pink | gold) & near & ~head & ~own & (alpha > 120)
    bow &= grow(shrink(bow, 1), 1)
    link, part = grow(bow, 0.9 * u), shrink(bow, 0.6 * u) & box
    while True:
        more = grow(part, 3) & link
        if (more == part).all():
            break
        part = more
    area = grow(bow & part, 1.7 * u)
    area = (shrink(grow(area, 2.4 * u), 2.4 * u) | area) & ~head & ~own & (alpha > 20)
    dark = ((val < 0.55) & (sat > 0.12)) | (alpha < 250)
    keep = (grow(alpha < 100, 1.7 * u) | grow(own, 1.5 * u)) & dark   # the outline of her neck, of a paw, of the bowl
    keep &= soft(dark | head | (alpha < 100), 0.7 * u) > 0.45          # not the odd dot
    fill = area & ~keep
    fur = (alpha > 200) & ~area & ~head & ~own & (val > 0.8) & (sat < 0.21) & ~pink & ~gold & ~((hue >= 8) & (hue <= 75) & (sat > 0.09)) & ~((hue >= 300) & (hue <= 356) & (sat > 0.13))
    known = fur & grow(fill, 5 * u)
    if not known.any():
        known = fur
    col = np.where(known[..., None], rgb, 0)
    spread(col, known, fill.copy())
    under = np.clip(soft(head, 1.7 * u), 0, 0.5)[..., None]
    out = np.where(fill[..., None], col * (1 - under) + SHADE * under, rgb)
    # the line under her chin, where the bow lay over it
    line = Image.new('L', (w * 4, h * 4), 0)
    ImageDraw.Draw(line).line([(x * w / 25, y * h / 25) for x, y in POSES[pose]['chin']], fill=255, width=round(4.6 * u), joint='curve')
    ink = np.array(line.resize((w, h), Image.LANCZOS)).astype(float) / 255 * np.clip(soft(grow(area, 0.9 * u), 0.5 * u) * 1.6 - 0.3, 0, 1) * (alpha / 255)
    plum = np.median(rgb[(val < 0.42) & (alpha > 240) & grow(head, u)], axis=0)
    out = out * (1 - ink[..., None]) + np.minimum(out, plum) * ink[..., None]
    changed = np.abs(out - rgb).max(2) > 0.5
    return Image.fromarray(np.dstack([out, np.where(changed, alpha, 0)]).clip(0, 255).astype(np.uint8), 'RGBA')


def ring_front(n):
    p = art(f'accessories/collar{n}')
    (w, h), (x0, x1, top, low, *beside) = p.size, RIM[n]
    cx, rx, s = (x0 + x1) / 2, (x1 - x0) / 2, 4
    curve = [((cx - rx * math.cos(t / 60 * math.pi)) * w / 100 * s, (top + (low - top) * math.sin(t / 60 * math.pi)) * h / 100 * s) for t in range(61)]
    ends = [(curve[0][0], 0)], [(curve[-1][0], 0)]
    if not beside:
        ends = [(0, 0), (0, curve[0][1])], [(w * s, curve[0][1]), (w * s, 0)]
    gone, line = Image.new('L', (w * s, h * s), 0), Image.new('L', (w * s, h * s), 0)
    ImageDraw.Draw(gone).polygon(ends[0] + curve + ends[1], fill=255)
    ImageDraw.Draw(line).line(curve, fill=255, width=round(0.009 * w * s), joint='curve')
    gone, line = (np.array(m.resize((w, h), Image.LANCZOS)).astype(float) / 255 for m in (gone, line))
    a = np.array(p).astype(float)
    k = (line * a[:, :, 3] / 255)[..., None]
    a[:, :, :3] = a[:, :, :3] * (1 - k) + np.minimum(a[:, :, :3], INK) * k
    a[:, :, 3] *= 1 - gone
    return Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    only, done = sys.argv[1:], 0
    os.makedirs(os.path.join(ROOT, 'assets/bare'), exist_ok=True)
    for name, pose in POSES.items():
        if 'bib' in pose and (not only or name in only):
            bare(name).save(os.path.join(ROOT, f'assets/bare/{name}.webp'), quality=94, method=6, exact=False)
            done += 1
    for n in RIM if not only else []:
        ring_front(n).save(os.path.join(ROOT, f'assets/accessories/collar{n}_front.webp'), lossless=True, method=6)
    print(f'Wrote {done} poses to assets/bare/' + ('' if only else f' and {len(RIM)} collar fronts'))
