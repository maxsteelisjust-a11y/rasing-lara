// Lara's rig: draws any pose with breathing, blinking (laraBlink.js), facing, hops, size, soft contact shadow, warm rim
// light, room light tint, a carried toy, speech bubbles and accessories pinned to each pose's anchors (data/lara.js +
// data/accessories.js). Softened outline and rim light: laraLook.js. What hangs round her neck lies behind her chin: laraNeck.js.
import { bus } from '../core/bus.js';
import { drawBubble, BUBBLE } from './speechBubble.js';
import { POSES, SHADOW, SIZE, LOOK } from '../data/lara.js';
import { ACCESSORIES, SLOTS } from '../data/accessories.js';
import { ensure } from '../core/assets.js';
import { Blinker } from './laraBlink.js';
import { neckImages, neckLook, pin } from './laraNeck.js';
import { warmOn } from './laraWarm.js';
import { rimKey, poseLook, makeShadow, softenAccessory } from './laraLook.js';

const SLOT_ORDER = Object.keys(SLOTS).sort((a, b) => SLOTS[a].layer - SLOTS[b].layer);
const SHADOW_W = 128;
const NECK = SLOT_ORDER.filter((s) => SLOTS[s].anchor === 'bib');   // slots that hang where the bow is painted on her neck

/** Every picture an outfit needs: the pieces (a ring collar has a front of its own) and, for anything round her neck, the poses' neck patches. */
export function wornImages(wear, textures) {
  const pieces = Object.values(wear).map((id) => ACCESSORIES[id]).filter(Boolean);
  return [...pieces.flatMap((d) => [d.img, d.front]).filter(Boolean), ...(NECK.some((s) => ACCESSORIES[wear[s]]) ? neckImages(textures) : [])];
}

export class Lara extends Phaser.GameObjects.Container {
  constructor(scene, x, y) {
    super(scene, x, y);
    scene.add.existing(this);
    // Nesting: this (feet, depth scale) → breath (breathing) → hopper (hops/squash) → flip (facing).
    makeShadow(scene);
    this.shadow = scene.add.image(0, -2, 'contact-shadow').setTint(LOOK.shadow.color).setAlpha(LOOK.shadow.alpha);
    this.breath = scene.add.container();
    this.hopper = scene.add.container();
    this.flip = scene.add.container();
    this.back = scene.add.image(0, 0, '__DEFAULT').setVisible(false);    // the far side of a ring collar, behind her
    this.img = scene.add.image(0, 0, POSES.idle.img).setInteractive();
    this.neck = scene.add.image(0, 0, '__DEFAULT').setVisible(false);    // her neck without the painted bow
    this.rim = scene.add.image(0, 0, '__DEFAULT').setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    this.parts = {};
    for (const slot of SLOT_ORDER) this.parts[slot] = scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    this.front = scene.add.image(0, 0, '__DEFAULT').setVisible(false);   // her face, a paw or her bowl, over what hangs round her neck
    this.carried = scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    this.flip.add([this.back, this.img, this.neck, this.rim, ...SLOT_ORDER.map((s) => this.parts[s]), this.carried]);
    this.flip.addAt(this.front, this.flip.getIndex(this.parts.head));
    this.hopper.add(this.flip);
    this.breath.add(this.hopper);
    this.add([this.shadow, this.breath]);
    this.wear = {};
    this.facing = 1;
    this.tintColor = 0xffffff;
    this.sizeMul = SIZE.base;
    this.setPose('idle');
    this.blinker = new Blinker(this);
  }

  /** Switch pose (the logical one the brain cares about). */
  setPose(name) {
    if (!POSES[name]) name = 'idle';
    if (name !== this.pose) bus.emit('lara:pose', name);
    this.pose = name;
    this.show(this.drawn(name));
    this.restartBreath();
    return this;
  }

  /** The picture for a pose right now (a pose can have its own picture for carrying a toy). */
  drawn(name) { return (this.carryKey && POSES[name].withToy) || name; }

