// Brushing's end: one tap and all of her fur fluffs up. She looks at herself in a mirror. Only for fun: the step is `free`, nothing is rated, and it goes by itself when nobody taps. Numbers: BRUSH.fluff in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BRUSH } from '../../data/careGames.js';
import { Move } from '../care/move.js';

const F = BRUSH.fluff;

export class Fluff extends Move {
  constructor(mg, step) { super(mg, step); this.set.still(); this.pet.wear('idle'); mg.progress(0); }
  down() { this.poof(); }
  update(dt) {
    this.t += dt;
    if (this.done) return;
    this.pet.tremble = 0.5 + Math.min(1.1, this.t / 2500);
    if (this.t > F.waits) this.poof();
  }

  poof() {
    if (this.done) return;
    this.done = true;
    this.did(); this.ask('');
    const { pet, sc, set } = this;
    pet.tremble = 0;
    pet.wear('fluffy');
    sc.tweens.add({ targets: pet, big: { from: 0.84, to: F.big }, duration: 320, ease: 'Back.easeOut' });
    for (const side of [-1, 1]) { sc.fxAt('landing_poof', pet.out({ x: side * pet.h * 0.42, y: -pet.h * 0.1 }), 3.6); sc.fxAt('magic_twinkle', pet.out({ x: side * pet.h * 0.42, y: -pet.h * 0.98 }), 3.2); }
    set.glints.explode(26, pet.body.x, pet.body.y - pet.h * 0.5);
    pet.love(10);
    bus.emit('minigame:sound', 'pop'); bus.emit('minigame:hit', 'perfect');
    this.mg.progress(1);
    this.after(F.mirror, () => { const m = set.show(); pet.wear('idle'); pet.watch({ x: this.room.box.x + this.room.W, y: m.y }); pet.emote('!'); });
    this.after(F.mirror + F.looks, () => { pet.wear('fluffy', true); pet.watch(null); pet.love(8); });
    this.after(F.mirror + F.looks + F.last, () => { this.over = true; this.mg.done(1); });
  }
  hint() { return { path: [this.pet.out(this.pet.local(0.56, 0.7))], taps: true }; }
}
