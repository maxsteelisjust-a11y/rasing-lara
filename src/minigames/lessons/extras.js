// Something small in about one lesson out of three (chance and list: EXTRAS in data/lessons.js): a friend she knows stands at the edge and cheers, a butterfly sits on her nose, the goose walks by.
// No words, and it changes nothing in the game. Its pictures come while the lesson already runs.
import { state } from '../../core/state.js';
import { VISITORS } from '../../data/visitors.js';
import { EXTRAS } from '../../data/lessons.js';
import { popText } from '../feedback.js';
import { oneOf } from './plans.js';

let last = null;       // not the same one twice in a row

/** Friends she has met who have a picture for cheering. */
const cheering = () => Object.keys(VISITORS).filter((id) => state.friends[id]?.met && VISITORS[id].sprites?.idle && (VISITORS[id].sprites.celebrate || VISITORS[id].sprites.liked));

export class Extra {
  /** pup = Lara; spot = where a friend may stand { x, y, h, z, side: 1 = comes in from the right }; want = the one to play for sure (tests); not = one that does not fit this game. */
  constructor(world, pup, luck, { spot, want = null, not = null }) {
    Object.assign(this, { world, pup, spot, kind: null, parts: [] });
    if (want === 'none' || (!want && luck() >= EXTRAS.chance)) return;
    const who = cheering(), can = EXTRAS.kinds.filter((k) => k !== not && (k !== 'friend' || who.length));
    this.kind = last = want || oneOf(can.filter((k) => k !== last), luck) || can[0];
    this.wait = EXTRAS.after[0] + luck() * EXTRAS.after[1];
    this.who = oneOf(who, luck);
  }

  update(dt) {
    if (this.wait > 0 && (this.wait -= dt) <= 0) this[this.kind]();
    if (!this.fly) return;
    const n = this.pup.mouth(), f = this.fly, sit = Math.min(1, (f.t += dt) / 900), k = 1 - sit;
    f.o.setPosition(n.x + 8 + k * 230 + Math.sin(f.t / 170) * 26 * k, n.y - 14 - k * 260).setScale((0.55 + 0.45 * Math.abs(Math.sin(f.t / (sit < 1 ? 60 : 260)))) * f.s, f.s);
    if (f.t < EXTRAS.sits) return;
    this.fly = null;
    this.world.sc.tweens.add({ targets: f.o, x: f.o.x + 300, y: f.o.y - 380, duration: 1300, ease: 'Sine.easeIn', onComplete: () => f.o.destroy() });
  }

  butterfly() { this.fly = { o: this.world.add(popText(this.world.sc, 0, 0, '🦋', 52, '#ffffff').setStroke('#ffffff', 0), 60), t: 0, s: 1 }; }

  friend() {
    const { world: w, spot: s } = this, d = VISITORS[this.who], up = d.sprites.celebrate || d.sprites.liked;
    w.later([d.sprites.idle, up], () => {
      const from = s.side < 0 ? -140 : w.W + 140, o = w.put(d.sprites.idle, from, s.y, s.z).setOrigin(0.5, 1), size = (key) => { o.setTexture(key); o.setScale(s.h / o.height); };
      size(d.sprites.idle);
      this.guest = o;
      w.sc.tweens.chain({ targets: o, tweens: [
        { x: s.x, duration: 700, ease: 'Sine.easeOut', onComplete: () => size(up) },
        { y: s.y - 34, duration: 190, yoyo: true, repeat: 5, ease: 'Quad.easeOut', onComplete: () => { size(d.sprites.idle); } },
        { x: from, duration: 800, delay: 500, ease: 'Sine.easeIn', onComplete: () => { this.guest = null; o.destroy(); } },
      ] });
    });
  }

  goose() {
    const { world: w } = this;
    w.later(['visitors/goose_waddle'], () => {
      const o = w.put('visitors/goose_waddle', w.W + 110, w.H - 26, 70, 150).setOrigin(0.5, 1);
      w.sc.tweens.add({ targets: o, x: -110, duration: 4600, onComplete: () => o.destroy() });
      w.sc.tweens.add({ targets: o, angle: { from: -4, to: 4 }, duration: 230, yoyo: true, repeat: 10 });
    });
  }
}
