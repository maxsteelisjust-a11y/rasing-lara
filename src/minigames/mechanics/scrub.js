// Bath, first move: the sponge leaves foam where it rubs; it piles up over her fur, a hat of it grows on her head, her face stays free. One spot, another each time, tickles: she giggles and kicks.
// Step: goal = share of her to cover, secs = it ends by itself then, tickle = which spot (0..1). Numbers: BATH.scrub in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BATH } from '../../data/careGames.js';
import { Move } from '../care/move.js';

const S = BATH.scrub, SOUND_MS = 260;

export class Scrub extends Move {
  constructor(mg, step) {
    super(mg, step);
    this.set.bathe('idle', 0);
    this.foam = this.set.foam;
    const low = this.foam.spots.filter((s) => !s.head);
    this.ticklish = low[Math.floor((step.tickle ?? 0.5) * low.length) % low.length];
    this.tickled = 0;
    this.tool('items/bath_sponge', 120, [0.5, 0.62]);
  }
  down(p) { this.last = this.pet.touch(p); this.move(p); }
  move(p) {
    if (this.over) return;
    const at = this.pet.touch(p), far = this.last ? Math.min(160, Math.hypot(at.x - this.last.x, at.y - this.last.y)) : 0, { reach, tickle } = S;
    this.at = p; this.last = at;
    this.hand.setVisible(true).setPosition(...Object.values(this.room.into(p))).setAngle(Math.sin(this.t / 60) * 13);
    this.pet.watch(p);
    if (this.foam.rub(at, far) > 0) {
      if (this.t > (this.heard || 0)) { this.heard = this.t + SOUND_MS; bus.emit('minigame:sound', 'foam'); this.set.bubbles.emitParticleAt(this.hand.x, this.hand.y, 1); }
      this.pet.sign('♪');
    }
    if (!this.giggled && Math.hypot(at.x - this.ticklish.x, at.y - this.ticklish.y) < reach * this.pet.h && (this.tickled += far) > tickle * this.pet.h) this.giggle();
    const p2 = this.foam.share() / this.step.goal;
    this.grows(p2);
    this.mg.progress(p2);
    this.quarters(p2, this.step.secs);
    if (p2 >= 1) this.end();
  }
  up() { this.hand.setVisible(false); this.last = null; this.pet.watch(null); }

  giggle() {
    this.giggled = true;
    this.pet.shut(true); this.pet.wiggle(3.5, 7); this.pet.emote('*giggle*'); this.pet.love(4);
    this.set.kick(this.ticklish.x < 0 ? 1 : -1);
    bus.emit('minigame:sound', 'water');
    this.after(S.giggle, () => { if (!this.over) this.pet.shut(false); });
  }
  update(dt) { if (this.over) return; this.t += dt; if (this.t > this.step.secs * 1000) this.end(); }

  hint() { return this.across(this.foam.spots.filter((s) => s.n < 1)); }
  anchor() { const a = this.pet.above(); return { x: a.x, y: a.y - this.pet.h * 0.1 }; }

  /** All of her in foam: she beams. */
  end() {
    const share = this.foam.share(), full = share >= this.step.goal;
    this.finish(this.rated(share, this.step.goal, this.step.secs), { ms: 1000, show: () => {
      if (!full) return;
      this.foam.fill(1); this.foam.show(false, 160);
      this.pet.wear('foam', true); this.pet.hop(22); this.pet.love(7);
      this.set.bubbles.emitParticleAt(this.pet.body.x, this.pet.body.y - this.pet.h * 0.7, 8);
      bus.emit('minigame:sound', 'pop');
    } });
  }
}
