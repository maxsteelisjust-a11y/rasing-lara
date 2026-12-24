// The friends in a place (systems/whereabouts.js says who): lit like the place, breathing gently, with a "!" above their head when they have a quest to give or to hand in and a 💗 when a big
// heart scene waits (a tap plays that one first). They come and go with the clock. At their own place they stand at their spot; in the park and in town they walk about (scenes/strolls.js).
// A friend who visits the house (data/visits.js, scenes/roomVisit.js) stands here too: walks in at the door, may lean or sit up on something. Tap one: Lara trots over and the talk starts (ui/visitorTalk.js). Their activity runs here too
// (Gojo's orb fetch: he throws, she runs to it and brings it back).
import { bus } from '../core/bus.js';
import { ensure, info } from '../core/assets.js';
import { liveEntries } from '../core/content.js';
import { friends } from '../systems/friends.js';
import { whereabouts } from '../systems/whereabouts.js';
import { bigScenes } from '../systems/bigScenes.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { state } from '../core/state.js';
import { VISITORS, MOMENTS, MOMENT_FALLBACK } from '../data/visitors.js';
import { presentJob } from '../systems/presentJob.js';
import { JOB_TEXT } from '../data/presentJob.js';
import { VISITORS as FIT, VIEW } from '../data/roomFit.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { HOUSE } from '../data/rooms.js';
import { WAYS_IN } from '../data/visits.js';
import { visits } from '../systems/visits.js';
import { playTake } from './presentJobScenes.js';
import { Strolls } from './strolls.js';
import { headOf } from './friendBubble.js';
import { seenBox, herBox, hides } from '../core/cover.js';

const CHECK_MS = 3000;       // how often arrivals / departures and the "!" are checked
const LARA_HALF = 0.5;       // half of Lara's width, as a share of her height there
const GLIDE_MS = 4.2;        // a friend in a hurry walks: ms per room unit
const STEP = { units: 26, up: 7, tilt: 2.4 };   // one step of a walk: how long, how high, how much they sway
const AIR = 8;               // room units between a visitor and Lara standing beside them
const ORB_REACH = { x: [220, 320], y: [40, 160] };   // a place can have its own (data/zones.js orbReach)
const ORB = 'items/throw_orb', ORB_SIZE = 0.25;   // its picture, and its height next to Lara

const picturesOf = (v) => [...Object.values(v.sprites), v.portrait];
/** The pictures a place needs: of everybody who is there or comes soon (whoever comes later fetches theirs then). */
export const visitorImages = (place) => liveEntries(VISITORS).filter(([id]) => whereabouts.soon(id, place)).flatMap(([, v]) => picturesOf(v));

/** Scale that makes a visitor's standing picture `size` (× the Visitor size setting) × Lara's height at y. Every moment picture uses this same scale, so
 *  seated and crouching pictures stay shorter than standing ones instead of being stretched to full height. */
export function standScale(scene, id, size, y) {
  const mul = VISITORS[id].fixedSize ? 1 : state.settings.visitorSize ?? FIT.size.base;
  return (size * mul * FIT.scale * scene.props.laraHeightAt(y)) / scene.textures.get(VISITORS[id].sprites.idle).getSourceImage().height;
}

/** How far apart a visitor's middle and Lara's middle are when they stand side by side at y (from the visitor's standing picture). */
export function besideGap(scene, id, size, y) {
  const m = info(VISITORS[id].sprites.idle), [left, , right] = m.ink || [0, 0, m.w];
  return Math.max(right - m.w / 2, m.w / 2 - left) * standScale(scene, id, size, y) + scene.props.laraHeightAt(y) * LARA_HALF + AIR;
}

