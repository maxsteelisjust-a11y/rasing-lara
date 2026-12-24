// Food (and Lara's tin, pan and pot) that changes while Daddy cooks. Only looks: a mechanic makes one from its step's data and tells it how far the step is (share 0..1); nothing here
// touches timing or rating. Raw = a pale skin that cooks away · Mix = the batter's colour and the lumps in it · Tin = batter rising in the cake tin · Pancake = pan and pancake apart, so it
// can be tossed · Slices = a picture cut along the lines · Topping = the dish below that gets the berries. The step fields: data/minigames.js.
const mixed = (a, b, t) => [16, 8, 0].reduce((out, s) => out | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s), 0);
const lerp = ([a, b], t) => a + (b - a) * Math.min(1, Math.max(0, t));
const RAW = 0xf8e2b8, CRUST = 0xc08a4e, BURNT = 0x7a4420;
let made = 0;

/** Do `fn` when the thing goes, or with the whole game (the scene is used again, so nothing of ours may stay behind). Returns the way to do it now. */
function whenGone(sc, fn) { const go = () => { sc.events.off('shutdown', go); fn(); }; sc.events.once('shutdown', go); return go; }

/** A new picture painted from another one: paint(context, image, width, height). Kept if it has a name. */
function paint(sc, key, name, draw) {
  if (sc.textures.exists(name)) return name;
  const img = sc.textures.get(key).getSourceImage(), t = sc.textures.createCanvas(name, img.width, img.height);
  draw(t.getContext(), img, img.width, img.height);
  t.refresh();
  return name;
}

export class Raw {
  /** steps = [how raw at the start, at the end]; 1 = plain dough. */
  constructor(sc, img, steps) {
    Object.assign(this, { sc, img, steps });
    this.skin = sc.add.image(img.x, img.y, img.texture.key).setTintFill(RAW).setDepth(img.depth + 0.1);
    this.edge = sc.add.image(img.x, img.y, img.texture.key).setTintFill(CRUST).setDepth(img.depth - 0.1);      // so pale dough still stands out from the table
    this.follow = () => { for (const [o, k] of [[this.skin, 1], [this.edge, 1.035]]) o.setPosition(img.x, img.y).setScale(img.scaleX * k, img.scaleY * k).setAngle(img.angle).setOrigin(img.originX, img.originY); };
    sc.events.on('postupdate', this.follow);
    this.stop = whenGone(sc, () => sc.events.off('postupdate', this.follow));
    this.follow();
    this.set(0);
  }
  /** burn 0..1 = held too long: it darkens until Daddy lets go. */
  set(share, burn = 0) { const a = lerp(this.steps, share) * (1 - burn); this.skin.setAlpha(a); this.edge.setAlpha(Math.min(1, a * 1.6)); this.img.setTint(mixed(0xffffff, 0xb98254, burn)); }
  destroy() { this.stop(); this.skin.destroy(); this.edge.destroy(); }
}

export class Mix {
  /** at = the batter's ellipse { x, y, rx, ry }. mix = { from, to: colours, lumps: [colours or pictures], stay: true = the pieces stay whole }. */
  constructor(sc, at, pool, mix) {
    Object.assign(this, { at, mix, turned: 0, share: 0 });
    this.skin = sc.add.circle(0, 0, at.rx * 1.03, mix.from);
    pool.addAt(this.skin, 0);
    this.lumps = (mix.lumps || []).map((l, i, all) => {
      const o = typeof l === 'number' ? sc.add.ellipse(0, 0, at.rx * 0.3, at.ry * 0.5, l) : sc.add.image(0, 0, l);
      if (typeof l !== 'number') o.setScale((at.rx * 0.42) / o.width);
      return Object.assign(o.setDepth(6.5), { a: (i / all.length) * Math.PI * 2, r: 0.42 + (i % 3) * 0.17, s: o.scaleX });
    });
    this.turn(0, 0);
  }
  get colour() { return mixed(this.mix.from, this.mix.to, this.share); }
  turn(da, share) {
    this.turned += da; this.share = Math.min(1, share);
    this.skin.setFillStyle(this.colour);
    this.lumps.forEach((o, i) => {
      const a = o.a + this.turned * 0.8, left = this.mix.stay ? 1 - this.share * 0.35 : Math.max(0, 1 - this.share * (1.1 + (i % 3) * 0.35));
      o.setPosition(this.at.x + Math.cos(a) * this.at.rx * o.r, this.at.y + Math.sin(a) * this.at.ry * o.r).setScale(o.s * left).setVisible(left > 0.03);
    });
  }
  destroy() { this.skin.destroy(); for (const o of this.lumps) o.destroy(); }
}

