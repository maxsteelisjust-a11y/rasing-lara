// The line that says what to do just now, in every care game: one short line on a strip close to the thing, as long as it is to be done. When the moment has come it is gold and bigger ("Let go!"); a slip says for a moment
// why ("Too early"), then the line is back. Where something is done several times, small signs beside it show what is left (count).
import { LOOK } from '../look.js';

const SIZE = 40, HIGH = 66, PLUM = '#6d2c5a', SLIP_MS = 1100, STRIP = { line: [0xfff8fb, 0xe3b9e6], now: [0xffe58a, 0xf0a020], slip: [0xd9ecff, 0x6bb2ee] };
const g0 = (g, c, a = 1) => g.fillStyle(c, a);
// What is counted, small, round its middle.
const SIGNS = {
  egg: (g) => { g0(g, LOOK.edge).fillEllipse(0, 0, 29, 37); g0(g, 0xffe9cf).fillEllipse(0, 0, 23, 31); g0(g, 0xffffff).fillEllipse(-4, -6, 7, 10); },
  pot: (g) => { g0(g, LOOK.edge).fillRoundedRect(-21, -8, 42, 26, 9).fillRoundedRect(-26, -4, 52, 10, 5).fillEllipse(0, -8, 38, 16).fillCircle(0, -17, 5); g0(g, 0xb58be0).fillRoundedRect(-17, -5, 34, 19, 7); g0(g, 0xe0ccf8).fillEllipse(0, -8, 32, 10); },
  pancake: (g) => { g0(g, LOOK.edge).fillEllipse(0, 2, 44, 27); g0(g, 0xd98a35).fillEllipse(0, 4, 38, 20); g0(g, 0xf7c873).fillEllipse(0, 0, 38, 18); },
  dot: (g) => { g0(g, LOOK.edge).fillCircle(0, 0, 10); g0(g, LOOK.pink).fillCircle(0, 0, 6.5); },
};
const WIDE = { egg: 36, pot: 58, pancake: 50, dot: 23 };

export class Sign {
  /** y = its middle in the window; layer = what lies in front of it. */
  constructor(room, y, layer = 28) {
    const { sc } = room;
    Object.assign(this, { sc, room, words: '', now: false, left: 0, signs: [] });
    this.box = room.add(new Phaser.GameObjects.Container(sc, room.W / 2, y), layer).setVisible(false);
    this.strip = sc.make.graphics({ add: false });
    this.text = sc.make.text({ text: '', style: { fontFamily: '"Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", system-ui, sans-serif', fontSize: `${SIZE}px`, fontStyle: 'bold', color: PLUM }, add: false }).setOrigin(0.5);
    this.box.add([this.strip, this.text]);
  }

  /** now = the moment has come. */
  say(words, now = false) {
    if (words === this.words && now === this.now) return;
    Object.assign(this, { words, now });
    if (now) this.left = 0;
    if (!this.left) this.show(now);
  }
  /** Why it was not quite right. */
  slip(words) {
    this.left = SLIP_MS;
    this.draw(words, 'slip');
    this.sc.tweens.add({ targets: this.box, x: { from: this.room.W / 2 - 9, to: this.room.W / 2 + 9 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => this.box.setX(this.room.W / 2) });
  }
  /** `all` things to do, `done` of them behind him. */
  count(kind = null, all = 0, done = 0) {
    for (const o of this.signs) o.destroy();
    this.signs = !kind || all < 2 ? [] : Array.from({ length: all }, (_, i) => {
      const g = this.sc.make.graphics({ add: false });
      SIGNS[kind](g);
      g.setAlpha(i < done ? 0.28 : 1);
      this.box.add(g);
      return g;
    });
    this.kind = kind;
    this.draw(this.text.text, this.look || 'line');
  }

  show(pop) {
    this.draw(this.words, this.now ? 'now' : 'line');
    this.sc.tweens.killTweensOf(this.box);
    this.box.setX(this.room.W / 2);
    this.sc.tweens.add({ targets: this.box, scale: { from: 0.86, to: 1 }, duration: 150, ease: 'Back.easeOut' });
    if (pop) this.sc.tweens.add({ targets: this.box, scale: 1.09, delay: 150, duration: 170, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  draw(words, look) {
    this.look = look;
    const { text: t, strip: g, signs, room } = this, step = WIDE[this.kind] || 0, more = signs.length ? signs.length * step + 14 : 0, most = room.W - 70 - more, big = look === 'now' ? 1.22 : 1;
    t.setText(words).setScale(1);
    const k = Math.min(big, most / t.width), w = t.width * k + more, h = HIGH * (big > 1 ? 1.16 : 1), [fill, edge] = STRIP[look];
    t.setScale(k).setX(-w / 2 + (t.width * k) / 2);
    signs.forEach((o, i) => o.setPosition(w / 2 - (signs.length - i - 0.5) * step, 0));
    g.clear().fillStyle(0x4b2b63, 0.16).fillRoundedRect(-w / 2 - 24, -h / 2 + 5, w + 48, h, h / 2).fillStyle(fill, 1).fillRoundedRect(-w / 2 - 24, -h / 2, w + 48, h, h / 2).lineStyle(5, edge, 1).strokeRoundedRect(-w / 2 - 24, -h / 2, w + 48, h, h / 2);
    this.box.setVisible(!!words);
  }

  /** The move is done; what went wrong at the very end is still said. */
  end() { this.words = ''; this.now = false; this.kind = null; if (this.left) for (const o of this.signs.splice(0)) o.destroy(); else this.hide(); }
  hide() { this.words = ''; this.left = 0; this.now = false; this.kind = null; this.count(); this.box.setVisible(false); }
  update(dt) { if (this.left > 0 && (this.left -= dt) <= 0) { this.left = 0; if (this.words) this.show(this.now); else this.box.setVisible(false); } }
  destroy() { this.sc.tweens.killTweensOf(this.box); }
}
