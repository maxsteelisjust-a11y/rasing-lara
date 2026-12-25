// Lara at the painted pieces of a room: up on the sofa for a cuddle, a silly show in front of the TV, birds in the window, begging at the cookie jar (data/homeSpots.js, data/tvShows.js; the little scenes: spotActs.js).
// Daddy's tap starts one (and is remembered: systems/cosy.js), the brain picks one now and then by itself (behaviour `cosy`). Up on a seat she stays until something makes her walk; then she hops down first.
// She can ask for something at a spot (`ask`): Daddy's tap there while she asks gives it. And she can ask at a door for another room (behaviour `door`); only Daddy changes rooms.
import { bus } from '../core/bus.js';
import { needs } from '../systems/needs.js';
import { cosy } from '../systems/cosy.js';
import { help } from '../systems/help.js';
import { state } from '../core/state.js';
import { HOME_SPOTS, WISHES } from '../data/homeSpots.js';
import { SCENE_MS } from '../data/tvShows.js';
import { CUDDLE, TREATS } from '../data/ring.js';
import { fridge } from '../systems/fridge.js';
import { give } from '../systems/cooking.js';
import { ACTS } from './spotActs.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { toast } from '../ui/toast.js';

const HOP_MS = 460;
const own = (id) => `cosy:${id}`;
const gain = (list) => { for (const [k, v] of Object.entries(list || {})) needs.add(k, v); };
const brainAsks = (room, id) => room.brain.busyWith(own(id));
const time = (ms) => (Array.isArray(ms) ? ms[0] + Math.random() * (ms[1] - ms[0]) : ms);

export class CosySpots {
  constructor(room) {
    this.room = room;
    this.seat = null;      // { stand, depth }: she is up on something; stand = where she lands when she hops down, depth = drawn at least this far in front
    this.asking = null;    // { id, wish }: what she asks for right now at which spot
    this.last = null;      // the spot she was at last
    this.lastShow = null;
  }

  /** Can she pick a spot by herself now? */
  canGo() { return !this.room.meetings.running && cosy.choices(this.room.place, this.last).length > 0; }
  goOwn() { this.start(cosy.pick(this.room.place, this.last), false); }

  /** Daddy tapped it. `spot` = where, for a piece she goes to anywhere on it (the rug). */
  daddy(id, spot = null) {
    const { room } = this;
    if (room.leaving || room.meetings.running || room.brain.hopping) return;
    if (room.brain.sleeping) { room.touch.hush(); return; }
    cosy.use(id);
    room.exits.letGo();
    if (this.asking?.id === id && brainAsks(room, id)) { this.grant(id, this.asking.wish); return; }
    this.start(id, true, spot);
    const s = cosy.now(id);
    if (s.note && !s.daddy?.some((x) => x.ask)) toast(help.first(`${id}_later`) && s.note, 3000);   // a spot where she asks shows it once she does
  }

  start(id, byDaddy, spot = null) {
    const { room } = this, { brain } = room, s = HOME_SPOTS[id], at = cosy.place(room.place, id), { face } = this.piece(id);
    if (spot) { const p = room.standPoint(spot); at.stand = [p.x, p.y]; }
    this.asking = null;
    this.last = id;
    brain.setPlan([
      !(at.seat && this.seat) && !(s.here && byDaddy) && { walk: { x: at.stand[0], y: at.stand[1] } },
      face && { call: () => room.lara.face(face) },
      at.seat && { call: () => this.hopOn(at) },
      ...(s.show ? this.showSteps(byDaddy) : this.spotSteps(id, byDaddy)),
      { pose: 'idle', ms: 1200, call: () => gain(s.gain) },
    ], own(id));
  }

  piece(id) { return this.room.painted.defs[id]; }
  act(name, piece) { bus.emit('spot:act', name); ACTS[name](this.room, piece); }

