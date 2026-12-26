#!/usr/bin/env python3
# Pieces for the cooking game, made from the painted dishes (assets/items/dish_*.webp), so that what Daddy lays looks like its picture (src/minigames/care/dish.js):
#   care/cake_bare       the moon cake as it comes out of the oven: the same plate and sponge, without icing, moon and blossoms
#   care/porridge_bowl   the porridge without its fruit
#   care/bit_tomato, bit_carrot, bit_chicken   one slice, one piece, cut out of the painted pizza and stew
# Run from the repo root after one of these dishes is drawn anew, then tools/make_manifest.py. `--look out.png` also draws them side by side. Needs Pillow + numpy.
import os, sys
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
Z = 4   # shapes are drawn this much bigger, then made small: smooth edges
rng = np.random.default_rng(7)


def item(name):
    return Image.open(os.path.join(ROOT, 'assets/items', name + '.webp')).convert('RGBA')


def shape(size, paint, soft=0):
    """A mask: paint(draw, Z) draws in pixels of the picture times Z."""
    m = Image.new('L', (size[0] * Z, size[1] * Z), 0)
    paint(ImageDraw.Draw(m))
    m = m.resize(size, Image.LANCZOS)
    return m.filter(ImageFilter.GaussianBlur(soft)) if soft else m


def oval(d, x, y, rx, ry, fill=255):
    d.ellipse([(x - rx) * Z, (y - ry) * Z, (x + rx) * Z, (y + ry) * Z], fill=fill)


def lay(under, colour, mask, much=1):
    """A colour (or a picture) over `under`, where the mask is."""
    top = colour.convert('RGBA') if isinstance(colour, Image.Image) else Image.new('RGBA', under.size, colour + (255,))
    top.putalpha(ImageChops.multiply(top.getchannel('A'), mask.point(lambda v: int(v * much))))
    under.alpha_composite(top)


# ---- the cake ------------------------------------------------------------------------------------------------------------
TOP = (161.5, 107, 118, 33)     # its flat top: middle, half as wide, half as high


def cake():
    im = item('dish_cake')
    size, (x, y, rx, ry) = im.size, TOP
    a = np.array(im).astype(float)
    # The colour of the plain band over the ribs, column by column; where icing hangs over it, what lies beside it.
    cols, good = np.zeros((size[0], 3)), []
    for u in range(size[0]):
        band = a[160:180, u, :3]
        sponge = (band[:, 0] > 200) & (band[:, 1] > 110) & (band[:, 1] < 185) & (band[:, 2] < 100)
        if 52 <= u <= 270 and sponge.sum() >= 6:
            good.append(u); cols[u] = np.median(band[sponge], axis=0)
    for c in range(3):
        cols[:, c] = np.interp(np.arange(size[0]), good, cols[good, c])
        cols[:, c] = np.convolve(np.pad(cols[:, c], 9, 'edge'), np.ones(19) / 19, 'valid')
    flat = np.repeat(cols[None], size[1], 0) + rng.normal(0, 2.6, (size[1], size[0], 1))
    down = np.clip((np.arange(size[1]) - 128) / 40, 0, 1)[:, None, None]
    band = Image.fromarray(np.clip(flat * (0.9 + 0.1 * down), 0, 255).astype('uint8')).convert('RGBA')     # a little darker right under the top
    # Everything over this line is made new, the ribs and the plate under it stay as they are painted.
    line = [(38, 153), (46, 160), (52, 181), (66, 181), (74, 174), (96, 172), (108, 177), (117, 189), (126, 192), (143, 189), (158, 180), (178, 179), (194, 185), (206, 190), (216, 183), (230, 175), (250, 174), (268, 178), (276, 160), (286, 153)]
    old = shape(size, lambda d: d.polygon([(0, 0)] + [(u * Z, v * Z) for u, v in [(0, 60)] + line + [(320, 60)]] + [(320 * Z, 0)], fill=255), 1.2)
    more = shape(size, lambda d: d.polygon([(0, 0)] + [(u * Z, (v + 5) * Z) for u, v in [(0, 60)] + line + [(320, 60)]] + [(320 * Z, 0)], fill=255))      # a little further down, under the painted part
    side = lambda grow: (lambda d: d.polygon([((x - rx - grow) * Z, y * Z), ((44 - grow) * Z, 165 * Z), ((46 - grow) * Z, 200 * Z), ((276 + grow) * Z, 200 * Z), ((279 + grow) * Z, 165 * Z), ((x + rx + grow) * Z, y * Z)], fill=255))
    keep = im.copy()
    keep.putalpha(ImageChops.multiply(im.getchannel('A'), ImageChops.invert(old)))
    out = Image.new('RGBA', size)
    plate = im.copy()                                            # the plate shows beside the cake down to where the icing hung over it
    plate.putalpha(ImageChops.multiply(im.getchannel('A'), shape(size, lambda d: (d.rectangle([0, 128 * Z, 41 * Z, 300 * Z], fill=255), d.rectangle([283.6 * Z, 128 * Z, 320 * Z, 300 * Z], fill=255)))))
    out.alpha_composite(plate)
    lay(out, (120, 58, 22), ImageChops.multiply(shape(size, side(2.4)), more))
    lay(out, band, ImageChops.multiply(shape(size, side(0)), more))
    out.alpha_composite(keep)
    # The top: a brown edge, a baked rim, a lighter middle with crumbs.
    lay(out, (120, 58, 22), shape(size, lambda d: oval(d, x, y, rx + 2.4, ry + 2.4)))
    lay(out, (226, 134, 44), shape(size, lambda d: oval(d, x, y, rx, ry)))
    lay(out, (247, 173, 78), shape(size, lambda d: oval(d, x, y - 1.6, rx - 4, ry - 4), 1.5))
    lay(out, (253, 199, 112), shape(size, lambda d: oval(d, x - 8, y - 5, rx * 0.72, ry * 0.62), 8), 0.8)
    for _ in range(80):
        t, r = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(0, 0.86))
        u, v, s = x + np.cos(t) * rx * r, y + np.sin(t) * ry * r, rng.uniform(0.8, 2)
        lay(out, (214, 124, 42) if rng.random() < 0.6 else (255, 222, 150), shape(size, lambda d: oval(d, u, v, s * 1.5, s * 0.8)), 0.6)
    return out


