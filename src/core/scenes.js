// Scene manager: moves between places and remembers where Daddy is. All places share the Room scene class, run as two scenes ('Room' / 'RoomB') so walking through a side can slide the next
// room in while the last one slides out (no flash). Jumps (Home button, Map, doors) use a soft fade instead.
// One move at a time, in two parts: first every picture of the next place loads while the old room simply carries on (a small sign shows when that takes a moment, bus 'move:waiting'); then the old
// room lets go and the new one comes. While pictures load a new wish replaces the old one; during the change itself it waits, and only the last one counts. The saved place changes in the same
// instant as the room. A move that cannot finish repairs itself: missing pictures = Daddy stays where he is, a room that does not come up = back to the last one, else home.
import { state } from './state.js';
import { bus } from './bus.js';
import { ensure } from './assets.js';
import { pictures } from './pictures.js';
import { ROOMS, HOME_ROOM } from '../data/rooms.js';

export const ROOM_KEYS = ['Room', 'RoomB'];
const SLIDE_MS = 600, FADE_OUT_MS = 240, FADE_IN_MS = 320;
const SIGN_MS = 350;       // pictures that take longer than this get the little sign
const THEN_MS = 320;       // pause before what Daddy wanted to do there (a sheet, a bath)
const STUCK_MS = 4000;     // the change itself never takes this long: repair it
const FRAME_MS = 300;      // the most one frame counts for
const PINK = [251, 228, 239];
// Something Daddy started meanwhile in the old room: that was his last tap, so the move is dropped.
const BUSY = '.dialogue, .cutscene, .shift, .duel, .digtap, .cupshow';

let game = null, imagesOf = null;
let move = null;           // { place, side, then, from, stage: 'load' | 'out' | 'in', ms, wait, calm, tries }
let next = null;           // asked for during a change: { place, side, then }

const roomScenes = () => ROOM_KEYS.map((k) => game.scene.getScene(k));
const busyNow = () => document.body.classList.contains('minigame') || !!document.querySelector(BUSY);
const sign = (on) => bus.emit('move:waiting', on);

export const scenes = {
  /** images(place) = every picture a place needs before it can show. */
  init(g, images) {
    game = g;
    imagesOf = images;
    pictures.init(g, images);
    pictures.busy = () => this.moving;
    let last = 0;
    g.events.on('step', () => { const now = performance.now(), dt = Math.min(now - last, FRAME_MS); last = now; tick(dt); });
    // One error in a frame must never stop the game for good (Phaser would simply stop drawing).
    const step = g.loop.step;
    g.loop.step = function guarded(time) {
      try { step.call(this, time); } catch (e) { console.error(e); if (move && move.stage !== 'load') move.ms = STUCK_MS; }
    };
  },

  /** The room Daddy is in (not one that is going away). */
  room() { return game && roomScenes().find((s) => s?.sys.isActive() && !s.leaving) || null; },

  /** True while one place changes into another. */
  get moving() { return !!move || !!next; },

  /** A full screen covers the room (a duel): it stops drawing and game time stands still, so the phone only works on what Daddy sees. */
  rest(on) { if (on) game.loop.sleep(); else game.loop.wake(); },

  /** Go to a place. side = -1 / 1 when walking out through the left / right side (the next room slides in). then = what to do once she is there. False = already there. */
  go(place, side = 0, then = null) {
    if (!ROOMS[place]) return false;
    if (move && move.stage !== 'load') { next = { place, side, then }; return true; }
    if (move?.place === place) { if (then) move.then = then; return true; }
    const room = this.room();
    drop();
    if (room?.place === place) { if (then) setTimeout(then, THEN_MS); return false; }
    const m = move = { place, side, then, from: room, stage: 'load', ms: 0, calm: !busyNow(), tries: 0 };
    load(m);
    return true;
  },

  /** Go to a place (if not there already), then do something once its room is ready (open a sheet, start a bath). */
  goThen(place, fn) { this.go(place, 0, fn); },
};

/** Forget a move whose pictures are still loading. */
function drop() { move = null; sign(false); pictures.leaving(null); }

