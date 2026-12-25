// Lara's look in the room, made once per pose from her pictures (tuning: LOOK in data/lara.js), when she first takes it; the other poses follow in quiet moments, so the game starts sooner (warmLook):
// softens her (and her worn accessories') dark sticker outline towards plum, makes a warm rim-light picture per pose (one per light
// side for poses that mirror when she turns), makes a copy of each pose without the bow painted on her neck (assets/bare patches,
// tools/make_bare.py) and cuts out the bits of a pose that go over a neck piece (data/lara.js `front`), and makes a soft
// contact-shadow texture (also used under props).
import { POSES, LOOK } from '../data/lara.js';

export const rimKey = (img, side) => `${img}#rim${side}`;
export const frontKey = (img) => `${img}#front`;
export const bareKey = (img) => `${img}#bare`;
const rgb = (c) => [(c >> 16) & 255, (c >> 8) & 255, c & 255];

/** Soft round shadow, white so it can be tinted (128×40). */
export function makeShadow(scene) {
  if (scene.textures.exists('contact-shadow')) return;
  const c = scene.textures.createCanvas('contact-shadow', 128, 40);
  const ctx = c.getContext();
  ctx.save();
  ctx.scale(1, 40 / 128);
  const g = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  g.addColorStop(0, 'rgba(255,255,255,1)');
  g.addColorStop(0.45, `rgba(255,255,255,${LOOK.shadow.core})`);
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  ctx.restore();
  c.refresh();
}

const byImg = new Map(Object.entries(POSES).reverse().map(([name, p]) => [p.img, name]));   // poses can share a picture: the first one counts
const done = new Set();

/** Everything one pose needs, the first time she takes it (Lara.show). Pictures that can't be read (browser security) stay as they are. */
export function poseLook(scene, img) {
  if (done.has(img) || !scene.textures.exists(img)) return;
  done.add(img);
  const name = byImg.get(img), p = POSES[name];
  if (scene.textures.exists(`bare/${name}`)) makeBare(scene, img, `bare/${name}`);
  try { processPose(scene, img, p.faces === 'right'); } catch { /* keep the original picture */ }
  if (p.front) makeFront(scene, img, p.front);
}

/** The poses she has not taken yet, one by one while nothing else is going on. busy() = not now. */
export function warmLook(scene, busy) {
  const { textures } = scene, idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 60));
  const next = () => {
    const img = [...byImg.keys()].find((k) => !done.has(k) && textures.exists(k));
    if (!img) return;
    if (!busy()) poseLook({ textures }, img);
    setTimeout(() => idle(next, { timeout: 500 }), busy() ? 400 : 60);
  };
  next();
}

/** A copy of a pose with her own fur over the painted neck bow (worn under a collar or ruff). Made before the softening. */
function makeBare(scene, key, patch) {
  const bk = bareKey(key);
  if (scene.textures.exists(bk)) return;
  const src = scene.textures.get(key).getSourceImage();
  const cv = document.createElement('canvas');
  cv.width = src.width; cv.height = src.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  ctx.drawImage(scene.textures.get(patch).getSourceImage(), 0, 0);
  try { softenCanvas(ctx, cv); } catch { /* keep the unsoftened copy */ }
  scene.textures.addCanvas(bk, cv).customData.soft = true;
  scene.textures.remove(patch);
}

/** A copy of a pose with only what is inside the polygons (percent of the picture). */
function makeFront(scene, key, polys) {
  const fk = frontKey(key);
  if (scene.textures.exists(fk)) return;
  const src = scene.textures.get(key).getSourceImage(), w = src.width, h = src.height;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  ctx.beginPath();
  for (const poly of polys) {
    poly.forEach(([x, y], i) => ctx[i ? 'lineTo' : 'moveTo']((x * w) / 100, (y * h) / 100));
    ctx.closePath();
  }
  ctx.clip('nonzero');
  ctx.drawImage(src, 0, 0);
  scene.textures.addCanvas(fk, cv);
}

/** Soften a worn accessory's outline the same way (once per picture). */
export function softenAccessory(scene, key) {
  const tex = scene.textures.exists(key) && scene.textures.get(key);
  if (!tex || tex.customData.soft) return;
  try { softenTexture(scene, key); } catch { /* keep the original picture */ }
}

/** Soften what is drawn on a canvas. Returns its pixels and edge distances for the rim. */
function softenCanvas(ctx, { width: w, height: h }) {
  const data = ctx.getImageData(0, 0, w, h);
  const d = distanceMap(data.data, w, h);
  soften(data.data, d, w * h);
  ctx.putImageData(data, 0, 0);
  return { px: data.data, d, w, h };
}

