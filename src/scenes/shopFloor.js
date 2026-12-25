// The world side of a job in town (a zone with a `counter` in data/zones.js: the bakery, the Noodle Bar): the counter's front drawn over whoever stands behind it, the
// little duck, and for a shift: customers walking in from the street, the tray on the counter, Lara fetching it and handing it over, the goose. The running gags are
// scenes/shopGags.js, the screen and the order of things are ui/shift.js. Every method here just acts something out and resolves when it is done.
import { ensure } from '../core/assets.js';
import { WORLD } from '../data/camera.js';
import { FOLK } from '../data/townsfolk.js';
import { VISITORS } from '../data/visitors.js';
import { ACTORS } from '../data/meetings.js';
import { jobAt } from '../systems/jobs.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { standScale } from './figures.js';
import { GAGS } from './shopGags.js';

const HOLD = { shift: true };
const DUCK = 'items/toy_duck', TRAY = 'items/tray';
const TRAY_W = 250, BASE = 104, TOP = 58, EXTRA = 78;                     // sizes on the counter, room units
const TOPS = [[[0, -40]], [[-24, -36], [26, -38]], [[-34, -30], [34, -32], [0, -56]]];   // where 1, 2 or 3 toppings lie on a flat base…
const inside = ({ y, spread: s }) => [[[0, y]], [[-s, y], [s, y]], [[-s, y + 5], [s, y + 5], [0, y - 9]]];   // …and in a bowl or on a plate (`lay` of the piece), clear of its rim
const GUEST_MOODS = { waiting: ['idle'], happy: ['liked', 'celebrate', 'wave'], grumpy: ['disliked', 'annoyed', 'sulk'] };
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export const shopImages = (place) => { const job = jobAt(place); return job ? [DUCK, TRAY, ...Object.values(job.def.pieces).map((p) => p.img)] : []; };

