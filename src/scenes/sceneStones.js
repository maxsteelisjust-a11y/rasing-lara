// Something for the fingers inside a scene, part 2 (steps of data/meetings.js, data/questTwists.js): things lying on the ground and what one can do with them. Stones, eyes to stick on them, a parking space
// to shove them into, mounds to sniff at, a bait that jumps away, creeping past somebody who snores, and a staring game. The other half: scenes/sceneTouch.js. `ms` is the MeetingScenes.
import { FLOOR_DEPTH } from './roomProps.js';
import { tipLine, finger, each, button, pressed, touch, wait } from './sceneTouch.js';

const FLAT = 6, TOP = 21000, EDGE = 0x7a5a86;
const FONT = { fontFamily: 'Trebuchet MS, sans-serif', fontStyle: 'bold', color: '#ffffff', stroke: '#7a3b66' };
const light = (sc) => sc.props.tintColor ?? 0xffffff;

/** A small word that floats up from a spot. */
function word(sc, x, y, text, size = 26) {
  const t = sc.add.text(x, y, text, { ...FONT, fontSize: `${size}px`, strokeThickness: 7 }).setOrigin(0.5).setDepth(TOP);
  sc.tweens.add({ targets: t, y: y - 34, alpha: 0, delay: 260, duration: 520, onComplete: () => t.destroy() });
}
const bounce = (sc, o) => { const { scaleX: x, scaleY: y } = o; sc.tweens.add({ targets: o, scaleX: x * 1.1, scaleY: y * 0.88, duration: 90, yoyo: true, onComplete: () => o.active && o.setScale(x, y) }); };

/** A stone, drawn once (two of them, so they are not twins). */
function stonePicture(sc, n) {
  const key = `gary_${n}`;
  if (sc.textures.exists(key)) return key;
  const g = sc.make.graphics({ x: 0, y: 0, add: false }), [w, h] = n ? [150, 112] : [138, 124];
  g.fillStyle(EDGE, 1).fillEllipse(80, 74, w, h).fillEllipse(n ? 58 : 98, 58, w * 0.62, h * 0.8);
  g.fillStyle(n ? 0xb9adc4 : 0xb3b0c0, 1).fillEllipse(80, 73, w - 10, h - 10).fillEllipse(n ? 58 : 98, 58, w * 0.62 - 10, h * 0.8 - 10);
  g.fillStyle(0xdcd5e6, 1).fillEllipse(n ? 46 : 84, 38, 44, 18).fillStyle(0x9b90aa, 1).fillEllipse(112, 104, 20, 8).fillEllipse(52, 98, 14, 6);
  g.generateTexture(key, 160, 134);
  g.destroy();
  return key;
}

/** Two eyes and a mouth on something (white dots with pupils, a line for a mouth). They follow it about; look = where the pupils are (-1…1), open = how far the lids are up. */
class Face {
  constructor(ms, img, { up = 0.62, apart = 0.36, mouth = true } = {}) {
    Object.assign(this, { img, up, apart, mouth, look: [0, 0], open: 1 });
    const sc = ms.room, g = this.g = sc.add.graphics(), draw = () => this.draw();
    sc.events.on('update', draw);
    g.once('destroy', () => sc.events.off('update', draw));
    this.pop = 0;
    sc.tweens.add({ targets: this, pop: 1, duration: 320, ease: 'Back.easeOut' });
  }
  draw() {
    const { g, img, open, look } = this;
    if (!img.active || !g.active) return;
    const w = img.displayWidth, h = img.displayHeight, r = w * 0.13 * this.pop, y = -h * this.up;
    g.clear().setPosition(img.x, img.y).setAngle(img.angle).setDepth(img.depth + 0.5).setAlpha(img.alpha);
    for (const side of [-1, 1]) {
      const x = side * w * this.apart * 0.5;
      if (open < 0.12) { g.lineStyle(4, EDGE, 1).lineBetween(x - r, y + 2, x + r, y + 2); continue; }
      g.fillStyle(EDGE, 1).fillEllipse(x, y, r * 2 + 5, r * 2 * open + 5).fillStyle(0xffffff, 1).fillEllipse(x, y, r * 2, r * 2 * open);
      const p = r * 0.46 * Math.min(1, open + 0.25);
      g.fillStyle(0x3a2350, 1).fillCircle(x + look[0] * r * 0.45, y + look[1] * r * 0.4 * open, p);
    }
    if (this.mouth) g.lineStyle(4, EDGE, 1).lineBetween(-w * 0.09, y + h * 0.27, w * 0.09, y + h * 0.27);
  }
}

