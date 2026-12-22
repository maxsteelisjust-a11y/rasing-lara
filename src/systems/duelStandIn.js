// The stand-in opponent for the test duel (B1): not a real AI, it plays random cards it can pay for on random lanes and targets, never
// uses its hero power, then ends its turn. B2 replaces it with the gentle / clever / tricky players (docs/CARDS.md §7, Opponents).
export function standInStep(duel, rng = Math.random) {
  const pick = (a) => a[Math.floor(rng() * a.length)];
  const cards = duel.playable();
  if (!cards.length) return duel.endTurn();
  const hand = pick(cards), id = duel.sides[duel.active].hand[hand];
  const picks = {};
  for (const c of duel.asks(duel.effects(id, 'onPlay'))) {
    const left = [...c.spots];
    picks[c.target] = Array.from({ length: c.count }, () => left.splice(Math.floor(rng() * left.length), 1)[0]);
  }
  return duel.play(hand, { lane: pick(duel.emptyLanes()), picks });
}
