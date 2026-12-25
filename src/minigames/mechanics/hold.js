// Hold & release: hold anywhere to fill the gauge, let go inside the pink zone. While the needle is in it, the zone turns gold, the whole gauge glows
// and "Let go!" shows. Held too long, the gauge sinks back and rises again, so it never fails. Rated by how far from the zone's middle it was let go
// (RATING.share).
// Step: count (tries), fillMs (time to fill), zone [from, to], img (thing being filled / sprayed),
// spray: 'water' | 'milk' | 'batter' = a stream while holding, from [x, y] (area shares), washes: true = each try rinses off a
// share of the foam the last step left on the stage, gauge = the gauge's height (0 top .. 1 bottom of the area),
// onLara: true = Lara stays centre stage and keeps still. tool = picture the stream comes out of (the shower nozzle),
// held at `from`; steam: true = steam wisps rise from the thing while Daddy holds (simmering, baking); wriggle: true =
// the thing squirms until a finger holds it still. What Daddy sees change (food.js; share = how far the step is): raw = [from, to] it cooks from pale to done,
// tin = batter in the cake tin, boil: true = the pot rattles and froths over when held too long, pours = [x, y] of the picture where the milk splashes.
// Lara: she sniffs at the steam; comes: true = she runs nearer while Daddy calls; waits: true = she can hardly sit still.
import { bus } from '../../core/bus.js';
import { PACE } from '../../data/minigames.js';
import { rate } from '../rating.js';
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';
import { Raw, Tin } from '../food.js';

const rect = (b) => ({ x: b.x, y: b.y, w: b.width, h: b.height });
const NOZZLE_HEAD = [0.66, 0.2];   // where the spray face is in the nozzle picture (it is turned so the face points down-left)
const NOZZLE_ANGLE = 200;          // degrees: the handle points up-right, away from Lara
const STEAM_MS = 420;              // a new steam wisp this often while holding
const WIDE = 0.82, BESIDE = { w: 0.7, x: 0.61 };   // the gauge's width; smaller and to the right while Lara watches from the corner

