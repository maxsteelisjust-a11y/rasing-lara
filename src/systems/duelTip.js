// What Daddy may try differently after a lost card battle: one line at the most, from what really happened. ui/duel.js notes every turn of Lara's as it ends (noteTurn), ui/duelMenu.js shows
// the line on the page after the battle. Words: data/duels.js AFTER.
import { AFTER } from '../data/duels.js';

/** Lara's turn is about to end: what she leaves behind. lanes = empty ones, stars = left over although a card could still be paid, heal = her healing power was ready and somebody needed it. */
export function noteTurn(duel) {
  const s = duel.sides[0];
  return { lanes: s.lanes.filter((f) => !f).length, stars: duel.playable().length ? s.stars : 0, heal: s.power === 'cuddle' && !duel.powerBlocked() };
}

/** The line after a lost battle (turns = the notes, why = how it ended), or null when there is nothing to say. */
export function lossTip(turns, why) {
  const sum = (k) => turns.reduce((n, t) => n + Number(t[k]), 0), lanes = turns.at(-1)?.lanes || 0;
  if (sum('stars') >= 3) return AFTER.stars(sum('stars'));
  if (lanes) return AFTER.lanes(lanes);
  if (sum('heal') >= 2) return AFTER.heal(sum('heal'));
  return why === 'bedtime' ? AFTER.bedtime : null;
}
