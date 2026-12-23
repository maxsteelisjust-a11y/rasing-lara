// Hold & release: hold anywhere to fill the gauge, let go inside the pink zone. Held too long, the gauge sinks back
// and rises again, so it never fails. Rated by how far from the zone's middle it was let go (RATING.share).
// Step: count (tries), fillMs (time to fill), zone [from, to], img (thing being filled / sprayed),
// spray: 'water' | 'milk' = a stream while holding, from [x, y] (area shares), washes: true = each try rinses off a
// share of the foam the last step left on the stage, gauge = the gauge's height (0 top .. 1 bottom of the area),
// onLara: true = Lara stays centre stage and keeps still. tool = picture the stream comes out of (the shower nozzle),
// held at `from`; steam: true = steam wisps rise from the thing while Daddy holds (simmering, baking); wriggle: true =
// the thing squirms until a finger holds it still.
import { rate } from '../rating.js';

const rect = (b) => ({ x: b.x, y: b.y, w: b.width, h: b.height });
const NOZZLE_HEAD = [0.66, 0.2];   // where the spray face is in the nozzle picture (it is turned so the face points down-left)
const NOZZLE_ANGLE = 200;          // degrees: the handle points up-right, away from Lara
const STEAM_MS = 420;              // a new steam wisp this often while holding

export class Hold {
  static images = ['ui/mg_gauge_power'];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene, a = mg.area;
    this.count = step.count ?? 3;
    this.fillMs = step.fillMs ?? 1600;
    this.zone = step.zone || [0.62, 0.84];
    this.n = 0;
    this.v = 0;
    this.dir = 1;
    this.holding = false;
    this.holdsLara = !!step.onLara;   // rinsing her: she keeps still so the foam stays on her
    this.frame = sc.add.image(a.x, a.y + a.s * ((step.gauge ?? 0.86) - 0.5), 'ui/mg_gauge_power').setDepth(9);
    this.frame.setScale((a.s * 0.82) / this.frame.width);
    const fw = this.frame.displayWidth, fh = this.frame.displayHeight;
    this.box = { x: this.frame.x - fw * 0.335, y: this.frame.y - fh * 0.03, w: fw * 0.67, h: fh * 0.34 };   // the frame's open window
    this.g = sc.add.graphics().setDepth(8);
    if (step.img) {
      const at = mg.at(...(step.at || [0.5, 0.38]));
      this.thing = sc.add.image(at.x, at.y, step.img).setDepth(5);
      this.thing.setScale((a.s * (step.size ?? 0.3)) / Math.max(this.thing.width, this.thing.height));
      if (step.wriggle) this.squirm = sc.tweens.add({ targets: this.thing, angle: { from: -11, to: 11 }, x: { from: at.x - 9, to: at.x + 9 }, duration: 130, yoyo: true, repeat: -1 });
    }
    if (step.spray) {
      const from = mg.at(...(step.from || [0.78, 0.12]));
      if (step.tool) {
        this.tool = sc.add.image(from.x, from.y, step.tool).setOrigin(...NOZZLE_HEAD).setAngle(NOZZLE_ANGLE).setDepth(10);
        this.tool.setScale((a.s * 0.3) / Math.max(this.tool.width, this.tool.height));
      }
      this.spray = sc.add.particles(from.x, from.y, 'mg-drop', {
        speedX: { min: -260, max: -140 }, speedY: { min: 120, max: 260 }, gravityY: 500, lifespan: 900,
        scale: { start: 0.7, end: 0.3 }, alpha: { start: 0.9, end: 0 }, frequency: 25, emitting: false,
        tint: step.spray === 'milk' ? 0xffffff : 0xbfe6ff,
      }).setDepth(7);
    }
    this.draw();
  }

  draw() {
    const b = this.box, [z0, z1] = this.zone;
    this.g.clear().fillStyle(0xf3ecf7, 1).fillRect(b.x, b.y, b.w, b.h)
      .fillStyle(0xffb6d0, 0.85).fillRect(b.x + b.w * z0, b.y, b.w * (z1 - z0), b.h)
      .fillStyle(0xf6c75a, 1).fillRect(b.x + b.w * (z0 + z1) / 2 - 2, b.y, 4, b.h)
      .fillStyle(0xb79be8, 0.9).fillRect(b.x, b.y + b.h * 0.2, b.w * this.v, b.h * 0.6);
  }

  down() {
    if (this.over || this.holding) return;
    this.holding = true;
    this.squirm?.pause();
    this.thing?.setAngle(0);
    this.v = 0;
    this.dir = 1;
    this.spray?.start();
    if (this.tool) this.mg.scene.tweens.add({ targets: this.tool, angle: NOZZLE_ANGLE + 6, duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (this.step.steam && this.thing) {
      const puff = () => this.mg.scene.fxAt('steam', { x: this.thing.x, y: this.thing.y - this.thing.displayHeight * 0.3 }, this.thing.displayWidth / 125, 1);
      puff();
      this.steamTimer = this.mg.scene.time.addEvent({ delay: STEAM_MS, loop: true, callback: puff });
    }
  }

  /** Where praise must not land: the gauge and the thing being filled. */
  avoid() { return [this.frame, this.thing, this.tool].filter(Boolean).map((o) => rect(o.getBounds())); }

  update(dt) {
    if (!this.holding) return;
    this.v += (this.dir * dt) / this.fillMs;
    if (this.v >= 1) { this.v = 1; this.dir = -1; }
    if (this.v <= 0) { this.v = 0; this.dir = 1; }
    this.draw();
  }

  up() {
    if (!this.holding) return;
    this.holding = false;
    this.squirm?.resume();
    this.spray?.stop();
    this.steamTimer?.remove();
    if (this.tool) { this.mg.scene.tweens.killTweensOf(this.tool); this.tool.setAngle(NOZZLE_ANGLE); }
    const [z0, z1] = this.zone, mid = (z0 + z1) / 2, half = (z1 - z0) / 2;
    const off = Math.abs(this.v - mid) / half;
    const tier = off <= 1 ? rate(off, this.mg.windows('share')) : 'almost';
    if (off > 1) this.mg.note(this.v < mid ? 'A bit longer!' : 'Let go sooner!', { x: this.frame.x, y: this.frame.y - 70 });
    this.n++;
    this.mg.progress(this.n / this.count);
    this.mg.hit(tier);
    if (this.step.washes) this.mg.unkeep(this.n >= this.count ? 1 : 1 / (this.count - this.n + 1));
    if (this.thing && tier !== 'almost') this.mg.scene.tweens.add({ targets: this.thing, scale: this.thing.scale * 1.1, duration: 140, yoyo: true });
    if (this.n >= this.count) { this.over = true; this.timer = this.mg.scene.time.delayedCall(550, () => this.mg.done()); }
    else this.mg.scene.time.delayedCall(250, () => { if (!this.holding) { this.v = 0; this.draw(); } });
  }

  destroy() {
    this.timer?.remove();
    this.steamTimer?.remove();
    this.squirm?.remove();
    for (const o of [this.frame, this.g, this.thing, this.spray, this.tool]) o?.destroy();
  }
}
