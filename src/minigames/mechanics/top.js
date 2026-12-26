// Cooking: on top. First sauce or icing where the finger rubs (only some dishes), then berries, cheese … wherever Daddy likes: every place counts, only on top of each other is a little less pretty. Lara eats exactly this dish afterwards.
// What misses the dish is Lara's. Step: dish = what it is laid on (care/dish.js), sauce = its colour, things = pictures in turn, count, size = how wide they lie there. Numbers: KITCHEN.top in data/careGames.js.
import { bus } from '../../core/bus.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';
import { DISH, DISH_SIZE } from '../care/dish.js';

const T = KITCHEN.top, NEXT = { x: 236, y: -292 }, BRUSH = 58, WIDE = 600, UP = 34;

export class Top extends CookMove {
  constructor(mg, step) {
    super(mg, step, 'dish');
    const { dish } = this.set;
    dish.lay(step.dish);
    this.pic = this.put(DISH, 0, 10, WIDE);
    this.n = 0; this.gone = 0;
    const g = this.saucer = this.pen(NEXT.x, NEXT.y);
    g.fillStyle(0x7a3b66, 1).fillEllipse(0, 18, 156, 82).fillStyle(0xf6b3cb, 1).fillEllipse(0, 15, 146, 72).fillStyle(0xfde8f0, 1).fillEllipse(0, 11, 116, 50);
    this.next = this.put(step.things[0], NEXT.x, NEXT.y - 16, 92);
    this.spoon = this.pen().setVisible(false);
    this.wet = !!step.sauce;
    if (this.wet) { this.next.setVisible(false); g.fillStyle(step.sauce, 1).fillEllipse(0, 8, 104, 44).fillStyle(0xffffff, 0.35).fillEllipse(-18, 0, 40, 14); this.spoon.fillStyle(0x7a4420, 1).fillRoundedRect(-11, -196, 22, 170, 10).fillEllipse(0, -8, 64, 46).fillStyle(0xe3ad6b, 1).fillRoundedRect(-6, -191, 12, 170, 6).fillEllipse(0, -9, 54, 36).fillStyle(step.sauce, 1).fillEllipse(0, -6, 44, 28); }
    else this.steals = step.things[0];
    this.total = (this.wet ? step.count * 0.5 : 0) + step.count;
  }
  /** A place on the counter as a pixel of the dish's picture. */
  onDish({ x, y }) { const k = DISH_SIZE[0] / WIDE; return [(x - this.pic.x) * k + DISH_SIZE[0] / 2, (y - this.pic.y) * k + DISH_SIZE[1] / 2]; }

  down(p) { this.busy(); this.held = !this.over; this.last = null; this.move(p); }
  move(p) {
    if (!this.held || this.over) return;
    this.busy(); this.at = p;
    const at = this.spot(p);
    this.pet.watch(p);
    if (this.wet) { this.smear(at); return; }
    if (this.n < this.step.count) this.next.setPosition(at.x, at.y - UP).setScale(this.step.size / this.next.width);
  }
  up(p) {
    if (!this.held) return;
    this.held = false;
    this.spoon.setVisible(false);
    if (this.over) return;
    if (this.wet) { if (this.set.dish.share() >= T.sauce) this.dry(); return; }
    this.drop(this.spot(p));
  }

  smear(at) {
    const { dish } = this.set, { sauce } = this.step, [x, y] = this.onDish(at), from = this.last || [x, y], n = Math.max(1, Math.ceil(Math.hypot(x - from[0], y - from[1]) / 26));
    this.spoon.setVisible(true).setPosition(at.x, at.y).setAngle(16);
    for (let i = 1; i <= n; i++) {
      const px = from[0] + ((x - from[0]) * i) / n, py = from[1] + ((y - from[1]) * i) / n;
      if (!dish.on(px, py, 0.93)) continue;
      if (dish.kind === 'cake' && py > dish.area[1] + dish.area[3] * 0.45 && Math.abs(px - (this.dripped ?? -99)) > 52) { this.dripped = px; dish.drip(px, sauce); }
      dish.spread(px, py, sauce, BRUSH * (dish.kind === 'cake' ? 0.95 : 1));
    }
    this.last = [x, y];
    const s = Math.min(1, dish.share() / T.sauce);
    this.mg.progress((s * this.step.count * 0.5) / this.total);
    if (dish.share() > 0.97) this.dry();
  }
  /** Enough of it: now what goes on top. */
  dry() {
    this.wet = false; this.held = false;
    this.spoon.setVisible(false);
    this.saucer.fillStyle(0xfde8f0, 1).fillEllipse(0, 11, 116, 50);
    this.at = this.out(0, 0);
    this.mg.hit(this.t < 9000 ? 'perfect' : 'great');
    this.steals = this.step.things[0];
    this.offer();
  }
  offer() {
    const { things, count, size } = this.step;
    if (this.n >= count) { this.next.setVisible(false); this.finish(null, { ms: 480, show: () => { this.pet.act('happy', 600); this.pet.love(4); } }); return; }
    const key = things[this.n % things.length];
    this.next.setTexture(key).setVisible(true).setPosition(NEXT.x, NEXT.y - 16);
    const k = Math.max(92, size) / this.next.width;
    this.run(this.next, 130, { scale: { from: k * 0.5, to: k } }, { ease: 'Back.easeOut' });
  }

  drop(at) {
    if (this.n >= this.step.count || this.falls) return;
    const { dish } = this.set, { things, count, size } = this.step, key = things[this.n % things.length], [x, y] = this.onDish({ x: at.x, y: at.y - UP * 0.4 }), a = (Math.random() - 0.5) * 0.9;
    if (!dish.on(x, y, 1.08)) {      // beside it: hers
      if (++this.gone > 2) return;
      this.set.steal(key, this.out(at.x, at.y));
      return;
    }
    const near = dish.laid.some((o) => Math.hypot(o.x - x, o.y - y) < T.apart);
    this.falls = true;
    this.sc.tweens.killTweensOf(this.next);
    this.next.setScale((size / this.next.width) * 1.15).setPosition(at.x, at.y - UP).setRotation(a);
    this.run(this.next, 90, { y: at.y - UP * 0.4, scale: size / this.next.width }, { ease: 'Quad.easeIn', onComplete: () => {
      this.falls = false;
      this.next.setRotation(0);
      dish.put(key, x, y, (size * DISH_SIZE[0]) / WIDE, a);
      bus.emit('minigame:sound', 'pop');
      this.run(this.pic, 60, { scaleY: this.pic.scaleX * 0.97 }, { yoyo: true });
      this.n++;
      this.mg.progress((this.total - count + this.n) / this.total);
      this.at = this.out(at.x, at.y);
      if (this.n % 2 === 0 || this.n === count) this.mg.hit(near ? 'great' : 'perfect'); else this.mg.nibble(this.at);
      this.offer();
    } });
  }
  hint() { return this.wet ? [this.out(-120, 0), this.out(110, -40), this.out(-90, -70)] : { path: [this.out(-40, -40)], taps: true }; }
}