export class ShopFloor {
  constructor(room) {
    this.room = room;
    this.def = room.room.counter;
    if (!this.def) return;
    this.pieces = jobAt(room.place).def.pieces;
    const { bottom } = this.def, d = room.room.duck;
    this.depth = FLOOR_DEPTH + bottom;                                     // in front of everybody on the shop floor
    this.front = [];
    this.hangFront(room.room.day);
    this.hangNight();
    this.duck = room.add.image(d.x, d.y, DUCK).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + d.y);
    this.duck.setScale(d.h / this.duck.height).setInteractive().setData('tap', () => GAGS.squeak(this));
  }

  /** The counter once more, cut out of the room's picture, in front of everybody behind it. */
  hangFront(key) {
    const { room } = this, { top, bottom } = this.def, src = room.textures.get(key).getSourceImage(), k = src.height / WORLD.h;
    this.front.push(room.add.image(WORLD.w / 2, WORLD.h / 2, key).setDisplaySize(WORLD.w, WORLD.h).setCrop(0, top * k, src.width, (bottom - top) * k).setDepth(this.depth + this.front.length * 0.1));
  }
  /** Its night picture, once it is here (roomBackdrop.js). */
  hangNight() { const { day, night } = this.room.room; if (this.def && night !== day && this.front.length < 2 && this.room.textures.exists(night)) this.hangFront(night); }

  /** The counter and everybody in the shop follow the room's light. night = how much of the night picture shows. */
  applySky(night, tint) {
    if (!this.def) return;
    const shell = this.room.backdrop.light;
    this.front.forEach((f) => f.setTint(shell));
    this.front[1]?.setAlpha(night);
    this.duck.setTint(tint);
    this.who?.img.setTint(tint);
    this.goose?.setTint(tint);
  }

  // ---- Lara ----------------------------------------------------------------------------------
  pose(name, ms = 1e9) { this.room.brain.setPlan([{ pose: name, ms }, { pose: 'idle', ms: 1e9 }], HOLD); }
  /** Lara trots to a spot; resolves when she is there (or after a while, whatever happens). */
  walk([x, y]) {
    const sc = this.room;
    sc.brain.setPlan([{ walk: { x, y } }, { pose: 'idle', ms: 1e9 }], HOLD);
    return new Promise((done) => {
      const t0 = Date.now();
      const tick = () => (!sc.sys.isActive() || Math.hypot(sc.lara.x - x, sc.lara.y - y) < 10 || Date.now() - t0 > 5000 ? done() : requestAnimationFrame(tick));
      tick();
    });
  }
  async ready() { this.closed = false; this.room.exits.hush(true); await this.walk(this.room.room.work.wait); this.room.lara.face(1); }
  release() { if (this.room.brain.busyWith(HOLD)) this.room.brain.setPlan([{ pose: 'happy', ms: 900 }, { pose: 'idle', ms: 1500 }]); }

  // ---- a customer ----------------------------------------------------------------------------
  keysOf({ who, guest }) {
    const mood = (names) => { const sp = VISITORS[who].sprites; return sp[names.find((n) => sp[n])] || sp.idle; };
    return Object.fromEntries(Object.keys(GUEST_MOODS).map((m) => [m, guest ? mood(GUEST_MOODS[m]) : `townsfolk/${who}_${m}`]));
  }

  scaleAt({ who, guest, keys }, y) {   // every mood is drawn at the size of the waiting picture
    if (guest) return standScale(this.room, who, VISITORS[who].size, y);
    return (FOLK[who].size * this.room.props.laraHeightAt(y)) / this.room.textures.get(keys.waiting).getSourceImage().height;
  }

  /** In through the street door, up to the counter. */
  async arrive(customer) {
    const sc = this.room, { from, at } = sc.room.work, c = { ...customer, keys: this.keysOf(customer) };
    const here = sc.still();
    await ensure(Object.values(c.keys));
    if (this.closed || !here()) return;
    c.img = sc.add.image(from[0], from[1], c.keys.waiting).setOrigin(0.5, 1).setAlpha(0).setTint(sc.props.tintColor ?? 0xffffff);
    this.who = c;
    await this.step(at, 1300);
    if (this.closed) return;
    this.breathe();
    await GAGS.arrive(this, FOLK[c.who]?.gag);
  }

  /** The customer hops along to a spot, growing as they come closer. */
  step([x, y], ms, alpha = 1) {
    const sc = this.room, c = this.who, x0 = c.img.x, y0 = c.img.y, hops = Math.round(ms / 260);
    c.breath?.remove();
    sc.tweens.add({ targets: c.img, alpha, duration: alpha ? 250 : ms, ease: alpha ? 'Linear' : 'Quad.easeIn' });
    return new Promise((done) => sc.tweens.addCounter({ from: 0, to: 1, duration: ms, ease: 'Sine.easeInOut',
      onUpdate: (tw) => {
        if (!c.img.active) return;
        const t = tw.getValue(), feet = y0 + (y - y0) * t;
        c.img.setPosition(x0 + (x - x0) * t, feet - Math.abs(Math.sin(t * hops * Math.PI)) * 10).setScale(this.scaleAt(c, feet)).setDepth(FLOOR_DEPTH + feet);
      }, onComplete: done }));
  }

  breathe() {
    const { img } = this.who;
    this.who.breath = this.room.tweens.add({ targets: img, scaleY: img.scaleY * 1.015, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  mood(name) {
    const c = this.who;
    c.breath?.remove();
    c.img.setTexture(c.keys[name]).setScale(this.scaleAt(c, this.room.room.work.at[1]));
    this.room.tweens.add({ targets: c.img, scaleX: c.img.scaleX * 1.06, scaleY: c.img.scaleY * 0.95, duration: 110, yoyo: true, onComplete: () => this.who === c && this.breathe() });
  }

  /** Out again (the gag gets the last word). */
  async leave() {
    const { from } = this.room.room.work, c = this.who;
    if (!c) return;
    await this.step(from, 1000, 0);
    this.dismiss(c);
  }

  dismiss(c) {
    c.idle?.remove();
    c.breath?.remove();
    c.img.destroy();
    if (this.who === c) this.who = null;
  }

  /** Where the order bubble's tail points (room units): just over the customer's head. */
  head() { const { at } = this.room.room.work, c = this.who; return { x: at[0], y: at[1] - (c ? c.img.height * this.scaleAt(c, at[1]) : 300) }; }

  // ---- the tray ------------------------------------------------------------------------------
  /** Lay these pieces on the tray (an empty list = an empty tray, null = no tray). */
  tray(pieces) {
    const sc = this.room, { pick } = sc.room.work, P = this.pieces;
    this.plate?.destroy();
    this.plate = null;
    if (!pieces) return;
    const img = (key, x, y, size, wide = false) => { const i = sc.add.image(x, y, key); return i.setScale(size / (wide ? i.width : Math.max(i.width, i.height))); };
    const tops = pieces.filter((id) => P[id].kind === 'topping'), base = pieces.find((id) => P[id].kind === 'base'), extra = pieces.find((id) => P[id].kind === 'extra');
    const lay = P[base]?.lay, spots = (lay ? inside(lay) : TOPS)[Math.min(tops.length, 3) - 1] || [], dx = extra ? -24 : 0;
    const all = [img(TRAY, 0, 0, TRAY_W, true)];
    if (base) all.push(img(P[base].img, dx, -34, BASE));
    tops.forEach((id, i) => { const [x, y] = spots[i] || [((i % 2) * 2 - 1) * 40, -14]; all.push(img(P[id].img, dx + x, (lay ? 0 : base ? -18 : 14) + y, lay?.size || TOP)); });
    if (extra) all.push(img(P[extra].img, 66, -34, EXTRA));
    this.plate = sc.add.container(pick[0], this.def.trayY, all).setDepth(this.depth + 1);
    this.base = P[base]?.img;
  }

  /** Bell: Lara fetches the tray, trots over and hands it to the customer. */
  async serve() {
    const sc = this.room, { pick, serve } = sc.room.work, L = sc.lara, plate = this.plate;
    await this.walk(pick);
    if (this.closed) return;
    L.hop(14);
    this.plate = null;
    sc.tweens.add({ targets: plate, x: L.x + 40, y: L.y - 90, scale: 0.35, alpha: 0, duration: 300, onComplete: () => plate.destroy() });
    await wait(260);
    if (this.closed) return;
    L.carry(this.base, 0.34);
    await this.walk(serve);
    if (this.closed) return;
    L.face(1);
    L.carry(null);
    const gift = sc.add.image(L.x + 60, L.y - 90, this.base).setDepth(this.depth - 1), { img } = this.who;
    gift.setScale(70 / gift.width);
    sc.tweens.add({ targets: gift, x: img.x, y: img.y - img.displayHeight * 0.45, duration: 320, ease: 'Quad.easeOut', onComplete: () => gift.destroy() });
    await wait(340);
  }

  /** How it went: the picture, Lara's face, an effect, the gag. */
  async react(stars) {
    const sc = this.room, good = stars > 1;
    this.mood(good ? 'happy' : 'grumpy');
    sc.fx(good ? 'happy_bounce' : 'surprise_bubble', this.head(), 1);
    this.pose(good ? 'happy' : 'tilt', 1400);
    if (stars === 3) sc.lara.hop(24);
    await GAGS.served(this, FOLK[this.who.who]?.gag, good);
  }

  // ---- the goose -----------------------------------------------------------------------------
  /** He pops up behind the counter, next to the tray. */
  async gooseIn(sprite) {
    const sc = this.room, keys = Object.values(ACTORS.goose.sprites);
    const here = sc.still();
    await ensure(keys);
    if (this.closed || !here()) return;
    const [x] = sc.room.work.pick;
    this.goose = sc.add.image(x + 40, this.def.top + 210, ACTORS.goose.sprites[sprite]).setOrigin(0.5, 1).setDepth(this.depth - 1);
    this.goose.setScale((sc.props.laraHeightAt(880) * 0.95) / this.goose.height).setTint(sc.props.tintColor ?? 0xffffff);
    sc.tweens.add({ targets: this.goose, y: this.def.top + 22, duration: 420, ease: 'Back.easeOut' });
    await wait(450);
  }
  gooseSprite(name) { this.goose?.setTexture(ACTORS.goose.sprites[name]); }
  /** Lara barks at him; he jumps. */
  bark() {
    const sc = this.room, g = this.goose;
    this.pose('howl', 500);
    sc.lara.say('Woof!', 700);
    sc.lara.hop(10);
    navigator.vibrate?.(10);
    if (g) sc.tweens.add({ targets: g, angle: { from: -8, to: 8 }, y: g.y - 12, duration: 70, yoyo: true, repeat: 1, onComplete: () => g.setAngle(0) });
  }
  async gooseOut() {
    const sc = this.room, g = this.goose;
    this.goose = null;
    if (!g) return;
    await new Promise((done) => sc.tweens.add({ targets: g, x: 790, duration: 700, ease: 'Quad.easeIn', onComplete: done }));
    g.destroy();
  }

  /** Clear everything a shift put here (it ended, or Daddy closed early). */
  clear() {
    this.closed = true;     // whatever is still being acted out stops here
    this.tray(null);
    if (this.who) this.dismiss(this.who);
    this.goose?.destroy();
    this.goose = null;
    this.room.lara.carry(null);
    this.room.exits.hush(false);
    this.release();
  }
}
