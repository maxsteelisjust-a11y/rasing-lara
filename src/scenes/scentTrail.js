// A trail of paw prints in one of the places outside (data/scents.js, once a game day: systems/scents.js). One print shows at a time: a tap, Lara trots there and sniffs, the next one shows; at the last
// one she digs up what lies there (ui/cardReveal.js). The better she tracks, the longer the trail and the fainter the prints; a wiggling nose shows the next one, sooner or later. No clock, no losing: whatever
// comes in between, the print is still there. Where they lie: systems/trailPlan.js.
import manifest from '../../assets/manifest.js';
import { bus } from '../core/bus.js';
import { lying, overlap } from '../core/layout.js';
import { SCENTS, KEEPSAKES, SMELLS, SCENT_TEXT as T } from '../data/scents.js';
import { decor } from '../systems/decor.js';
import { help } from '../systems/help.js';
import { scents } from '../systems/scents.js';
import { trailPlan } from '../systems/trailPlan.js';
import { thingsAbout } from './strolls.js';
import { addNote } from '../ui/notes.js';
import { news, toast } from '../ui/toast.js';

const PRINT = 'particles/px_paws_1';
export const TRAIL_IMAGES = [PRINT, 'items/soil_mound', 'fx/sniff_puff'];
const TAP = 76, SIZE = 0.26;                      // least tap area (room units), a print's width next to Lara's height there
const CHECK_MS = 3000, PULSE_MS = 700;
const pick = (list) => list[Math.floor(Math.random() * list.length)];

export class ScentTrail {
  constructor(room) {
    this.room = room;
    this.on = null;        // { thing, points, i, look }
    if (!SCENTS.zones.includes(room.place)) return;
    this.timer = room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const off = bus.on('skill:up', () => this.sync());
    room.events.once('shutdown', off);
  }

  /** Lay today's trail if it is here; no prints while a scene plays; something came to lie or stand on the next print: the rest of the trail goes another way. Called once Lara is in the room. */
  sync() {
    const sc = this.room, now = SCENTS.zones.includes(sc.place) && !sc.leaving && scents.here(sc.place), busy = !!sc.meetings.running;
    if (this.taking) return;
    if (!now) { this.clear(); return; }
    this.show(!busy);
    if (busy || !sc.lara || sc.brain.busyWith(this)) return;
    if (!this.on) {
      const look = scents.look(), points = this.way(look.n);
      if (!points.length) return;
      this.on = { thing: now.thing, points, i: 0, look };
      this.lay();
      if (help.first('scent')) toast(T.tip, 2800);
    } else if (this.inTheWay().some((b) => overlap(b, this.box))) {
      const rest = this.way(this.on.points.length - this.on.i);
      if (!rest.length) return;
      this.on.points = [...this.on.points.slice(0, this.on.i), ...rest];
      this.unlay();
      this.lay();
    }
  }

  /** The next n prints, from where she stands. */
  way(n) {
    const sc = this.room, picks = Object.fromEntries(Object.keys(sc.room.slots || {}).map((slot) => [slot, decor.chosen(sc.place, slot)])), r = TAP / 2;
    const avoid = this.inTheWay().map((b) => ({ x0: b.x0 - r, x1: b.x1 + r, y0: b.y0 - r, y1: b.y1 + r }));
    return trailPlan({ floor: sc.room.floor, free: lying(manifest, sc.place, picks), from: [sc.lara.x, sc.lara.y], n, first: SCENTS.first, step: SCENTS.step, tall: (y) => sc.props.laraHeightAt(y), avoid });
  }

  /** What stands or lies about just now: a crack, lost things, the marks of scenes, friends who are not on the move. */
  inTheWay() {
    const sc = this.room, list = Object.values(sc.visitors.list).filter((it) => it.img.active && !it.way);
    return [...thingsAbout(sc), ...list.map(({ img, shadow }) => { const b = img.getBounds(), w = b.width * 0.2; return { x0: b.left + w, x1: b.right - w, y0: b.top + b.height * 0.3, y1: Math.max(b.bottom, shadow.y) }; })];
  }

  /** Friends on foot keep off the print that shows (scenes/strolls.js). */
  get box() {
    if (!this.on) return null;
    const [x, y] = this.on.points[this.on.i], r = TAP / 2;
    return { x0: x - r, x1: x + r, y0: y - r, y1: y + r };
  }

