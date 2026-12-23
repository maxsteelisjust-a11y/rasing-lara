// Lara at the painted pieces of a room: up on the sofa for a cuddle, a silly show in front of the TV, a nap by the fire, the garden through the window (data/homeSpots.js, data/tvShows.js).
// Daddy's tap starts one (and is remembered: systems/cosy.js), the brain picks one now and then by itself (behaviour `cosy`). Up on a seat she stays until something makes her walk; then she hops down first.
import { needs } from '../systems/needs.js';
import { cosy } from '../systems/cosy.js';
import { state } from '../core/state.js';
import { HOME_SPOTS } from '../data/homeSpots.js';
import { SCENE_MS } from '../data/tvShows.js';
import { CUDDLE } from '../data/ring.js';
import { toast } from '../ui/toast.js';

const HOP_MS = 460;
const own = (id) => `cosy:${id}`;
const gain = (list) => { for (const [k, v] of Object.entries(list || {})) needs.add(k, v); };
const time = (ms) => (Array.isArray(ms) ? ms[0] + Math.random() * (ms[1] - ms[0]) : ms);

export class CosySpots {
  constructor(room) {
    this.room = room;
    this.seat = null;      // { stand }: she is up on something; stand = where she lands when she hops down
    this.last = null;      // the spot she was at last
    this.lastShow = null;
  }

  /** Can she pick a spot by herself now? */
  canGo() { return !this.room.meetings.running && cosy.choices(this.room.place, this.last).length > 0; }
  goOwn() { this.start(cosy.pick(this.room.place, this.last), false); }

  /** Daddy tapped it. */
  daddy(id) {
    const { room } = this;
    if (room.leaving || room.meetings.running || room.brain.hopping) return;
    if (room.brain.sleeping) { room.touch.hush(); return; }
    cosy.use(id);
    this.start(id, true);
  }

  start(id, byDaddy) {
    const { room } = this, { brain } = room, s = HOME_SPOTS[id], at = cosy.place(room.place, id);
    this.last = id;
    brain.setPlan([
      !(at.seat && this.seat) && { walk: { x: at.stand[0], y: at.stand[1] } },
      at.seat && { call: () => this.hopOn(at) },
      ...(s.show ? this.showSteps(byDaddy) : this.spotSteps(id, byDaddy)),
      { pose: 'idle', ms: 1200, call: () => gain(s.gain) },
    ], own(id));
  }

  /** The data's steps as steps for the brain. By herself she only talks when she has not just talked. */
  spotSteps(id, byDaddy) {
    const { brain } = this.room, talk = byDaddy || brain.talkCd <= 0;
    return cosy.steps(id, byDaddy).flatMap((s) => (s.cuddle
      ? [{ pose: CUDDLE.pose, ms: CUDDLE.ms, fx: CUDDLE.fx, say: CUDDLE.say, call: () => { state.stats.pets++; gain(CUDDLE.gain); this.room.lara.squish(); navigator.vibrate?.(15); } }]
      : Array.from({ length: s.times || 1 }, () => ({ pose: s.pose, ms: time(s.ms), fx: s.fx, say: talk ? s.line : null }))));
  }

  /** A TV show: what is on and what she makes of it. */
  showSteps(byDaddy) {
    const { room } = this, show = cosy.show(this.lastShow);
    this.lastShow = show.id;
    return show.scenes.map((s, i) => ({ pose: s.pose, ms: s.ms || SCENE_MS, call: () => {
      if (!i && byDaddy) toast(`📺 ${show.title}`, 3000);
      room.painted.air(s);
      if (s.state) room.fx('vox_glitch', { x: room.painted.glass.x, y: room.painted.glass.y }, 0.8);
      if (s.line) room.lara.say(s.line, 1700);
      this.watching = true;
    } }));
  }

  // ---- up and down ----------------------------------------------------------------------------
  /** Hop up on a seat (`at` = { stand, seat }), or along it when she is already up. `done` once she sits. */
  hopOn(at, done) {
    const L = this.room.lara, near = Math.hypot(L.x - at.seat[0], L.y - at.seat[1]) < 24;
    if (near) { done?.(); return; }
    this.room.brain.hopAcross([{ x: at.seat[0], y: at.seat[1] }], HOP_MS, () => { this.seat = { stand: [at.seat[0], at.stand[1]] }; this.room.fx('landing_poof', { x: L.x, y: L.y - 6 }, 0.7); done?.(); });
  }

  /** She wants to be somewhere else: down first, then on her way. */
  hopDown() {
    const { brain } = this.room, [x, y] = this.seat.stand, g = brain.goal && { ...brain.goal };
    this.seat = null;
    brain.hopAcross([{ x, y }], HOP_MS * 0.8, () => { if (g) brain.walkTo(g, g.run); });
  }

  update() {
    const { brain, painted } = this.room;
    if (this.seat && !brain.hopping && (brain.goal || brain.following)) this.hopDown();
    if (this.watching && !brain.busyWith(own('tv'))) { this.watching = false; painted.off(); }
  }
}