export class Hold {
  static images = ['ui/mg_gauge_power'];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene, a = mg.area;
    this.count = step.count ?? 3;
    this.fillMs = (step.fillMs ?? 1600) * PACE.hold;
    this.zone = step.zone || [0.62, 0.84];
    this.n = 0;
    this.v = 0;
    this.dir = 1;
    this.holding = false;
    this.holdsLara = !!step.washes;   // rinsing her: she keeps still so the foam stays on her
    if (step.comes) mg.her?.come(0);
    const beside = mg.her?.corner, gy = step.gauge ?? 0.86;
    this.frame = sc.add.image(a.x + (beside ? BESIDE.x - 0.5 : 0) * a.s, a.y + a.s * (gy - 0.5), 'ui/mg_gauge_power').setDepth(9);
    this.frame.setScale((a.s * (beside ? BESIDE.w : WIDE)) / this.frame.width);
    const fw = this.frame.displayWidth, fh = this.frame.displayHeight;
    this.box = { x: this.frame.x - fw * 0.335, y: this.frame.y - fh * 0.03, w: fw * 0.67, h: fh * 0.34 };   // the frame's open window
    this.cue = popText(sc, this.frame.x, this.frame.y + fh * (gy < 0.5 ? 0.62 : -0.62), 'Let go!', 40, '#ffd45e').setDepth(13).setVisible(false);
    this.clock = 0;
    this.g = sc.add.graphics().setDepth(8);
    if (step.img) {
      const at = mg.at(...(step.at || [0.5, 0.38]));
      this.thing = sc.add.image(at.x, at.y, step.img).setDepth(5);
      this.thing.setScale((a.s * (step.size ?? 0.3)) / Math.max(this.thing.width, this.thing.height));
      this.food = step.tin ? new Tin(sc, this.thing, step.tin) : step.raw ? new Raw(sc, this.thing, step.raw) : null;
      this.shown = 0;
      const drops = step.boil ? { x: 0, y: -0.32, look: 'mg-bubble', size: 0.55 } : step.pours && { x: step.pours[0] - 0.5, y: step.pours[1] - 0.5, look: 'mg-drop', size: 0.42 };
      if (drops) this.drops = sc.add.particles(at.x + drops.x * this.thing.displayWidth, at.y + drops.y * this.thing.displayHeight, drops.look, { speedX: { min: -120, max: 120 }, speedY: { min: -190, max: -80 }, gravityY: 620, lifespan: 520,
        scale: { start: drops.size, end: drops.size * 0.4 }, alpha: { start: 1, end: 0.2 }, frequency: 70, emitting: false, tint: 0xffffff, tintFill: !!step.pours }).setDepth(6);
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
        tint: { milk: 0xffffff, batter: 0xf2a94f }[step.spray] ?? 0xbfe6ff, tintFill: step.spray !== 'water',
      }).setDepth(7);
    }
    this.draw();
  }

  /** How far the food is while this try goes on, and how much too long it has been held (0..1). */
  get cooked() { return Math.min(1, (this.n + (this.holding ? Math.min(1, this.v / ((this.zone[0] + this.zone[1]) / 2)) : 0)) / this.count); }
  get burn() { return this.holding ? Math.min(1, Math.max(0, (this.v - this.zone[1]) / (1 - this.zone[1]))) : 0; }

  /** What the holding does to the food and to Lara. */
  live(dt) {
    const { step, thing } = this, her = this.mg.her;
    if (this.food) { this.shown += (this.cooked - this.shown) * Math.min(1, dt / 110); this.scorched = (this.scorched || 0) + (this.burn * 0.6 - (this.scorched || 0)) * Math.min(1, dt / 160); this.food.set(this.shown, this.scorched); }
    if (step.boil && this.holding) thing.setAngle(Math.sin(this.clock / 34) * this.v * 2.4);
    if (this.drops) this.drops.emitting = this.holding && (!!step.pours || this.burn > 0);
    if (step.pours) thing.setAngle(this.holding ? -this.v * 5 : 0);
    if (!her) return;
    if (step.comes && this.holding) her.come(Math.min(1, this.v / this.zone[1]));
    her.tremble = this.holding ? (step.waits ? this.v * 1.7 : step.washes ? 0.5 : 0) : 0;
  }

  get inZone() { return this.holding && this.v >= this.zone[0] && this.v <= this.zone[1]; }

  /** Dark track, bright fill, the zone (pink, gold when it is time) and a fat white needle. */
  draw() {
    const b = this.box, [z0, z1] = this.zone, now = this.inZone, x = b.x + b.w * z0, w = b.w * (z1 - z0), nx = b.x + b.w * this.v, g = this.g.clear();
    if (now) {   // the glow round the whole gauge, breathing
      const k = 0.5 + 0.5 * Math.sin(this.clock / 70), f = this.frame, fw = f.displayWidth * 0.98, fh = b.h * 1.7;
      for (const [grow, alpha] of [[26, 0.35], [12, 0.75]]) { const e = grow * (0.7 + 0.5 * k); g.fillStyle(LOOK.gold, alpha).fillRoundedRect(f.x - fw / 2 - e, b.y + b.h / 2 - fh / 2 - e, fw + e * 2, fh + e * 2, fh / 2 + e); }
    }
    g.fillStyle(0x5a2a5c, 1).fillRect(b.x, b.y, b.w, b.h)
      .fillStyle(LOOK.violet, 1).fillRect(b.x, b.y, b.w * this.v, b.h).fillStyle(0xffffff, 0.35).fillRect(b.x, b.y + b.h * 0.14, b.w * this.v, b.h * 0.16)
      .fillStyle(now ? LOOK.gold : LOOK.pink, now ? 1 : 0.92).fillRect(x, b.y, w, b.h)
      .fillStyle(0xffffff, 0.95).fillRect(x, b.y, 5, b.h).fillRect(x + w - 5, b.y, 5, b.h).fillRect(x + w / 2 - 2, b.y + b.h * 0.3, 4, b.h * 0.4);
    if (this.holding || this.v > 0) g.fillStyle(LOOK.edge, 1).fillRect(nx - 9, b.y, 18, b.h).fillStyle(LOOK.white, 1).fillRect(nx - 5, b.y, 10, b.h);
    this.cue.setVisible(now);
    if (now) this.cue.setScale(1 + 0.08 * Math.sin(this.clock / 70));
  }

  down() {
    if (this.over || this.holding) return;
    this.holding = true;
    if (this.step.steam) { this.mg.her?.feel('sniff'); this.mg.her?.watch(this.thing); }
    if (this.step.waits) this.mg.her?.emote('…');
    if (this.step.washes) this.mg.her?.emote('!');
    this.squirm?.pause();
    this.thing?.setAngle(0);
    this.v = 0;
    this.dir = 1;
    this.spray?.start();
    if (this.step.spray === 'water') bus.emit('minigame:sound', 'water');
    if (this.tool) this.mg.scene.tweens.add({ targets: this.tool, angle: NOZZLE_ANGLE + 6, duration: 180, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (this.step.steam && this.thing) {
      const puff = () => { bus.emit('minigame:sound', 'heat'); this.mg.scene.fxAt('steam', { x: this.thing.x, y: this.thing.y - this.thing.displayHeight * 0.3 }, this.thing.displayWidth / 125, 1); };
      puff();
      this.steamTimer = this.mg.scene.time.addEvent({ delay: STEAM_MS, loop: true, callback: puff });
    }
  }

  /** Where praise must not land: the gauge and the thing being filled. */
  avoid() { return [this.frame, this.thing, this.tool].filter(Boolean).map((o) => rect(o.getBounds())); }

  /** A hit or miss shows on the gauge, where the needle stopped. */
  focus() { const b = this.box; return { x: b.x + b.w * this.v, y: b.y + b.h / 2 }; }

  update(dt) {
    this.live(dt);
    if (!this.holding) return;
    this.clock += dt;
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
    if (this.step.steam) { this.mg.her?.feel(null); this.mg.her?.watch(null); }
    if (this.step.boil) this.thing.setAngle(0);
    if (this.tool) { this.mg.scene.tweens.killTweensOf(this.tool); this.tool.setAngle(NOZZLE_ANGLE); }
    const [z0, z1] = this.zone, mid = (z0 + z1) / 2, half = (z1 - z0) / 2;
    const off = Math.abs(this.v - mid) / half;
    const tier = off <= 1 ? rate(off, this.mg.windows('share')) : 'almost';
    if (off > 1) this.mg.note(this.v < mid ? 'A bit longer!' : 'Let go sooner!', { x: this.cue.x, y: this.cue.y });
    this.draw();
    this.n++;
    this.mg.progress(this.n / this.count);
    this.mg.hit(tier);
    if (this.step.washes) this.mg.unkeep(this.n >= this.count ? 1 : 1 / (this.count - this.n + 1));
    if (this.thing && tier !== 'almost') this.mg.scene.tweens.add({ targets: this.thing, scale: this.thing.scale * 1.1, duration: 140, yoyo: true });
    if (this.n >= this.count) { this.over = true; this.timer = this.mg.scene.time.delayedCall(this.mg.endMs, () => this.mg.done()); }
    else this.mg.scene.time.delayedCall(250, () => { if (!this.holding) { this.v = 0; this.draw(); } });
  }

  /** The gauge and the shower go, the food stays on the table for a moment. */
  rest() { this.food?.set(1); for (const o of [this.frame, this.g, this.cue, this.tool]) o?.setVisible(false); }

  destroy() {
    this.timer?.remove();
    this.food?.destroy();
    this.drops?.destroy();
    this.steamTimer?.remove();
    this.squirm?.remove();
    for (const o of [this.frame, this.g, this.cue, this.thing, this.spray, this.tool]) o?.destroy();
  }
}
