// The thumb area under a lesson's window: one to three big buttons in the look of the minigames, with a sign (a picture or an emoji) and a word. A finger on one is `down` until it lets go; the lesson decides what that means.
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';

const GAP = 18, SIDE = 24, LOW = 24, MOST = 250;     // between two, at the edges, under them, and no higher than this (px)
const DEPTH = 21, ROSE = 0xf78ab9;

export class Pads {
  /** list = [{ id, sign, word, colour }] from left to right. */
  constructor(mg, list) {
    const sc = this.sc = mg.scene, W = sc.scale.width, top = mg.window.y + mg.window.h + 64, h = Math.min(MOST, sc.scale.height - top - LOW), w = (W - SIDE * 2 - GAP * (list.length - 1)) / list.length;
    this.list = list.map((d, i) => {
      const x = SIDE + i * (w + GAP) + w / 2, y = top + h / 2, g = sc.add.graphics({ x, y }).setDepth(DEPTH);
      const size = Math.min(84, h * 0.38), sign = (d.sign.includes('/') ? sc.add.image(x, y, d.sign) : popText(sc, x, y, d.sign, size, '#ffffff')).setDepth(DEPTH + 0.1);
      if (d.sign.includes('/')) sign.setScale(size / sign.height);
      const word = d.word ? popText(sc, x, y + h * 0.24, d.word, list.length > 2 ? 34 : 32, '#ffffff').setDepth(DEPTH + 0.1) : null;
      if (word && word.width > w - 24) word.setScale((w - 24) / word.width);
      const pad = { ...d, x, y, w, h, g, sign, word };
      this.draw(pad, false);
      return pad;
    });
  }

  draw(p, on, colour = p.colour ?? ROSE) {
    const { g, w, h } = p, r = 44, sink = on ? 8 : 0;
    g.clear().fillStyle(LOOK.edge, 1).fillRoundedRect(-w / 2 - 5, -h / 2 - 5, w + 10, h + 14, r + 4)
      .fillStyle(colour, 1).fillRoundedRect(-w / 2, -h / 2 + sink, w, h - sink, r)
      .fillStyle(0xffffff, on ? 0.1 : 0.28).fillRoundedRect(-w / 2 + 14, -h / 2 + 10 + sink, w - 28, h * 0.3, r * 0.7);
    p.sign.y = p.y - (p.word ? h * 0.14 : 0) + sink;
    if (p.word) p.word.y = p.y + h * 0.24 + sink;
  }

  /** The button under a finger. */
  at({ x, y }) { return this.list.find((p) => Math.abs(x - p.x) <= p.w / 2 + GAP / 2 && Math.abs(y - p.y) <= p.h / 2 + 24) || null; }
  of(id) { return this.list.find((p) => p.id === id); }
  /** It shows that it is held, or was the right one (gold) or the wrong one (blue) for a moment. */
  press(id, on = true) { const p = this.of(id); if (p) this.draw(p, on); }
  blink(id, right) {
    const p = this.of(id);
    if (!p) return;
    this.draw(p, true, right ? LOOK.gold : LOOK.blue);
    p.timer?.remove();
    p.timer = this.sc.time.delayedCall(240, () => this.draw(p, false));
  }

  destroy() { for (const p of this.list) { p.timer?.remove(); for (const o of [p.g, p.sign, p.word]) o?.destroy(); } }
}
