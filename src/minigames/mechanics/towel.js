// Bath, last move: she sits on the floor and the towel turns her from soaked to fluffy, patch by patch. Nothing ever covers her, only single drops fly off. Then she is rolled up in the towel, and pops out, twice as fluffy.
// Step: goal = share of her to dry, secs = it ends by itself then. Numbers: BATH.towel in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BATH } from '../../data/careGames.js';
import { Coat } from '../care/coat.js';
import { Move } from '../care/move.js';

const D = BATH.towel;

/** A towel held in the hand: soft folds, two stripes and a paw. */
function cloth(c) {
  const edge = new Path2D('M46 20 Q72 6 98 18 Q128 8 156 22 Q174 58 170 96 Q190 140 182 172 Q158 190 134 174 Q108 192 84 176 Q54 192 20 172 Q14 134 32 98 Q26 54 46 20Z');
  c.lineJoin = 'round'; c.lineCap = 'round';
  c.fillStyle = '#f9bfd3'; c.fill(edge);
  c.save(); c.clip(edge);
  c.strokeStyle = '#fff3f7';
  for (const [y, w] of [[128, 13], [150, 6]]) { c.lineWidth = w; c.beginPath(); c.moveTo(0, y + 8); c.quadraticCurveTo(52, y - 8, 100, y + 5); c.quadraticCurveTo(150, y + 16, 200, y - 2); c.stroke(); }
  c.strokeStyle = 'rgba(214,122,160,.45)'; c.lineWidth = 7;
  for (const fold of ['M66 24 Q52 74 64 110 Q56 146 60 186', 'M138 24 Q150 66 138 108 Q148 146 142 186', 'M100 20 Q104 32 100 44']) c.stroke(new Path2D(fold));
  c.fillStyle = '#ee9dbb';
  for (const [x, y, rx, ry] of [[101, 92, 15, 12], [82, 75, 6, 8], [95, 66, 6, 9], [109, 66, 6, 9], [121, 76, 6, 8]]) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); }
  c.restore();
  c.strokeStyle = '#7a3b66'; c.lineWidth = 6; c.stroke(edge);
}

export class Towel extends Move {
  constructor(mg, step) {
    super(mg, step);
    const { set, pet } = this;
    set.out();
    this.coat = set.coat = new Coat(pet, { look: 'fluffy', across: D.cells });
    this.drops = this.own(this.room.add(this.sc.make.particles({ x: 0, y: 0, key: 'mg-drop', add: false, config: { speedX: { min: -190, max: 190 }, speedY: { min: -260, max: -60 }, gravityY: 900, lifespan: 620, scale: { start: 0.55, end: 0.25 }, alpha: { start: 0.6, end: 0 }, emitting: false } }), 28));
    this.tool(this.room.canvas('care-towel', 200, 200, cloth), D.wide, [0.5, 0.42]);
  }
  down(p) { this.last = this.pet.touch(p); this.move(p); }
  move(p) {
    if (this.over) return;
    const { pet, coat } = this, at = pet.touch(p), far = this.last ? Math.min(160, Math.hypot(at.x - this.last.x, at.y - this.last.y)) : 0, a = this.room.into(p);
    this.at = p; this.last = at;
    this.hand.setVisible(true).setPosition(a.x, a.y).setAngle(Math.sin(this.t / 65) * 12);
    pet.watch(p);
    coat.rub(at, D.reach * pet.h, far / (D.rub * pet.h), (s) => { if (s.r) this.drops.emitParticleAt(pet.body.x + s.x, pet.body.y + s.y, 1); });
    const share = coat.share();
    if (share > D.face * this.step.goal && coat.turnFace()) { pet.love(4); pet.sign('♪'); }
    this.grows(share / this.step.goal);
    this.mg.progress(share / this.step.goal);
    this.quarters(share / this.step.goal, this.step.secs);
    if (share >= this.step.goal) this.end();
  }
  up() { this.hand.setVisible(false); this.last = null; this.pet.watch(null); }
  hint() { return this.across(this.coat.spots.filter((s) => s.n < 1)); }
  update(dt) { if (this.over) return; this.t += dt; if (this.t > this.step.secs * 1000) this.end(); }

  end() {
    const { pet, set, sc, coat } = this;
    this.finish(this.rated(coat.share(), this.step.goal, this.step.secs), { ms: D.rolled + D.poof, show: () => {
      set.coatOff();
      pet.wear('towel', true);
      this.after(D.rolled, () => {
        pet.wear('fluffy');
        pet.big = 1.12;
        sc.tweens.add({ targets: pet, big: { from: 0.86, to: 1.14 }, duration: 300, ease: 'Back.easeOut' });
        for (const side of [-1, 1]) { sc.fxAt('landing_poof', pet.out({ x: side * pet.h * 0.42, y: -pet.h * 0.1 }), 3.4); sc.fxAt('magic_twinkle', pet.out({ x: side * pet.h * 0.4, y: -pet.h * 0.95 }), 3); }
        pet.love(10);
        bus.emit('minigame:sound', 'pop');
      });
    } });
  }
}