const RIM = { y: 0.185, rx: 0.43, ry: 0.145 };       // the tin's open top (shares of its picture)
export class Tin {
  /** tin = { fill: [from, to] (0 empty .. 1 up to the rim), puff: [from, to] (how high it has risen), colour: [from, to] }. */
  constructor(sc, img, tin) {
    Object.assign(this, { img, tin });
    this.g = sc.add.graphics().setDepth(img.depth + 0.1);
    const front = paint(sc, img.texture.key, 'mg-tin-front', (c, pic, w, h) => {
      c.drawImage(pic, 0, 0); c.globalCompositeOperation = 'destination-out';
      c.beginPath(); c.ellipse(w / 2, h * RIM.y, w * RIM.rx, h * RIM.ry, 0, 0, Math.PI * 2); c.fill(); c.fillRect(0, 0, w, h * RIM.y * 0.98);
    });
    this.front = sc.add.image(img.x, img.y, front).setScale(img.scale).setDepth(img.depth + 0.2);
    this.set(0);
  }
  set(share, burn = 0) {
    const { img, tin } = this, w = img.width * img.scale, h = img.height * img.scale, top = img.y - h / 2, level = lerp(tin.fill || [1, 1], share), puff = lerp(tin.puff || [0, 0], share);
    const y = top + h * (RIM.y + 0.3 * (1 - level)), rx = w * RIM.rx * 0.985, ry = h * RIM.ry * 0.95, c = mixed(mixed(tin.colour[0], tin.colour[1], share), BURNT, burn), g = this.g.clear();
    this.front.setPosition(img.x, img.y).setScale(img.scale);
    if (level <= 0.02) return;
    g.fillStyle(mixed(c, BURNT, 0.45), 1).fillEllipse(img.x, y - puff * h * 0.09, rx * 2, (ry + puff * h * 0.17) * 2).fillStyle(c, 1).fillEllipse(img.x, y - puff * h * 0.09 + 2, rx * 2 - 8, (ry + puff * h * 0.17) * 2 - 8)
      .fillStyle(0xffffff, 0.28).fillEllipse(img.x - rx * 0.3, y - puff * h * 0.2 - ry * 0.35, rx * 0.8, ry * 0.4);
  }
  destroy() { this.g.destroy(); this.front.destroy(); }
}

const CAKE = { x: 81, y: 43, rx: 58, ry: 39, tilt: -0.3, w: 200, h: 177, lies: [74, 104] };      // the pancake in ui/cook_flip (its own pixels) and where it lies in the pan
export class Pancake {
  /** Stands in for the picture `img` (ui/cook_flip): the pan, and in it a pale pancake that turns golden with every toss. */
  constructor(sc, img) {
    Object.assign(this, { sc, img });
    const k = img.width / CAKE.w, shape = (c, grow = 0) => { c.beginPath(); c.ellipse(CAKE.x * k, CAKE.y * k, (CAKE.rx + grow) * k, (CAKE.ry + grow) * k, CAKE.tilt, 0, Math.PI * 2); };
    const cake = paint(sc, img.texture.key, 'mg-pancake', (c, pic) => { shape(c); c.clip(); c.drawImage(pic, 0, 0); });
    const pan = paint(sc, img.texture.key, 'mg-pan', (c, pic) => { c.drawImage(pic, 0, 0); c.clearRect(0, 0, 137 * k, 84 * k); c.clearRect(136 * k, 0, 64 * k, 62 * k); });
    this.k = k * img.scale;
    this.pan = sc.add.image(img.x, img.y, pan).setScale(img.scale).setDepth(5);
    this.cake = sc.add.image(0, 0, cake).setScale(img.scale).setDepth(5.5).setOrigin(CAKE.x / CAKE.w, CAKE.y / CAKE.h);
    this.raw = new Raw(sc, this.cake, [0.62, 0]);
    img.setVisible(false);
    this.lie();
  }
  get home() { return { x: this.img.x + (CAKE.lies[0] - CAKE.w / 2) * this.k, y: this.img.y + (CAKE.lies[1] - CAKE.h / 2) * this.k }; }
  lie() { this.cake.setPosition(this.home.x, this.home.y).setAngle(17).setScale(this.img.scale * 0.92, this.img.scale * 0.42); }
  /** A good tap: up it goes, over it turns, and it lands a bit more golden. */
  toss(share, ms = 460) {
    const o = { t: 0 }, { x, y } = this.home, s = this.img.scale;
    this.flight?.remove();
    this.sc.tweens.add({ targets: this.pan, y: this.img.y + 12, duration: 90, yoyo: true });
    this.flight = this.sc.tweens.add({ targets: o, t: 1, duration: ms, onUpdate: () => {
      const up = Math.sin(o.t * Math.PI);
      this.cake.setPosition(x, y - up * 150 * this.k).setAngle(17 + o.t * 360).setScale(s * 0.92, s * (0.42 + up * 0.55));
      if (o.t > 0.5) this.raw.set(share);
    }, onComplete: () => { this.raw.set(share); this.lie(); } });
  }
  miss() { this.sc.tweens.add({ targets: [this.pan, this.cake], x: '+=9', duration: 60, yoyo: true, repeat: 2 }); }
  destroy() { this.flight?.remove(); this.raw.destroy(); this.sc.tweens.killTweensOf([this.pan, this.cake]); this.pan.destroy(); this.cake.destroy(); }
}

