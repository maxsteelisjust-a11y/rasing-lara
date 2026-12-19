// Turns a front-on furniture picture a little to the side (data: `yaw` in furniture.js) so it stands at an
// angle in the room instead of squarely facing Daddy. Each column of the picture is redrawn at its own
// distance: the near side stays tall, the far side shrinks and rises towards the horizon.
// yaw < 0 = the front faces towards the left of the screen (right edge nearer); yaw > 0 = towards the right.
const DISTANCE = 2.4;   // camera distance in picture widths: smaller = stronger perspective
const LIFT = 0.1;       // how far the far bottom corner rises (share of the height)

export function turned(scene, key, yaw) {
  const out = `${key}#yaw${yaw}`;
  if (scene.textures.exists(out)) return out;
  try {
    const src = scene.textures.get(key).getSourceImage();
    const w = src.width, h = src.height, a = (yaw * Math.PI) / 180;
    const col = (u) => { const z = u * Math.sin(a); const s = DISTANCE / (DISTANCE + z); return { x: u * Math.cos(a) * s, s }; };
    const lo = col(-0.5), hi = col(0.5);
    const near = Math.max(lo.s, hi.s);
    const x0 = Math.min(lo.x, hi.x) / near, span = Math.abs(hi.x - lo.x) / near;
    const cv = document.createElement('canvas');
    cv.width = Math.max(8, Math.round(w * span)); cv.height = h;
    const ctx = cv.getContext('2d');
    for (let i = 0; i < w; i++) {
      const c = col((i + 0.5) / w - 0.5), rel = c.s / near;
      const dx = (c.x / near - x0) * w, dh = h * rel;
      ctx.drawImage(src, i, 0, 1, h, dx, h - dh - (1 - rel) * h * LIFT, 1.6, dh);
    }
    scene.textures.addCanvas(out, cv);
    return out;
  } catch { return key; }
}