export class Visitors {
  constructor(room) {
    this.room = room;
    this.list = {};      // id → { img, mark, shadow, busy (in a talk or a scene), way (walking: stop it with halt) }
    if (!HOUSE.includes(room.place) && !room.room.stroll && !liveEntries(VISITORS).some(([, v]) => v.den?.zone === room.place)) return;   // at home somebody may come by any time
    this.strolls = room.room.stroll ? new Strolls(room, this) : null;
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const offs = [bus.on('quest:done', () => this.sync()), bus.on('friend:heart', () => this.sync()), bus.on('visitors:size', () => this.resize())];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  heightAt(y) { return this.room.props.laraHeightAt(y); }

  /** A first-meeting scene plays: everyone else steps out of the picture (and cannot be tapped) until it is over. */
  hush(on) {
    this.hushed = on;
    this.room.visit?.hush(on);
    this.strolls?.hush(on);
    for (const [id, it] of Object.entries(this.list)) {
      if (on) this.halt(id);
      this.room.tweens.add({ targets: it.img, alpha: on ? 0 : 1, duration: 400 });
      this.room.tweens.add({ targets: it.shadow, alpha: on ? 0 : 0.35, duration: 400 });
      if (it.img.input) it.img.input.enabled = !on;
      it.mark?.setVisible(!on);
    }
  }

  /** Who is here now? The room calls it once everything else stands, then every few seconds. */
  sync() {
    if (this.hushed) return;
    const sc = this.room;
    for (const [id] of liveEntries(VISITORS)) {
      const here = whereabouts.in(id, sc.place), it = this.list[id];
      if (here && !it) this.arrive(id);
      else if (!here && it && !it.busy) this.leave(id);
      this.mark(id);
      if (this.list[id]) this.list[id].img.setTint(sc.props.tintColor ?? 0xffffff);
    }
  }

  arrive(id) {
    const v = VISITORS[id], sc = this.room, stand = whereabouts.stand(id, sc.place);
    if (!sc.textures.exists(v.sprites.idle)) { ensure(picturesOf(v)).then(() => sc.sys.isActive() && this.sync()); return; }
    const spot = stand.spot || this.strolls.spotFor(id);
    if (!spot) return;   // no room just now: tried again at the next look
    const [x, y] = spot, img = sc.add.image(x, y, whereabouts.look(id)).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y);
    img.setInteractive({ pixelPerfect: true, alphaTolerance: 60 }).setData('tap', () => this.tap(id));
    const shadow = sc.add.image(x, y - 2, 'contact-shadow').setAlpha(0.35).setDepth(FLOOR_DEPTH + y - 1);
    this.list[id] = { img, shadow, mark: null };
    this.fit(id);
    sc.tweens.add({ targets: [img, shadow], alpha: { from: 0, to: (t) => (t === shadow ? 0.35 : 1) }, duration: 500 });
    if (!stand.visit) { this.pose(id, 'wave', 1500); return; }
    if (visits.fresh) { this.place(id, WAYS_IN[sc.place]); this.settle(id); }
  }

  // ---- moving about -------------------------------------------------------------------------------
  /** Put them somewhere: size, depth, shadow and mark follow. */
  place(id, [x, y]) {
    const { img, shadow, mark } = this.list[id];
    img.setPosition(x, y).setDepth(FLOOR_DEPTH + y).setScale(standScale(this.room, id, VISITORS[id].size, y));
    shadow.setPosition(x, y - 2).setDepth(FLOOR_DEPTH + y - 1);
    if (mark) this.overHead(mark, img);
  }

  /** Walk to a spot on the floor step by step, or hop there (`up`: onto or off a seat); pace = ms per room unit. Resolves when they are there, or stopped on the way (halt). */
  glide(id, [x, y], up = false, pace = GLIDE_MS) {
    const it = this.list[id], sc = this.room, from = { x: it.img.x, y: it.img.y }, far = Math.hypot(x - from.x, y - from.y), ms = up ? 380 : Math.max(350, far * pace), t = { k: 0 };
    this.halt(id);
    if (far < 4) return Promise.resolve();
    clearTimeout(it.back);
    sc.tweens.killTweensOf(it.img);
    if (!this.hushed) it.img.setAlpha(1);
    const stride = Math.PI / (STEP.units * sc.scaleAt(from.y));
    const { sprites, out = 'idle' } = VISITORS[id], onFoot = sprites.trot || (whereabouts.stand(id, sc.place)?.visit ? sprites[out] : whereabouts.look(id));
    it.img.setTexture(up ? sprites.idle : onFoot).setAngle(0).setFlipX(!up && !!sprites.trot && x < from.x);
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
    this.place(id, [it.img.x, it.shadow.y + 2]);
    this.fit(id);
  }

