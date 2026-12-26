// Somebody or something that comes along while Daddy cooks, bathes or brushes (data/surprises.js): Odin begs in the corner, a visiting friend puts in a word, an egg rolls away, the rubber duck
// floats by. They stay at the edge of the window, behind the rings, lines and gauges, and are never needed: only the egg and the duck can be tapped, and both go on by themselves.
import { bus } from '../core/bus.js';
import { SURPRISES } from '../data/surprises.js';
import { VISITORS } from '../data/visitors.js';
import { castNow } from '../systems/atHome.js';
import { odin } from '../systems/odin.js';
import { readMs } from '../systems/talks.js';
import { text } from './feedback.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const guests = () => castNow().map((c) => c.who).filter((who) => VISITORS[who].lines.hungry?.length);
const face = (who) => `${VISITORS[who].head}_happy`;
const CAN = { odin: () => odin.on && !odin.ill() && !odin.sleeps, friend: () => guests().length > 0 };
const SIZE = { odin: 0.3, friend: 0.17, egg: 0.13, duck: 0.17 };       // share of the area
const ROLL_MS = 3800, FLOAT_MS = 6500, BUBBLE = 0.56, REACH = 60;

/** Can this one come at all just now? */
export const mayCome = (kind) => !CAN[kind] || CAN[kind]();
/** Their pictures. */
export const passerImages = (kind) => { const s = SURPRISES[kind]; return !mayCome(kind) ? [] : kind === 'friend' ? guests().map(face) : [s.img, s.glad].filter(Boolean); };
export const PASSERS = Object.keys(SIZE);

export class Passer {
  /** surprise = the StageSurprise it belongs to (its words). */
  constructor(surprise, kind) {
    const sc = surprise.scene, a = sc.area;
    Object.assign(this, { surprise, sc, kind, s: SURPRISES[kind], floor: a.y + (a.h || a.s) / 2, right: a.x + a.s / 2, left: a.x - a.s / 2, parts: [], t: 0 });
    const who = kind === 'friend' && pick(guests()), o = this.img = sc.add.image(this.right + a.s * 0.2, this.floor, who ? face(who) : this.s.img).setDepth(kind === 'odin' ? 2.5 : 8);
    this.k = (SIZE[kind] * a.s) / Math.max(o.width, o.height);
    o.setScale(this.k);
    this[kind](who);
  }

  /** He sits down in the corner across from Lara and looks at the food until the step is done. */
  odin() {
    const { sc, img } = this;
    img.setOrigin(0.5, 1).setY(this.floor + 8);
    sc.tweens.add({ targets: img, x: this.right - img.displayWidth * 0.55, duration: 460, ease: 'Sine.easeOut', onComplete: () => {
      this.surprise.word(img.x, img.y - img.displayHeight - 14);
      sc.tweens.add({ targets: img, scaleY: this.k * 1.04, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    } });
  }

  /** A head at the window's top corner and one line. */
  friend(who) {
    const { sc, img } = this, a = sc.area, line = pick(VISITORS[who].lines.hungry), w = a.s * BUBBLE, y = a.y - (a.h || a.s) / 2 + img.displayHeight * 0.5, x = this.right - img.displayWidth * 0.55;
    img.setY(y);
    const t = text(sc, 0, 0, line, 24, { fontFamily: '"Trebuchet MS", sans-serif', strokeThickness: 0, wordWrap: { width: w - 30 } }), h = t.height + 24, bx = x - img.displayWidth * 0.6 - w / 2;
    const bg = sc.add.graphics().fillStyle(Phaser.Display.Color.HexStringToColor(VISITORS[who].bubble).color, 0.97).lineStyle(4, 0xe8b8d2, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 24).strokeRoundedRect(-w / 2, -h / 2, w, h, 24)
      .fillTriangle(w / 2 - 3, -10, w / 2 - 3, 12, w / 2 + 14, 2);
    const bubble = sc.add.container(bx, y, [bg, t]).setDepth(8).setScale(0.5).setVisible(false);
    this.parts.push(bubble);
    sc.tweens.add({ targets: img, x, duration: 380, ease: 'Back.easeOut', onComplete: () => { bubble.setVisible(true); sc.tweens.add({ targets: bubble, scale: 1, duration: 180, ease: 'Back.easeOut' }); } });
    this.leaves = sc.time.delayedCall(readMs(line, 2300) + 400, () => this.go());
  }

  /** It rolls along the counter towards Lara, who stops it with her nose. */
  egg() {
    const { sc, img } = this, shelf = sc.set?.shelf, stop = shelf ? sc.her.nose().x + 92 : this.left + sc.her.img.displayWidth * 1.02;
    img.setY(shelf ?? this.floor - img.displayHeight * 0.45);
    sc.tweens.add({ targets: img, x: stop, angle: -900, duration: ROLL_MS, ease: 'Sine.easeInOut', onComplete: () => { this.surprise.word(img.x, img.y - 60, ['*boop*']); sc.her.emote('!'); this.go(); } });
  }

  duck() {
    const { sc, img } = this, y = (sc.set?.waterline ?? this.floor) - img.displayHeight * 0.42;
    img.setY(y);
    sc.tweens.add({ targets: img, x: this.left - img.displayWidth, duration: FLOAT_MS, onComplete: () => this.destroy() });
    sc.tweens.add({ targets: img, y: y - 12, angle: { from: -7, to: 7 }, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** A tap on the egg or the duck. True = it was for them. */
  down(p) {
    const { img, kind, sc } = this;
    if (!img || this.done || !['egg', 'duck'].includes(kind) || Math.hypot(p.x - img.x, p.y - img.y) > REACH) return false;
    this.done = true;
    bus.emit('minigame:sound', 'pop');
    sc.fb.mark('good', img);
    this.surprise.word(img.x, img.y - 60);
    sc.tweens.killTweensOf(img);
    if (kind === 'egg') sc.tweens.add({ targets: img, y: img.y - 120, scale: 0, angle: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => this.destroy() });
    else sc.tweens.chain({ targets: img, tweens: [{ scaleY: this.k * 0.7, duration: 90, yoyo: true, repeat: 1 }, { x: this.right + img.displayWidth, angle: 0, duration: 900, ease: 'Sine.easeIn', onComplete: () => this.destroy() }] });
    return true;
  }

  /** The step is over. */
  end() {
    if (this.kind !== 'odin' || !this.img) return this.go();
    this.sc.tweens.killTweensOf(this.img);
    this.img.setTexture(this.s.glad).setScale(this.k);
    this.sc.tweens.add({ targets: this.img, y: this.img.y - 16, duration: 130, yoyo: true, repeat: 1, onComplete: () => this.go() });
  }

  go() {
    if (this.leaving || !this.img) return;
    this.leaving = true;
    this.leaves?.remove();
    this.sc.tweens.killTweensOf(this.img);
    this.sc.tweens.add({ targets: this.kind === 'friend' ? [this.img, ...this.parts] : this.img, alpha: 0, duration: 260, onComplete: () => this.destroy() });
  }

  destroy() {
    this.leaves?.remove();
    for (const o of [this.img, ...this.parts]) if (o?.active) { this.sc.tweens.killTweensOf(o); o.destroy(); }
    this.img = null;
  }
}
