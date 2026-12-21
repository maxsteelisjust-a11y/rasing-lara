// Room exits (data/rooms.js `exits`): a soft sign at each way out, doorways Daddy can tap, and the edge slide:
// when Lara is near a floor edge while Daddy points at the edge strip (tap or hold there, or past the floor), or
// reaches a tapped doorway, the next room slides in (core/scenes.js). The strip is generous (ZONE) for rooms that
// are open; places that are not open yet keep the strict edge and say so instead.
import { scenes } from '../core/scenes.js';
import { bus } from '../core/bus.js';
import { ROOMS, SOON } from '../data/rooms.js';
import { toast } from '../ui/toast.js';
import { skills } from '../systems/skills.js';
import { places } from '../systems/places.js';
import { FONT } from '../minigames/feedback.js';

const SIDES = { left: -1, right: 1 };   // any other exit (`down`, a tent door…) is tap only: a sign or doorway, no edge push
const sideOf = (name) => SIDES[name] || 0;
const nameOf = (side) => (side < 0 ? 'left' : side > 0 ? 'right' : 'down');
const EDGE = 8;           // how close to the floor edge counts as "at the edge" (places that are not open yet)
const ZONE = 80;          // open rooms: pointing this far in from the floor edge (and being that near it) is a way out
const TAP_MIN = [120, 84]; // a sign's tap area is at least this big (width, height)
const DOOR_PAD = 36;      // doorways can be tapped this far outside the painted door
const STEP_IN = 110;      // how far she walks into a room after coming in

export class RoomExits {
  constructor(room) {
    this.room = room;
    this.push = 0;          // -1 / 1 while Daddy points past the left / right floor edge
    this.pending = null;    // a doorway she is walking to
    this.quietUntil = 0;
    this.signs = [];
    for (const [name, ex] of Object.entries(room.room.exits || {})) this.build(name, ex);
    this.refresh();
    const off = bus.on('friend:heart', () => this.refresh());
    room.events.once('shutdown', off);
  }

  /** An exit by name ('left', 'down', 'stage'…) or by side (-1 / 1 / 0). */
  exit(key) { return this.room.room.exits?.[typeof key === 'string' ? key : nameOf(key)]; }

  /** Ways into places that are still shut stay hidden (the circus tent appears once Pierrot is a friend). */
  refresh() {
    for (const { name, objs } of this.signs) {
      const open = places.open(this.exit(name).to);
      const was = objs[0].visible;
      objs.forEach((o) => { o.setVisible(open); if (o.input) o.input.enabled = open; });
      if (open && !was && this.shown) toast('🎪 A striped tent has appeared… follow the sign!', 3200);
    }
    this.shown = true;
  }

  /** How far in from the floor edge counts as the way out: a wide strip for open rooms, the bare edge otherwise. */
  reach(side) { const ex = this.exit(side); return ROOMS[ex?.to] && skills.meets(ex.gate) ? ZONE : EDGE; }

  /** The point she walks to for an exit: its doorway spot, or the floor edge at her height. */
  spotFor(key) {
    const ex = this.exit(key), side = typeof key === 'string' ? sideOf(key) : key, f = this.room.room.floor, L = this.room.lara;
    if (ex?.spot) return { x: ex.spot[0], y: ex.spot[1] };
    return { x: side < 0 ? f.left : f.right, y: Phaser.Math.Clamp(L?.y ?? this.room.room.home.y, f.top, f.bottom) };
  }

