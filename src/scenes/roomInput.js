// Room touch: tap the floor = Lara walks there, hold the floor = she follows Daddy's finger (the dock fades while
// steering: bus 'steer'), tap Lara = her action ring (ui/ring.js; on her tail = startled), stroke Lara = petting the spot the
// stroke started on (actors/petting.js), hold on her while she sleeps = cuddle, tap a prop with an action
// (e.g. the toy basket) = that action, press and hold a piece of furniture still = its Decorate tab (her bed = a long sleep, ui/longSleep.js; a small ring fills). A tap near a way
// out, or the finger resting there while she follows it, takes her through (roomExits.js).
// During a tug game every swipe anywhere is a pull; while she waits to fetch, holding the floor aims the
// throw (dotted arch) and letting go throws (toyPlay.js).
// During a potty trip, the walk included, every tap is for her and cheers her on (roomPotty.js); only the ways out still work.
// Odin (roomOdin.js) comes after everything else under the finger: a tap or a stroke on him; moving on off him steers her as always.
// There is no drag-to-look: the camera always follows Lara (roomCamera.js).
import { STEER } from '../data/behaviours.js';
import { help } from '../systems/help.js';
import { toast } from '../ui/toast.js';
import { bus } from '../core/bus.js';
import { SLEEP_CUDDLE } from '../data/petting.js';

const TAP_TRAVEL = 22;   // finger travel (canvas px) still counted as a tap
const TAP_MS = 320;      // a press shorter than this is a tap (by the finger's own time, so a hitch of the phone never turns a tap into a long press)
const STROKE_STEP = 70;  // finger travel on Lara per petting "stroke"
const ODIN_STEP = 45, ODIN_FAR = 150;   // finger travel on Odin per stroke; so far from him (room units) the finger is after something else
const HOLD_RING = { from: 120, r: 46, up: 64, width: 9, track: 0xfff7fb, fill: 0x9b7be0 };   // the ring over the finger on her bed: it shows after this many ms
const BESIDE = { round: 30, above: 90 };     // room units: a tap so near round her is hers; so far above her head while she steps out of the tub
const AGAIN = 60;       // room units: so near the last tap on a thing a new one is the same finger, impatient
const TUG_STEP = 50;     // finger travel in one direction that counts as a tug pull (back and forth = 2)

export class RoomInput {
  constructor(room) {
    this.room = room;
    this.mode = null;      // 'lara' | 'cuddle' | 'floor' | 'prop' | 'follow' | 'tug' | 'aim' | 'potty' | 'odin'
    this.pointer = null;
    this.hushAt = 0;
    const inp = room.input;
    inp.on('pointerdown', (p, over) => this.down(p, over));
    inp.on('pointermove', (p) => this.move(p));
    inp.on('pointerup', (p) => this.up(p));
    inp.on('pointerupoutside', (p) => this.up(p));
    room.events.once('shutdown', () => { if (this.mode === 'follow') bus.emit('steer', false); });     // he led her out of the room: the dock comes back
  }

  /** World point under the finger right now (the camera may have moved since it went down). */
  world(p) { return this.room.cameras.main.getWorldPoint(p.x, p.y); }

  down(p, over) {
    this.pointer = p;
    this.downAt = this.room.time.now;
    this.travelled = 0;
    this.stroked = false;
    this.last = { x: p.x, y: p.y };
    const { lara, play, potty } = this.room;
    if (this.again(p)) { this.mode = 'again'; return; }
    if (play.capturing()) { this.mode = 'tug'; this.tugDir = 0; return; }
    if (play.aiming()) { this.mode = 'aim'; play.aimDown(this.world(p)); return; }
    if (potty.holding && !over.some((o) => o.getData?.('exit'))) { this.mode = 'potty'; return; }
    if (over[0]?.getData?.('odin')) over = this.beneath(p);
    if (over.includes(lara.img)) { this.mode = 'lara'; this.zone = this.room.petting.zoneAt(this.world(p)); return; }
    this.prop = over.find((o) => o.getData?.('tap')) || null;
    if (this.meantHer(this.world(p))) { this.prop = null; this.mode = 'lara'; this.zone = this.room.petting.zoneAt(this.world(p)); return; }
    this.slot = over.find((o) => o.getData?.('slot'))?.getData('slot') || null;   // furniture under the finger
    this.mode = this.prop?.getData('odin') ? 'odin' : this.prop ? 'prop' : 'floor';
  }