async function load(m) {
  if (m.from) pictures.leaving(m.place);
  const missing = await ensure(imagesOf(m.place), { there: true }), { day, night } = ROOMS[m.place];
  if (move !== m) return;
  if (m.from && m.calm && busyNow()) { drop(); return; }
  if (missing.includes(day) || missing.includes(night)) {
    if (m.from) { drop(); bus.emit('toast', 'The way is blocked for a moment. Try again ✨'); return; }
    if (m.place !== HOME_ROOM) { m.place = HOME_ROOM; load(m); return; }   // the very first room: anything is better than nothing
  }
  sign(false);
  leave(m);
}

/** The old room lets go: it slides away with the next one, or fades out first. */
function leave(m) {
  const { from, place, side } = m, via = from && ROOMS[place].entries?.[from.place];   // arrives at a set spot (a door): fade instead of slide
  if (!from) { enter(m, {}); return; }
  if (side && !via) {
    from.leave(side, SLIDE_MS);
    enter(m, { enter: { side: -side, from: from.place }, slide: { side, ms: SLIDE_MS, from } });
    return;
  }
  m.stage = 'out';
  m.ms = 0;
  m.data = { enter: via ? { side: 0, from: from.place } : null };
  from.leaving = true;
  from.input.enabled = false;
  from.cameras.main.fadeOut(FADE_OUT_MS, ...PINK);
}

/** The new room starts. */
function enter(m, data) {
  const key = m.from?.scene.key === 'Room' ? 'RoomB' : 'Room';
  m.stage = 'in';
  m.ms = 0;
  m.wait = data.slide ? SLIDE_MS + 60 : FADE_IN_MS;
  state.place = m.place;
  pictures.enter(m.place);
  try {
    if (!m.from) game.scene.stop('Boot');
    else if (!data.slide) game.scene.stop(m.from.scene.key);
    bus.emit('place:changed', m.place);
    game.scene.start(key, { place: m.place, fade: FADE_IN_MS, ...data });
  } catch (e) { console.error(e); m.ms = STUCK_MS; }
}

/** Every frame: the clock of a move (frames that are drawn, so a phone in a pocket never counts as stuck). */
function tick(dt) {
  const m = move;
  if (!m) return;
  const before = m.ms;
  m.ms += dt;
  if (m.stage === 'load') { if (m.from && before < SIGN_MS && m.ms >= SIGN_MS) sign(true); return; }
  if (m.stage === 'out' && m.ms >= FADE_OUT_MS) { enter(m, m.data); return; }
  if (m.stage === 'in' && m.ms >= m.wait && scenes.room()?.place === m.place) { land(m); return; }
  if (m.ms >= STUCK_MS) repair(m);
}

/** She is there: the old room is gone, then what Daddy wanted here, or the last place he tapped meanwhile. */
function land(m) {
  const room = scenes.room();
  for (const s of roomScenes()) if (s !== room && s.sys.isActive()) game.scene.stop(s.scene.key);
  room.cameras.main.x = 0;
  move = null;
  pictures.arrived();
  if (next) { const n = next; next = null; scenes.go(n.place, n.side, n.then); return; }
  if (m.then) setTimeout(() => { if (!move && scenes.room() === room) m.then(); }, THEN_MS);
}

/** The new room did not come up: back to the last one, or home. */
function repair(m) {
  console.warn('Move repaired:', m.place);
  const back = m.tries === 0 && m.from?.place && m.from.place !== m.place ? m.from.place : HOME_ROOM;
  for (const s of roomScenes()) { try { game.scene.stop(s.scene.key); } catch (e) { console.error(e); } s.leaving = false; }
  if (m.tries >= 3) { move = null; bus.emit('toast', 'Something is stuck. Please close and open the game 💗'); return; }
  next = null;
  move = { place: back, side: 0, then: null, from: null, stage: 'in', ms: 0, calm: true, tries: m.tries + 1 };
  if (m.tries === 0) bus.emit('toast', 'That door was stuck. Try again ✨');
  enter(move, {});
}
