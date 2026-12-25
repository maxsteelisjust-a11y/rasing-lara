// What hangs round Lara's neck lies behind her chin: for every pose with a bow painted on her neck, the two small pictures that go with it while she wears a collar, ruff or charm.
// neck  = plain fur where the painted bow is (assets/bare/<pose>, tools/make_bare.py), laid on her under a collar or ruff.
// front = everything of her in front of that: her face down to the chin line, cheek fluff, ears (data/laraChin.js), a raised paw, the bowl (`front`, data/lara.js), over whatever hangs there.
// Made once per pose out of her own picture (softened like the rest of her, laraLook.js), only as big as needed: `place` says where it belongs in the whole picture.
import { POSES } from '../data/lara.js';
import { ensure } from '../core/assets.js';
import { softenWith } from './laraLook.js';

const UP = 15, DOWN = 0.4;   // how far above the chin line `front` reaches, and how far below (the line itself), percent of the picture
const neckKey = (name) => `${POSES[name].img}#neck`, frontKey = (name) => `${POSES[name].img}#front`, patchKey = (name) => `bare/${name}`;
const NAMES = Object.keys(POSES).filter((n) => POSES[n].chin);

/** Pictures needed before she puts something on her neck: the patches of all poses that are not made yet. */
export const neckImages = (textures) => NAMES.filter((n) => !textures.exists(frontKey(n))).map(patchKey);

/** The next pose that still waits for its two pictures (made in a quiet moment). */
export const neckWaiting = (textures) => NAMES.find((n) => !textures.exists(frontKey(n)) && textures.exists(patchKey(n)) && textures.exists(POSES[n].img));

/** The two pictures of a pose, or null while its patch is still on its way (then `later` is called when it is here). */
export function neckLook(scene, name, later) {
  const { textures } = scene, p = POSES[name];
  if (!p?.chin) return null;
  if (!textures.exists(frontKey(name))) {
    if (!textures.exists(patchKey(name))) { ensure([patchKey(name)]).then((missing) => { if (!missing.length) later?.(); }); return null; }
    make(textures, name, p);
  }
  return { neck: neckKey(name), front: frontKey(name) };
}

/** Pin one of them on her picture `img` (same foot, same size). */
export function pin(sprite, key, img, foot) {
  const { x, y, w, h } = sprite.scene.textures.get(key).customData.place, W = img.width, H = img.height;
  sprite.setTexture(key).setOrigin((W / 2 - x) / w, (foot * H - y) / h).setScale(img.scaleX).setVisible(true);
}

const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };

function make(textures, name, p) {
  const src = textures.get(p.img).getSourceImage(), patch = textures.get(patchKey(name)).getSourceImage(), { width: w, height: h } = src;
  const whole = canvas(w, h), ctx = whole.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  ctx.drawImage(patch, 0, 0);
  softenWith(ctx, whole, patch);
  // under a collar: the patch, two pixels wider all round, so nothing of the bow shines through at its edge
  const mask = canvas(w, h), m = mask.getContext('2d', { willReadFrequently: true });
  for (const [dx, dy] of [[0, 0], [2, 0], [-2, 0], [0, 2], [0, -2], [1, 1], [-1, 1], [1, -1], [-1, -1]]) m.drawImage(patch, dx, dy);
  cut(textures, neckKey(name), whole, mask, bounds(m, w, h));
  // in front: a strip above the chin line and her other pieces
  const shape = canvas(w, h), s = shape.getContext('2d', { willReadFrequently: true }), at = ([x, y], up = 0) => [(x * w) / 100, ((y + DOWN - up) * h) / 100];
  const fill = (points) => { s.beginPath(); points.forEach(([x, y], i) => s[i ? 'lineTo' : 'moveTo'](x, y)); s.closePath(); s.fill(); };
  p.chin.forEach((q, i) => { const o = p.chin[i - 1]; if (o) { fill([at(o), at(q), at(q, UP), at(o, UP)]); s.beginPath(); s.moveTo(...at(q)); s.lineTo(...at(q, UP)); s.stroke(); } });
  for (const poly of p.front || []) fill(poly.map(([x, y]) => [(x * w) / 100, (y * h) / 100]));
  cut(textures, frontKey(name), whole, shape, bounds(s, w, h));
  textures.remove(patchKey(name));
}

/** The box round everything drawn on a canvas. */
function bounds(ctx, w, h) {
  const a = ctx.getImageData(0, 0, w, h).data;
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (a[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return { x: x0, y: y0, w: Math.max(1, x1 - x0 + 1), h: Math.max(1, y1 - y0 + 1) };
}

/** A new texture: the picture `whole` inside the shape, cut to its box. */
function cut(textures, key, whole, shape, place) {
  const c = canvas(place.w, place.h), ctx = c.getContext('2d');
  ctx.drawImage(shape, -place.x, -place.y);
  ctx.globalCompositeOperation = 'source-in';
  ctx.drawImage(whole, -place.x, -place.y);
  textures.addCanvas(key, c).customData.place = place;
}