  /** Draw a pose without changing the logical pose. */
  show(name) {
    const p = POSES[name];
    this.shown = name;
    poseLook(this.scene, p.img);
    this.img.setTexture(p.img).setOrigin(0.5, p.foot ?? 1);
    this.img.input.hitArea.setTo(0, 0, this.img.width, this.img.height);
    this.dh = p.h * this.sizeMul;
    const s = this.dh / this.img.height;
    this.img.setScale(s);
    this.dw = this.img.width * s;
    this.flip.scaleX = p.faces === 'right' ? this.facing : 1;
    this.shadow.setScale((this.dw * (SHADOW[name] ?? 0.62)) / SHADOW_W);
    this.updateRim();
    this.blinker?.place();
    this.layout();
  }

  face(dir) {
    this.facing = dir < 0 ? -1 : 1;
    if (POSES[this.shown].faces === 'right') { this.flip.scaleX = this.facing; this.updateRim(); }
  }

  /** Rim light picture for this pose; mirrored poses use the one lit from the other side. */
  updateRim() {
    const p = POSES[this.shown];
    const key = rimKey(p.img, p.faces === 'right' && this.facing < 0 ? 'R' : 'L');
    if (!this.scene.textures.exists(key)) { this.rim.setVisible(false); return; }
    this.rim.setTexture(key).setOrigin(0.5, p.foot ?? 1).setScale(this.img.scaleX).setVisible(true);
  }

  /** Test slider in Settings: her size as a share of the pose table heights. */
  setLaraSize(v) {
    this.sizeMul = v || SIZE.base;
    this.show(this.shown);
  }

  /** Put on a whole outfit {slot: accessoryId}. Loads any picture not loaded yet. */
  setWear(wear) {
    this.wear = { ...wear };
    const pictures = wornImages(this.wear, this.scene.textures);
    const ready = () => { if (!this.active) return; for (const k of pictures) if (!k.startsWith('bare/')) softenAccessory(this.scene, k); this.layout(); warmOn(); };
    ensure(pictures).then(ready);
    ready();
  }

  /** Carry a toy in her mouth (null = nothing). share = toy height as a share of her height. */
  carry(key, share = 0.25) {
    this.carryKey = key;
    this.carryShare = share;
    if (this.pose && this.drawn(this.pose) !== this.shown) this.show(this.drawn(this.pose));
    else this.layoutCarried();
  }

  layoutCarried() {
    const p = POSES[this.shown], m = p.mouth, c = this.carried;
    if (!this.carryKey || !m || !this.scene.textures.exists(this.carryKey)) { c.setVisible(false); return; }
    c.setTexture(this.carryKey).setVisible(true).setOrigin(0.5, 0.35).setTint(this.tintColor);
    c.setScale((this.carryShare * this.dh) / Math.max(c.width, c.height));
    c.setPosition((m[0] - 0.5) * this.dw, (m[1] - (p.foot ?? 1)) * this.dh);
  }

  /** Pin each worn accessory to the current pose's anchor. */
  layout() {
    this.layoutCarried();
    const p = POSES[this.shown];
    const foot = p.foot ?? 1;
    this.back.setVisible(false);
    for (const slot of SLOT_ORDER) {
      const part = this.parts[slot];
      let def = ACCESSORIES[this.wear[slot]];
      if (def?.withCollar && this.wear.neck) def = { ...def, ...def.withCollar };
      const at = SLOTS[slot].anchor;
      const a = def && p[at];
      if (!a || !this.scene.textures.exists(def.front || def.img)) { part.setVisible(false); continue; }
      const [x, y, w, r = 0, squash = 1] = a;
      const aw = w * this.dw;
      part.setTexture(def.front || def.img).setVisible(true).setOrigin(def.ox ?? 0.5, def.oy ?? 0.5);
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
      if (def.front) this.back.setTexture(def.img).setVisible(true).setOrigin(part.originX, part.originY).setScale(part.scaleX, part.scaleY).setPosition(part.x, part.y).setAngle(part.angle).setTint(this.tintColor);
    }
    this.layoutNeck(foot);
  }

