#!/usr/bin/env python3
# Makes assets/bare/<pose>.webp: a soft patch of her own fur over the bow painted on her neck, for every pose with a `bib`.
# actors/laraLook.js lays it on a copy of the pose, used while she wears a collar or ruff, so no painted bow peeks out.
# Run from the repo root after new pose art (then tools/make_manifest.py and tools/check_fit.py). Needs Pillow + numpy.
import os
import numpy as np
from PIL import Image, ImageFilter
from check_fit import POSES, ROOT, art, bow_mask

GROW = 0.03   # how far past the bow the patch reaches (share of the picture), so its dark edge goes too


def patch(pose, rng):
    im = art(POSES[pose]['img'])
    w, h = im.size
    a = np.array(im).astype(float)
    mask = np.array(bow_mask(pose).filter(ImageFilter.MaxFilter(max(2, round(max(w, h) * GROW)) * 2 + 1))) > 127
    mask &= a[:, :, 3] > 200
    hsv = np.array(im.convert('RGB').convert('HSV')).astype(float)
    pale = (hsv[:, :, 1] < 0.19 * 255) & (hsv[:, :, 2] > 0.80 * 255)   # colour only from pale fur
    col, known, todo = a[:, :, :3].copy(), (a[:, :, 3] > 200) & ~mask & pale, mask.copy()
    while todo.any():   # grow the colour in from the fur around, ring by ring
        total, n = np.zeros_like(col), np.zeros((h, w))
        for dy, dx in ((dy, dx) for dy in (-1, 0, 1) for dx in (-1, 0, 1) if dy or dx):
            v = np.roll(known, (dy, dx), (0, 1))
            total += np.roll(col, (dy, dx), (0, 1)) * v[..., None]
            n += v
        new = todo & (n > 0)
        if not new.any():
            break
        col[new] = total[new] / n[new][:, None]
        known |= new
        todo &= ~new
    for _ in range(60):
        around = (np.roll(col, 1, 0) + np.roll(col, -1, 0) + np.roll(col, 1, 1) + np.roll(col, -1, 1)) / 4
        col[mask] = around[mask]
    speckle = Image.fromarray((rng.normal(0, 1, (h, w)) * 40 + 128).clip(0, 255).astype(np.uint8))
    speckle = np.array(speckle.resize((w // 2, h // 2)).resize((w, h), Image.BILINEAR)).astype(float)
    col[mask] += ((speckle[mask] - 128) / 40 * 7)[:, None]   # a little fur grain
    out = np.zeros_like(a)
    soft = np.array(Image.fromarray((mask * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1))).astype(float)
    out[:, :, :3] = np.where(mask[..., None], col, a[:, :, :3])
    out[:, :, 3] = np.minimum(np.where(mask, 255, soft), a[:, :, 3])
    out[out[:, :, 3] == 0] = 0
    return Image.fromarray(out.clip(0, 255).astype(np.uint8), 'RGBA')


if __name__ == '__main__':
    os.makedirs(os.path.join(ROOT, 'assets/bare'), exist_ok=True)
    rng = np.random.default_rng(3)
    done = 0
    for name, pose in POSES.items():
        if 'bib' not in pose:
            continue
        patch(name, rng).save(os.path.join(ROOT, f'assets/bare/{name}.webp'), quality=92, method=6, exact=False)
        done += 1
    print(f'Wrote {done} patches to assets/bare/')
