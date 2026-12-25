// Rub to reveal: rub over Lara (or a picture) to paint foam on (mode 'add') or to wipe drops / mud / foam off
// (mode 'clear'). The share covered is the progress; praise at each quarter. It ends at the goal share, or when the
// time is up (never a fail): reaching the goal quickly = Perfect, slowly = Good, not reaching it = by how close.
// Every spot still to do shows: in 'add' mode as an empty bubble the foam fills, in 'clear' mode as the drop, mud or crumb itself. Once most are done, or when
// nothing happened for a moment, the ones left pulse and a hollow ring marks the biggest patch.
// Step: mode, look ('foam' | 'drops' | 'dirt' | 'crumbs'), on ('lara' or an img), goal, secs, brush (finger size),
// keep: true = what was painted stays on the stage for the next step (foam that rinsing washes off),
// tool = picture that follows the finger (sponge, towel). Lara leans into his hand; dug-up earth flies, and she digs along from the corner.
import { bus } from '../../core/bus.js';
import { tierFor, scoreOf } from '../rating.js';
import { LOOK, ring } from '../look.js';

const LOOKS = { foam: 'mg-bubble', drops: 'mg-drop', dirt: 'mg-dirt', crumbs: 'mg-crumb' };
const CELLS = 15;   // grid across the target's width
const LATE = 0.6;   // from this share of the goal the spots left are pointed out …
const IDLE = 1600;  // … or after this many ms without a new one