# ---- the porridge --------------------------------------------------------------------------------------------------------
MILK = (159.5, 104.5, 131, 60.5)


def porridge():
    im = item('dish_porridge')
    size = im.size
    # The leaf hangs over the rim: the other side of the bowl is the same without one.
    out, turned = im.copy(), im.transpose(Image.FLIP_LEFT_RIGHT)
    where = shape(size, lambda d: d.rectangle([160 * Z, 0, 320 * Z, 96 * Z], fill=255), 1.5)
    out = Image.composite(turned, out, where)
    x, y, rx, ry = MILK
    inside = shape(size, lambda d: oval(d, x, y, rx, ry))
    lay(out, (240, 216, 211), inside)
    dots = []
    while len(dots) < 260:                                       # soft lumps, those at the back first
        t, r = rng.uniform(0, 2 * np.pi), np.sqrt(rng.uniform(0, 0.95))
        dots.append((y + np.sin(t) * (ry - 4) * r, x + np.cos(t) * (rx - 7) * r, rng.uniform(10, 17), rng.random()))
    for v, u, s, pink in sorted(dots):
        lay(out, (226, 194, 192), ImageChops.multiply(shape(size, lambda d: oval(d, u, v + 1.4, s + 0.6, s * 0.68), 0.6), inside), 0.75)
        lay(out, (250, 234, 226), ImageChops.multiply(shape(size, lambda d: oval(d, u, v, s, s * 0.64), 0.8), inside))
        lay(out, (255, 250, 244), ImageChops.multiply(shape(size, lambda d: oval(d, u - s * 0.2, v - s * 0.2, s * 0.6, s * 0.32), 1.6), inside), 0.9)
        if pink > 0.95:
            lay(out, (226, 130, 158), ImageChops.multiply(shape(size, lambda d: oval(d, u, v, 7.4, 4.8)), inside))
            lay(out, (246, 176, 196), ImageChops.multiply(shape(size, lambda d: oval(d, u, v - 0.7, 6, 3.6)), inside))
    # The bowl's rim in front stays in front.
    rim = im.copy()
    rim.putalpha(ImageChops.multiply(im.getchannel('A'), shape(size, lambda d: (d.rectangle([0, 112 * Z, 320 * Z, 300 * Z], fill=255), oval(d, x, 101, 140.5, 62.5, 0)))))
    out.alpha_composite(rim)
    return out