  /** A scene is about to start: whoever is in it walks to their first spot in it, so nobody jumps. */
  async toPlaces(steps) {
    await Promise.all(Object.keys(this.list).map((id) => {
      const at = steps.find((s) => s.actor === id)?.at;
      return at && at[1] >= this.room.room.floor.top && !whereabouts.stand(id, this.room.place)?.visit ? this.glide(id, at) : null;
    }));
  }

  /** To where they stand today (by way of the floor in front of a seat), and make themselves at home. */
  async settle(id) {
    const it = this.list[id], stand = whereabouts.stand(id, this.room.place);
    it.busy = true;
    if (stand.beside && Math.abs(it.img.x - stand.spot[0]) > 60) await this.glide(id, stand.beside);
    await this.glide(id, stand.spot, !!stand.beside || it.up);
    it.busy = false;
    it.up = !!stand.beside;
    if (this.list[id] === it) { this.fit(id); this.mark(id); }
  }

  /** Standing picture at the current size, with its shadow and its breathing. */
  fit(id) {
    const { img, shadow } = this.list[id], v = VISITORS[id], sc = this.room, stand = whereabouts.stand(id, sc.place);
    img.setTexture(whereabouts.look(id)).setScale(standScale(sc, id, v.size, img.y)).setAngle(stand?.lean || 0).setFlipX(!!stand?.flip);
    shadow.setDisplaySize(img.displayWidth * 0.8, img.displayWidth * 0.16);
    sc.tweens.add({ targets: img, scaleY: img.scaleY * 1.015, duration: 1600, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  /** The Visitor size setting moved: everyone standing here is drawn again. */
  resize() {
    this.strolls?.replan();
    for (const [id, it] of Object.entries(this.list)) {
      this.halt(id);
      clearTimeout(it.back);
      this.room.tweens.killTweensOf(it.img);
      it.img.setAlpha(this.hushed ? 0 : 1);
      this.fit(id);
      it.mark?.destroy();
      it.mark = null;
      if (!this.hushed) this.mark(id);
    }
  }

  leave(id) {
    const it = this.list[id], sc = this.room;
    this.halt(id);
    delete this.list[id];
    clearTimeout(it.back);
    it.mark?.destroy();
    sc.tweens.add({ targets: [it.img, it.shadow], alpha: 0, duration: 600, onComplete: () => { it.img.destroy(); it.shadow.destroy(); } });
  }

  /** The 8 or 10 heart scene that starts with a tap on this friend, or null. */
  bigScene(id) { const s = bigScenes.due(id); return s && !BIG_SCENES[s].mark && bigScenes.place(s) === this.room.place ? s : null; }

  /** "!" above their head while a quest waits (new or ready to hand in), 💗 while a big scene does, 🎁 while the Present Job wants theirs. */
  mark(id) {
    const it = this.list[id];
    if (!it) return;
    const st = friends.questState(id), want = presentJob.can(id) ? JOB_TEXT.icon : this.bigScene(id) ? '💗' : (st === 'new' || st === 'ready') && friends.fits(id, this.room.place) ? '!' : null;
    if (it.mark && it.mark.name !== want) { it.mark.destroy(); it.mark = null; }
    if (want && !it.mark) {
      const sc = this.room, t = sc.add.text(0, 0, want, { fontFamily: 'Trebuchet MS', fontSize: '34px', fontStyle: 'bold', color: '#ffffff', stroke: '#d9789f', strokeThickness: 8 }).setOrigin(0.5, 1);
      it.mark = sc.add.container(0, 0, [t]).setName(want).setDepth(20000);
      sc.tweens.add({ targets: t, y: -8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.overHead(it.mark, it.img);
    }
  }
  overHead(mark, img) { const h = headOf(img); mark.setPosition(h.x, h.y - 14); }

  /** Show a moment picture for ms, then back to standing. `name` is a moment (wave, liked, bye…) or a kind of line
   *  (greet, chat… see MOMENTS in data/visitors.js); a visitor without that picture falls back (MOMENT_FALLBACK), then idle. */
  pose(id, name, ms = 1200) {
    const it = this.list[id], v = VISITORS[id];
    if (!it) return;
    const moment = MOMENTS[name] || name;
    const key = [moment, ...(MOMENT_FALLBACK[moment] || [])].map((n) => v.sprites[n]).find(Boolean);
    if (!key || key === whereabouts.look(id) || !this.room.textures.exists(key)) return;
    it.img.setTexture(key).setScale(standScale(this.room, id, v.size, it.img.y)).setAngle(0);
    clearTimeout(it.back);
    it.back = setTimeout(() => { if (it.img.active) it.img.setTexture(whereabouts.look(id)).setScale(standScale(this.room, id, v.size, it.img.y)).setAngle(whereabouts.stand(id, this.room.place)?.lean || 0); }, ms);
  }

  /** p on the floor, kept far enough from the walls that all of her stays on screen. */
  inside(p) {
    const sc = this.room, f = sc.room.floor, half = sc.props.laraHeightAt(p.y) * LARA_HALF + 20;
    return sc.clampToFloor({ x: Phaser.Math.Clamp(p.x, f.left + half, f.right - half), y: p.y });
  }

  /** How much of Lara, standing at p, would be in front of or behind somebody (room units of width). */
  cover(p) {
    const h = this.room.props.laraHeightAt(p.y), half = h * LARA_HALF;
    let sum = 0;
    for (const { img } of Object.values(this.list)) {
      const wide = img.displayWidth * 0.4;
      if (p.y > img.y - img.displayHeight && p.y - h < img.y) sum += Math.max(0, Math.min(p.x + half, img.x + wide) - Math.max(p.x - half, img.x - wide));
    }
    return sum;
  }

  /** A friend who stays where they are and would hide Lara at p (in the park and in town they step aside by themselves), or undefined. */
  hider(p) {
    if (this.strolls || this.hushed) return undefined;
    const her = herBox(p, this.heightAt(p.y));
    return Object.values(this.list).find(({ img }) => img.y > p.y && hides(seenBox(info(img.texture.key), img.x, img.y, img.displayWidth, img.displayHeight, img.flipX), her) > VIEW.most);
  }

  /** p, or the nearest place beside whoever would hide her there. */
  outOfShade(p) {
    const it = this.hider(p);
    if (!it) return p;
    const f = this.room.room.floor, aside = (dir) => { for (let d = 20; d < 400; d += 20) { const q = this.room.clampToFloor({ x: p.x + dir * d, y: p.y }); if (q.x <= f.left || q.x >= f.right) return null; if (!this.hider(q)) return { ...q, d }; } return null; };
    const [a, b] = [aside(p.x < it.img.x ? -1 : 1), aside(p.x < it.img.x ? 1 : -1)], q = !a || (b && b.d < a.d) ? b : a;
    return q ? this.room.standPoint({ x: q.x, y: q.y }) : p;
  }

  /** Where Lara stands to talk: beside them, on the side she is coming from unless that one covers somebody more. */
  besidePoint(id) {
    const beside = whereabouts.stand(id, this.room.place)?.beside;
    if (beside) return this.inside({ x: beside[0], y: beside[1] });
    const { x, y } = this.list[id].img, gap = besideGap(this.room, id, VISITORS[id].size, y), side = this.room.lara.x < x ? -1 : 1;
    const spots = [side, -side].map((s) => this.inside({ x: x + s * gap, y: y + 10 }));
    return this.cover(spots[1]) < this.cover(spots[0]) ? spots[1] : spots[0];
  }

  /** Lara walks over and it starts: the Present Job, their big scene, or the talk. play = straight to their game (the dock of their own place, or on the way from the park). */
  tap(id, play = false) {
    const sc = this.room, it = this.list[id];
    if (!it || it.busy || sc.meetings.running || sc.touch.asleep()) return;
    it.busy = true;
    this.halt(id);   // they stop and wait for her
    const p = this.besidePoint(id), coming = `to:${id}`;
    let there = false;
    const wait = sc.time.addEvent({ delay: 200, loop: true, callback: () => {   // Daddy tapped something else on the way: they go on with their day, and can be tapped again
      if (!there && sc.brain.busyWith(coming)) return;
      wait.remove();
      if (!there) { it.busy = false; this.sync(); }
    } });
    sc.brain.setPlan([{ walk: p }, { pose: 'happy', ms: 300, call: () => {
      there = true;
      sc.lara.face(it.img.x - sc.lara.x);
      if (!play && presentJob.can(id)) { playTake(sc.meetings, id, [it.img.x, it.img.y]).finally(() => { it.busy = false; this.sync(); }); return; }
      const big = !play && this.bigScene(id);
      if (big) { sc.meetings.playBig(big).finally(() => { it.busy = false; this.sync(); }); return; }
      bus.emit('visitor:talk', { id, play, done: () => { it.busy = false; this.sync(); } });
    } }], coming);
  }

  /** Gojo's orb fetch: he throws, she runs to it, brings it back; resolves when she is back beside him. A clear layer keeps taps off meanwhile, as in every little scene: a tap on the grass would call her away for good. */
  async playOrb(id) {
    const sc = this.room, L = sc.lara;
    await ensure([ORB]);
    const it = this.list[id];
    if (!it || !sc.sys.isActive()) return;
    const layer = document.createElement('div');
    layer.className = 'cutscene';
    document.getElementById('app').append(layer);
    await new Promise((done) => {
      sc.events.once('shutdown', done);
      const f = sc.room.floor, from = { x: it.img.x, y: it.img.y - it.img.displayHeight * 0.6 };
      const dir = it.img.x > (f.left + f.right) / 2 ? -1 : 1;
      const reach = sc.room.orbReach || ORB_REACH;
      const landings = Array.from({ length: 12 }, () => this.inside({ x: it.img.x + dir * Phaser.Math.Between(...reach.x), y: it.img.y + Phaser.Math.Between(...reach.y) }));
      const to = landings.reduce((a, b) => (this.cover(b) < this.cover(a) ? b : a));
      this.pose(id, 'throw', 900);
      const orb = sc.add.image(from.x, from.y, ORB).setDepth(20000);
      orb.setScale((this.heightAt(to.y) * ORB_SIZE) / orb.height);
      sc.tweens.add({ targets: orb, x: to.x, angle: dir * 360, duration: 700, ease: 'Sine.easeOut' });
      sc.tweens.add({ targets: orb, y: { from: from.y, to: to.y - 8 }, duration: 700, ease: 'Quad.easeIn' });
      const back = this.besidePoint(id);
      sc.brain.setPlan([
        { pose: 'bow', ms: 400 },
        { walk: to, run: true },
        { pose: 'happy', ms: 500, call: () => { orb.destroy(); sc.fx('magic_twinkle', to, 0.7); L.hop(20); } },
        { walk: back, run: true },
        { pose: 'happy', ms: 700, call: () => { L.face(it.img.x - L.x); this.pose(id, 'celebrate', 1400); sc.fx('happy_bounce', L); done(); } },
        { pose: 'idle', ms: 3000 },
      ]);
    });
    layer.remove();
  }
}
