// A potty trip in the room (systems/potty.js starts it). Lara trots to the toilet, hops up and sits (placeholder: her idle pose on the seat until a
// sitting picture exists), Daddy coaches her in lilac bubbles ("Hold it, hold it… Go!" then "Good girl!"), she hops down with a sparkle and a splash.
// Also her oops (a gentle accident, Daddy tidies up) and the "not yet" answer. Nothing is ever shown beyond her sitting on the seat.
import { bus } from '../core/bus.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { SPEECH } from '../data/speech.js';
import { potty } from '../systems/potty.js';
import { toast } from '../ui/toast.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const S = SPEECH.potty;

export class RoomPotty {
  constructor(room) {
    this.room = room;
    this.seatDepth = null;   // set while she sits on the toilet, so she is drawn in front of it
    const offs = [
      bus.on('potty:start', () => this.start()),
      bus.on('potty:notYet', () => this.notYet()),
      bus.on('potty:oops', () => this.oops()),
    ];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  notYet() {
    const { room } = this;
    if (room.leaving || room.brain.sleeping) return;
    room.lara.say(pick(S.notYet));
  }

  start() {
    const { room } = this, { brain, lara: L } = room;
    const t = room.props.spot('toilet');
    if (room.leaving || !t) return;
    if (brain.sleeping) brain.wake(true);
    const sit = { x: t.x + t.w * 0.02, y: t.y - t.h * 0.26 };   // her feet on the seat
    const by = { x: t.x - t.w * 0.45, y: Phaser.Math.Clamp(t.y + 40, room.room.floor.top, room.room.floor.bottom) };   // on the floor in front of it
    const daddy = (lines, ms = 1900) => () => L.say(pick(lines), ms, true);
    brain.setPlan([
      { walk: by, call: daddy(S.coax, 2200) },
      { pose: 'idle', ms: 800, call: () => { brain.stopWalk(); L.hop(34); L.setPosition(sit.x, sit.y); this.seatDepth = FLOOR_DEPTH + t.y + 2; } },
      { pose: 'tilt', ms: 2000, call: daddy(S.hold) },
      { pose: 'idle', ms: 1600, call: () => { daddy(S.go, 1500)(); room.fx('magic_twinkle', { x: t.x, y: t.y - t.h * 0.5 }, 0.8); } },
      { pose: 'happy', ms: 2200, call: () => {
        daddy(S.good, 2000)();
        const coins = potty.done();
        L.hop(26); room.fx('belly_hearts', L);
        room.time.delayedCall(900, () => { L.say(pick(S.happy), 1800); toast(`Good potty trip! +${coins} 🪙`, 1600); });
      } },
      { pose: 'happy', ms: 1500, call: () => {   // hop down with a little flush splash
        room.fx('water_splash', { x: t.x, y: t.y - t.h * 0.35 }, 0.7);
        L.hop(30); L.setPosition(by.x, by.y); this.seatDepth = null;
      } },
    ], 'potty');
  }

  /** An accident: she is sorry, Daddy is kind, a sparkle tidies up. */
  oops() {
    const { room } = this, { brain, lara: L } = room;
    if (room.leaving || brain.sleeping) return;
    brain.setPlan([
      { pose: 'bow', ms: 2200, say: S.oops },
      { pose: 'idle', ms: 2400, call: () => { L.say(pick(S.tidy), 2300, true); room.fx('magic_twinkle', { x: L.x, y: L.y }, 1.1); toast('Daddy tidied up ✨', 1800); } },
      { pose: 'happy', ms: 1200 },
    ], 'oops');
  }
}
