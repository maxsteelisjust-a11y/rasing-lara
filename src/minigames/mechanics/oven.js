// Cooking: the oven. Through its window it rises and turns golden by itself; a tap takes it out. Golden is best, pale or dark is eaten all the same; while it is still raw a tap does nothing.
// Step: ms until it is golden, bakes = 'cake' (batter in a tin) or 'dish' (what Daddy laid: care/dish.js). Numbers: KITCHEN.oven in data/careGames.js.
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';
import { mixed } from '../care/bowl.js';
import { DISH, DISH_SIZE } from '../care/dish.js';

const O = KITCHEN.oven, SAY = KITCHEN.says.oven, TIN = 'items/cake_tin', PLUM = 0x7a3b66, RAW = 0xfadb9c, GOLD = 0xf09a34, DARK = 0x7a4420, W = 260;

export class Oven extends CookMove {
  static images = [TIN];
  constructor(mg, step) {
    super(mg, step, 'oven');
    const g = this.pen(), low = 236;
    g.fillStyle(0x7a3b4a, 0.2).fillEllipse(0, low + 26, 620, 60).fillStyle(PLUM, 1).fillRoundedRect(-307, -262, 614, 524, 50).fillStyle(0xfdeadb, 1).fillRoundedRect(-299, -254, 598, 508, 44).fillStyle(0xf6cfc0, 1).fillRoundedRect(-299, -254, 598, 104, { tl: 44, tr: 44, bl: 0, br: 0 });
    for (let i = 0; i < 5; i++) g.fillStyle(PLUM, 1).fillCircle(-190 + i * 95, -202, 29).fillStyle(0xf4c76a, 1).fillCircle(-190 + i * 95, -203, 23).fillStyle(0xfff0c4, 1).fillRoundedRect(-193 + i * 95, -222, 6, 24, 3);
    g.fillStyle(PLUM, 1).fillRoundedRect(-256, -126, 512, 336, 44).fillStyle(0xf4c76a, 1).fillRoundedRect(-249, -119, 498, 322, 38).fillStyle(PLUM, 1).fillRoundedRect(-230, -100, 460, 284, 30);
    this.glow = this.pen();
    this.food = step.bakes === 'dish' ? this.put(DISH, 0, 66, 330) : this.pen(0, 0);
    if (step.bakes === 'dish') this.hot = this.put(this.room.canvas('care-dish-hot', ...DISH_SIZE, (c) => this.set.dish.paint(c, { baked: true, plate: false })), 0, 66, 330).setAlpha(0);      // the same, baked: it comes through as it gets golden
    this.tin = step.bakes === 'dish' ? null : this.put(TIN, 0, 86, W);
    if (this.tin) this.here.moveAbove(this.food, this.tin);
    const f = this.pen();
    f.lineStyle(7, 0x8a5468, 1); for (const x of [-190, -110, 110, 190]) f.lineBetween(x, 158, x, 176); f.lineBetween(-226, 160, 226, 160);
    f.fillStyle(0xffffff, 0.13).fillPoints([[-200, -96], [-90, -96], [-190, 180], [-226, 180], [-226, 0]].map(([x, y]) => ({ x, y })), true).fillPoints([[-60, -96], [-26, -96], [-126, 180], [-160, 180]].map(([x, y]) => ({ x, y })), true);
    f.fillStyle(PLUM, 1).fillRoundedRect(-176, 212, 352, 30, 15).fillStyle(0xffe08a, 1).fillRoundedRect(-170, 216, 340, 20, 10);
    this.b = 0;
    bus.emit('minigame:sound', 'heat');
    this.paint();
  }
  down(p) { this.busy(); this.at = p; if (this.b < O.raw) this.slip(SAY.raw); else this.take(); }
  move() {}
  up() {}

