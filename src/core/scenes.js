// Scene manager: moves between places and remembers where Daddy is. Home rooms share the Room scene class, run
// as two scenes ('Room' / 'RoomB') so walking through a door can slide the next room in while the last one slides
// out (no flash). Jumps (Home button, Map) use a soft fade instead.
import { state } from './state.js';
import { bus } from './bus.js';
import { ROOMS } from '../data/rooms.js';

let game = null;
export const ROOM_KEYS = ['Room', 'RoomB'];
const SLIDE_MS = 700;

export const scenes = {
  init(g) { game = g; },

  current() { return game?.scene.getScenes(true).find((s) => s.scene.key !== 'Minigame') || null; },

  /** The home room scene Daddy is in (not one sliding away). */
  room() { return game?.scene.getScenes(true).find((s) => ROOM_KEYS.includes(s.scene.key) && !s.leaving) || null; },

  /** A full screen covers the room (a duel): it stops drawing and game time stands still, so the phone only works on what Daddy sees. */
  rest(on) { if (on) game.loop.sleep(); else game.loop.wake(); },

  /** Go to a place. side = -1 / 1 when walking out through the left / right side (the next room slides in). */
  go(place, side = 0) {
    const from = this.room() || this.current();
    if (from && from.place === place) return;
    const key = ROOMS[place] ? (from?.scene.key === 'Room' ? 'RoomB' : 'Room') : place;
    state.place = place;
    bus.emit('place:changed', place);
    if (!from || from.scene.key === 'Boot') { game.scene.start(key, { place }); from?.scene.stop(); return; }
    const via = ROOMS[place]?.entries?.[from.place];   // arrives at a set spot (a door): fade instead of slide
    if (side && ROOMS[place] && !via && ROOM_KEYS.includes(from.scene.key)) {
      from.leave(side, SLIDE_MS);
      game.scene.start(key, { place, enter: { side: -side, from: from.place }, slide: { side, ms: SLIDE_MS, from } });
      return;
    }
    from.leaving = true;
    from.cameras.main.fadeOut(260, 251, 228, 239);
    from.cameras.main.once('camerafadeoutcomplete', () => { game.scene.start(key, { place, enter: via ? { side: 0, from: from.place } : null }); from.scene.stop(); });
  },

  /** Go to a place (if not there already), then do something once its room is ready (open a sheet, start a bath). */
  goThen(place, fn) {
    if (state.place === place && this.room()) { setTimeout(fn, 320); return; }
    const off = bus.on('room:ready', (room) => { if (room.place === place) { off(); setTimeout(fn, 700); } });
    this.go(place);
  },
};
