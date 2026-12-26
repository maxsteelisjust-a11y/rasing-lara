// Brushing: long strokes the way her fur lies, wherever Daddy likes; where the brush has been it shines. Slowly, and she melts (eyes shut, leaning in); too fast, and she looks at the brush. Two or three tangles, elsewhere each time,
// come loose with short slow strokes and a little pop; tugging makes her say so. Step: goal, secs, tangles = names of BRUSH.places; twice = this one is stubborn, with the word for it (surprise.js). Numbers: BRUSH in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BRUSH } from '../../data/careGames.js';
import { scoreOf, mean } from '../rating.js';
import { popText } from '../feedback.js';
import { Move } from '../care/move.js';

const S = BRUSH.strokes, SAY = BRUSH.says.groom, T = BRUSH.tangles, CALM_MS = 420, SAID_MS = 260, TIERS = ['perfect', 'great', 'good'];

/** Which way her fur lies at a place of her picture: [across, down, 'both' = the other way is just as good]. */
export function furAt(x, y) {
  const u = Math.max(0, Math.min(1, x)), v = Math.max(0, Math.min(1, y));
  const [, , , , way] = BRUSH.fur.find(([a, b, c, d]) => u >= a && u <= b && v >= c && v <= d);
  if (way !== 'crown') return way;
  const dx = u - 0.54, dy = Math.max(0.05, v + 0.02), n = Math.hypot(dx, dy);
  return [dx / n, dy / n];
}

export class Groom extends Move {
  constructor(mg, step) {
    super(mg, step);
    const { pet, set, room, sc } = this;
    this.coat = set.dull();
    this.speed = 0; this.calm = 0;
    this.tangles = step.tangles.map((name, i) => {
      const [u, v] = BRUSH.places[name], at = pet.local(u, v), o = sc.make.image({ x: at.x, y: at.y, key: 'ui/mg_tangle', add: false }), k = (T.size * pet.h) / o.width;
      o.setScale(k).setAngle((i * 67) % 40 - 20);
      o.setTint(name.endsWith('ear') ? 0xd9c0ee : 0xf3e2ee);
      pet.body.add(o);
      return this.own({ ...at, o, k, n: 0, tugs: 0, need: step.twice === i ? 2 : 1, destroy: () => o.destroy() });
    });
    this.arrow = this.own(room.add(popText(sc, 0, 0, '➜', 58, '#ffffff'), 31)).setVisible(false);
    this.tool('items/brush_rose', 168, [0.68, 0.3]);
  }

  /** Brushing or a tangle: the line says which, a little later than the brush is there, so it does not jump. */
  tell(words) {
    if (this.line !== words) { this.line = words; this.since = this.t; }
    if (this.t - this.since > SAID_MS && !this.only) this.ask(words);
  }

  down(p) { this.last = this.pet.touch(p); this.when = performance.now(); this.speed = 0; this.move(p); }
  move(p) {
    if (this.over) return;
    const { pet } = this, at = pet.touch(p), a = this.room.into(p), now = performance.now(), dx = this.last ? at.x - this.last.x : 0, dy = this.last ? at.y - this.last.y : 0, far = Math.min(160, Math.hypot(dx, dy));
    this.at = p;
    this.hand.setVisible(true).setPosition(a.x, a.y).setAngle(Math.max(-14, Math.min(14, dx * 0.7)));
    pet.watch(p);
    if (far < 1.5) return;
    const quick = (far / Math.max(8, now - this.when)) * 1000;
    this.speed += (quick - this.speed) * Math.min(1, (now - this.when) / 110);
    this.last = at; this.when = now; this.moved = this.t;
    const tangle = this.tangles.find((x) => !x.out && Math.hypot(x.x - at.x, x.y - at.y) < T.reach * pet.h);
    if (tangle) { this.tell(SAY.tangle); this.untangle(tangle, far); return; }
    this.tell(this.step.tip);
    const [u, v] = pet.share(at), [fx, fy, both] = furAt(u, v), way = (dx * fx + dy * fy) / far, along = both ? Math.abs(way) : way;
    if (along < S.along) { this.wrong = (this.wrong || 0) + far; if (this.wrong > 110) this.point(a, [fx, fy]); return; }
    this.wrong = 0;
    const much = this.speed > S.fast ? S.hasty : 1, open = (s) => !this.tangles.some((x) => !x.out && Math.hypot(x.x - s.x, x.y - s.y) < T.reach * pet.h * 0.7);
    this.coat.rub(at, S.reach * pet.h, (far * much) / (S.rub * pet.h), null, open);
    if (this.t > (this.glintAt || 0)) { this.glintAt = this.t + 60; this.set.glints.emitParticleAt(a.x, a.y, 1); }
    this.check();
  }
  up() { this.hand.setVisible(false); this.last = null; this.speed = 0; this.pet.watch(null); }

