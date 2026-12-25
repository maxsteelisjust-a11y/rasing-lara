// Odin's picture in a room (data/odin.js, art: assets/odin): poses, walking and running on two steps, hops, wriggles, something in his mouth, the soft light edge that keeps a dark dog easy to see in the
// evening, and the small sign over his head. What he does is up to scenes/roomOdin.js. Pictures: one per pose, all at one scale; side views face right and are mirrored for left.
import { ensure, info } from '../core/assets.js';
import { FLOOR_DEPTH } from '../scenes/roomProps.js';
import { LOOK } from '../data/lara.js';
import { ODIN } from '../data/odin.js';
import { scaleFor, odinBox } from '../systems/odinSpots.js';

export const ODIN_IMAGES = ['odin/*'];
const SIDE = { stand: 1, walk1: 1, walk2: 1, play: 1, muddy: 1, bowl: 1, faint: 1 };       // these are mirrored when he turns
const MOUTH = { walk1: [0.95, 0.5], walk2: [0.95, 0.51], stand: [0.93, 0.49], play: [0.86, 0.66] };
const HEAD = { walk1: 0.68, walk2: 0.68, stand: 0.66, muddy: 0.66, play: 0.62, bowl: 0.45, faint: 0.8, sleep: 0.28 };   // where the sign hangs, as a share of the width (else the middle)
const LYING = ['sleep', 'belly', 'blanket', 'faint'];
const DIRTY = ['sit', 'tilt', 'happy', 'stand', 'beg', 'play', 'walk1', 'walk2'];          // drawn muddy while he is
const STEP = { walk: 21, run: 34 };                                                        // room units a step
const EDGE = 1.7, SIGN_R = 21, SIDE_BY_SIDE = 40;
const PRINT = { img: 'particles/px_paws_1', every: 62, w: 20, color: 0x6b4a35, alpha: 0.38, ms: 15000 };   // what a muddy dog leaves on the floor
const FONT = 'system-ui, sans-serif';

export class Odin {
  constructor(room, [x, y], tap) {
    this.room = room;
    Object.assign(this, { x, y, facing: 1, pose: 'sit', seat: null, way: null, mud: false, night: 0 });
    this.shadow = room.add.image(x, y, 'contact-shadow').setTint(LOOK.shadow.color);
    // Nesting: body (feet, depth scale) → bounce (hops, squash, lean) → flip (facing).
    this.body = room.add.container(x, y);
    this.bounce = room.add.container();
    this.flip = room.add.container();
    this.edges = [[-EDGE, 0], [EDGE, 0], [0, -EDGE], [0, EDGE]].map(([dx, dy]) => room.add.image(dx, dy, 'odin/sit').setOrigin(0.5, 1).setTintFill(0xffe4f1).setAlpha(0));
    this.img = room.add.image(0, 0, 'odin/sit').setOrigin(0.5, 1).setInteractive({ useHandCursor: true }).setData('tap', tap).setData('odin', true);
    this.mouth = room.add.image(0, 0, '__DEFAULT').setVisible(false);
    this.flip.add([...this.edges, this.img, this.mouth]);
    this.bounce.add(this.flip);
    this.body.add(this.bounce);
    const self = this;
    // What scenes/clearView.js looks at: one picture with its feet at his feet.
    this.glass = { get active() { return self.body.active; }, get visible() { return self.body.visible; }, get alpha() { return self.body.alpha; }, get depth() { return self.body.depth; }, texture: this.img.texture,
      get x() { return self.x; }, get y() { return self.y; }, get displayWidth() { return self.img.width * self.k; }, get displayHeight() { return self.img.height * self.k; }, get flipX() { return self.flip.scaleX < 0; },
      setAlpha: (a) => { self.body.setAlpha(a); } };
    this.show('sit');
    this.place(x, y);
  }

  get active() { return this.body.active; }
  get lying() { return LYING.includes(this.pose); }
  get walking() { return !!this.way; }
  /** Room units per pixel where he is. */
  get k() { return scaleFor(this.room.props.laraHeightAt(this.y)); }
  box(at = [this.x, this.y], pose = this.pose) { return odinBox(pose, at, this.room.props.laraHeightAt(at[1]), this.flip.scaleX < 0); }
  head() { const m = this.img, dx = ((HEAD[this.drawn] ?? 0.5) - 0.5) * m.width * this.k * this.flip.scaleX; return { x: this.x + dx, y: this.y - m.height * this.k }; }

  // ---- how he looks ---------------------------------------------------------------------------------
  /** Another pose. Lying down, sitting up: a small squash makes it soft. */
  show(pose) {
    const was = this.pose;
    this.pose = pose;
    this.draw(pose);
    if (was !== pose && !pose.startsWith('walk')) this.squash();
    return this;
  }

