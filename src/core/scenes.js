// Scene manager: moves between places with a soft fade and remembers where Daddy is.
import { state } from './state.js';
import { bus } from './bus.js';
import { ROOMS } from '../data/rooms.js';

let game = null;

export const scenes = {
  init(g) { game = g; },

  current() { return game?.scene.getScenes(true)[0] || null; },

  /** Go to a place. Rooms from data/rooms.js share the Room scene; special places use their own scene key. */
  go(place) {
    const key = ROOMS[place] ? 'Room' : place;
    const from = this.current();
    state.place = place;
    bus.emit('place:changed', place);
    if (!from || from.scene.key === 'Boot') { game.scene.start(key, { place }); from?.scene.stop(); return; }
    from.cameras.main.fadeOut(260, 251, 228, 239);
    from.cameras.main.once('camerafadeoutcomplete', () => from.scene.start(key, { place }));
  },
};
