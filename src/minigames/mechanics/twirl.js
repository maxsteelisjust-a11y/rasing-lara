// Cooking: the end of the spaghetti. The fork turns with the finger in circles on the plate, noodles wind round it, and the last circle lifts the forkful up to Lara. Rated like stirring (whisk.js).
import { Stirring } from './whisk.js';

const PLATE = 'items/dish_spaghetti', TWIST = [0xfbd976, 0xe9a53a, 0xfff0b0];

export class Twirl extends Stirring {
  static images = [PLATE];
  constructor(mg, step) {
    super(mg, step, 'dish');
    this.put(PLATE, 0, 20, 560);
    this.steals = 'items/food_tomato';
    this.ball = this.pen();
    this.fork = this.pen();
    for (const [grow, col] of [[7, 0x5a3a6a], [0, 0xd9d3ea]]) { this.fork.fillStyle(col, 1).fillRoundedRect(-9 - grow, -330 - grow, 18 + grow * 2, 236 + grow, 9).fillRoundedRect(-36 - grow, -112 - grow, 72 + grow * 2, 34 + grow, 14); for (const x of [-30, -10, 10, 30]) this.fork.fillRoundedRect(x - 5 - grow, -96, 10 + grow * 2, 92 + grow, 5); }
    this.fork.fillStyle(0xffffff, 0.8).fillRoundedRect(-5, -320, 5, 200, 3).fillStyle(0xc79be6, 1).fillRoundedRect(-9, -330, 18, 66, 9);
    this.angle = 0; this.share = 0;
    this.hold({ x: 60, y: 0 });
  }
  get middle() { return { x: 0, y: 10 }; }
  hold(at) {
    const dx = at.x / 190, dy = (at.y - 10) / 130, d = Math.max(1, Math.hypot(dx, dy)), x = (dx / d) * 78, y = 24 + (dy / d) * 34;
    this.fork.setPosition(x, y).setAngle((dx / d) * 9);
    this.ball.setPosition(x, y);
  }
  turn(da, share) { this.angle += da; this.share = share; this.wind(); }
  /** The noodles round the fork. */
  wind() {
    const g = this.ball.clear(), w = 36 + 60 * this.share, h = 40 + 128 * this.share;
    g.fillStyle(0x5a1f12, 0.35).fillEllipse(4, 4, w * 2 + 26, h * 0.5 + 16).fillStyle(0x7a3b22, 1).fillEllipse(0, -h * 0.45, w * 2 + 16, h + 18).fillStyle(0xf0b248, 1).fillEllipse(0, -h * 0.45, w * 2, h + 2);
    for (let i = 0; i < 6; i++) { const y = -h * 0.92 + (i / 5) * h * 0.94, r = w * Math.sqrt(Math.max(0.05, 1 - ((y + h * 0.45) / (h * 0.56)) ** 2)), k = Math.sin(this.angle * 2 + i) * 5; g.lineStyle(9, TWIST[i % 3], 1).strokePoints(Array.from({ length: 9 }, (_, n) => ({ x: r * (n / 4 - 1), y: y + Math.sin((n / 8) * Math.PI) * 11 + k }))); }
    for (let i = 0; i < 4; i++) { const a = this.angle + i * 1.6; if (Math.sin(a) > -0.2) g.fillStyle(0xd9452f, 0.95).fillEllipse(Math.cos(a) * w * 0.7, -h * 0.45 + Math.sin(i * 2.1) * h * 0.25, 22, 14); }
  }
  splash() { this.set.splash(0xd9452f, 16, { x: 0, y: 0 }); this.pet.emote('!'); }
  /** Up to her with it. */
  ready() {
    const n = this.pet.nose(), at = this.spot(n);
    this.pet.watch(null);
    this.run([this.fork, this.ball], 330, { x: at.x, y: at.y + 70, scale: 0.62 }, { ease: 'Quad.easeOut' });
  }
}