  draw(pose) {
    const key = this.drawn = this.mud && DIRTY.includes(pose) ? 'muddy' : pose;
    for (const o of [...this.edges, this.img]) o.setTexture(`odin/${key}`).setOrigin(0.5, 1);
    this.img.input.hitArea.setTo(0, 0, this.img.width, this.img.height);
    this.glass.texture = this.img.texture;
    this.flip.scaleX = SIDE[key] ? this.facing : 1;
    this.hold();
  }

  face(dir) { this.facing = dir < 0 ? -1 : 1; if (SIDE[this.drawn]) this.flip.scaleX = this.facing; return this; }

  place(x, y) {
    Object.assign(this, { x, y });
    const k = this.k, info0 = info(`odin/${this.drawn}`), wide = info0.w * k * (this.lying ? 0.9 : 0.72);
    const depth = this.seat?.depth ?? FLOOR_DEPTH + y + 0.4, { friend } = this;      // friend = Lara while they play: side by side he is drawn behind her, never over her
    this.body.setPosition(x, y).setScale(k).setDepth(friend && y > friend.y && y - friend.y < SIDE_BY_SIDE ? Math.min(depth, friend.depth - 0.5) : depth);
    this.shadow.setPosition(x, y - 2).setDisplaySize(wide, wide * 0.2).setDepth(this.body.depth - 0.2).setAlpha(this.seat ? 0 : LOOK.shadow.alpha * this.body.alpha);
    return this;
  }

  /** Something in his mouth (null = nothing), its height as a share of Lara's. */
  carry(key, share = 0.25) { const it = this.load = key && { key, share }; this.hold(); if (it && !this.room.textures.exists(key)) ensure([key]).then(() => { if (this.load === it && this.active) this.hold(); }); }
  hold() {
    const at = this.load && this.room.textures.exists(this.load.key) && MOUTH[this.drawn], o = this.mouth;
    o?.setVisible(!!at);
    if (!at) return;
    o.setTexture(this.load.key).setOrigin(0.5, 0.35).setTint(this.tintColor ?? 0xffffff);
    o.setScale((this.load.share * info('odin/sit').h) / ODIN.size / Math.max(o.width, o.height)).setPosition((at[0] - 0.5) * this.img.width, (at[1] - 1) * this.img.height);
  }

  /** The evening light: he takes less of it than the room, and a soft edge of light comes up around him. */
  light(night, tint) {
    if (night === this.night && tint === this.roomTint) return;
    this.night = night; this.roomTint = tint;
    const ch = (s) => 255 + (((tint >> s) & 255) - 255) * ODIN.tint;
    this.tintColor = (Math.round(ch(16)) << 16) | (Math.round(ch(8)) << 8) | Math.round(ch(0));
    this.img.setTint(this.tintColor);
    this.edges.forEach((o) => o.setAlpha(night * ODIN.edge));
  }

  // ---- small movements ------------------------------------------------------------------------------
  rest() { this.room.tweens.killTweensOf(this.bounce); this.bounce.setPosition(0, 0).setScale(1).setAngle(0); }
  move(to) { this.rest(); return this.room.tweens.add({ targets: this.bounce, ease: 'Sine.easeInOut', yoyo: true, ...to }); }
  squash(v = 0.93) { this.move({ scaleY: v, scaleX: 2 - v, duration: 100 }); }
  hop(high = 26) { this.move({ y: -high / this.k, duration: 150, ease: 'Quad.easeOut' }); }
  shake(deg = 5, times = 3, ms = 60) { this.move({ angle: { from: -deg, to: deg }, duration: ms, repeat: times }).once('complete', () => this.rest()); }
  /** He leans over and stays like that (0 = upright). */
  lean(deg, ms = 220) { this.room.tweens.killTweensOf(this.bounce); this.room.tweens.add({ targets: this.bounce, angle: deg, y: 0, scaleX: 1, scaleY: 1, duration: ms, ease: 'Sine.easeOut' }); }

  // ---- walking --------------------------------------------------------------------------------------
  /** Off to a spot; resolves when he is there. halt() leaves the promise open. gait 'walk' | 'run', pace = × his own. */
  walkTo([x, y], gait = 'walk', pace = 1) {
    this.halt();
    if (Math.hypot(x - this.x, y - this.y) < 5) return Promise.resolve();
    this.rest();
    this.seat = null;
    return new Promise((done) => { this.way = { x, y, gait, pace, done, gone: 0, from: this.pose }; this.pose = 'walk1'; this.face(x - this.x || 1); this.draw(this.held || 'walk1'); });
  }
  halt() { if (!this.way) return; this.way = null; this.bounce.y = 0; }

