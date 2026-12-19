// Lara's rig: draws any pose with breathing, blinking, facing, hops, shadow, speech bubbles and
// accessories pinned to each pose's anchor points (data/lara.js + data/accessories.js).
import { POSES, BLINKS, SHADOW } from '../data/lara.js';
import { ACCESSORIES, SLOTS } from '../data/accessories.js';
import { ensure } from '../core/assets.js';

const SLOT_ORDER = Object.keys(SLOTS).sort((a, b) => SLOTS[a].layer - SLOTS[b].layer);
const SHADOW_W = 100;

export class Lara extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);
    // Nesting: this (feet, depth scale) → breath (breathing) → hopper (hops/squash) → flip (facing).
    this.shadow = scene.add.ellipse(0, -3, SHADOW_W, 18, 0x6b2f55, 0.22);
    this.breath = scene.add.container();
    this.hopper = scene.add.container();
    this.flip = scene.add.container();
    this.img = scene.add.image(0, 0, POSES.idle.img).setInteractive();
    this.parts = {};
    for (const slot of SLOT_ORDER) this.parts[slot] = scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    this.flip.add([this.img, ...SLOT_ORDER.map((s) => this.parts[s])]);
    this.hopper.add(this.flip);
    this.breath.add(this.hopper);
    this.add([this.shadow, this.breath]);
    this.wear = {};
    this.facing = 1;
    this.tintColor = 0xffffff;
    this.setPose('idle');
    this.scheduleBlink();
  }

  /** Switch pose (the logical one the brain cares about). */
  setPose(name) {
    if (!POSES[name]) name = 'idle';
    this.pose = name;
    this.show(name);
    this.restartBreath();
    return this;
  }

  /** Draw a pose without changing the logical pose (used for blinks). */
  show(name) {
    const p = POSES[name];
    this.shown = name;
    this.img.setTexture(p.img).setOrigin(0.5, p.foot ?? 1);
    this.img.input.hitArea.setTo(0, 0, this.img.width, this.img.height);
    const s = p.h / this.img.height;
    this.img.setScale(s);
    this.dw = this.img.width * s;
    this.dh = p.h;
    this.flip.scaleX = p.faces === 'right' ? this.facing : 1;
    this.shadow.setScale((this.dw * (SHADOW[name] ?? 0.62)) / SHADOW_W);
    this.layout();
  }

  face(dir) {
    this.facing = dir < 0 ? -1 : 1;
    if (POSES[this.shown].faces === 'right') this.flip.scaleX = this.facing;
  }

  /** Put on a whole outfit {slot: accessoryId}. Loads any picture not loaded yet. */
  setWear(wear) {
    this.wear = { ...wear };
    const missing = Object.values(this.wear).filter(Boolean).map((id) => ACCESSORIES[id]?.img).filter(Boolean);
    ensure(this.scene, missing).then(() => this.active && this.layout());
    this.layout();
  }

  /** Pin each worn accessory to the current pose's anchor. */
  layout() {
    const p = POSES[this.shown];
    const foot = p.foot ?? 1;
    for (const slot of SLOT_ORDER) {
      const part = this.parts[slot];
      let def = ACCESSORIES[this.wear[slot]];
      if (def?.withCollar && this.wear.neck) def = { ...def, ...def.withCollar };
      const a = def && p[SLOTS[slot].anchor];
      if (!a || !this.scene.textures.exists(def.img)) { part.setVisible(false); continue; }
      const [x, y, w, r = 0, squash = 1] = a;
      const aw = w * this.dw;
      part.setTexture(def.img).setVisible(true).setOrigin(def.ox ?? 0.5, def.oy ?? 0.5);
      const fw = part.frame.realWidth, fh = part.frame.realHeight;
      if (def.cut) part.setCrop(0, fh * def.cut, fw, fh * (1 - def.cut)); else part.setCrop();
      const sc = (aw * (def.fit ?? 1)) / fw;
      part.setScale(sc * squash, sc);
      const rad = Phaser.Math.DegToRad(r);
      const ox = (def.dx ?? 0) * aw, oy = (def.dy ?? 0) * aw;
      part.setPosition((x - 0.5) * this.dw + ox * Math.cos(rad) - oy * Math.sin(rad),
        (y - foot) * this.dh + ox * Math.sin(rad) + oy * Math.cos(rad));
      part.setAngle(r + (def.r ?? 0));
      part.setTint(this.tintColor);
    }
  }

  setTintAll(color) {
    if (color === this.tintColor) return;
    this.tintColor = color;
    this.img.setTint(color);
    for (const part of Object.values(this.parts)) part.setTint(color);
  }

  /** Perspective: the room sets how big she is; bubbles keep their size. */
  setDepthScale(s) {
    this.setScale(s);
    if (this.bubble) this.bubble.setScale(this.bubble.getData('s') / s);
  }

  restartBreath() {
    const ms = POSES[this.pose].breathe ?? 1500;
    if (this.breathMs === ms) return;
    this.breathMs = ms;
    this.breathTween?.remove();
    this.breath.setScale(1);
    this.breathTween = this.scene.tweens.add({
      targets: this.breath, scaleY: 1.028, scaleX: 0.992, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.easeInOut',
    });
  }

  scheduleBlink() {
    this.scene.time.delayedCall(Phaser.Math.Between(2200, 5500), () => {
      if (!this.active) return;
      const alt = BLINKS[this.pose];
      if (alt && this.shown === this.pose) {
        this.show(alt);
        this.scene.time.delayedCall(140, () => { if (this.active && this.shown === alt) this.show(this.pose); });
      }
      this.scheduleBlink();
    });
  }

  /** A squash-and-stretch hop. */
  hop(height = 40) {
    this.scene.tweens.killTweensOf(this.hopper);
    this.hopper.setPosition(0, 0).setScale(1);
    this.scene.tweens.chain({ targets: this.hopper, tweens: [
      { scaleX: 1.12, scaleY: 0.88, duration: 90, ease: 'Quad.easeOut' },
      { scaleX: 0.94, scaleY: 1.08, y: -height, duration: 170, ease: 'Quad.easeOut' },
      { scaleX: 1, scaleY: 1, y: 0, duration: 240, ease: 'Bounce.easeOut' },
    ] });
    const s = this.shadow.scaleX;
    this.scene.tweens.add({ targets: this.shadow, scaleX: s * 0.75, scaleY: s * 0.75, duration: 260, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** Tiny squish, used while being stroked. */
  squish() {
    if (this.scene.tweens.isTweening(this.hopper)) return;
    this.scene.tweens.add({ targets: this.hopper, scaleY: 0.95, scaleX: 1.04, duration: 110, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** Bouncy trot while walking (quicker and higher when running). */
  trot(on, fast = false) {
    this.trotTween?.remove();
    this.trotTween = null;
    this.hopper.y = 0;
    if (on) this.trotTween = this.scene.tweens.add({ targets: this.hopper, y: fast ? -10 : -7, duration: fast ? 110 : 150, yoyo: true, repeat: -1, ease: 'Sine.easeOut' });
  }

  /** World point just above her head (for effects). */
  headPoint() { return { x: this.x, y: this.y - this.dh * 0.9 * this.scaleY }; }

  /** Speech bubble above her head. */
  say(text, ms = 2800) {
    this.bubble?.destroy();
    const sc = this.scene;
    const t = sc.add.text(0, 0, text, {
      fontFamily: '"Trebuchet MS", system-ui, sans-serif', fontSize: '24px', fontStyle: 'bold',
      color: '#7a3b66', align: 'center', wordWrap: { width: 260 },
    }).setOrigin(0.5);
    const w = t.width + 30, h = t.height + 20;
    const g = sc.add.graphics();
    g.fillStyle(0xfff7fb, 0.97).lineStyle(3, 0xf2a9c8, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 18).strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
    g.fillTriangle(-11, h / 2 - 2, 11, h / 2 - 2, 0, h / 2 + 15);
    g.lineBetween(-11, h / 2, 0, h / 2 + 15).lineBetween(11, h / 2, 0, h / 2 + 15);
    const s = 1 / this.scaleX;
    const b = sc.add.container(0, -this.dh - (h / 2 + 22) * s, [g, t]).setScale(0.5 * s).setAlpha(0);
    b.setData('s', 0.5);
    this.add(b);
    this.bubble = b;
    const pop = { v: 0.5 };
    sc.tweens.add({ targets: pop, v: 1, duration: 260, ease: 'Back.easeOut', onUpdate: () => b.setData('s', pop.v) });
    sc.tweens.add({ targets: b, alpha: 1, duration: 200 });
    sc.time.delayedCall(ms, () => {
      if (this.bubble !== b) return;
      sc.tweens.add({ targets: b, alpha: 0, y: b.y - 14, duration: 300, onComplete: () => { b.destroy(); if (this.bubble === b) this.bubble = null; } });
    });
  }
}
