// One small surprise in a minigame now and then (data/surprises.js): a stolen lick, a sneeze, a bubble on her nose… Picked when the game starts; it never holds the game up and never touches the rating.
import { bus } from '../core/bus.js';
import { SURPRISES, SURPRISE_CHANCE, FUN, SNEEZE_BITS } from '../data/surprises.js';
import { popText } from './feedback.js';
import { Passer, PASSERS, passerImages, mayCome } from './passer.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const BUBBLE_MS = 2600;      // how long the bubble stays on her nose
let last = null;             // not the same one twice in a row

export class StageSurprise {
  /** The pictures a list of surprises needs. */
  static images(fun) { const key = SNEEZE_BITS[fun]?.[0]; return [...(key?.includes('/') ? [key] : []), ...(FUN[fun] || []).filter((k) => PASSERS.includes(k)).flatMap(passerImages)]; }

  /** want = a kind to play for sure (tests). */
  constructor(scene, fun, steps, want = null) {
    Object.assign(this, { scene, fun, kind: null });
    if (!scene.her || !FUN[fun] || (!want && Math.random() >= SURPRISE_CHANCE)) return;
    const kind = want || pick(FUN[fun].filter((k) => k !== last && mayCome(k))), s = SURPRISES[kind];
    const fits = steps.map((step, i) => i).filter((i) => (s.after || s.on).includes(steps[i].mechanic) && !(s.never && steps[i][s.never]) && !(s.only && !steps[i][s.only]));
    if (!fits.length) return;
    last = kind;
    Object.assign(this, { kind, s, at: pick(fits) });
    if (kind === 'stubborn') Object.assign(steps[this.at], { twice: Math.floor(Math.random() * steps[this.at].spots.length), stubborn: pick(s.words) });
  }

  word(x, y, list = this.s.words) {
    if (!list.length) return;
    const sc = this.scene, a = sc.area, t = popText(sc, 0, 0, pick(list), 32, '#fff1c9').setDepth(41), w = t.width / 2 + 10;
    t.setPosition(Math.min(a.x + a.s / 2 - w, Math.max(a.x - a.s / 2 + w, x)), y).setScale(0.5);
    sc.tweens.add({ targets: t, scale: 1, duration: 140, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: t, y: y - 26, alpha: 0, delay: 560, duration: 260, onComplete: () => t.destroy() });
  }

  /** The step has begun. */
  begin(i) {
    this.i = i;
    this.passer?.destroy(); this.passer = null;
    if (this.kind && this.kind !== 'stubborn' && this.s.when === 'during' && i === this.at) this.wait = 900 + Math.random() * 1100;
  }

  update(dt) {
    if (this.wait > 0 && (this.wait -= dt) <= 0) this.land();
    if (!this.nose) return;
    const n = this.scene.her.nose();
    this.t += dt;
    this.nose.setPosition(n.x + Math.sin(this.t / 260) * 2, n.y);
    if (this.kind === 'bubble' && this.t > BUBBLE_MS) this.pop();
  }

  /** A tap that was meant for what came along. */
  down(p) { return !!this.passer?.down(p); }

  /** The bubble or the tuft comes to sit on her nose; the others come in from the side. */
  land() {
    if (PASSERS.includes(this.kind)) { this.passer = new Passer(this, this.kind); return; }
    const { scene: sc, kind } = this, n = sc.her.nose(), bubble = kind === 'bubble', o = this.nose = sc.add.image(n.x, n.y, bubble ? 'mg-bubble' : 'ui/mg_tangle_smooth').setDepth(6).setOrigin(0.5, bubble ? 0.72 : 0.6), s = (n.r * 2) / o.width;
    this.t = 0;
    if (bubble) sc.tweens.add({ targets: o.setScale(0.05).setTint(0xbfe3ff), scale: s * 1.7, duration: 1300, ease: 'Sine.easeOut' });
    else sc.tweens.add({ targets: o.setScale(s * 0.8).setAlpha(0), alpha: 1, angle: { from: -50, to: 0 }, duration: 500 });
    sc.her.emote('?');
  }

  pop() {
    const { scene: sc, nose: o } = this;
    if (!o) return;
    this.nose = null;
    bus.emit('minigame:sound', 'pop');
    sc.fb.mark('good', o);
    this.word(o.x, o.y - 60);
    sc.her.emote('!');
    o.destroy();
  }

  /** The step is over, a pause begins. True = something happens in it. */
  end(i, spot) {
    this.wait = 0;
    if (this.kind === 'bubble') this.pop();
    this.passer?.end();
    if (!this.kind || i !== this.at) return;
    const what = this.s.then || (this.s.when === 'after' && this.kind);
    if (what) this[what](spot);
    return !!what;
  }

  lick(spot) {
    const { scene: sc } = this, L = sc.her;
    if (!spot || !L.corner) return;
    L.visit('lap', spot, 190, 420);
    sc.time.delayedCall(230, () => this.word(spot.x, spot.y - 110));
  }

  sneeze() {
    const { scene: sc } = this, L = sc.her, [key, size, tint] = SNEEZE_BITS[this.fun];
    L.act('yawn', 380);
    sc.time.delayedCall(390, () => {
      const n = L.nose(), fluff = this.nose;
      this.nose = null;
      L.act('startled', 420, 34);
      this.word(L.x, n.y - n.r * 3 - 30, SURPRISES.sneeze.words);
      const bits = sc.add.particles(n.x, n.y, key, { speedX: { min: -260, max: 260 }, speedY: { min: -170, max: 60 }, gravityY: 160, lifespan: 650, scale: { start: size, end: size * 0.3 }, alpha: { start: 1, end: 0 }, ...(tint ? { tint } : {}), emitting: false }).setDepth(15);
      bits.explode(9);
      if (fluff) sc.tweens.add({ targets: fluff, x: fluff.x + 170, y: fluff.y - 130, angle: 320, alpha: 0, duration: 520, onComplete: () => fluff.destroy() });
      sc.time.delayedCall(700, () => bits.destroy());
    });
  }

  yawn() { const L = this.scene.her; L.act('yawn', 760); this.word(L.x, L.nose().y - 90); }

  destroy() { this.passer?.destroy(); this.passer = null; this.nose?.destroy(); this.nose = null; }
}