  colour() { const b = this.b; return b < 1 ? mixed(RAW, GOLD, Math.max(0, (b - 0.3) / 0.7)) : mixed(GOLD, DARK, Math.min(1, (b - 1) / (O.burnt - 1)) ** 1.4); }
  paint() {
    const c = this.colour(), b = this.b, warm = 0.75 + 0.1 * Math.sin(this.t / 160), g = this.glow.clear();
    g.fillStyle(0x6b2b2a, 1).fillRoundedRect(-224, -94, 448, 272, 26).fillStyle(0xff9a4a, 0.4 * warm).fillEllipse(0, 60, 420, 210).fillStyle(0xffc36a, 0.42 * warm).fillEllipse(0, 80, 320, 150);
    g.lineStyle(9, 0xffb347, warm).lineBetween(-196, 170, 196, 170);
    if (this.hot) { this.hot.setAlpha(Math.max(0, Math.min(1, (b - 0.3) / 0.65))).setTint(b < 1 ? 0xffffff : mixed(0xffffff, 0x8a5a3a, Math.min(1, (b - 1) / (O.burnt - 1)))); return; }
    // The batter in the tin: level, then it grows over the rim into a round top.
    const h = (W * 234) / 360, y = 86 - h / 2 + h * 0.185, rx = W * 0.43, ry = h * 0.145, rise = 6 + 74 * Math.min(1, b) ** 1.3, f = this.food.clear();
    const dome = (grow) => { const pts = []; for (let i = 0; i <= 28; i++) { const a = (i / 28) * Math.PI; pts.push({ x: Math.cos(a) * (rx + grow), y: y + Math.sin(a) * (ry + grow) }); } for (let i = 0; i <= 28; i++) { const a = Math.PI + (i / 28) * Math.PI; pts.push({ x: Math.cos(a) * (rx + grow), y: y + Math.sin(a) * (ry + rise + grow) }); } return pts; };
    f.fillStyle(mixed(c, DARK, 0.5), 1).fillPoints(dome(0), true).fillStyle(c, 1).fillPoints(dome(-5), true).fillStyle(0xffffff, 0.28).fillEllipse(-rx * 0.3, y - rise * 0.75, rx * 0.7, 10 + rise * 0.14);
  }
  tick(dt) {
    this.b += dt / this.step.ms;
    this.idle = 0;
    this.paint();
    this.mg.progress(Math.min(1, this.b));
    if (this.b > O.tell && !this.told) { this.told = true; this.still = 0; this.ask(SAY.now, true); }
    if (this.b > 0.62) this.set.drool(true);
    if (this.b > 0.93 && !this.smelt) { this.smelt = true; this.pet.emote('!'); this.pet.hop(22); this.sc.fxAt('magic_twinkle', this.out(0, 20), 2.6); bus.emit('minigame:sound', 'pop'); }
    if (this.t > (this.puff || 900)) { this.puff = this.t + 1000; this.set.steam(this.out(this.b > 1 ? 0 : 200, -230), 1.2 + this.b); }
    if (this.b > O.burnt) this.take();
  }
  take() {
    if (this.over) return;
    const off = (this.b - 1) / O.off, tier = rate(off, this.mg.windows('share'));
    this.at = this.out(0, 60);
    if (this.hot) { this.set.dish.bake(this.b); this.hot.setVisible(false); }
    if (tier === 'almost') this.slip(this.b < 1 ? SAY.early : SAY.dark);
    this.set.drool(false);
    this.finish(tier === 'almost' && this.b < 1 && this.b > 0.6 ? 'good' : tier, { ms: 620, show: () => {
      const all = [this.food, this.tin].filter(Boolean);
      this.set.steam(this.out(0, 0), 3);
      this.run(all, 330, { y: '-=70', scale: (o) => o.scale * 1.35 }, { ease: 'Back.easeOut' });
      if (this.b > 1.2) this.pet.emote('?');
    } });
  }
  helps() { return !!this.told; }
  hint() { return { path: [this.out(0, 200)], taps: true }; }
  destroy() { this.set.drool(false); super.destroy(); }
}
