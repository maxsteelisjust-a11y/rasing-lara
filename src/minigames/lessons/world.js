// The world behind the tall window of a lesson: everything in it hangs in one box that is cut off at the frame. Its picture is the park as it is now (day or night), or the circus stage for a circus cup:
// still, or in two layers that roll past her (`roll`). Points are pixels inside the window, [0, 0] top left; z = what lies in front of what.
import { clock } from '../../core/clock.js';
import { ensure } from '../../core/assets.js';
import { popText } from '../feedback.js';

// Where the backdrop ends and the ground begins in the pictures (1080 x 2400), and the lane on it.
const VIEWS = {
  park: { back: 765, ground: 960, lane: 'rgba(255,241,214,.5)', edge: 'rgba(255,255,255,.65)' },
  stage: { back: 975, ground: 1235, lane: 'rgba(214,92,120,.34)', edge: 'rgba(255,214,128,.6)' },
};
const PARK = () => `rooms/park_${clock.sky().night > 0.5 ? 'night' : 'day'}`;
const FULL = 1080;         // the pictures are this wide
const SOFT = 34;           // the ground fades in over so many px

/** The pictures a stage needs. */
export const worldImages = (stage = {}) => [stage.picture || PARK()];

export class World {
  constructor(mg) {
    const sc = this.sc = mg.scene, r = mg.window;
    this.mg = mg; this.W = r.w; this.H = r.h;
    this.key = mg.stage.picture || PARK();
    this.view = VIEWS[mg.stage.picture ? 'stage' : 'park'];
    this.k = this.W / FULL;
    this.shape = sc.make.graphics({ add: false }).fillStyle(0xffffff).fillRoundedRect(r.x, r.y, r.w, r.h, r.r);
    this.box = sc.add.container(r.x, r.y).setDepth(0.5).setMask(this.shape.createGeometryMask());
  }

  /** Hang something in it. */
  add(o, z = 0) { o.layer = z; this.box.add(o); this.sorted = false; return o; }
  put(key, x, y, z = 0, w = null) { const o = this.add(this.sc.make.image({ x, y, key, add: false }), z); if (w) o.setScale(w / o.width); return o; }
  pen(z = 0) { return this.add(this.sc.make.graphics({ add: false }), z); }
  word(str, x, y, size = 34, colour = '#fff1c9', stay = 620) {
    const t = this.add(popText(this.sc, x, y, str, size, colour), 90);
    t.x = Math.max(t.width / 2 + 12, Math.min(this.W - t.width / 2 - 12, x));
    this.sc.tweens.add({ targets: t.setScale(0.5), scale: 1, duration: 150, ease: 'Back.easeOut' });
    this.sc.tweens.add({ targets: t, y: y - 30, alpha: 0, delay: stay, duration: 260, onComplete: () => t.destroy() });
    return t;
  }
  /** A point of it on the screen. */
  out(x, y) { return { x: this.box.x + x, y: this.box.y + y }; }

  /** The picture stands still; top = the line of the picture that lies at the window's upper edge. */
  still(top) { return this.put(this.key, 0, -top * this.k, -10).setOrigin(0).setScale(this.k); }

