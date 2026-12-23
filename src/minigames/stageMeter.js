// A big number on the minigame stage that hits push up and misses pull down (Vox's RATINGS, data/playGames.js `stage.meter`): { label, at: [x, y] of its middle, shares of the
// area }. It is only a show: the stars come from the hits, like in every other game.
import { popText, text } from './feedback.js';

const STEP = { perfect: 1250000, great: 900000, good: 600000, almost: -400000 };
const UP = '#ffd23f', DOWN = '#8ed0ff', REST = '#ffffff';

export class StageMeter {
  constructor(scene, { label, at }) {
    const a = scene.area, x = a.x + (at[0] - 0.5) * a.s, y = a.y + (at[1] - 0.5) * a.s;
    Object.assign(this, { scene, value: 0, shown: 0 });
    scene.add.graphics().setDepth(3).fillStyle(0x2b1640, 0.88).lineStyle(4, 0xffc928, 1).fillRoundedRect(x - 124, y - 44, 248, 88, 18).strokeRoundedRect(x - 124, y - 44, 248, 88, 18);
    text(scene, x, y - 25, label, 21, { color: '#ffe9b8', strokeThickness: 0 }).setDepth(4);
    this.t = popText(scene, x, y + 14, '0', 40, REST).setDepth(4);
  }

  hit(tier) {
    const sc = this.scene, up = tier !== 'almost';
    this.value = Math.max(0, this.value + STEP[tier]);
    this.run?.remove();
    this.t.setColor(up ? UP : DOWN);
    const from = this.shown, o = { p: 0 };
    this.run = sc.tweens.add({ targets: o, p: 1, duration: 520, ease: 'Quad.easeOut', onUpdate: () => { this.shown = Math.round(from + (this.value - from) * o.p); this.t.setText(this.shown.toLocaleString('en-US')); }, onComplete: () => this.t.setColor(REST) });
    sc.tweens.killTweensOf(this.t);
    this.t.setScale(1);
    sc.tweens.add({ targets: this.t, scale: up ? 1.22 : 0.86, duration: 130, yoyo: true });
  }
}
