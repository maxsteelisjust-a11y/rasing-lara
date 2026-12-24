// People standing in a place: the friends (scenes/visitors.js) and the two who run the circus (scenes/residents.js) are drawn, sized, walked about and put in a pose the same way.
// A figure = { img, shadow, mark, busy (in a talk or a scene), way (walking: stop it with halt), up (sits on something) }. Who it is and where: the class on top of this one, by look() and seat().
import { info } from '../core/assets.js';
import { state } from '../core/state.js';
import { personOf } from '../data/residents.js';
import { VISITORS as FIT } from '../data/roomFit.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { headOf } from './friendBubble.js';

const LARA_HALF = 0.5;       // half of Lara's width, as a share of her height there
const GLIDE_MS = 4.2;        // somebody in a hurry walks: ms per room unit
const STEP = { units: 26, up: 7, tilt: 2.4 };   // one step of a walk: how long, how high, how much they sway
const HANDOVER_MS = 600;     // they stand a moment longer where a scene ended
const AIR = 8;               // room units between them and Lara standing beside them

/** Scale that makes somebody's standing picture `size` (× the Visitor size setting) × Lara's height at y. Every moment picture uses this same scale, so
 *  seated and crouching pictures stay shorter than standing ones instead of being stretched to full height. */
export function standScale(scene, id, size, y) {
  const v = personOf(id), mul = v.fixedSize ? 1 : Math.min(v.most ?? Infinity, state.settings.visitorSize ?? FIT.size.base);
  return (size * mul * FIT.scale * scene.props.laraHeightAt(y)) / scene.textures.get(v.sprites.idle).getSourceImage().height;
}

/** How far apart their middle and Lara's middle are when they stand side by side at y (from the standing picture). */
export function besideGap(scene, id, size, y) {
  const m = info(personOf(id).sprites.idle), [left, , right] = m.ink || [0, 0, m.w];
  return Math.max(right - m.w / 2, m.w / 2 - left) * standScale(scene, id, size, y) + scene.props.laraHeightAt(y) * LARA_HALF + AIR;
}

export class Figures {
  constructor(room) {
    this.room = room;
    this.list = {};
  }

  // ---- for the class on top of this one ----
  /** The way back to their own spot (here) once a scene is over. */
  goBack(id, here) { return this.glide(id, here); }
  /** Their picture when nothing else is going on, the one they walk with, and how they sit or lean there ({ lean, flip }). */
  look(id) { return personOf(id).sprites.idle; }
  onFoot(id) { return this.look(id); }
  seat() { return null; }

  heightAt(y) { return this.room.props.laraHeightAt(y); }