/** Put the softened copy in a picture's place: the texture stays the same one, so whoever shows it simply goes on. */
function softenTexture(scene, key) {
  const tex = scene.textures.get(key), [source] = tex.source, src = tex.getSourceImage();
  const cv = document.createElement('canvas');
  cv.width = src.width; cv.height = src.height;
  const ctx = cv.getContext('2d', { willReadFrequently: true });
  ctx.drawImage(src, 0, 0);
  const out = softenCanvas(ctx, cv);
  source.image = cv;
  source.isCanvas = true;
  source.update();
  tex.customData.soft = true;
  return out;
}

function processPose(scene, key, mirrored) {
  if (scene.textures.get(key).customData.soft) return;
  const { px, d, w, h } = softenTexture(scene, key);
  const [lx, ly] = LOOK.rim.from;
  makeRim(scene, key, d, px, w, h, lx, ly, 'L');
  if (mirrored) makeRim(scene, key, d, px, w, h, -lx, ly, 'R');
}

/** How far each pixel is from the transparent outside (0 = outside). Two-pass chamfer distance. */
function distanceMap(px, w, h) {
  const d = new Float32Array(w * h);
  for (let i = 0; i < w * h; i++) d[i] = px[i * 4 + 3] < 40 ? 0 : 1e4;
  const D = Math.SQRT2;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x;
    if (!d[i]) continue;
    let m = d[i];
    m = Math.min(m, x > 0 ? d[i - 1] + 1 : 1, y > 0 ? d[i - w] + 1 : 1);
    if (y > 0 && x > 0) m = Math.min(m, d[i - w - 1] + D);
    if (y > 0 && x < w - 1) m = Math.min(m, d[i - w + 1] + D);
    d[i] = m;
  }
  for (let y = h - 1; y >= 0; y--) for (let x = w - 1; x >= 0; x--) {
    const i = y * w + x;
    if (!d[i]) continue;
    let m = d[i];
    m = Math.min(m, x < w - 1 ? d[i + 1] + 1 : 1, y < h - 1 ? d[i + w] + 1 : 1);
    if (y < h - 1 && x < w - 1) m = Math.min(m, d[i + w + 1] + D);
    if (y < h - 1 && x > 0) m = Math.min(m, d[i + w - 1] + D);
    d[i] = m;
  }
  return d;
}

/** Pull the dark outline near her edge towards a soft plum: the darker the pixel, the more. */
function soften(px, d, n) {
  const { color, mix, band, dark } = LOOK.outline;
  const [cr, cg, cb] = rgb(color);
  for (let i = 0; i < n; i++) {
    if (d[i] === 0 || d[i] > band) continue;
    const o = i * 4;
    const lum = 0.3 * px[o] + 0.59 * px[o + 1] + 0.11 * px[o + 2];
    if (lum >= dark) continue;
    const t = mix * Math.min(1, (dark - lum) / 45);
    px[o] += (cr - px[o]) * t;
    px[o + 1] += (cg - px[o + 1]) * t;
    px[o + 2] += (cb - px[o + 2]) * t;
  }
}

/** Warm light just inside the outline, only where her edge faces the light. */
function makeRim(scene, key, d, px, w, h, lx, ly, side) {
  const { color, width } = LOOK.rim;
  const inner = LOOK.outline.band * 0.6, peak = inner + width * 0.35;
  const len = Math.hypot(lx, ly);
  lx /= len; ly /= len;
  const [cr, cg, cb] = rgb(color);
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const ctx = cv.getContext('2d');
  const out = ctx.createImageData(w, h), o = out.data;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, v = d[i];
    if (v <= inner || v > inner + width) continue;
    const gx = d[i + 1] - d[i - 1], gy = d[i + w] - d[i - w], gl = Math.hypot(gx, gy);
    if (!gl) continue;
    const facing = (-gx * lx - gy * ly) / gl; // 1 = this edge looks straight at the light
    if (facing <= 0.15) continue;
    const ring = Math.max(0, 1 - Math.abs(v - peak) / (width * 0.65));
    const a = ring * Math.pow((facing - 0.15) / 0.85, 1.2) * (px[i * 4 + 3] / 255);
    const j = i * 4;
    o[j] = cr; o[j + 1] = cg; o[j + 2] = cb; o[j + 3] = Math.round(a * 255);
  }
  ctx.putImageData(out, 0, 0);
  const rk = rimKey(key, side);
  if (scene.textures.exists(rk)) scene.textures.remove(rk);
  scene.textures.addCanvas(rk, cv);
}
