// Rub to reveal: rub over Lara (or a picture) to paint foam on (mode 'add') or to wipe drops / mud / foam off
// (mode 'clear'). The share covered is the progress; praise at each quarter. It ends at the goal share, or when the
// time is up (never a fail): reaching the goal quickly = Perfect, slowly = Good, not reaching it = by how close.
// Step: mode, look ('foam' | 'drops' | 'dirt' | 'crumbs'), on ('lara' or an img), goal, secs, brush (finger size),
// keep: true = what was painted stays on the stage for the next step (foam that rinsing washes off),
// tool = picture that follows the finger (sponge, towel).
import { tierFor, scoreOf } from '../rating.js';

const LOOK = { foam: 'mg-bubble', drops: 'mg-drop', dirt: 'mg-dirt', crumbs: 'mg-crumb' };
const CELLS = 15;   // grid across the target's width

export class Rub {
  static images = [];

  constructor(mg, step) {
    this.mg = mg;
    this.step = step;
    const sc = mg.scene;
    this.mode = step.mode || 'add';
    this.key = LOOK[step.look] || LOOK.foam;
    this.goal = step.goal ?? 0.85;
    this.secs = step.secs ?? 20;
    this.t = 0;
    if (step.on === 'lara' && mg.lara) { this.target = mg.lara; this.holdsLara = true; }
    else {
      this.own = sc.add.image(mg.area.x, mg.area.y + mg.area.s * 0.05, step.on).setDepth(3);
      this.own.setScale((mg.area.s * 0.62) / Math.max(this.own.width, this.own.height));
      this.target = this.own;
    }
    this.cells = this.buildCells();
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
        if (this.mode === 'clear') cell.mark = this.mark(x, y, 0.85);
        out.push(cell);
      }
    }
    return out;
  }

  mark(x, y, s = 1) {
    const sc = this.mg.scene;
    const m = sc.add.image(x + (Math.random() - 0.5) * this.size * 0.5, y + (Math.random() - 0.5) * this.size * 0.5, this.key)
      .setDepth(4).setAngle(Math.random() * 360);
    m.setScale(((this.size * 1.35) / m.width) * s * (0.8 + Math.random() * 0.45));
    return m;
  }

  down(p) { this.showTool(p); this.rub(p); }
  move(p) { this.showTool(p); this.rub(p); }
  up() { this.tool?.setVisible(false); }

  /** The sponge / towel wiggles under the finger. */
  showTool(p) { this.tool?.setPosition(p.x, p.y).setAngle(Math.sin(this.t / 70) * 14).setVisible(!this.over); }

  rub(p) {
    if (this.over) return;
    const r2 = this.brush * this.brush, sc = this.mg.scene;
    for (const c of this.cells) {
      if (c.done || (c.x - p.x) ** 2 + (c.y - p.y) ** 2 > r2) continue;
      c.done = true;
      this.covered++;
      if (this.mode === 'add') {
        const m = this.mark(c.x, c.y), s = m.scale;
        m.setScale(0.1);
        sc.tweens.add({ targets: m, scale: s, duration: 220, ease: 'Back.easeOut' });
        this.marks.push(m);
      } else if (c.mark) {
        sc.tweens.add({ targets: c.mark, scale: c.mark.scale * 1.5, alpha: 0, duration: 260, onComplete: (_, [o]) => o.destroy() });
      }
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

  update(dt) {
    if (this.over) return;
    this.t += dt;
    if (this.t > this.secs * 1000) this.end(this.covered / Math.max(1, this.cells.length));
    else if (!this.warned && this.t > (this.secs - 5) * 1000) { this.warned = true; this.mg.note('Nearly time!'); }
  }

  end(share) {
    this.over = true;
    const used = this.t / 1000 / this.secs;
    const tier = share >= this.goal ? (used < 0.55 ? 'perfect' : used < 0.8 ? 'great' : 'good') : tierFor((share / this.goal) * 0.8);
    this.mg.hit(tier);
    this.score = scoreOf(tier);
    if (this.step.keep) { this.mg.keep(this.marks); this.marks = []; }
    this.timer = this.mg.scene.time.delayedCall(600, () => this.mg.done(this.score));
  }

  destroy() {
    this.timer?.remove();
    for (const m of this.marks) m.destroy();
    for (const c of this.cells) c.mark?.destroy();
    this.own?.destroy();
    this.tool?.destroy();
  }
}
