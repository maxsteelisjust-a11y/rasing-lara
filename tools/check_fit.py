#!/usr/bin/env python3
# Checks every wearable on every Lara pose: the bow painted on her neck is hidden, and nothing covers her eyes or ear bows.
# Run from the repo root after changing an anchor (data/lara.js) or a fit (data/accessories.js):  python3 tools/check_fit.py
# It places each picture exactly as actors/Lara.js does. Where her bow, eyes and ear bows are: tools/lara_marks.json.
# Needs Pillow and Node.
import colorsys, json, math, os, subprocess, sys
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
JS = """import { POSES } from './src/data/lara.js';
import { ACCESSORIES, SLOTS } from './src/data/accessories.js';
console.log(JSON.stringify({ POSES, ACCESSORIES, SLOTS }));"""
DATA = json.loads(subprocess.run(['node', '--input-type=module', '-e', JS], cwd=ROOT, capture_output=True, text=True, check=True).stdout)
POSES, ITEMS, SLOTS = DATA['POSES'], DATA['ACCESSORIES'], DATA['SLOTS']
MARKS = json.load(open(os.path.join(ROOT, 'tools/lara_marks.json')))
EYE_LIMIT, EARBOW_LIMIT = 0.012, 0.02   # share of the eyes / ear bows a piece may touch (a soft edge)


def art(key):
    return Image.open(os.path.join(ROOT, f'assets/{key}.webp')).convert('RGBA')


def count(mask):
    return sum(mask.histogram()[128:])


UP, DOWN = 15, 0.4   # like actors/laraNeck.js


def front_mask(pose, size, part='all', down=DOWN):
    """What lies in front of a neck piece: 'head' = her face, ears and cheek fluff down to the chin line, 'body' = a paw, the bowl…"""
    (w, h), s = size, 4
    out = Image.new('L', (w * s, h * s), 0)
    draw, p = ImageDraw.Draw(out), POSES[pose]
    if part != 'body':
        line = [(x * w * s / 100, (y + down) * h * s / 100) for x, y in p.get('chin', [])]
        up = UP * h * s / 100
        for (a, b), (c, d) in zip(line, line[1:]):
            draw.polygon([(a, b), (c, d), (c, d - up), (a, b - up)], fill=255)
    if part != 'head':
        for poly in p.get('front', []):
            draw.polygon([(x * w * s / 100, y * h * s / 100) for x, y in poly], fill=255)
    return out.resize(size, Image.LANCZOS)


def pixels(pose, boxes, wanted):
    """Mask of the pixels inside the marked boxes whose (hue, saturation, value) `wanted` accepts."""
    im = art(POSES[pose]['img'])
    w, h = im.size
    px = im.load()
    out = Image.new('L', (w, h), 0)
    o = out.load()
    for b in boxes:
        for y in range(int(b[1] * h), min(h, int(b[3] * h))):
            for x in range(int(b[0] * w), min(w, int(b[2] * w))):
                r, g, bl, a = px[x, y]
                if a < (200 if wanted else 0):
                    continue
                hue, s, v = colorsys.rgb_to_hsv(r / 255, g / 255, bl / 255)
                if a >= 200 and (not wanted or wanted(hue * 360, s, v)):
                    o[x, y] = 255
    return out


def bow_mask(pose):
    """The painted neck bow (pink ribbon + gold moon), without the bits of her drawn in front of it."""
    raw = pixels(pose, [MARKS[pose]['bow']], lambda h, s, v: (300 <= h <= 352 and s > 0.24 and v > 0.62) or (32 <= h <= 55 and s > 0.28 and v > 0.7))
    w, h = raw.size
    o = raw.load()
    seen, blobs = set(), []
    for y in range(h):
        for x in range(w):
            if o[x, y] and (x, y) not in seen:
                stack, blob = [(x, y)], []
                seen.add((x, y))
                while stack:
                    cx, cy = stack.pop()
                    blob.append((cx, cy))
                    for dx in (-2, -1, 0, 1, 2):
                        for dy in (-2, -1, 0, 1, 2):
                            q = (cx + dx, cy + dy)
                            if 0 <= q[0] < w and 0 <= q[1] < h and q not in seen and o[q]:
                                seen.add(q)
                                stack.append(q)
                blobs.append(blob)
    out = Image.new('L', (w, h), 0)
    o = out.load()
    biggest = max(len(b) for b in blobs)
    for blob in blobs:   # drop specks and loose fur
        if len(blob) >= biggest * 0.07:
            for p in blob:
                o[p] = 255
    out = out.filter(ImageFilter.MaxFilter(max(1, round(max(w, h) * 0.008)) * 2 + 1))
    out = ImageChops.subtract(out, front_mask(pose, (w, h)))
    return ImageChops.multiply(out, art(POSES[pose]['img']).getchannel('A').point(lambda a: 255 if a > 200 else 0))