  /** Against the fur: a little arrow shows which way it lies. */
  point(a, [x, y]) {
    this.wrong = 0;
    this.slip(SAY.way);
    this.sc.tweens.killTweensOf(this.arrow);
    this.arrow.setVisible(true).setAlpha(1).setPosition(a.x - x * 40, a.y - y * 40).setAngle((Math.atan2(y, x) * 180) / Math.PI);
    this.sc.tweens.add({ targets: this.arrow, x: a.x + x * 60, y: a.y + y * 60, alpha: 0, duration: 620, ease: 'Quad.easeOut' });
  }

  untangle(x, far) {
    const { pet, sc } = this;
    if (this.speed > T.tug) {
      if (this.t < (this.said || 0)) return;
      this.said = this.t + T.every; x.tugs++;
      pet.shut(false); this.calm = 0;
      pet.emote(x.tugs % 2 ? 'Ow!' : 'Hey!'); pet.wiggle(3, 2);
      this.slip(SAY.tug);
      this.mg.oops(this.at);
      return;
    }
    const before = x.n;
    x.n += far / (T.rub * pet.h);
    this.still = 0;
    x.o.setAngle(x.o.angle + Math.sin(this.t / 40) * 3).setScale(x.k * (1 + Math.sin(this.t / 55) * 0.05 - Math.min(1, x.n / x.need) * 0.22));
    if (x.need > 1 && before < 1 && x.n >= 1) this.sc.surprise.word(...Object.values(pet.out({ x: x.x, y: x.y - 80 })), [this.step.stubborn]);
    if (x.n < x.need) return;
    x.out = true;
    x.o.setTexture('ui/mg_tangle_smooth').setScale(x.k);
    sc.tweens.add({ targets: x.o, scale: x.k * 1.5, alpha: 0, duration: 420, ease: 'Quad.easeOut' });
    bus.emit('minigame:sound', 'pop');
    this.coat.rub(x, T.reach * pet.h, 1);
    this.at = pet.out(x);
    this.mg.hit(TIERS[Math.min(2, x.tugs)]);
    pet.love(4);
    this.check();
  }

  check() {
    const { goal, secs } = this.step, out = this.tangles.filter((x) => x.out).length, fur = Math.min(1, this.coat.share() / goal), all = this.tangles.length, p = fur * 0.7 + (all ? out / all : 1) * 0.3;
    this.grows(p);
    this.mg.progress(p);
    this.quarters(fur, secs);
    if (fur >= 1 && out === all) { this.end(); return; }
    if (fur >= 1 && !this.only) { this.only = true; if (out) this.ask(SAY.left); else this.anew(SAY.left); }
    if (fur >= 1) for (const x of this.tangles) if (!x.out && !x.lit) { x.lit = true; this.sc.tweens.add({ targets: x.o, alpha: 0.55, duration: 300, yoyo: true, repeat: -1 }); }      // only these are left
  }

  /** Slow strokes make her melt. */
  update(dt) {
    if (this.over) return;
    this.t += dt;
    const { pet } = this, brushed = this.last && this.t - (this.moved || 0) < 260;
    if (brushed && this.speed > S.fast) { this.calm = 0; pet.shut(false); pet.tilt += (-this.side() * 3 - pet.tilt) * 0.1; if (this.t > (this.looked || 0)) { this.looked = this.t + 2200; pet.emote('?'); this.slip(SAY.fast); } }
    else if (brushed && this.speed < S.slow) { this.calm += dt; if (this.calm > CALM_MS) { pet.shut(true); pet.tilt += (this.side() * 3.2 - pet.tilt) * Math.min(1, dt / 260); pet.sign('♪'); } }
    else if (!this.last) { this.calm = 0; pet.shut(false); pet.tilt *= 0.9; }
    if (this.t > this.step.secs * 1000) this.end();
  }
  side() { return this.at && this.at.x < this.pet.x ? -1 : 1; }

  end() {
    const { goal, secs } = this.step, out = this.tangles.filter((x) => x.out).length / Math.max(1, this.tangles.length), share = Math.min(goal, this.coat.share()) * (0.7 + 0.3 * out);
    this.pet.tilt = 0;
    const tier = this.rated(share, goal, secs), score = mean([scoreOf(tier), ...this.tangles.map((x) => scoreOf(x.out ? TIERS[Math.min(2, x.tugs)] : 'almost'))]);      // the fur and every tangle count the same
    this.finish(tier, { score, ms: 700, show: () => { for (const x of this.tangles) x.o.setVisible(false); this.set.still(); this.pet.hop(18); } });
  }
  /** The hand: a stroke the way her fur lies, or short ones on a tangle when only those are left. */
  hint() {
    const { pet } = this, x = this.only && this.tangles.find((q) => !q.out), at = (a) => a.map(([u, v]) => pet.out(pet.local(u, v)));
    if (x) return Object.assign([-34, 34].map((d) => pet.out({ x: x.x + d, y: x.y + d * 0.3 })), { back: true });
    if (!this.grown) return at([[0.17, 0.3], [0.16, 0.45], [0.17, 0.62]]);
    const s = this.coat.spots.find((q) => q.n < 1) || this.coat.spots[0], [fx, fy] = furAt(...pet.share(s)), n = 0.16 * pet.h;
    return [-1, 1].map((d) => pet.out({ x: s.x + fx * n * d, y: s.y + fy * n * d }));
  }
}
