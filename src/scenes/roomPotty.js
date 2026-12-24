// A potty trip in the room (systems/potty.js starts it). Lara trots to the painted toilet (data/rooms.js `painted.toilet`), hops up and sits (placeholder: her idle
// pose on the seat until a sitting picture exists). Every tap of Daddy's then moves a small bar and he cheers her on in lilac bubbles; when it is full: "Go!",
// "Good girl!", her happy line, and she hops down with a sparkle. No clock and no failing: without taps she just sits and waits. Nothing is shown beyond her sitting there.
// Also her oops (a gentle accident, Daddy tidies up) and the "not yet" answer.
import { bus } from '../core/bus.js';
import { SPEECH } from '../data/speech.js';
import { ECONOMY } from '../data/economy.js';
import { potty } from '../systems/potty.js';
import { help } from '../systems/help.js';
import { toast } from '../ui/toast.js';
import { minigameOpen } from '../minigames/engine.js';
import { FONT } from '../minigames/feedback.js';

const S = SPEECH.potty, { taps: TAPS, stages: STAGES } = ECONOMY.potty;
const TALK_MS = 1300;                       // a cheer stays readable at least this long, however fast Daddy taps
const BAR = { w: 124, h: 20, below: 122 };  // the little bar, this far under her feet on the seat
const decks = {};                           // every line of a kind is heard once before one comes back

function next(kind) {
  if (!decks[kind]?.length) {
    const lines = Phaser.Utils.Array.Shuffle([...S[kind]]);
    if (lines.at(-1) === decks[kind]?.last) lines.reverse();
    decks[kind] = lines;
  }
  const line = decks[kind].pop();
  decks[kind].last = line;
  return line;
}

export class RoomPotty {
  constructor(room) {
    this.room = room;
    this.on = false;       // a trip is under way
    this.up = false;       // she is on the seat
    this.bar = null;       // the bar while Daddy's taps count
    const offs = [
      bus.on('potty:start', () => this.start()),
      bus.on('potty:notYet', () => this.notYet()),
      bus.on('potty:oops', () => this.oops()),
    ];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); if (this.on) potty.trip = false; });
  }

  /** During the trip taps are for her (scenes/roomInput.js), from the walk to the last happy line: no bath starts because Daddy taps along early. */
  get holding() { return this.on || this.up; }

  daddy(kind, ms = 1900) { this.saidAt = this.room.time.now; this.room.lara.say(next(kind), ms, true); }

  notYet() {
    const { room } = this;
    if (room.leaving || room.brain.sleeping) return;
    room.lara.say(next('notYet'));
  }

  start() {
    const { room } = this, { brain, lara: L } = room, t = room.painted.defs.toilet;
    if (room.leaving || !t || this.on || minigameOpen()) return;   // a bath he tapped a blink earlier comes first
    if (brain.sleeping) brain.wake(true);
    this.on = potty.trip = true;
    brain.setPlan([
      { call: () => this.daddy('coax', 2200) },
      { walk: { x: t.stand[0], y: t.stand[1] } },
      { pose: 'idle', ms: 900, call: () => { brain.stopWalk(); this.up = true; L.hop(34); L.setPosition(...t.seat); } },
      { pose: 'tilt', ms: 1e9, call: () => this.wait(t) },
    ], 'potty');
  }

  /** She sits and waits for Daddy's taps, as long as he likes. */
  wait({ seat: [x, y] }) {
    const sc = this.room;
    const back = sc.add.graphics(), fill = sc.add.graphics();
    back.fillStyle(0xfff7fb, 0.96).fillRoundedRect(-BAR.w / 2, -BAR.h / 2, BAR.w, BAR.h, BAR.h / 2).lineStyle(3, 0xb8a6ec, 1).strokeRoundedRect(-BAR.w / 2, -BAR.h / 2, BAR.w, BAR.h, BAR.h / 2);
    const hint = help.first('potty') && sc.add.text(0, 29, 'Tap, tap! 💜', { fontFamily: FONT, fontSize: '24px', fontStyle: 'bold', color: '#4f4380', stroke: '#ffffff', strokeThickness: 5, padding: { x: 3, y: 4 } }).setOrigin(0.5);
    this.bar = sc.add.container(x, y + BAR.below, [back, fill, ...(hint ? [hint] : [])]).setDepth(2700);
    this.fill = fill;
    this.taps = 0;
    this.daddy(STAGES[0].say);
  }

  /** Daddy taps: the bar moves on and he cheers for how far she is. */
  tap() {
    if (!this.bar) return;
    const { room } = this, share = ++this.taps / TAPS, w = (BAR.w - 8) * share, h = BAR.h - 8;
    this.fill.clear().fillStyle(0xb79cf0, 1).fillRoundedRect(-BAR.w / 2 + 4, -h / 2, Math.max(h, w), h, h / 2);
    room.lara.squish();
    navigator.vibrate?.(10);
    room.tweens.killTweensOf(this.bar);
    this.bar.setScale(1);
    room.tweens.add({ targets: this.bar, scale: 1.08, duration: 80, yoyo: true });
    if (share >= 1) { this.finish(); return; }
    if (room.time.now - this.saidAt >= TALK_MS) this.daddy(STAGES.findLast((s) => share >= s.from).say);
  }

  /** The bar is full. The need and the reward count from here, whatever Daddy does next. */
  finish() {
    const { room } = this, { brain, lara: L } = room, { seat: [x, y] } = room.painted.defs.toilet;
    this.dropBar();
    const coins = potty.done();
    brain.setPlan([
      { pose: 'idle', ms: 1500, call: () => { this.daddy('go', 1400); room.fx('magic_twinkle', { x, y: y - 60 }, 0.8); } },
      { pose: 'happy', ms: 1500, call: () => { this.daddy('good', 1500); L.hop(26); room.fx('belly_hearts', L); } },
      { pose: 'happy', ms: 1800, call: () => { L.say(next('happy'), 1800); toast(`Good potty trip! +${coins} 🪙`, 1600); } },
      { pose: 'happy', ms: 1300, call: () => { this.hopDown(); room.fx('magic_twinkle', L); } },
    ], 'potty');
  }

  dropBar() { this.bar?.destroy(); this.bar = null; }

  hopDown() {
    if (!this.up) return;
    this.up = false;
    this.room.lara.hop(30);
    this.room.lara.setPosition(...this.room.painted.defs.toilet.stand);
  }

  /** Every frame: the trip is over when its plan is, also when something else called her away (then she is off the seat at once). */
  update() {
    if (!this.on || this.room.brain.busyWith('potty')) return;
    this.on = potty.trip = false;
    this.dropBar();
    this.hopDown();
  }

  /** An accident: she is sorry, Daddy is kind, a sparkle tidies up. */
  oops() {
    const { room } = this, { brain, lara: L } = room;
    if (room.leaving || brain.sleeping) return;
    brain.setPlan([
      { pose: 'bow', ms: 2200, say: S.oops },
      { pose: 'idle', ms: 2400, call: () => { this.daddy('tidy', 2300); room.fx('magic_twinkle', { x: L.x, y: L.y }, 1.1); toast('Daddy tidied up ✨', 1800); } },
      { pose: 'happy', ms: 1200 },
    ], 'oops');
  }
}
