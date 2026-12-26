// A speech bubble in a lesson's window that says an order with a picture and a word, or a row of little places to fill in from memory. Daddy's is white with his hand beside it, the goose's is yellow.
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';

export const SAYS = { sit: { img: 'lara/idle', word: 'Sit!' }, paw: { img: 'lara/paw', word: 'Paw!' }, wait: { img: 'lara/look', word: 'Wait…\nhold!' } };

export class Bubble {
  /** at = its middle; w, h; tail = where it points (from its middle). */
  constructor(world, { x, y, w, h, tail, colour = 0xffffff, z = 40 }) {
    Object.assign(this, { world, w, h });
    const sc = world.sc, box = this.box = world.add(sc.make.container({ x, y, add: false }), z), g = sc.make.graphics({ add: false }), [tx, ty] = tail, n = Math.hypot(tx, ty), [px, py] = [(-ty / n) * 26, (tx / n) * 26];
    const root = [Math.max(-w / 2 + 50, Math.min(w / 2 - 50, tx * 0.55)), Math.max(-h / 2 + 24, Math.min(h / 2 - 24, ty * 0.55))];
    for (const [grow, c] of [[6, LOOK.edge], [0, colour]]) {
      g.fillStyle(c, 1).fillRoundedRect(-w / 2 - grow, -h / 2 - grow, w + grow * 2, h + grow * 2, 40 + grow);
      g.fillTriangle(root[0] - px * (1 + grow / 16), root[1] - py * (1 + grow / 16), root[0] + px * (1 + grow / 16), root[1] + py * (1 + grow / 16), tx * (1 + grow / 120), ty * (1 + grow / 120));
    }
    this.bar = sc.make.graphics({ add: false });
    box.add([g, this.bar]);
    box.setVisible(false);
    this.parts = [];
  }

  clear() { for (const o of this.parts) o.destroy(); this.parts = []; this.bar.clear(); }
  hide() { this.clear(); this.box.setVisible(false); }
  pop() {
    this.box.setVisible(true);
    this.world.sc.tweens.killTweensOf(this.box);
    this.world.sc.tweens.add({ targets: this.box.setScale(0.8), scale: 1, duration: 130, ease: 'Back.easeOut' });
  }

  /** One order, big; n of m = which one of a row it is. */
  order(id, n = 0, m = 1) {
    const { sc } = this.world, d = SAYS[id];
    this.clear();
    const im = sc.make.image({ key: d.img, add: false }), t = popText(sc, 0, 0, d.word, 62, '#ff8fbd').setLineSpacing(-14);
    im.setScale((this.h * 0.78) / im.height).setPosition(-this.w * 0.26, 0);
    t.setScale(Math.min(1, (this.w * 0.56) / t.width, (this.h * (m > 1 ? 0.62 : 0.84)) / t.height)).setPosition(this.w * 0.16, m > 1 ? -14 : 0);
    this.parts.push(im, t);
    if (m > 1) for (let i = 0; i < m; i++) this.parts.push(sc.make.graphics({ add: false }).fillStyle(i === n ? LOOK.pink : 0xe3d2ee, 1).fillCircle(this.w * 0.16 + (i - (m - 1) / 2) * 30, this.h * 0.34, i === n ? 10 : 7));
    this.box.add(this.parts);
    this.pop();
  }

  /** The row from memory: done ones with their picture (right or not), the next one glows. */
  slots(orders, done) {
    const { sc } = this.world, n = orders.length, step = Math.min(112, (this.w - 30) / n), r = step * 0.42;
    this.clear();
    orders.forEach((id, i) => {
      const x = (i - (n - 1) / 2) * step, g = sc.make.graphics({ add: false }), d = done[i];
      g.fillStyle(d ? (d.right ? 0xfff3c2 : 0xd6eaff) : 0xf5ecfb, 1).fillCircle(x, 0, r).lineStyle(i === done.length ? 8 : 5, d ? (d.right ? LOOK.gold : LOOK.blue) : i === done.length ? LOOK.pink : 0xd9b8e8, 1).strokeCircle(x, 0, r);
      this.parts.push(g);
      if (d) { const im = sc.make.image({ key: SAYS[id].img, x, y: 0, add: false }); this.parts.push(im.setScale((r * 1.5) / im.height)); } else this.parts.push(popText(sc, x, 0, '?', 40, i === done.length ? '#ff8fbd' : '#d9c4ea'));
    });
    this.box.add(this.parts);
    this.box.setVisible(true);
  }

  /** Once up and down: "well?" */
  nudge() { this.world.sc.tweens.add({ targets: this.box, scale: 1.14, duration: 150, yoyo: true, ease: 'Quad.easeOut' }); }

  /** The time that is left, as a bar along its lower edge (1 … 0); null = no clock. */
  time(share) {
    const w = this.w - 80, y = this.h / 2 - 22;
    this.bar.clear();
    if (share === null) return;
    this.bar.fillStyle(0xeadcf2, 1).fillRoundedRect(-w / 2, y, w, 10, 5);
    if (share > 0.03) this.bar.fillStyle(share > 0.35 ? LOOK.pink : LOOK.orange, 1).fillRoundedRect(-w / 2, y, w * share, 10, 5);
  }
}