  // The ground is stretched a little where a tall phone needs more of it than the picture has.
  /** Two layers that roll: the backdrop down to `line`, and the ground from there with a lane between y1 and y2. */
  roll(line, [y1, y2]) {
    const { sc, W, H, k, view } = this, h = Math.ceil(H - line + SOFT), src = sc.textures.get(this.key).getSourceImage(), top = line - SOFT, name = this.canvas(`mg-ground-${this.key}`, W, h, (c) => {
    c.drawImage(src, 0, view.ground, FULL, Math.min(h / k, src.height - view.ground), 0, 0, W, h);
    c.fillStyle = view.lane; c.fillRect(0, y1 - top, W, y2 - y1);
    c.fillStyle = view.edge; for (const y of [y1, y2]) for (let x = 0; x < W; x += W / 10) { c.beginPath(); c.roundRect(x + 10, y - top - 4, W / 10 - 20, 8, 4); c.fill(); }
    const fade = c.createLinearGradient(0, 0, 0, SOFT * 2);
    fade.addColorStop(0, 'rgba(0,0,0,0)'); fade.addColorStop(1, '#000');
    c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, W, h);
    });
    const pair = (make) => [make(), make().setFlipX(true)];
    this.far = pair(() => this.put(this.key, 0, line - view.back * k, -10).setOrigin(0).setScale(k));
    this.near = pair(() => this.put(name, 0, line - SOFT, -9).setOrigin(0));
    this.rolled(0);
  }

  /** So far she has run (px): the backdrop follows slowly. */
  rolled(d) {
    const W = this.W, lay = (list, x) => { const at = ((x % (W * 2)) + W * 2) % (W * 2); list[0].x = -at + (at > W ? W * 2 : 0); list[1].x = W - at; };
    lay(this.far, d * 0.16);
    lay(this.near, d);
  }

  /** She runs towards us: the lawn rolls away under the backdrop, which stands before it down to `line` and shrinks a little. */
  away(line, paint) {
    const { sc, W, H, k, view } = this, src = sc.textures.get(this.key).getSourceImage(), h = Math.ceil((H - line) / 2) * 2;
    this.ground = this.canvas(`mg-ground-${this.key}`, W, h, (c) => c.drawImage(src, 0, view.ground, FULL, Math.min(h / k, src.height - view.ground), 0, 0, W, h));
    this.sky = this.canvas(`mg-sky-${this.key}`, W, line + SOFT, (c) => {
      c.drawImage(src, 0, view.back - line / k, FULL, (line + SOFT) / k, 0, 0, W, line + SOFT);
      const fade = c.createLinearGradient(0, line - SOFT * 0.4, 0, line + SOFT);
      fade.addColorStop(0, '#000'); fade.addColorStop(1, 'rgba(0,0,0,0)');
      c.globalCompositeOperation = 'destination-in'; c.fillStyle = fade; c.fillRect(0, 0, W, line + SOFT);
    });
    this.lawns = [this.put(this.ground, 0, 0, -10).setOrigin(0), this.put(this.ground, 0, 0, -10).setOrigin(0).setFlipY(true)];
    paint(this.pen(-9));
    this.gate = this.put(this.sky, W / 2, line + SOFT, -8).setOrigin(0.5, 1);
    Object.assign(this, { line, lawnH: h });
    this.gone(0, 0);
  }
  /** d px of lawn have gone by, p = share of the way done. */
  gone(d, p) {
    const h = this.lawnH, at = ((d % (h * 2)) + h * 2) % (h * 2);
    this.lawns[0].y = this.line - at + (at > h ? h * 2 : 0);
    this.lawns[1].y = this.line + h - at;
    this.gate.setScale(1.22 - p * 0.22);
  }

  canvas(name, w, h, paint) {
    const { textures } = this.sc;
    if (textures.exists(name)) textures.remove(name);
    const t = textures.createCanvas(name, w, h);
    paint(t.getContext());
    t.refresh();
    (this.made ||= []).push(name);
    return name;
  }

  /** Order what overlaps, when something new hangs in it or something moved to the front. */
  sort() { this.box.sort('layer'); this.sorted = true; }
  update() { if (!this.sorted) this.sort(); }

  /** Pictures that may come a moment later (a guest at the edge): then() runs when they are here and the lesson still goes on. */
  later(keys, then) { ensure(keys).then((lost) => { if (!lost.length && this.box.active) then(); }); }

  destroy() {
    for (const o of this.box.list) this.sc.tweens.killTweensOf(o);
    this.box.clearMask(true);
    this.box.destroy();
    this.shape.destroy();
    for (const name of this.made || []) if (this.sc.textures.exists(name)) this.sc.textures.remove(name);
  }
}