  /** An impatient finger where it has just been, while Lara is on her way to that thing or bends over it: she is at it already, this is no stroke and no new walk. */
  again(p) {
    const { brain } = this.room, at = this.asked && brain.onWay() && this.world(p);
    return !!at && Math.hypot(at.x - this.asked.x, at.y - this.asked.y) < AGAIN;
  }

  /** A tap that just misses her and falls on something painted behind her (the tub right after her bath) was for her, unless it is nearer to the middle of that thing. */
  meantHer({ x, y }) {
    const { lara, brain, painted } = this.room, d = this.prop && painted.defs[this.prop.getData('painted')];
    if (!d) return false;
    const b = lara.img.getBounds(), up = brain.busyWith('care') ? BESIDE.above : BESIDE.round, off = Math.hypot(Math.max(b.left - x, 0, x - b.right), y < b.top ? ((b.top - y) * BESIDE.round) / up : Math.max(0, y - b.bottom));
    return off < BESIDE.round && (up > BESIDE.round || off < Math.hypot(x - (d.box[0] + d.box[2]) / 2, y - (d.box[1] + d.box[3]) / 2));
  }

  /** Odin is on top: everything under the finger, him last, so he never takes a tap that was meant for something else. */
  beneath(p) {
    const { input } = this.room, all = input.sortGameObjects(input.hitTestPointer(p), p);
    return [...all.filter((o) => !o.getData?.('odin')), ...all.filter((o) => o.getData?.('odin'))];
  }

  move(p) {
    if (!this.mode || !p.isDown) return;
    const dx = p.x - this.last.x, dy = p.y - this.last.y;
    this.travelled += Math.hypot(dx, dy);
    this.last = { x: p.x, y: p.y };
    if (this.mode === 'tug') this.tugMove(dx, dy);
    else if (this.mode === 'aim') this.room.play.aimMove(this.world(p));
    else if (this.mode === 'lara') {
      if (this.travelled > STROKE_STEP) { this.travelled = 0; this.stroked = true; this.room.petting.stroke(this.zone, p.worldX, p.worldY); }
    } else if (this.mode === 'odin') {
      const f = this.room.odin.fig, at = this.world(p);
      if (!f || Math.hypot(at.x - f.x, at.y - (f.y - 50)) > ODIN_FAR) this.startFollow();
      else if (this.travelled > ODIN_STEP) { this.travelled = 0; this.stroked = true; this.room.odin.stroke(); }
    } else if (this.mode !== 'follow' && this.mode !== 'cuddle' && this.mode !== 'potty' && this.travelled > TAP_TRAVEL) this.startFollow();
  }

  up(p) {
    const { brain } = this.room, quick = p.upTime - p.downTime < TAP_MS && this.travelled < TAP_TRAVEL;
    let { mode } = this;
    this.mode = null;
    if (mode === 'follow' && quick) { brain.endFollow(); bus.emit('steer', false); mode = this.prop ? 'prop' : 'floor'; }     // the picture stood still under a tap, it looked like a long press
    if (mode === 'potty') this.room.potty.tap();
    else if (mode === 'aim') this.room.play.aimRelease();
    else if (mode === 'follow') { brain.endFollow(); bus.emit('steer', false); this.room.exits.release(this.world(p)); }
    else if (mode === 'cuddle') this.room.petting.holdEnd();
    else if (mode === 'lara' && quick && !this.stroked) { this.room.exits.letGo(); if (this.room.tricks.dodged()) return; if (this.zone === 'tail') this.room.petting.tail(); else { bus.emit('tap'); bus.emit('lara:tapped'); } }
    else if (mode === 'odin') { if (quick && !this.stroked) this.room.odin.tap(); }
    else if (mode === 'prop' && quick) { this.asked = this.world(p); this.room.tapProp(this.prop, this.asked); }
    else if (mode === 'floor' && quick) {
      if (this.room.exits.tap(this.world(p))) return;
      const at = this.room.openPoint(this.world(p));
      if (brain.command(at)) this.room.tapMark(at);
      else this.hush();
    }
  }