  /** Somebody comes into view at a spot. */
  show(id, [x, y], tap) {
    const sc = this.room, img = sc.add.image(x, y, this.look(id)).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y);
    img.setInteractive({ pixelPerfect: true, alphaTolerance: 60 }).setData('tap', tap);
    const shadow = sc.add.image(x, y - 2, 'contact-shadow').setAlpha(0.35).setDepth(FLOOR_DEPTH + y - 1);
    this.list[id] = { img, shadow, mark: null };
    this.fit(id);
    sc.tweens.add({ targets: [img, shadow], alpha: { from: 0, to: (t) => (t === shadow ? 0.35 : 1) }, duration: 500 });
    return this.list[id];
  }

  /** …and out of it. */
  leave(id) {
    const it = this.list[id], sc = this.room;
    this.halt(id);
    delete this.list[id];
    clearTimeout(it.back);
    it.mark?.destroy();
    sc.tweens.add({ targets: [it.img, it.shadow], alpha: 0, duration: 600, onComplete: () => { it.img.destroy(); it.shadow.destroy(); } });
  }

  /** Put them somewhere: size, depth, shadow and mark follow. */
  place(id, [x, y]) {
    const { img, shadow, mark } = this.list[id];
    img.setPosition(x, y).setDepth(FLOOR_DEPTH + y).setScale(standScale(this.room, id, personOf(id).size, y));
    shadow.setPosition(x, y - 2).setDepth(FLOOR_DEPTH + y - 1);
    if (mark) this.overHead(mark, img);
  }

  overHead(mark, img) { const h = headOf(img); mark.setPosition(h.x, h.y - 14); }

  /** Where their feet are. */
  feet(id) { const { img, shadow } = this.list[id]; return [img.x, shadow.y + 2]; }

  /** Walk to a spot on the floor step by step, or hop there (`up`: onto or off a seat); pace = ms per room unit. Resolves when they are there, or stopped on the way (halt). */
  glide(id, [x, y], up = false, pace = GLIDE_MS) {
    const it = this.list[id], sc = this.room, from = { x: it.img.x, y: it.img.y }, far = Math.hypot(x - from.x, y - from.y), ms = up ? 380 : Math.max(350, far * pace), t = { k: 0 };
    this.halt(id);
    if (far < 4) return Promise.resolve();
    clearTimeout(it.back);
    sc.tweens.killTweensOf(it.img);
    if (!this.hushed) it.img.setAlpha(1);
    const stride = Math.PI / (STEP.units * sc.scaleAt(from.y)), { sprites } = personOf(id);
    it.img.setTexture(up ? sprites.idle : this.onFoot(id)).setAngle(0).setFlipX(!up && !!sprites.trot && x < from.x);
    return new Promise((done) => {
      const stop = () => { it.way = null; done(); };
      const tween = sc.tweens.add({ targets: t, k: 1, duration: ms, onUpdate: () => {
        if (!it.img.active || this.list[id] !== it) return;
        this.place(id, [from.x + (x - from.x) * t.k, from.y + (y - from.y) * t.k]);
        if (up) { it.img.y -= Math.sin(t.k * Math.PI) * 46; return; }
        const step = t.k * far * stride;
        it.img.y -= Math.abs(Math.sin(step)) * STEP.up; it.img.setAngle(Math.sin(step) * STEP.tilt);
      }, onComplete: () => { if (it.img.active && this.list[id] === it) this.place(id, [x, y]); stop(); } });
      it.way = { stop: () => { tween.stop(); stop(); } };
    });
  }

  /** Stop where they are (both feet on the ground). */
  halt(id) {
    const it = this.list[id];
    if (!it?.way) return;
    it.way.stop();
    if (!it.img.active) return;
    this.place(id, this.feet(id));
    this.fit(id);
  }

  /** Standing picture at the current size, with its shadow and its breathing. */
  fit(id) {
    const { img, shadow } = this.list[id], sc = this.room, seat = this.seat(id);
    img.setTexture(this.look(id)).setScale(standScale(sc, id, personOf(id).size, img.y)).setAngle(seat?.lean || 0).setFlipX(!!seat?.flip);
    shadow.setDisplaySize(img.displayWidth * 0.8, img.displayWidth * 0.16);
    sc.tweens.add({ targets: img, scaleY: img.scaleY * 1.015, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** The Visitor size setting moved: everyone standing here is drawn again. */
  resize() {
    for (const [id, it] of Object.entries(this.list)) {
      this.halt(id);
      clearTimeout(it.back);
      this.room.tweens.killTweensOf(it.img);
      it.img.setAlpha(this.hushed ? 0 : 1);
      this.fit(id);
      it.mark?.destroy();
      it.mark = null;
    }
  }

  /** Another picture of theirs for ms, then back to how they stood. */
  wear(id, key, ms) {
    const it = this.list[id];
    if (!it || !key || !this.room.textures.exists(key)) return;
    const scale = () => standScale(this.room, id, personOf(id).size, this.feet(id)[1]);
    it.img.setTexture(key).setScale(scale()).setAngle(0);
    clearTimeout(it.back);
    it.back = setTimeout(() => { if (it.img.active && !it.way) it.img.setTexture(this.look(id)).setScale(scale()).setAngle(this.seat(id)?.lean || 0); }, ms);
  }

  /** A scene plays: they step out of the picture (and cannot be tapped) until it is over. keep = whoever stays to watch. */
  fade(on, keep = []) {
    this.hushed = on;
    for (const [id, it] of Object.entries(this.list)) {
      if (on && keep.includes(id)) continue;
      if (on) this.halt(id);
      this.room.tweens.add({ targets: it.img, alpha: on ? 0 : 1, duration: 400 });
      this.room.tweens.add({ targets: it.shadow, alpha: on ? 0 : 0.35, duration: 400 });
      if (it.img.input) it.img.input.enabled = !on;
      it.mark?.setVisible(!on);
    }
  }

  /** A scene is over: they stand where its actor stood and walk back to their own spot from there, so nobody is seen twice. True when they took over (the actor can go). */
  takeOver(id, actor) {
    const it = this.list[id], sc = this.room;
    if (!it || it.up || this.hushed || actor.y < sc.room.floor.top) return false;
    const here = it.home || this.feet(id);
    this.halt(id);
    clearTimeout(it.back);
    sc.tweens.killTweensOf([it.img, it.shadow]);
    it.img.setAlpha(1);
    it.shadow.setAlpha(0.35);
    this.place(id, [actor.x, actor.y]);
    this.fit(id);
    Object.assign(it, { busy: true, home: here });
    sc.time.delayedCall(HANDOVER_MS, async () => {
      if (this.list[id] !== it) return;
      it.busy = false;
      if (this.hushed) return;   // the next scene is already on
      it.busy = true;
      await this.goBack(id, here);
      if (this.list[id] !== it) return;
      it.busy = false;
      if (this.hushed || it.way || !it.img.active) return;
      it.home = null;
      this.fit(id);
    });
    return true;
  }

  /** p on the floor, kept far enough from the walls that all of her stays on screen. */
  inside(p) {
    const sc = this.room, f = sc.room.floor, half = this.heightAt(p.y) * LARA_HALF + 20;
    return sc.clampToFloor({ x: Phaser.Math.Clamp(p.x, f.left + half, f.right - half), y: p.y });
  }

  /** Everybody standing in this place, whoever looks after them. */
  everyone() { const { visitors, residents } = this.room; return [visitors, residents].flatMap((f) => Object.values(f?.list || {})); }

  /** How much of Lara, standing at p, would be in front of or behind somebody (room units of width). */
  cover(p) {
    const h = this.heightAt(p.y), half = h * LARA_HALF;
    let sum = 0;
    for (const { img } of this.everyone()) {
      const wide = img.displayWidth * 0.4;
      if (p.y > img.y - img.displayHeight && p.y - h < img.y) sum += Math.max(0, Math.min(p.x + half, img.x + wide) - Math.max(p.x - half, img.x - wide));
    }
    return sum;
  }

  /** Where Lara stands to talk: beside them, on the side she is coming from unless that one covers somebody more. */
  besidePoint(id) {
    const [x, y] = this.feet(id), gap = besideGap(this.room, id, personOf(id).size, y), side = this.room.lara.x < x ? -1 : 1;
    const spots = [side, -side].map((s) => this.inside({ x: x + s * gap, y: y + 10 }));
    return this.cover(spots[1]) < this.cover(spots[0]) ? spots[1] : spots[0];
  }

  /** Lara walks over to them; `there` runs when she stands beside them. They stop and wait for her, and go on with their day (`off`) when Daddy taps something else on the way. */
  come(id, there, off) {
    const sc = this.room, it = this.list[id];
    if (!it || it.busy || sc.meetings.running || sc.touch.asleep()) return;
    it.busy = true;
    this.halt(id);
    const p = this.besidePoint(id), coming = `to:${id}`, done = () => { it.busy = false; off(); };
    let here = false;
    const wait = sc.time.addEvent({ delay: 200, loop: true, callback: () => {
      if (!here && sc.brain.busyWith(coming)) return;
      wait.remove();
      if (!here) done();
    } });
    sc.brain.setPlan([{ walk: p }, { pose: 'happy', ms: 300, call: () => { here = true; sc.lara.face(it.img.x - sc.lara.x); there(it, done); } }], coming);
  }
}