export class Slices {
  /** Cut the picture `img` along lines (screen points, top to bottom, left to right). cut(k) = the slice left of line k comes off. */
  constructor(sc, img, lines) {
    Object.assign(this, { sc, img, names: [] });
    const w = img.width, h = img.height, k = img.scale, x0 = img.x - (w * k) / 2, y0 = img.y - (h * k) / 2;
    const at = (line, y) => { const [a, b] = [line[0], line[line.length - 1]], ay = (a.y - y0) / k, by = (b.y - y0) / k, ax = (a.x - x0) / k, bx = (b.x - x0) / k; return ax + ((bx - ax) * (y - ay)) / (by - ay || 1); };
    this.pieces = [...lines, null].map((line, i) => {
      const left = lines[i - 1], name = `mg-slice-${++made}`;
      this.names.push(name);
      paint(sc, img.texture.key, name, (c, pic) => {
        c.beginPath();
        c.moveTo(left ? at(left, 0) : 0, 0); c.lineTo(line ? at(line, 0) : w, 0); c.lineTo(line ? at(line, h) : w, h); c.lineTo(left ? at(left, h) : 0, h); c.closePath();
        c.clip(); c.drawImage(pic, 0, 0);
      });
      return sc.add.image(img.x, img.y, name).setScale(k).setDepth(img.depth);
    });
    img.setVisible(false);
    this.stop = whenGone(sc, () => { for (const n of this.names) sc.textures.remove(n); });
  }
  cut(k) {
    this.pieces.slice(0, k + 1).forEach((p, i) => this.sc.tweens.add({ targets: p, x: p.x - 13, angle: i === k ? -4 : p.angle, y: i === k ? p.y + 7 : p.y, duration: 190, ease: 'Back.easeOut' }));
  }
  destroy() { for (const p of this.pieces) { this.sc.tweens.killTweensOf(p); p.destroy(); } this.stop(); }
}

export class Topping {
  /** onto = { img, at: [x, y], size, done: the finished dish, raw: [from, to], lies: [x, y, rx, ry] = where things land on it (shares of the picture) }. */
  constructor(sc, mg, onto) {
    Object.assign(this, { sc, onto, bits: [] });
    const p = mg.at(...onto.at);
    this.dish = sc.add.image(p.x, p.y, onto.img).setDepth(4);
    this.fit();
    if (onto.raw) this.raw = new Raw(sc, this.dish, onto.raw);
  }
  fit() { this.dish.setScale((this.onto.size * this.sc.area.s) / Math.max(this.dish.width, this.dish.height)); }
  /** A copy of `thing` drops onto the dish. */
  drop(thing, n, count) {
    const { sc, dish, onto } = this, [u, v, ru, rv] = onto.lies, w = dish.displayWidth, h = dish.displayHeight, a = n * 2.4;
    const bit = sc.add.image(thing.x, thing.y, thing.texture.key).setScale(thing.scale).setDepth(4.5), k = (w * 0.24) / Math.max(bit.width, bit.height);
    this.bits.push(bit);
    const x = dish.x + (u - 0.5 + Math.cos(a) * ru * 0.7) * w, y = dish.y + (v - 0.5 + Math.sin(a) * rv * 0.7) * h;
    sc.tweens.add({ targets: bit, x, scale: k, angle: 200, duration: 330, ease: 'Sine.easeIn' });
    sc.tweens.add({ targets: bit, y, duration: 330, ease: 'Back.easeIn', onComplete: () => { sc.tweens.add({ targets: dish, scaleY: dish.scaleX * 0.93, duration: 70, yoyo: true }); this.raw?.set(n / count); if (n >= count) this.finish(); } });
  }
  finish() {
    if (!this.onto.done) return;
    for (const b of this.bits) b.setVisible(false);
    this.dish.setTexture(this.onto.done); this.fit();
    this.sc.tweens.add({ targets: this.dish, scale: this.dish.scale * 1.14, duration: 130, yoyo: true });
  }
  destroy() { this.raw?.destroy(); for (const o of [this.dish, ...this.bits]) { this.sc.tweens.killTweensOf(o); o.destroy(); } }
}
