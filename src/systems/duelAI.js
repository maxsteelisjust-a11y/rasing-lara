// Who plays against Lara (docs/CARDS.md §7, Opponents): pick the next move by trying moves out on silent copies of the table. It only knows what a player
// knows: its own hand and the table, never the next card or Lara's hand. LEVELS (data/duels.js) say how it thinks:
//   deep = moves ahead in one turn, wide = how many lines of play it keeps in mind, slip = chance to just play something.
// chooseMove() with the best level is also Lara's Hint button.
const W = { hero: 1, foeHero: 1.15, power: 1.3, heart: 0.75, body: 0.8, card: 0.9, block: 2 };   // what a Heart, a Power, a friend, a card in hand, a hit that does nothing is worth

/** How good the table is for `side` once this turn's battle is over (higher = better). */
function score(duel, side) {
  const d = duel.copy();
  d.endTurn();
  if (d.over) return d.over.winner === side ? 1000 : -1000;
  const worth = (s) => d.friends(s).reduce((n, p) => n + W.body + W.power * d.powerOf(p) + W.heart * d.at(p).heart + W.block * d.word(d.at(p), 'block'), 0);
  const me = d.sides[side], foe = d.sides[1 - side];
  return W.hero * me.heart - W.foeHero * foe.heart + worth(side) - worth(1 - side) + W.card * me.hand.length;
}

/** The next move for the active side: something duel.apply() takes ({ do: 'end' } when nothing helps). */
export function chooseMove(duel, level, rng = Math.random) {
  const side = duel.active, end = { do: 'end' }, retake = side === 1 && duel.sides[1].takes > 0 && duel.sides[1].turn > 1;       // "Take two": he bungles one card, once, and takes it back
  if (retake && duel.canTakeBack()) return { do: 'back' };
  if (retake || rng() < level.slip) {
    const any = duel.actions().filter((a) => a.do === 'play');
    return any[Math.floor(rng() * any.length)] || end;
  }
  let best = { move: end, value: score(duel, side) };
  let lines = [{ d: duel, move: null }];
  for (let i = 1; i <= level.deep && lines.length; i++) {
    const next = [];
    for (const line of lines) for (const a of line.d.actions()) {
      const d = line.d.copy();
      d.apply(a);
      next.push({ d, move: line.move || a, value: score(d, side) - 0.01 * i });      // the same result in fewer moves is better
    }
    next.sort((a, b) => b.value - a.value);
    if (next.length && next[0].value > best.value) best = next[0];
    lines = next.slice(0, level.wide);
  }
  return best.move;
}