  update(dt) {
    const w = this.way;
    if (w) {
      const dx = w.x - this.x, dy = w.y - this.y, d = Math.hypot(dx, dy), s = this.room.scaleAt(this.y), step = (ODIN[w.gait] * w.pace * s * dt) / 1000;
      if (Math.abs(dx) > 3 && Math.sign(dx) !== this.facing) this.face(dx);
      const last = d <= step, kx = last ? 1 : step / d;
      this.place(this.x + dx * kx, this.y + dy * kx);
      w.gone += Math.min(step, d) / s;
      const beat = w.gone / STEP[w.gait];
      if (!this.held && !this.mud) { const f = Math.floor(beat) % 2 ? 'walk2' : 'walk1'; if (f !== this.drawn) this.draw(f); }
      this.bounce.y = (-Math.abs(Math.sin(beat * Math.PI)) * (w.gait === 'run' ? 11 : 5)) / this.k;
      if (this.mud && w.gone - (w.print ?? 0) > PRINT.every) { w.print = w.gone; this.print(); }
      if (last) { this.halt(); w.done(); }
    } else {
      const slow = this.lying, t = this.room.time.now / (slow ? 1500 : 900);
      this.flip.scaleY = 1 + Math.sin(t) * (slow ? 0.022 : 0.01);
      this.place(this.x, this.y);
    }
    if (this.badge) { const h = this.head(); this.badge.setPosition(h.x, h.y - 30 + Math.sin(this.room.time.now / 380) * 3); }
  }

  /** One paw print behind him; it is gone again after a while, nobody has to clean. */
  print() {
    const { room } = this, x = this.x - this.facing * 26, { y } = this;
    const here = room.still();
    ensure([PRINT.img]).then(() => {
      if (!here()) return;
      const o = room.add.image(x, y - 4, PRINT.img).setTintFill(PRINT.color).setAlpha(PRINT.alpha).setDepth(FLOOR_DEPTH - 1).setAngle(this.facing * 80);
      o.setScale((PRINT.w * room.scaleAt(y)) / o.width);
      room.tweens.add({ targets: o, alpha: 0, delay: PRINT.ms, duration: 2500, onComplete: () => o.destroy() });
    });
  }

  // ---- the small sign -------------------------------------------------------------------------------
  /** An emoji or a picture in a little bubble over his head; ms = it goes again by itself. need = stays until the next call, and a tap on it is a tap on him. */
  sign(what, ms = ODIN.sign, need = false) {
    this.badge?.destroy();
    this.badge = null;
    this.wants = need ? what : null;
    if (!what) return;
    if (what.includes('/') && !this.room.textures.exists(what)) { ensure([what]).then(() => { if (this.active && this.wants === (need ? what : null) && !this.badge) this.sign(what, ms, need); }); return; }
    const sc = this.room, line = need ? 0xe08bb4 : 0xb8a6ec;
    const g = sc.add.graphics().fillStyle(0xfff7fb, 0.96).fillCircle(0, 0, SIGN_R).fillTriangle(-7, SIGN_R - 3, 7, SIGN_R - 3, 0, SIGN_R + 9).lineStyle(2.5, line, 1).strokeCircle(0, 0, SIGN_R);
    const pic = what.includes('/') ? sc.add.image(0, 0, what) : sc.add.text(0, 1, what, { fontFamily: FONT, fontSize: '23px', padding: { x: 4, y: 6 } }).setOrigin(0.5);
    if (what.includes('/')) pic.setScale((SIGN_R * 1.35) / Math.max(pic.width, pic.height));
    const h = this.head(), b = this.badge = sc.add.container(h.x, h.y - 30, [g, pic]).setDepth(2940).setScale(0.4);
    if (need) b.setInteractive(new Phaser.Geom.Circle(0, 0, SIGN_R + 12), Phaser.Geom.Circle.Contains).setData('tap', this.img.getData('tap')).setData('odin', true);
    sc.tweens.add({ targets: b, scale: 1, duration: 240, ease: 'Back.easeOut' });
    if (!need) sc.time.delayedCall(ms, () => {
      if (this.badge !== b) return;
      this.badge = null;
      sc.tweens.add({ targets: b, alpha: 0, duration: 220, onComplete: () => b.destroy() });
    });
  }

  // ---- in and out of sight --------------------------------------------------------------------------
  fade(on, ms = 400) {
    this.room.tweens.killTweensOf(this.body);
    this.img.input.enabled = on;
    if (!on) this.sign(null);
    return new Promise((done) => this.room.tweens.add({ targets: this.body, alpha: on ? 1 : 0, duration: ms, onComplete: done }));
  }
  destroy() { this.halt(); this.sign(null); this.room.tweens.killTweensOf([this.body, this.bounce]); this.body.destroy(); this.shadow.destroy(); }
}