  /** One pull per stroke in one direction; turning back starts the next pull. */
  tugMove(dx, dy) {
    if (Math.hypot(dx, dy) < 4) return;
    const dir = Math.abs(dx) >= Math.abs(dy) ? Math.sign(dx) : 2 * Math.sign(dy);
    if (dir !== this.tugDir) { this.tugDir = dir; this.tugDone = false; this.travelled = 0; }
    if (!this.tugDone && this.travelled > TUG_STEP) { this.tugDone = true; this.room.play.pull(); }
  }

  startFollow() {
    if (!this.room.brain.followTo(this.room.openPoint(this.world(this.pointer)))) { this.mode = null; this.hush(); return; }
    this.mode = 'follow';
    bus.emit('steer', true);
  }

  /** Daddy tapped something she would have to walk to. True while she sleeps, and he hears why nothing happens. */
  asleep() {
    if (!this.room.brain.sleeping) return false;
    toast(`Shh… Lara is sleeping 💤${help.first('wake') ? ' Tap her to wake her up' : ''}`, 2600);
    return true;
  }

  hush() {
    if (this.room.time.now - this.hushAt < 4000) return;
    if (this.asleep()) this.hushAt = this.room.time.now;      // mid-hop she just finishes it
  }

  /** The small ring over the finger that fills while he holds her bed (share 0 = away). */
  holdRing(share) {
    if (share * STEER.bedHoldMs < HOLD_RING.from) { this.ringG?.clear(); return; }
    const R = HOLD_RING, at = this.world(this.pointer), g = (this.ringG ||= this.room.add.graphics().setDepth(2800)).clear(), y = at.y - R.up;
    g.lineStyle(R.width + 5, R.track, 0.95).strokeCircle(at.x, y, R.r).lineStyle(R.width, R.fill, 1).beginPath();
    g.arc(at.x, y, R.r, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * Math.min(1, share)).strokePath();
  }

  /** Every frame: a long press turns into "follow me", and the follow target tracks the finger. */
  update() {
    const held = this.room.time.now - this.downAt, bed = this.slot === 'bed' && (this.mode === 'prop' || this.mode === 'floor') && this.pointer?.isDown;
    this.holdRing(bed ? held / STEER.bedHoldMs : 0);
    if (!this.mode || !this.pointer?.isDown) return;
    if (this.mode === 'lara' && !this.stroked && held > SLEEP_CUDDLE.startMs && this.room.petting.holdStart()) this.mode = 'cuddle';
    if (this.mode === 'floor' || this.mode === 'prop') {
      // On furniture a still press opens its Decorate tab (moving the finger still steers); elsewhere it steers.
      if (!this.slot) { if (held > STEER.holdMs) this.startFollow(); }
      else if (held > (this.slot === 'bed' ? STEER.bedHoldMs : STEER.propHoldMs)) { this.mode = null; navigator.vibrate?.(15); if (this.slot === 'bed') bus.emit('bed:hold'); else bus.emit('prop:hold', { slot: this.slot }); }
    }
    if (this.mode === 'follow') {
      const raw = this.world(this.pointer);
      this.room.exits.point(raw);
      this.room.brain.followTo(this.room.openPoint(raw));
    }
  }
}