# ---- pieces ---------------------------------------------------------------------------------------------------------------
def cut(im, points, big, edge=(120, 52, 30)):
    """What lies inside these points, `big` times bigger (it is shown larger than it was painted) and with a dark edge like everything on the counter."""
    im.putalpha(ImageChops.multiply(im.getchannel('A'), shape(im.size, lambda d: d.polygon([(u * Z, v * Z) for u, v in points], fill=255), 0.35)))
    im = im.crop(im.getbbox())
    im = im.resize((round(im.width * big), round(im.height * big)), Image.LANCZOS).filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    a = Image.new('L', (im.width + 10, im.height + 10), 0)
    a.paste(im.getchannel('A').point(lambda v: 255 if v > 128 else 0), (5, 5))
    a = a.filter(ImageFilter.GaussianBlur(2.2)).point(lambda v: 255 if v > 128 else 0)         # corners go round
    whole = Image.new('RGBA', a.size, edge + (255,))
    whole.putalpha(a.filter(ImageFilter.MaxFilter(5)).filter(ImageFilter.GaussianBlur(0.7)))
    inner = Image.new('RGBA', a.size)
    inner.paste(im, (5, 5))
    inner.putalpha(ImageChops.multiply(inner.getchannel('A'), a.filter(ImageFilter.GaussianBlur(0.7))))
    whole.alpha_composite(inner)
    return whole


def tomato():
    return cut(item('dish_pizza'), [(71.6 + np.cos(t) * 21.3, 39.6 + np.sin(t) * 15.2) for t in np.linspace(0, 2 * np.pi, 48)], 3, (134, 24, 18))


def carrot():
    """The flower in front in the stew; the rim of the bowl hides one petal, so its right half is its left one turned round."""
    im, mid = item('dish_stew'), 209
    half = im.crop((mid - 45, 0, mid, im.height))
    im.paste(half.transpose(Image.FLIP_LEFT_RIGHT), (mid, 0))
    left = [(209, 99), (203, 99), (195, 104), (190, 114), (184, 113), (174, 113), (168, 121), (171, 135), (181, 141), (180, 151), (187, 157), (202, 157), (209, 152)]
    return cut(im, left + [(2 * mid - u, v) for u, v in reversed(left)], 1.6)


def chicken():
    im = item('dish_stew')
    a = np.array(im)
    green = (a[..., 1].astype(int) > a[..., 0].astype(int) - 24) & (a[..., 3] > 0)
    green = np.array(Image.fromarray((green * 255).astype('uint8')).filter(ImageFilter.MaxFilter(7))) > 0
    for v in range(98, 134):                                     # the parsley on it goes under the colour beside it
        for u in range(146, 170):
            if green[v, u]:
                a[v, u] = a[min(v + 6, 128), 144 - (u - 146) // 4]
    return cut(Image.fromarray(a), [(95, 121), (103, 111), (114, 101), (128, 91), (141, 87), (150, 89), (157, 96), (164, 106), (166, 112), (160, 122), (151, 131), (138, 136), (120, 136), (105, 130)], 1.6, (150, 84, 62))


PARTS = {
    'cake_bare': cake, 'porridge_bowl': porridge,
    'bit_tomato': tomato,
    'bit_carrot': carrot,
    'bit_chicken': chicken,
}

if __name__ == '__main__':
    made = {}
    for name, make in PARTS.items():
        made[name] = make()
        made[name].save(os.path.join(ROOT, 'assets/care', name + '.webp'), quality=90, method=6)
        print(name, made[name].size)
    if '--look' in sys.argv:
        W, x = Image.new('RGB', (1500, 1250), (120, 150, 130)), 0
        for name, at, k in [('cake_bare', (0, 0), 2.3), ('porridge_bowl', (750, 0), 2.3), ('bit_tomato', (0, 700), 2.5), ('bit_carrot', (420, 700), 2.5), ('bit_chicken', (880, 700), 2.5)]:
            b = made[name]; b = b.resize((int(b.width * k), int(b.height * k)), Image.BICUBIC); W.paste(b, at, b)
        W.save(sys.argv[sys.argv.index('--look') + 1])