def covered(pose, item, anchor):
    """Where an accessory lands on a pose (same maths as Lara.layout)."""
    w, h = art(POSES[pose]['img']).size
    x, y, width, angle, squash = (list(anchor) + [0, 1][len(anchor) - 3:])[:5]
    alpha = art(item.get('front') or item['img']).getchannel('A')
    fw, fh = alpha.size
    if item.get('cut'):
        ImageDraw.Draw(alpha).rectangle([0, 0, fw, int(fh * item['cut'])], fill=0)
    aw = width * w
    scale = aw * item.get('fit', 1) / fw
    pw, ph = fw * scale * squash, fh * scale
    pic = alpha.resize((max(1, round(pw)), max(1, round(ph))), Image.BILINEAR)
    rad = math.radians(angle)
    ox, oy = item.get('dx', 0) * aw, item.get('dy', 0) * aw
    px = x * w + ox * math.cos(rad) - oy * math.sin(rad)
    py = y * h + ox * math.sin(rad) + oy * math.cos(rad)
    total = angle + item.get('r', 0)
    rx, ry = (0.5 - item.get('ox', 0.5)) * pw, (0.5 - item.get('oy', 0.5)) * ph
    t = math.radians(total)
    cx, cy = px + rx * math.cos(t) - ry * math.sin(t), py + rx * math.sin(t) + ry * math.cos(t)
    turned = pic.rotate(-total, expand=True, resample=Image.BILINEAR)
    out = Image.new('L', (w, h), 0)
    out.paste(turned, (round(cx - turned.width / 2), round(cy - turned.height / 2)), turned)
    return out.point(lambda a: 255 if a > 110 else 0)


def main():
    bad = []
    for name, pose in POSES.items():
        if 'bib' not in pose:
            continue
        patch = os.path.join(ROOT, f'assets/bare/{name}.webp')
        if not os.path.exists(patch):
            bad.append(f'{name}: no patch over her painted bow (python3 tools/make_bare.py)')
            continue
        bow = bow_mask(name)
        alpha = Image.open(patch).convert('RGBA').getchannel('A').point(lambda a: 255 if a > 200 else 0)
        outline = art(pose['img']).convert('L').point(lambda v: 255 if v > 110 else 0)   # the dark lines round her neck and paws stay
        left = count(ImageChops.multiply(ImageChops.subtract(bow, alpha), outline))
        if left > count(bow) * 0.04:   # soft edge pixels
            bad.append(f'{name}: the patch leaves {100 * left / count(bow):.1f}% of the painted bow showing')
    worst = {}
    for name, pose in POSES.items():
        if name not in MARKS:
            bad.append(f'{name}: not marked in tools/lara_marks.json')
            continue
        eyes = pixels(name, MARKS[name]['eyes'], None)
        ears = pixels(name, MARKS[name]['earbows'], lambda h, s, v: 300 <= h <= 352 and s > 0.24 and v > 0.62)
        front = front_mask(name, eyes.size)
        for key, item in ITEMS.items():
            anchor = pose.get(SLOTS[item['slot']]['anchor'])
            if not anchor:
                continue
            for label, fitted in [(key, item)] + ([(f'{key}+collar', {**item, **item['withCollar']})] if 'withCollar' in item else []):
                cov = covered(name, fitted, anchor)
                if SLOTS[item['slot']]['anchor'] == 'bib':
                    cov = ImageChops.subtract(cov, front)
                for what, mask, limit in (('eyes', eyes, EYE_LIMIT), ('ear bows', ears, EARBOW_LIMIT)):
                    share = count(ImageChops.multiply(mask, cov)) / count(mask) if count(mask) else 0
                    if share > limit:
                        worst.setdefault((label, what), []).append(f'{name} {100 * share:.0f}%')
    bad += [f'{item} covers her {what}: {", ".join(where)}' for (item, what), where in worst.items()]
    if bad:
        print('\n'.join(bad))
        sys.exit(1)
    print(f'Fit ok: {len(ITEMS)} wearables on {len(POSES)} poses; painted bow hidden, eyes and ear bows clear.')


if __name__ == '__main__':
    main()
