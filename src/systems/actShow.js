// Playing a circus act (rules: systems/acts.js): starts its minigame with the friend's lines, pays when the results card shows (coins, needs, a little
// friendship once a day) and hands back what the screen should still tell. Skip = Lara walks off: nothing is paid and nothing is used up.
import { bus } from '../core/bus.js';
import { ACTS, ACT_TEXT as T } from '../data/acts.js';
import { startMinigame } from '../minigames/engine.js';
import { acts } from './acts.js';
import { friends } from './friends.js';
import { speakable } from './guests.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';

/** onEnd({ stars, line (the friend's last word), scenes (heart scenes reached), opened }), or onEnd(null) when she walked off. False = could not start. */
export function playAct(id, level, onEnd) {
  const act = ACTS[id];
  const lines = Object.fromEntries(Object.entries(act.lines).map(([pool, list]) => [pool, speakable(list)]));
  let result = null;
  const started = startMinigame(act.game, {
    level: level + 1, lines, guest: act.who,
    rewards: (stars) => {
      friends.tally('act', { game: id, stars });
      const r = acts.record(id, level, stars), pool = lines[`end${stars}`];
      if (r.coins) wallet.earn(r.coins);
      if (r.energy) needs.add('energy', r.energy);
      for (const [k, v] of Object.entries(r.gain)) needs.add(k, v);
      result = { stars, line: pool[Math.floor(Math.random() * pool.length)], scenes: r.friend ? friends.addPoints(act.who, r.friend) : [], opened: r.opened };
      bus.emit('save:now');
      return [r.paid ? `+${r.coins} 🪙` : T.fun, r.opened && T.opened(r.opened)].filter(Boolean);
    },
  });
  if (started) { const off = bus.on('minigame:closed', () => { off(); onEnd(result); }); }
  return started;
}