export const stoneSteps = {
  /** A stone on the ground: rock = its name in the scene, kind 0 or 1. */
  async rock(ms, { rock, kind = 0, at: [x, y] }) {
    const sc = ms.room, img = sc.add.image(x, y, stonePicture(sc, kind)).setOrigin(0.5, 0.94).setDepth(FLOOR_DEPTH + y).setTint(light(sc)).setAlpha(0);
    img.setScale((sc.props.laraHeightAt(y) * 0.46) / img.height);
    ms.actors[rock] = img;   // cleared away with the actors
    sc.tweens.add({ targets: img, alpha: 1, duration: 260 });
    bounce(sc, img);
    await wait(300);
  },

  /** Eyes on something. */
  async eyes(ms, { eyes, ...look }) {
    const img = ms.actors[eyes];
    if (!img) return;
    const face = new Face(ms, img, look);
    img.setData('face', face);
    ms.actors[`face:${eyes}`] = face.g;
    touch('good');
    bounce(ms.room, img);
    await wait(420);
  },

  /** Squeezed once between two hands: smoke, and it is a little rounder than before. */
  async squeeze(ms, { squeeze, fx }) {
    const sc = ms.room, a = ms.actors[squeeze];
    if (!a) return;
    const { scaleX: x, scaleY: y } = a;
    if (fx) sc.fx(fx, { x: a.x, y: a.y - a.displayHeight * 0.5 }, 1.2);
    sc.tweens.chain({ targets: a, tweens: [{ scaleX: x * 0.72, scaleY: y * 1.18, duration: 260, ease: 'Quad.easeOut' }, { scaleX: x * 1.12, scaleY: y, duration: 320, ease: 'Back.easeOut' }] });
    await wait(650);
  },

  /** Somebody carries something in front of them (or in their mouth) from now on. dx, dy = where, as a share of their size; null = put down where it is. */
  async bring(ms, { bring, by, dx = 0, dy = 0.4, w }) {
    const sc = ms.room, a = ms.actors[by], o = ms.actors[bring];
    if (!a || !o) return;
    if (w) o.setScale((a.displayWidth * w) / o.width);
    const follow = () => { if (!a.active || !o.active || o.getData('with') !== by) { sc.events.off('update', follow); return; } o.setPosition(a.x + (a.flipX ? -dx : dx) * a.displayWidth, a.y - a.displayHeight * dy).setDepth(a.depth + 0.4).setAlpha(a.alpha); };
    o.setData('with', by);
    sc.events.on('update', follow);
    follow();
    await wait(200);
  },

  /** They take a step to the side, and Lara takes it with them. */
  async stride(ms, { stride, dx }) {
    const sc = ms.room, a = ms.actors[stride], L = sc.lara;
    if (!a) return;
    sc.tweens.add({ targets: a, x: a.x + dx, duration: 420, ease: 'Sine.easeInOut' });
    sc.tweens.add({ targets: a, y: a.y - 9, duration: 210, yoyo: true, ease: 'Sine.easeOut' });
    await ms.walk({ x: L.x + dx, y: L.y });
    await wait(120);
  },

  /** A parking space, drawn on the ground (x, y = the middle of its front edge). */
  async lot(ms, { lot: [x, y], w }) {
    const sc = ms.room, g = sc.add.graphics().setDepth(FLAT).setPosition(x, y).setAlpha(0), h = w * 0.62, b = w * 0.4;
    g.lineStyle(9, 0xffffff, 0.92).beginPath().moveTo(-w / 2, 0).lineTo(-b, -h).lineTo(b, -h).lineTo(w / 2, 0).strokePath();
    g.lineStyle(9, 0xffffff, 0.92).beginPath().moveTo(-w * 0.07, -h * 0.32).lineTo(-w * 0.07, -h * 0.74).lineTo(w * 0.06, -h * 0.74).lineTo(w * 0.06, -h * 0.53).lineTo(-w * 0.07, -h * 0.53).strokePath();   // the P
    ms.actors.lot = g;
    sc.tweens.add({ targets: g, alpha: 0.85, duration: 400 });
    await wait(450);
  },

  /** Two of them, one parking space: a tap on the left one, a tap on the right one, each shoves it a bit, till they meet in the middle. */
  async shove(ms, { shove: [left, right], at: [x], pushes, tip: text }) {
    const sc = ms.room, two = [ms.actors[left], ms.actors[right]], from = two.map((o) => o.x), to = [x - two[0].displayWidth * 0.36, x + two[1].displayWidth * 0.36], done = [0, 0], tip = tipLine(ms, text, 'button');
    for (let n = 0; n < pushes * 2; n++) {
      const i = n % 2, o = two[i], el = button(ms, () => ({ x: o.x, y: o.y - o.displayHeight - 40 }), i ? '👈' : '👉');
      await pressed(el);
      el.remove();
      tip.rest();
      touch();
      done[i]++;
      word(sc, o.x, o.y - o.displayHeight - 16, '*scrape*');
      sc.tweens.add({ targets: o, x: from[i] + ((to[i] - from[i]) * done[i]) / pushes, duration: 260, ease: 'Quad.easeOut' });
      sc.tweens.add({ targets: o, angle: { from: i ? 5 : -5, to: 0 }, duration: 260 });
      await wait(200);
    }
    tip.gone();
    two.forEach((o, i) => sc.tweens.add({ targets: o, angle: i ? 13 : -15, y: o.y - (i ? 0 : 8), duration: 320, ease: 'Bounce.easeOut' }));
    word(sc, x, two[0].y - two[0].displayHeight - 20, 'BONK', 44);
    sc.cameras.main.shake(180, 0.004);
    touch('good');
    await wait(900);
  },

  /** Three mounds, a treasure under one of them (good), and somebody's finger over one (shown). A finger on a mound: she sniffs, and at the good one her tail goes. "Dig here" chooses; an empty hole, and choose again. right / wrong = what is said; right only if it was the first. */
  async mounds(ms, { mounds, good, shown, by, tip: text, dig, right, wrong }, scene) {
    const sc = ms.room, L = sc.lara, h = sc.props.laraHeightAt(mounds[0][1]);
    const heaps = mounds.map(([x, y], i) => {
      const o = ms.actors[`mound${i}`] = sc.add.image(x, y + 6, 'items/soil_mound').setOrigin(0.5, 0.9).setDepth(FLAT + 1).setTint(light(sc)).setAlpha(0);
      o.setScale((h * 0.62) / o.width);
      sc.tweens.add({ targets: o, alpha: 1, duration: 300, delay: i * 120 });
      return o;
    });
    const a = ms.actors[by], hand = ms.actors.hand = sc.add.text(mounds[shown][0], mounds[shown][1] - h * 0.62, '👇', { fontSize: '52px', padding: { x: 4, y: 8 } }).setOrigin(0.5, 1).setDepth(TOP);
    sc.tweens.add({ targets: hand, y: hand.y - 12, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    if (a) a.setFlipX(mounds[shown][0] > a.x);
    await wait(500);
    const tip = tipLine(ms, text, 'button'), open = mounds.map(() => true);
    let first = true, at = null;   // at = the mound her nose is over
    for (;;) {
      hand.setVisible(first && at !== shown);
      const picked = await new Promise((done) => {
        const btns = mounds.map(([x, y], i) => (open[i] ? button(ms, () => ({ x, y: y + h * (i === at ? -0.95 : 0.3) }), i === at ? dig : '👃', i === at ? 'dighere' : '') : null));
        btns.forEach((b, i) => b?.addEventListener('click', () => { btns.forEach((o) => o?.remove()); done(i); }, { once: true }));
      });
      touch();
      tip.rest();
      const [x, y] = mounds[picked];
      if (picked !== at) {
        const side = L.x < x ? -1 : 1;
        await ms.walk({ x: x + side * 46, y: y + 10 });
        L.face(x - L.x);
        ms.plan([{ pose: 'sniff', ms: 1e9 }]);
        sc.fx('sniff_puff', L, 1);
        await wait(700);
        if (picked === good) { sc.fx('affection_heart', L, 0.9); L.hop(14); }
        ms.plan([{ pose: picked === good ? 'happy' : 'tilt', ms: 1e9 }]);
        at = picked;
        continue;
      }
      if (picked === good) break;
      first = false;
      open[picked] = false;
      at = null;
      touch('oops');
      ms.plan([{ pose: 'pounce', ms: 500 }, { pose: 'startled', ms: 1e9 }]);
      sc.fx('landing_poof', { x, y: y - 16 }, 1.1);
      const hole = ms.actors[`hole${picked}`] = sc.add.graphics().setDepth(FLAT + 1).setPosition(x, y - 4);
      hole.fillStyle(0x5a3b2c, 1).fillEllipse(0, 0, h * 0.5, h * 0.17).fillStyle(0x3b2419, 1).fillEllipse(0, 3, h * 0.42, h * 0.12);
      sc.tweens.add({ targets: heaps[picked], alpha: 0, duration: 200 });
      await wait(700);
      tip.el.hidden = true;
      await ms.step({ say: by, ...wrong }, scene);
      tip.el.hidden = false;
    }
    tip.gone();
    touch('good');
    hand.setVisible(false);
    ms.plan([{ pose: 'happy', ms: 1e9 }]);
    if (first) await ms.step({ say: by, ...right }, scene);
    heaps.forEach((o) => sc.tweens.add({ targets: o, alpha: 0, duration: 300 }));
    await wait(200);
  },

  /** Something she runs after, and just before she has it, it is somewhere else (the spots one after another; at the last one she gets there). string = who holds the other end; after = steps once it has got away for the nth time. */
  async bait(ms, { bait, img, icon, w = 0.34, string, tip: text, after = {} }, scene) {
    const sc = ms.room, L = sc.lara, h = sc.props.laraHeightAt(bait[0][1]), [x0, y0] = bait[0];
    const o = ms.actors.bait = img ? sc.add.image(x0, y0, img).setTint(light(sc)) : sc.add.text(x0, y0, icon, { fontSize: '44px', padding: { x: 4, y: 6 } });
    o.setOrigin(0.5, 0.8).setDepth(FLOOR_DEPTH + y0);
    if (img) o.setScale((h * w) / Math.max(o.width, o.height));
    const holder = ms.actors[string], line = holder && (ms.actors.line = sc.add.graphics().setDepth(FLAT + 2));
    const draw = () => { if (!line?.active || !o.active) { sc.events.off('update', draw); return; } const hx = holder.x, hy = holder.y - holder.displayHeight * 0.3; line.clear().lineStyle(3, 0xfff7fb, 0.95).beginPath().moveTo(hx, hy).lineTo((hx + o.x) / 2, Math.max(hy, o.y) - 6).lineTo(o.x, o.y - 6).strokePath(); };
    if (line) sc.events.on('update', draw);
    const tip = tipLine(ms, text, 'button');
    for (let i = 0; i < bait.length; i++) {
      const el = button(ms, () => ({ x: o.x, y: o.y - 8 }), img ? '🐾' : icon);
      await pressed(el);
      el.remove();
      touch();
      tip.rest();
      const [x, y] = bait[i], side = L.x < x ? -1 : 1, last = i === bait.length - 1;
      if (last) { await ms.walk({ x: x + side * 40, y: y + 8 }, true); L.face(x - L.x); break; }
      await ms.walk({ x: x + side * 82, y: y + 6 }, true);
      const [x1, y1] = bait[i + 1], k = { p: 0 };
      sc.tweens.add({ targets: k, p: 1, duration: 420, ease: 'Quad.easeOut', onUpdate: () => o.active && o.setPosition(x + (x1 - x) * k.p, y + (y1 - y) * k.p - Math.sin(k.p * Math.PI) * 70).setAngle(k.p * 360).setDepth(FLOOR_DEPTH + y + (y1 - y) * k.p) });
      L.face(x - L.x);
      ms.plan([{ pose: 'pounce', ms: 420 }, { pose: 'look', ms: 1e9 }]);
      sc.fx('landing_poof', { x, y }, 0.8);
      await wait(520);
      if (after[i + 1]) { tip.el.hidden = true; for (const step of after[i + 1]) await ms.step(step, scene); tip.el.hidden = false; }
    }
    tip.gone();
    touch('good');
    await wait(200);
  },

  /** Creep past somebody who snores: a tap = one step, only while he does. In between he snorts and it goes quiet; a tap then rings, one eye opens (`caught`), and he snores on. grab = at which stop she takes the thing along. */
  async tiptoe(ms, { tiptoe, by, thing, img, grab, tip: text, hush, ding, caught }, scene) {
    const sc = ms.room, a = ms.actors[by], L = sc.lara, tip = tipLine(ms, text, 'tap'), { scaleX: sx, scaleY: sy, angle } = a, flat = Math.abs(angle) > 45, tall = flat ? a.displayWidth * 0.7 : a.displayHeight;   // flat = lies on the ground, so his belly is the width of the picture
    let i = 0, snoring = true, left = 3200, t = 0, z = 0, busy = false, off = null;
    const rung = async () => {
      busy = true;
      touch('oops');
      const o = ms.actors[thing] || L;
      word(sc, o.x, o.y - (o === L ? L.dh * L.scaleY : o.displayHeight) - 14, ding, 32);
      if (o !== L) sc.tweens.add({ targets: o, angle: { from: -16, to: 0 }, duration: 520, ease: 'Bounce.easeOut' });
      ms.plan([{ pose: 'startled', ms: 1e9 }]);
      await wait(500);
      tip.el.hidden = true;
      await ms.step({ say: by, ...caught }, scene);
      tip.el.hidden = false;
      snoring = true; left = 3400; busy = false;
      ms.plan([{ pose: 'idle', ms: 1e9 }]);
    };
    const go = async () => {
      busy = true;
      touch();
      const [x, y] = tiptoe[i];
      sc.fx('sniff_puff', L, 0.6);
      await ms.walk({ x, y });
      if (i === grab) { ms.actors[thing]?.destroy(); delete ms.actors[thing]; L.carry(img, 0.3); touch('good'); }
      i++;
      busy = false;
    };
    await new Promise((done) => {
      off = finger(ms, () => { tip.rest(); if (!busy) (snoring ? go() : rung()); });
      each(ms, (dt) => {
        t += dt;
        const belly = snoring ? 1 + 0.045 * Math.sin(t / 420) : 1;
        a.setScale(flat ? sx * belly : sx, flat ? sy : sy * belly);
        if (snoring && t > z) { z = t + 620; word(sc, a.x + (flat ? Math.sign(angle) * a.displayHeight * 0.8 : 0), a.y - tall, 'Z', 24 + ((t / 620) % 3) * 6); }
        if (!busy) left -= dt;
        if (left <= 0) { snoring = !snoring; left = snoring ? 2600 + Math.random() * 1200 : 1500; if (!snoring) { word(sc, a.x + (flat ? Math.sign(angle) * a.displayHeight * 0.8 : 0), a.y - tall - 10, '…?', 34); sc.tweens.add({ targets: a, angle: { from: angle + 4, to: angle }, duration: 300 }); } }
        tip.say(snoring ? text : hush);
        tip.now(snoring && !busy ? 'tap' : 'wait');
        return i >= tiptoe.length && !busy;
      }).then(done);
    });
    off();
    tip.gone();
    L.carry(null);
    a.setScale(sx, sy);
  },

  /** A staring game: its eyes look left, right, at Lara, half close… and once they are really shut: tap. Too early: `early`, and on it goes. */
  async blink(ms, { blink, by, tip: text, early }, scene) {
    const face = ms.actors[blink]?.getData('face'), L = ms.room.lara;
    if (!face) return;
    const toLara = Math.sign(L.x - face.img.x) * 0.9, tease = [[[-0.9, 0], 1], [[0.9, 0], 1], [[toLara, 0.3], 1], [[toLara, 0.3], 0.38], [[0, -0.5], 1], [[toLara, 0.3], 0.22]];
    const tip = tipLine(ms, text, 'wait'), turns = () => [...tease].sort(() => Math.random() - 0.5).slice(0, 3 + Math.floor(Math.random() * 2));
    let list = turns(), left = 900, shut = false, missed = 0, said = 0, busy = false, won = false;
    const off = finger(ms, async () => {
      if (busy || won) return;
      tip.rest();
      if (shut) { won = true; return; }
      busy = true;
      touch('oops');
      if (said++ < 2) { tip.el.hidden = true; await ms.step({ say: by, ...early }, scene); tip.el.hidden = false; } else { bounce(ms.room, face.img); await wait(400); }
      busy = false;
    });
    await each(ms, (dt) => {
      if (won) return true;
      if (busy || (left -= dt) > 0) return false;
      if (shut) { shut = false; tip.now('wait'); missed++; list = turns(); }
      const next = list.shift();
      if (next) { [face.look, face.open] = next; left = 650 + Math.random() * 500; return false; }
      shut = true;
      tip.now('tap');
      face.open = 0;
      left = 1100 + Math.min(3, missed) * 500;
      return false;
    });
    off();
    tip.gone();
    touch('good');
    face.open = 0;
    await wait(500);
    face.open = 1;
    face.look = [toLara, 0.2];
  },

  /** Lies down on the ground, softly (up = stands up again). */
  async lie(ms, { lie, up = false }) {
    const sc = ms.room, a = ms.actors[lie];
    if (!a) return;
    const side = a.x > 360 ? -1 : 1;
    sc.tweens.add({ targets: a, angle: up ? 0 : side * 82, x: a.x + (up ? side : -side) * 24, duration: 520, ease: 'Sine.easeInOut' });
    await wait(600);
  },

  /** A small picture (one letter) that sits on top of something. */
  async stick(ms, { stick, on }) {
    const sc = ms.room, a = ms.actors[on];
    if (!a) return;
    const t = ms.actors[`on:${on}`] = sc.add.text(a.x, a.y - a.displayHeight * 0.7, stick, { fontSize: '38px', padding: { x: 4, y: 6 } }).setOrigin(0.5, 0.8).setDepth(a.depth + 1).setScale(0);
    sc.tweens.add({ targets: t, scale: 1, duration: 320, ease: 'Back.easeOut' });
    await wait(400);
  },

  /** Lara after her own tail. */
  async spin(ms, { spin }) {
    const L = ms.room.lara;
    ms.plan([{ pose: 'trot', ms: 1e9 }]);
    for (let i = 0; i < spin * 2; i++) { L.face(i % 2 ? 1 : -1); L.hop(6); await wait(210); }
    ms.plan([{ pose: 'tilt', ms: 1e9 }]);
    await wait(300);
  },
};
