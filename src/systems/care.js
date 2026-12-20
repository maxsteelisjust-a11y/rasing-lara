// Bath and brushing (data/care.js): each plays its care minigame; the bath always leaves Lara fully clean and
// brushing adds clean + love, stars add the bonus (systems/rewards.js). The room fills the tub ('care:start') and
// shows her afterwards ('care:done').
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { play } from './rewards.js';
import { CARE } from '../data/care.js';

/** Start a care routine where Daddy is now (the Care sheet takes him to the right room first). */
export function startCare(id) {
  const c = CARE[id];
  if (!c) return false;
  const started = play(c.game, {
    first: c.done, gain: c.gain,
    onFinish: () => {
      for (const [k, v] of Object.entries(c.fill || {})) needs.add(k, Math.max(0, v - state.lara.needs[k]));
      bus.emit('care:done', { id, say: c.say });
    },
  });
  if (started) bus.emit('care:start', id);
  return started;
}
