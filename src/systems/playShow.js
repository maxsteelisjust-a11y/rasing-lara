// Playing a friend's own game (data/playGames.js): starts it with them on the stage; at the results card today's play counts and the friendship is given, like Gojo's orb.
// Skip = she walks off: nothing is given and nothing is used up.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { PLAY_GAMES } from '../data/playGames.js';
import { VISITORS, FRIENDSHIP } from '../data/visitors.js';
import { startMinigame } from '../minigames/engine.js';
import { friends } from './friends.js';
import { speakable } from './guests.js';
import { places } from './places.js';

/** What the game leads to today (the `ends` take turns by game day), or null. */
export const endToday = (kind) => { const e = PLAY_GAMES[kind].ends; return e ? e[state.clock.day % e.length] : null; };

/** The place this visitor's game has moved to, once it is open (data/playGames.js `place`), or null. */
export function stageOf(id) { const at = PLAY_GAMES[VISITORS[id].play?.kind]?.place; return at && places.open(at.zone) ? at : null; }

/** Resolves with { stars, scenes (heart scenes reached), last (their last word), end } or null when she walked off or it could not start. */
export function playGame(id) {
  const { kind } = VISITORS[id].play, p = PLAY_GAMES[kind], at = stageOf(id);
  const game = at ? { ...p.game, stage: { ...p.game.stage, back: at.back } } : p.game;
  const lines = Object.fromEntries(Object.entries(p.lines).map(([pool, list]) => [pool, speakable(list)]));
  return new Promise((done) => {
    let result = null;
    const started = startMinigame(game, {
      level: 1, lines, guest: id,
      rewards: (stars) => {
        const end = endToday(kind);
        result = { stars, scenes: friends.played(id), end, last: end ? end.last : p.last[stars] };
        return [`💗 +${FRIENDSHIP.play} with ${VISITORS[id].name}`];
      },
    });
    if (!started) { done(null); return; }
    const off = bus.on('minigame:closed', () => { off(); done(result); });
  });
}