export class Rub {
  static images = [];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene;
    this.mode = step.mode || 'add';
    this.key = LOOKS[step.look] || LOOKS.foam;
    this.goal = step.goal ?? 0.85;
    this.secs = step.secs ?? 20;
    this.t = 0;
    if (step.on === 'lara' && mg.lara) { this.target = mg.lara; this.holdsLara = true; }
    else {
      this.own = sc.add.image(mg.area.x, mg.area.y + mg.area.s * 0.05, step.on).setDepth(3);
      this.own.setScale((mg.area.s * 0.62) / Math.max(this.own.width, this.own.height));
      this.target = this.own;
      if (step.look === 'dirt') this.own.setAlpha(0.4);     // dug-away soil looks pale, the clods still to do dark
    }
    if (step.look === 'dirt') this.clods = sc.add.particles(0, 0, 'mg-dirt', { speedX: { min: -240, max: 240 }, speedY: { min: -330, max: -130 }, gravityY: 900, lifespan: 560, scale: { start: 0.6, end: 0.3 }, rotate: { min: 0, max: 360 }, emitting: false }).setDepth(6);
    this.cells = this.buildCells();
    this.pointer = sc.add.graphics().setDepth(7);
    this.idle = 0;
    this.brush = step.brush ?? this.size * 1.4;
    this.covered = 0;
    this.marks = [];
    this.milestone = 0;
    if (step.tool) {
      this.tool = sc.add.image(0, 0, step.tool).setDepth(12).setVisible(false);
      this.tool.setScale((mg.area.s * 0.2) / Math.max(this.tool.width, this.tool.height));
    }
  }

  /** Grid cells over the solid part of the target picture. */
  buildCells() {
    const T = this.target, sc = this.mg.scene, b = T.getBounds();
    const key = T.texture.key, frame = T.frame;
    this.size = b.width / CELLS;
    const out = [];
    for (let y = b.top + this.size / 2; y < b.bottom; y += this.size) {
      for (let x = b.left + this.size / 2; x < b.right; x += this.size) {
        const u = (x - b.left) / b.width, v = (y - b.top) / b.height;
        const px = sc.textures.getPixel(Math.floor(u * frame.width), Math.floor(v * frame.height), key);
        if (!px || px.alpha < 140) continue;
        const cell = { x, y, done: false };
        cell.mark = this.mode === 'clear' ? this.mark(x, y, 0.95) : this.mark(x, y, 0.7, 'mg-empty');
        cell.s = cell.mark.scale;
        out.push(cell);
      }
    }
    return out;
  }

  mark(x, y, s = 1, key = this.key) {
    const sc = this.mg.scene;
    const m = sc.add.image(x + (Math.random() - 0.5) * this.size * 0.5, y + (Math.random() - 0.5) * this.size * 0.5, key)
      .setDepth(4).setAngle(Math.random() * 360);
    m.setScale(((this.size * 1.35) / m.width) * s * (0.8 + Math.random() * 0.45));
    return m;
  }

  down(p) { this.showTool(p); this.rub(p); }
  move(p) { this.showTool(p); this.rub(p); }
  up() { this.tool?.setVisible(false); this.mg.her?.watch(null); }

  /** The sponge / towel wiggles under the finger. */
  showTool(p) { this.tool?.setPosition(p.x, p.y).setAngle(Math.sin(this.t / 70) * 14).setVisible(!this.over); }

  rub(p) {
    if (this.over) return;
    const r2 = this.brush * this.brush, sc = this.mg.scene, before = this.covered;
    this.mg.her?.watch(p);
    for (const c of this.cells) {
      if (c.done || (c.x - p.x) ** 2 + (c.y - p.y) ** 2 > r2) continue;
      c.done = true;
      this.covered++;
      this.idle = 0;
      if (this.mode === 'add') {
        const m = this.mark(c.x, c.y), s = m.scale;
        m.setScale(0.1);
        sc.tweens.add({ targets: m, scale: s, duration: 220, ease: 'Back.easeOut' });
        this.marks.push(m);
      }
      sc.tweens.add({ targets: c.mark, scale: c.s * (this.mode === 'add' ? 0.3 : 1.5), alpha: 0, duration: 220, onComplete: (_, [o]) => o.destroy() });
    }
    if (this.covered > before && this.step.look === 'foam') bus.emit('minigame:sound', 'foam');
    if (this.clods && this.covered > before) {
      this.clods.emitParticleAt(p.x, p.y, 2);
      if (this.t > (this.dugAt || 0)) { this.dugAt = this.t + 520; this.mg.her?.act('pounce', 260, 16); }
    }
    const share = this.covered / Math.max(1, this.cells.length);
    this.mg.progress(share / this.goal);
    const q = Math.floor((share / this.goal) * 4);
    if (q > this.milestone && q < 4) {
      this.milestone = q;
      this.mg.hit(this.t / 1000 < (this.secs * q) / 6 ? 'great' : 'good');
    }
    if (share >= this.goal) this.end(share);
  }

  /** Where praise must not land: Lara or the picture being rubbed. */
  avoid() { const b = this.target.getBounds(); return [{ x: b.x, y: b.y, w: b.width, h: b.height }]; }

  focus() { const b = this.target.getBounds(); return { x: b.centerX, y: b.centerY }; }

  /** Point out what is left: the spots pulse and a ring marks the biggest patch of them. */
  showLeft() {
    const left = this.cells.filter((c) => !c.done), share = this.covered / Math.max(1, this.cells.length) / this.goal, g = this.pointer.clear();
    if (!left.length || (share < LATE && this.idle < IDLE)) return;
    const beat = 0.5 + 0.5 * Math.sin(this.t / 130);
    for (const c of left) c.mark.setScale(c.s * (1.1 + 0.4 * beat));
    if (this.t > (this.patchAt || 0)) {   // looking for the patch now and then is enough
      const near = (c) => left.reduce((n, o) => n + ((o.x - c.x) ** 2 + (o.y - c.y) ** 2 < (this.size * 2.4) ** 2 ? 1 : 0), 0);
      this.patch = left.reduce((best, c) => { const n = near(c); return n > best.n ? { x: c.x, y: c.y, n } : best; }, { n: 0 });
      this.patchAt = this.t + 250;
    }
    ring(g, this.patch.x, this.patch.y, this.size * 2.3 + beat * 6, 7, LOOK.pink, { alpha: 0.95 });
  }

  update(dt) {
    if (this.over) return;
    this.t += dt;
    this.idle += dt;
    this.showLeft();
    if (this.t > this.secs * 1000) this.end(this.covered / Math.max(1, this.cells.length));
    else if (!this.warned && this.t > (this.secs - 5) * 1000) { this.warned = true; this.mg.note('Nearly time!'); }
  }

  end(share) {
    this.over = true;
    this.pointer.clear();
    for (const c of this.cells) if (!c.done && c.mark) this.mg.scene.tweens.add({ targets: c.mark, alpha: 0, duration: 400 });
    const used = this.t / 1000 / this.secs;
    const tier = share >= this.goal ? (used < 0.55 ? 'perfect' : used < 0.8 ? 'great' : 'good') : tierFor((share / this.goal) * 0.8);
    this.mg.hit(tier);
    this.score = scoreOf(tier);
    if (this.step.keep) { this.mg.keep(this.marks); this.marks = []; }
    this.timer = this.mg.scene.time.delayedCall(this.mg.endMs, () => this.mg.done(this.score));
  }

  destroy() {
    this.timer?.remove();
    for (const m of this.marks) m.destroy();
    for (const c of this.cells) { this.mg.scene.tweens.killTweensOf(c.mark); c.mark.destroy(); }
    this.pointer.destroy();
    this.clods?.destroy();
    this.own?.destroy();
    this.tool?.destroy();
  }
}