  /** Whatever hangs round her neck lies behind her chin, ears and paws; under a collar or ruff the painted bow is gone. */
  layoutNeck(foot) {
    const on = NECK.some((s) => this.parts[s].visible), pose = this.shown;
    const look = on && neckLook(this.scene, pose, () => { if (this.active && this.shown === pose) this.layout(); });
    this.neck.setVisible(false);
    this.front.setVisible(false);
    if (!look) return;
    if (this.parts.neck.visible || this.parts.fur.visible) pin(this.neck, look.neck, this.img, foot);
    pin(this.front, look.front, this.img, foot);
    this.neck.setTint(this.tintColor);
    this.front.setTint(this.tintColor);
  }

  /** The room's light on her: a tint over her and her accessories, and how bright her rim light is. */
  setLight(color, rim) {
    this.rim.setAlpha(rim);
    if (color === this.tintColor) return;
    this.tintColor = color;
    this.img.setTint(color);
    this.carried.setTint(color);
    for (const part of [...Object.values(this.parts), this.back, this.neck, this.front]) part.setTint(color);
  }

  /** Perspective: the room sets how big she is; bubbles keep their size. */
  setDepthScale(s) {
    this.setScale(s);
    const b = this.bubble;
    if (!b) return;
    b.setScale(b.getData('s') / s);
    const v = this.scene.cameras.main.worldView, half = b.getData('half');   // near a side of the screen the bubble moves in, so no word is cut off
    if (v.width) b.x = (Phaser.Math.Clamp(this.x, v.left + half, v.right - half) - this.x) / s;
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

  /** A squash-and-stretch hop. */
  hop(height = 40) {
    this.scene.tweens.killTweensOf(this.hopper);
    this.hopper.setPosition(0, 0).setScale(1).setAngle(0);
    this.scene.tweens.chain({ targets: this.hopper, tweens: [
      { scaleX: 1.12, scaleY: 0.88, duration: 90, ease: 'Quad.easeOut' },
      { scaleX: 0.94, scaleY: 1.08, y: -height, duration: 170, ease: 'Quad.easeOut' },
      { scaleX: 1, scaleY: 1, y: 0, duration: 240, ease: 'Bounce.easeOut' },
    ] });
    const s = this.shadow.scaleX;
    this.scene.tweens.add({ targets: this.shadow, scaleX: s * 0.75, scaleY: s * 0.75, duration: 260, yoyo: true, ease: 'Quad.easeOut' });
  }

  /** A little tilt of her whole body and back (an ear or chin scratch, a belly wiggle). */
  lean(deg) {
    if (this.scene.tweens.isTweening(this.hopper)) return;
    this.scene.tweens.add({ targets: this.hopper, angle: deg, duration: 150, yoyo: true, ease: 'Sine.easeInOut' });
  }

  /** Flop over onto her back for a belly rub. */
  roll() {
    this.scene.tweens.killTweensOf(this.hopper);
    this.hopper.setPosition(0, -26).setScale(0.9, 1.1).setAngle(-24);
    this.scene.tweens.add({ targets: this.hopper, y: 0, scaleX: 1, scaleY: 1, angle: 0, duration: 420, ease: 'Back.easeOut' });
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
  /** Speech bubble above her. `daddy` = Daddy talking (lilac bubble), otherwise Lara. */
  say(text, ms = 2800, daddy = false) {
    this.bubble?.destroy();
    const sc = this.scene;
    const { parts, w, h } = drawBubble(sc, text, daddy ? BUBBLE.daddy : BUBBLE.lara);
    const s = 1 / this.scaleX;
    const b = sc.add.container(0, -this.dh - (h / 2 + 22) * s, parts).setScale(0.5 * s).setAlpha(0);
    b.setData('s', 0.5).setData('half', w / 2 + 6);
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
