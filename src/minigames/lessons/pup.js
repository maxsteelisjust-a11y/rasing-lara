// Lara in a lesson: she stands on her feet at (x, y) in the world of the tall window and can be `up` in the air above it; poses, a gallop, hearts, sparkles, dust. Looks only.
import { POSES } from '../../data/lara.js';

const GALLOP = [['run', 120], ['trot', 110]];     // the two pictures of a gallop and how long each stays
const TRAIL = { every: 70, tint: [0xffe27a, 0xffb7dc, 0xd9c2ff] };

export class Pup {
  /** h = how tall she is sitting, in px. */
  constructor(world, { x, y, h, pose = 'idle', z = 10 }) {
    Object.assign(this, { world, x, y, h, up: 0, clock: 0, step: 0, name: null, big: 1, flip: false, turn: 0, squash: 1, shine: false, trailAt: 0 });
    const sc = world.sc;
    this.shade = world.add(sc.make.graphics({ add: false }).fillStyle(0x3b1a4a, 0.26).fillEllipse(0, 0, h * 0.86, h * 0.17), z - 0.1);
    this.img = world.put(POSES[pose].img, x, y, z).setOrigin(0.5, 1);
    this.hearts = world.add(sc.make.particles({ x: 0, y: 0, key: 'mg-heart', add: false, config: { speedX: { min: -130, max: 130 }, speedY: { min: -260, max: -120 }, gravityY: 170, lifespan: 900, scale: { start: 1.1, end: 0.4 }, alpha: { start: 1, end: 0 }, emitting: false } }), z + 6);
    this.sparks = world.add(sc.make.particles({ x: 0, y: 0, key: 'glow', add: false, config: { speed: { min: 10, max: 60 }, lifespan: 620, scale: { start: 1.2, end: 0 }, alpha: { start: 1, end: 0 }, tint: TRAIL.tint, blendMode: 'ADD', emitting: false } }), z - 0.2);
    this.pose(pose);
  }

  pose(name) {
    if (this.name === name) return;
    this.name = name;
    this.img.setTexture(POSES[name].img);
    this.fit();
  }
  get scale() { return (this.h * this.big * POSES[this.name].h) / POSES.idle.h / this.img.height; }
  get tall() { return this.h * this.big * POSES[this.name].h / POSES.idle.h; }
  fit() {
    const s = this.scale;
    this.img.setScale(s * (2 - this.squash), s * this.squash).setFlipX(this.flip).setPosition(this.x, this.y - this.up).setAngle(this.turn);
    this.shade.setPosition(this.x, this.y - 3).setScale(this.big * Math.max(0.45, 1 - this.up / 420)).setAlpha(Math.max(0.35, 1 - this.up / 380));
  }

  /** A share of her picture in the world: her mouth, her head. */
  spot(u, v) { return { x: this.x + ((this.flip ? 1 - u : u) - 0.5) * this.img.displayWidth, y: this.y - this.up - (1 - v) * this.img.displayHeight }; }
  mouth() { const [u, v] = POSES[this.name].mouth || [0.5, 0.45]; return this.spot(u, v); }
  head() { return this.spot(POSES[this.name].hat?.[0] ?? 0.5, POSES[this.name].hat?.[1] ?? 0.2); }

  /** Running: the two pictures take turns; quick = 1 is her usual pace. */
  gallop(dt, quick = 1) {
    this.step += dt * quick;
    const all = GALLOP.reduce((n, [, ms]) => n + ms, 0), t = this.step % all;
    this.pose(t < GALLOP[0][1] ? GALLOP[0][0] : GALLOP[1][0]);
    this.squash = 1 + Math.sin((t / all) * Math.PI * 2) * 0.025;
  }

  /** Just over her, on the screen: where praise pops up. */
  above() { return this.world.out(this.x, this.y - this.up - this.tall - 6); }

  love(n = 5) { const p = this.head(); this.hearts.emitParticleAt(p.x, p.y, n); }
  dust(n = 1) {
    for (let i = 0; i < n; i++) {
      const o = this.world.put('particles/px_dust_3', this.x - this.img.displayWidth * 0.3 - i * 26, this.y - 10, this.img.layer + 0.2, 70 + i * 12).setAlpha(0.95);
      this.world.sc.tweens.add({ targets: o, x: o.x - 70, y: o.y - 18 - i * 8, alpha: 0, scale: o.scale * 1.35, duration: 420, onComplete: () => o.destroy() });
    }
  }

  update(dt) {
    this.clock += dt;
    if (this.shine && this.clock > this.trailAt) { this.trailAt = this.clock + TRAIL.every; this.sparks.emitParticleAt(this.x - this.img.displayWidth * 0.3, this.y - this.up - this.tall * 0.4, 2); }
    this.fit();
  }
  static images = ['particles/px_dust_3'];
}