  build(name, ex) {
    const sc = this.room, f = sc.room.floor, side = sideOf(name);
    const label = side < 0 ? `‹ ${ex.label}` : side > 0 ? `${ex.label} ›` : ex.label;
    const at = ex.sign ? { x: ex.sign[0], y: ex.sign[1] } : ex.door ? { x: ex.door.x, y: ex.door.y + ex.door.h * 0.18 } : { x: side < 0 ? f.left + 34 : f.right - 34, y: f.top + (f.bottom - f.top) * 0.42 };
    const t = sc.add.text(0, 0, label, { fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: '#7a3b66' }).setOrigin(0.5);
    const bg = sc.add.graphics().fillStyle(0xfff7fb, 0.88).fillRoundedRect(-t.width / 2 - 12, -17, t.width + 24, 34, 17)
      .lineStyle(2, 0xe8b8d2, 1).strokeRoundedRect(-t.width / 2 - 12, -17, t.width + 24, 34, 17);
    const sign = sc.add.container(at.x, at.y, [bg, t]).setDepth(2600).setAlpha(0.85).setSize(t.width + 24, 34);
    sc.tweens.add({ targets: sign, y: at.y - 6, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const go = () => this.walkOut(name);
    sign.setSize(Math.max(t.width + 24, TAP_MIN[0]), TAP_MIN[1]).setInteractive().setData('tap', go);
    const objs = [sign];
    if (ex.door) {
      const d = ex.door;
      objs.push(sc.add.zone(d.x, d.y, d.w + DOOR_PAD * 2, d.h + DOOR_PAD).setDepth(50).setInteractive().setData('tap', go));
    }
    this.signs.push({ name, objs });
  }

  /** Daddy tapped a sign or doorway: she trots there and through. */
  walkOut(name) {
    const b = this.room.brain;
    if (b.sleeping) return;
    const p = this.spotFor(name);
    b.command(p);
    this.room.tapMark(p);
    this.pending = { name, p, t: this.room.time.now };
    this.push = sideOf(name);
  }

  /** Where Daddy points (tap or held finger, before it is kept on the floor). */
  aim(raw) {
    const f = this.room.room.floor;
    this.push = this.exit(-1) && raw.x < f.left + (this.reach(-1) > EDGE ? ZONE : -4) ? -1
      : this.exit(1) && raw.x > f.right - (this.reach(1) > EDGE ? ZONE : -4) ? 1 : 0;
    if (!this.push) this.pending = null;
  }

  /** Where she appears when she comes in from `enter.side`, and the spot she walks to. */
  entry(enter) {
    const r = this.room.room, f = r.floor, side = enter.side, ex = this.exit(side);
    const e = r.entries?.[enter.from];
    if (e) return { start: { x: e.start[0], y: e.start[1] }, to: { x: e.to[0], y: e.to[1] }, door: e.door !== false };
    const from = ROOMS[enter.from]?.floor;
    const share = from ? Phaser.Math.Clamp((enter.y - from.top) / (from.bottom - from.top), 0, 1) : 0.6;
    if (ex?.spot) {
      const s = { x: ex.spot[0], y: ex.spot[1] };
      return { start: s, to: { x: s.x - side * STEP_IN, y: Math.min(f.bottom, s.y + 40) }, door: true };
    }
    const y = f.top + share * (f.bottom - f.top);
    return { start: { x: side < 0 ? f.left - 150 : f.right + 150, y }, to: { x: side < 0 ? f.left + STEP_IN : f.right - STEP_IN, y } };
  }

  update() {
    const sc = this.room, L = sc.lara, b = sc.brain;
    if (sc.leaving || b.sleeping || sc.time.now < this.quietUntil) return;
    if (this.pending) {
      const p = this.pending.p;
      if (Math.hypot(L.x - p.x, L.y - p.y) < 12) { this.through(this.pending.name); return; }
      const g = b.goal;
      if (sc.time.now - this.pending.t > 400 && !(g && g.x === p.x && g.y === p.y)) this.pending = null;
    }
    if (!this.push) return;
    const f = sc.room.floor, edge = this.push < 0 ? f.left : f.right;
    if (Math.abs(L.x - edge) < this.reach(this.push) && this.exit(this.push)) this.through(this.push);
  }

  /** Go through an exit (by name, or by side for the edge slide). */
  through(key) {
    const ex = this.exit(key), side = typeof key === 'string' ? sideOf(key) : key;
    this.pending = null;
    this.push = 0;
    if (!ex) return;
    const shut = !skills.meets(ex.gate);
    if (ROOMS[ex.to] && !shut && places.open(ex.to)) { scenes.go(ex.to, side); return; }
    this.quietUntil = this.room.time.now + 2500;
    toast(shut ? skills.needText(ex.gate) : SOON[ex.to] || 'Not open yet ✨', 2400);
    if (shut) bus.emit('gate:blocked', { to: ex.to, gate: ex.gate });   // a meeting may start here (data/meetings.js)
    this.room.brain.setPlan([{ pose: 'tilt', ms: 1200 }, { walk: { x: this.room.lara.x - side * 70, y: this.room.lara.y } }, { pose: 'idle', ms: 2500 }]);
  }

  /** Prefetch the rooms next door, so walking through is instant. */
  prefetch(ensure, propImages) {
    const keys = [];
    for (const ex of Object.values(this.room.room.exits || {})) {
      const r = ROOMS[ex.to];
      if (r && places.open(ex.to)) keys.push(r.day, r.night, ...propImages(ex.to, r));
    }
    ensure(this.room, keys);
  }
}
