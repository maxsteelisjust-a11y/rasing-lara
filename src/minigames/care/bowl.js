// The mixing bowl of the kitchen, seen a little from above: what is in it rises, changes its colour, turns with the spoon, and carries lumps and egg yolks. Drawn over the batter of the picture ui/cook_bowl. Everything is measured from the middle of the bowl.
const IN = { y: -0.255, rx: 0.44, ry: 0.19 };                                          // its opening (shares of the picture)
const LOW = { y: -0.09, rx: 0.27, ry: 0.06 }, FULL = { y: -0.197, rx: 0.4, ry: 0.13 };   // what is in it, nearly empty and full
const WALL = 0xb39ad6, WALL_LOW = 0x9a80c4, LINE = 0xffd45e, YOLK = 0xffb52e;

export const mixed = (a, b, t) => [16, 8, 0].reduce((out, s) => out | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s), 0);
const lerp = (a, b, t) => a + (b - a) * t;

export class Bowl {
  constructor(sc, wide) {
    this.sc = sc; this.w = wide; this.h = (wide * 376) / 480;
    this.box = new Phaser.GameObjects.Container(sc, 0, 0);
    this.box.add([sc.make.image({ key: 'ui/cook_bowl', add: false }).setScale(wide / 480), this.pen = sc.make.graphics({ add: false })]);
    this.set({});
  }
  /** state = { level 0..1, colour, eggs, lumps: [colours or pictures], left: how much of the lumps is still there, line: the level it should be poured to }. */
  set(state) { this.state = { level: 0, colour: 0xfff6e6, eggs: 0, lumps: [], left: 1, line: null, turn: 0, ...state }; this.bits?.forEach((o) => o.destroy()); this.bits = this.state.lumps.filter((l) => typeof l === 'string').map((key) => { const o = this.sc.make.image({ key, add: false }); this.box.add(o); return o; }); this.draw(); }
  copy() { return { ...this.state }; }

  /** The surface at a level: an ellipse. */
  at(level = this.state.level) { const t = Math.min(1.12, Math.max(0, level)), { w, h } = this; return { x: 0, y: lerp(LOW.y, FULL.y, t) * h, rx: lerp(LOW.rx, FULL.rx, t) * w, ry: lerp(LOW.ry, FULL.ry, t) * h }; }
  /** Points round an ellipse, kept inside the opening. */
  round(e, from = 0, to = Math.PI * 2, n = 40) {
    const { w, h } = this, out = [];
    for (let i = 0; i <= n; i++) {
      const a = lerp(from, to, i / n), x = Math.cos(a) * e.rx, y = e.y + Math.sin(a) * e.ry - IN.y * h, d = Math.hypot(x / (IN.rx * w), y / (IN.ry * h)), k = d > 1 ? 1 / d : 1;
      out.push(new Phaser.Math.Vector2(x * k, y * k + IN.y * h));
    }
    return out;
  }

  draw() {
    const { pen: g, w, h, state: s } = this, e = this.at();
    g.clear().fillStyle(WALL, 1).fillEllipse(0, IN.y * h, IN.rx * w * 2, IN.ry * h * 2, 48).fillStyle(WALL_LOW, 1).fillPoints(this.round({ y: IN.y * h + h * 0.07, rx: w * 0.4, ry: h * 0.15 }), true);
    if (s.line !== null) {
      const l = this.at(s.line), pts = this.round(l, Math.PI * 1.02, Math.PI * 1.98, 24);
      for (let i = 0; i < 24; i += 2) g.lineStyle(8, LINE, 1).lineBetween(pts[i].x, pts[i].y, pts[i + 1].x, pts[i + 1].y);
    }
    if (s.level > 0.01) {
      g.fillStyle(mixed(s.colour, 0x7a4a55, 0.28), 1).fillPoints(this.round({ ...e, y: e.y + 4 }), true).fillStyle(s.colour, 1).fillPoints(this.round(e), true);
      for (let i = 0; i < 3; i++) { const k = 0.3 + i * 0.24, a = s.turn + i * 2; g.lineStyle(7, mixed(s.colour, i % 2 ? 0xffffff : 0xb9763a, i % 2 ? 0.55 : 0.2), 0.9).strokePoints(this.round({ y: e.y, rx: e.rx * k, ry: e.ry * k }, a, a + 2.3, 16)); }
    }
    let n = 0, pic = 0;
    const place = (r, i, all) => { const a = (i / all) * Math.PI * 2 + s.turn * 0.8; return [Math.cos(a) * e.rx * r, e.y + Math.sin(a) * e.ry * r]; };
    for (const l of s.lumps) {
      const [x, y] = place(0.42 + (n % 3) * 0.17, n, s.lumps.length), k = s.left > 0 ? Math.max(0, 1 - (1 - s.left) * (1.05 + (n % 3) * 0.3)) : 0;
      if (typeof l === 'string') { const o = this.bits[pic++]; o.setPosition(x, y - 6).setScale(((w * 0.2) / o.width) * Math.max(0.6, k)); } else if (k > 0.05) g.fillStyle(mixed(l, 0x7a4a55, 0.2), 1).fillEllipse(x, y + 3, w * 0.12 * k, h * 0.07 * k).fillStyle(l, 1).fillEllipse(x, y, w * 0.12 * k, h * 0.07 * k);
      n++;
    }
    for (let i = 0; i < s.eggs; i++) {
      const [x, y] = place(0.4, i + 0.4, s.eggs), k = s.left;
      if (k > 0.05) g.fillStyle(0xffffff, 0.75).fillEllipse(x, y, w * 0.23 * k, h * 0.12 * k).fillStyle(0xe8902a, 1).fillEllipse(x, y + 2, w * 0.125 * k, h * 0.09 * k).fillStyle(YOLK, 1).fillEllipse(x, y - 2, w * 0.12 * k, h * 0.085 * k).fillStyle(0xffffff, 0.8).fillEllipse(x - w * 0.025 * k, y - 7 * k, w * 0.03 * k, h * 0.02 * k);
    }
  }
}