  /** Put up print i. */
  lay() {
    const sc = this.room, { points, i, look } = this.on, [x, y] = points[i], next = points[i + 1] || points[i - 1] || [x + 1, y];
    const turn = Phaser.Math.Clamp(Phaser.Math.RadToDeg(Math.atan2(next[1] - y, next[0] - x)) / 6, -20, 20) * (points[i + 1] ? 1 : -1);
    const img = this.print = sc.add.image(x, y, PRINT).setDepth(5.5).setAngle(turn);
    const k = (SIZE * sc.props.laraHeightAt(y)) / img.width, pad = TAP / k, w = Math.max(img.width, pad), h = Math.max(img.height, pad);
    img.setScale(k, k * 0.8).setTint(sc.props.tintColor ?? 0xffffff).setAlpha(0);
    img.setInteractive(new Phaser.Geom.Rectangle((img.width - w) / 2, (img.height - h / 0.8) / 2, w, h / 0.8), Phaser.Geom.Rectangle.Contains).setData('tap', () => this.tap());
    sc.tweens.add({ targets: img, alpha: look.fade, duration: 380 });
    const nose = sc.add.text(0, 0, '👃', { fontFamily: 'system-ui, sans-serif', fontSize: '25px', padding: { x: 4, y: 6 } }).setOrigin(0.5);
    const badge = sc.add.graphics().fillStyle(0xfff7fb, 0.92).fillCircle(0, 0, 23).fillTriangle(-8, 20, 8, 20, 0, 32).lineStyle(2.5, 0xe08bb4, 1).strokeCircle(0, 0, 23);
    this.nose = sc.add.container(x, y - 56, [badge, nose]).setDepth(20000).setAlpha(0).setInteractive(new Phaser.Geom.Circle(0, 0, 36), Phaser.Geom.Circle.Contains).setData('tap', () => this.tap());   // in front of everybody: it always finds the print
    sc.tweens.add({ targets: this.nose, alpha: 1, delay: i ? look.hint : 0, duration: 260 });      // the first one is easy to see: this is where it begins
    sc.tweens.add({ targets: nose, angle: { from: -9, to: 9 }, duration: PULSE_MS / 3, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    sc.tweens.add({ targets: this.nose, y: y - 66, duration: PULSE_MS, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  show(on) { for (const o of [this.print, this.nose]) if (o) { o.setVisible(on); if (o.input) o.input.enabled = on; } }
  /** The light of the hour, as on everything that lies about. */
  tint(color) { this.print?.setTint(color); }

  tap() {
    const sc = this.room, on = this.on, [x, y] = on.points[on.i];
    if (this.taking || sc.touch.asleep() || sc.brain.onWay(on.points[on.i])) return;
    const side = sc.lara.x < x ? -1 : 1, last = on.i === on.points.length - 1;
    this.nose.setVisible(false);
    sc.brain.goDo(on.points[on.i], [{ walk: sc.clampToFloor({ x: x + side * 26, y: y + 6 }) },
      { pose: 'sniff', ms: 620, call: () => { sc.lara.face(x - sc.lara.x || 1); sc.fx('sniff_puff', { x, y: y - 14 }, 0.9); if (!on.i) sc.lara.say(on.thing ? KEEPSAKES[on.thing].smell : pick(SMELLS)); } },
      { pose: last ? 'pounce' : 'look', ms: last ? 700 : 260, call: () => (last ? this.dig() : this.next()) }], this);
  }

  next() {
    if (!this.on || this.taking) return;
    const { print, nose } = this, sc = this.room;
    nose.destroy();
    print.disableInteractive();
    sc.tweens.add({ targets: print, alpha: 0, duration: 900, onComplete: () => print.destroy() });
    this.on.i++;
    this.lay();
  }

  /** The end of the trail: she digs, and there it is. What she found never hangs on her plan. */
  dig() {
    if (!this.on || this.taking) return;
    this.taking = true;
    const sc = this.room, [x, y] = this.on.points.at(-1), L = sc.lara;
    const mound = sc.add.image(x, y + 4, 'items/soil_mound').setOrigin(0.5, 0.9).setDepth(6).setTint(sc.props.tintColor ?? 0xffffff), k = (0.34 * sc.props.laraHeightAt(y)) / mound.width;
    mound.setScale(0.01);
    sc.tweens.add({ targets: mound, scale: k, duration: 420, ease: 'Back.easeOut' });
    sc.fx('landing_poof', { x, y }, 0.9);
    this.clear();
    const r = scents.finish();
    sc.time.delayedCall(700, () => { sc.fx('magic_twinkle', { x, y: y - 20 }, 1.2); sc.brain.setPlan([{ pose: 'celebrate', ms: 1300, fx: 'happy_bounce', call: () => L.hop(30) }, { pose: 'idle', ms: 2500 }]); });
    sc.time.delayedCall(1500, () => {
      this.taking = false;
      sc.tweens.add({ targets: mound, alpha: 0, delay: 1500, duration: 1000, onComplete: () => mound.destroy() });
      if (r) this.tell(r);
    });
  }

  tell({ finds, thing, full, cap }) {
    if (thing) addNote('👃', T.found(KEEPSAKES[thing].name));
    bus.emit('finds:show', finds);
    const off = bus.on('finds:done', () => { off(); if (full) { addNote('🧦', T.full); news(`🧦 ${T.full}`, 3400); } if (cap) news(T.cap(cap), 3200); });
  }

  unlay() { this.print?.destroy(); this.nose?.destroy(); this.print = this.nose = null; }
  clear() { this.unlay(); this.on = null; }
}
