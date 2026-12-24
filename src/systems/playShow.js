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
export function endToday(kind) {
  const { ends, here } = PLAY_GAMES[kind], end = ends?.[state.clock.day % ends.length], move = here?.[state.place]?.shift;
  if (!end || !move) return end || null;
  const to = (p) => (Array.isArray(p) ? p.map((v, i) => v + move[i]) : p);
  return { ...end, steps: end.steps.map((s) => ({ ...s, ...(s.at && { at: to(s.at) }), ...(s.walk && { walk: to(s.walk) }), ...(s.to && { to: to(s.to) }) })) };
}

/** The place this visitor's game has moved to, once it is open (data/playGames.js `place`), or null. */
export function stageOf(id) { const at = PLAY_GAMES[VISITORS[id].play?.kind]?.place; return at && places.open(at.zone) ? at : null; }

/** Resolves with { stars, scenes (heart scenes reached; a function when there is no minigame: it counts once the scene has played), last (their last word), end } or null when she walked off or it could not start. */
export function playGame(id) {
  const { kind } = VISITORS[id].play, p = PLAY_GAMES[kind], moved = stageOf(id), at = moved?.zone === state.place ? moved : p.here?.[state.place];   // else they play where they met
  if (!p.game) { const end = endToday(kind); return Promise.resolve({ scenes: () => friends.played(id), last: end.last, end }); }
  const met = (who) => !!state.friends[who]?.met, steps = p.game.steps.filter((s) => (!s.needs || met(s.needs)) && !(s.unless && met(s.unless)));
  const own = at && (at.picture ? { back: undefined, picture: at.picture, crop: at.crop } : { back: at.back });
  const game = { ...p.game, steps, stage: { ...p.game.stage, ...own } };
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
