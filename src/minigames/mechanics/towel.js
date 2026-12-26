// Bath, last move: she sits on the floor and the towel turns her from soaked to fluffy, patch by patch. Nothing ever covers her, only single drops fly off. Then she is rolled up in the towel, and pops out, twice as fluffy.
// Step: goal = share of her to dry, secs = it ends by itself then. Numbers: BATH.towel in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BATH } from '../../data/careGames.js';
import { Coat } from '../care/coat.js';
import { Move } from '../care/move.js';

const D = BATH.towel;

export class Towel extends Move {
  constructor(mg, step) {
    super(mg, step);
    const { set, pet } = this;
    set.out();
    this.coat = set.coat = new Coat(pet, { look: 'fluffy', across: D.cells });
    this.drops = this.own(this.room.add(this.sc.make.particles({ x: 0, y: 0, key: 'mg-drop', add: false, config: { speedX: { min: -190, max: 190 }, speedY: { min: -260, max: -60 }, gravityY: 900, lifespan: 620, scale: { start: 0.55, end: 0.25 }, alpha: { start: 0.6, end: 0 }, emitting: false } }), 28));
    this.tool('items/towel_rose', 128);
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
    this.mg.progress(share / this.step.goal);
    this.quarters(share / this.step.goal, this.step.secs);
    if (share >= this.step.goal) this.end();
  }
  up() { this.hand.setVisible(false); this.last = null; this.pet.watch(null); }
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