  /** The data's steps as steps for the brain. By herself she only talks when she has not just talked. */
  spotSteps(id, byDaddy) {
    const { room } = this, piece = this.piece(id), talk = byDaddy || room.brain.talkCd <= 0;
    return cosy.steps(id, byDaddy).flatMap((s) => (s.go ? [{ walk: { x: piece.along[0], y: piece.along[1] } }] : s.host ? [{ pose: s.pose, ms: time(s.ms), call: () => room.visitors.remark(s.host) }] : s.ask ? this.askSteps(id, s.ask, byDaddy) : s.cuddle
      ? [{ pose: CUDDLE.pose, ms: CUDDLE.ms, fx: CUDDLE.fx, say: CUDDLE.say, call: () => { state.stats.pets++; gain(CUDDLE.gain); this.room.lara.squish(); navigator.vibrate?.(15); } }]
      : Array.from({ length: s.times || 1 }, () => ({ pose: s.pose, ms: s.ms ? time(s.ms) : 0, fx: s.fx, say: talk ? s.line : null, call: s.act && (() => this.act(s.act, piece)) }))));
  }

  // ---- asking ---------------------------------------------------------------------------------
  /** She asks for one of these with big eyes; until it is over a tap on the piece gives it. */
  askSteps(id, wishes, byDaddy) {
    const wish = wishes[Math.floor(Math.random() * wishes.length)], w = WISHES[wish];
    return [
      { pose: 'paw', ms: w.ms * 0.4, say: w.line, call: () => { bus.emit('lara:asks'); this.asking = { id, wish }; if (byDaddy) toast(help.first(id) && HOME_SPOTS[id].note, 3500); } },
      { pose: 'tilt', ms: w.ms * 0.35 }, { pose: 'paw', ms: w.ms * 0.25 },
      { pose: 'idle', ms: 300, call: () => { this.asking = null; } },
    ];
  }

  /** Daddy gives her what she asked for. */
  grant(id, wish) {
    const { room } = this, { brain } = room, w = WISHES[wish], piece = this.piece(id);
    this.asking = null;
    if (wish === 'treat') {   // a normal snack from the fridge (the room shows her eating)
      const treat = TREATS.find((t) => fridge.count(t) > 0);
      if (treat && give(treat)) return;
      brain.setPlan([{ pose: 'tilt', ms: 1800, say: w.none }, { pose: 'settle', ms: 3000 }], own(id));
      toast('No treats left · the Market in the fridge has some 🛒', 2600);
      return;
    }
    if (wish === 'cookie' && !cosy.takeCookie()) return;
    navigator.vibrate?.(15);
    gain(w.gain);
    brain.setPlan([
      { pose: 'paw', ms: 750, call: () => this.act(wish, piece) },
      wish === 'yarn' && { pose: 'pounce', ms: 1100, call: () => room.lara.hop(26) },
      { pose: 'celebrate', ms: 1100, say: w.thanks, fx: 'belly_hearts', call: () => room.lara.hop(24) },
      { pose: 'happy', ms: 1800 },
    ], own(id));
  }

  /** Would she like to be in another room of the house now (the rhythm of her day)? */
  canAsk() { return !this.room.meetings.running && !!cosy.wish(this.room.place); }
  /** She trots to the door that leads there, looks at it and asks. She never goes through by herself. */
  askDoor() {
    const { room } = this, wish = cosy.wish(room.place), side = wish.exit === 'left' ? -1 : 1, [x, y] = room.room.exits[wish.exit].ask;
    room.brain.setPlan([
      { walk: { x, y } },
      { pose: 'paw', ms: 3000, say: wish.lines, call: () => { bus.emit('lara:asks'); room.lara.face(side); cosy.askedFor(wish.id); } },
      { pose: 'tilt', ms: 2500 },
      { pose: 'idle', ms: 3500 },
    ], 'door');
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
    this.room.brain.hopAcross([{ x: at.seat[0], y: at.seat[1] }], HOP_MS, () => { this.seat = { stand: [at.seat[0], at.stand[1]], depth: at.front ? FLOOR_DEPTH + at.front + 0.6 : 0 }; this.room.fx('landing_poof', { x: L.x, y: L.y - 6 }, 0.7); done?.(); });
  }

  /** She wants to be somewhere else: down first, then on her way. */
  hopDown() {
    const { brain } = this.room, [x, y] = this.seat.stand, g = brain.goal && { ...brain.goal };
    this.seat = null;
    if (this.last === 'sofa') bus.emit('sofa:left');
    brain.hopAcross([{ x, y }], HOP_MS * 0.8, () => { if (g) brain.walkTo(g, g.run); });
  }

  update() {
    const { brain, painted } = this.room;
    if (this.seat && !brain.hopping && (brain.goal || brain.following)) this.hopDown();
    if (this.watching && !brain.busyWith(own('tv'))) { this.watching = false; painted.off(); }
  }
}
