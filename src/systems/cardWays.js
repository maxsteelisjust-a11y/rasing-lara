// How a card can be got (docs/CARDS.md §8), worked out from the data: the friends' heart presents and quests, the circus story, cups, good care days, Friend Packs, battle prizes, the Card Cup, rematches and digs.
// waysTo(id) = [{ kind, short, long, again (can give another copy) }], the surest first and only what is still possible for Lara right now. A friend she hasn't met is never named. Words: WAYS in data/cardPages.js.
import { state } from '../core/state.js';
import { liveIds, liveEntries } from '../core/content.js';
import { battleCards } from './battleCards.js';
import { battles } from './battles.js';
import { cardCup } from './cardCup.js';
import { cards } from './cards.js';
import { meetings } from './meetings.js';
import { packs } from './packs.js';
import { WAYS } from '../data/cardPages.js';
import { CARDS, RARITY } from '../data/cards.js';
import { CARE_DAYS } from '../data/careDays.js';
import { CUPS } from '../data/cups.js';
import { ECONOMY } from '../data/economy.js';
import { circusStory } from './circusStory.js';
import { foeName, stepName, FOES } from '../data/duelFoes.js';
import { VISITORS } from '../data/visitors.js';

const met = (id) => !!state.friends[id]?.met;
const names = (list) => (list.length < 2 ? list.join('') : `${list.slice(0, -1).join(', ')} or ${list.at(-1)}`);
const way = (kind, short, long, again = false) => ({ kind, short: WAYS[kind].short(...short), long: WAYS[kind].long(...long), again });

/** A present or a quest of a friend. */
function friendWays(id) {
  return liveEntries(VISITORS).flatMap(([who, v]) => {
    const hearts = Object.entries(v.hearts || {}).filter(([, s]) => s.reward?.card === id).map(([n]) => (met(who) ? way('hearts', [v.name, n], [v.name, n]) : way('unmet', [n], [meetings.hintFor(who) || ''])));
    const quests = (v.quests || []).filter((q) => q.reward?.card === id).map((q) => (met(who) ? way('quest', [v.name], [v.name, q.title]) : way('unmet', [0], [meetings.hintFor(who) || ''])));
    return [...hearts, ...quests];
  });
}

/** Choices for beating a step, the Card Cup, and rematches: only against friends she knows. */
function battleWays(id) {
  const foes = battles.ids().filter(met), out = [], { rarity } = CARDS[id];
  const steps = foes.flatMap((who) => FOES[who].prizes.flatMap((ids, step) => (ids.includes(id) && battles.picks(who, step) ? [{ who, step }] : []))).sort((a, b) => (a.step - battles.of(a.who).best) - (b.step - battles.of(b.who).best) || a.step - b.step);
  if (steps.length) out.push(way('battle', [foeName(steps[0].who), stepName(steps[0].step)], [false, true].map((again) => names(steps.slice(0, 3).filter((s) => battles.of(s.who).again.includes(s.step) === again).map((s) => `${foeName(s.who)} (${stepName(s.step)})`))), true));
  const rank = cardCup.ranks().find((r) => r.first.choose === rarity && !r.won);
  if (rank) out.push(way('cardCup', [rank.name], [rank.name], true));
  const again = foes.filter((who) => battles.of(who).best > 0 && battleCards.pool(who).includes(id));
  if (again.length) out.push(way('rematch', [foeName(again[0])], [names(again.slice(0, 4).map(foeName))], true));
  return out;
}

export function waysTo(id) {
  const c = CARDS[id], own = cards.owns(id), out = [];
  if (!own) {
    if (id === CARE_DAYS.card) out.push(way('care', [CARE_DAYS.need], [CARE_DAYS.need]));
    for (const [, cup] of liveEntries(CUPS)) if (cup.card === id) out.push(way('cup', [cup.name], [cup.name]));
    if (id === ECONOMY.circus.story.card && !circusStory.over()) out.push(way('story', [], []));
    out.push(...friendWays(id));
  }
  if (c.shop && !packs.soldOut()) out.push(way('shop', [], [], true));
  out.push(...battleWays(id));
  if (RARITY[c.rarity].dig && cards.pool(c.rarity).includes(id)) out.push(way('dig', [], [], true));
  return out;
}

/** Cards nobody can ever get: must be empty (tools/check_content.mjs, with a new game). */
export const lostCards = () => liveIds(CARDS).filter((id) => !waysTo(id).length);
