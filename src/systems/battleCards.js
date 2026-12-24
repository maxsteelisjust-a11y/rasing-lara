// Cards won in card battles (docs/CARDS.md §8): the first win of a step lets Daddy choose one of three (FOES[id].prizes in data/duelFoes.js, waits in systems/prizes.js until
// chosen), and so does one more win of a step beaten before a new card joined its prize (`again`, systems/battles.js); after that the first win of the day against a friend may give one of the cards they play with, a few a day in all (ECONOMY.duels.rematch). Never a Legendary: those
// stay with friendship and quests.
import { state } from '../core/state.js';
import { pick, weighted } from '../core/random.js';
import { cards } from './cards.js';
import { prizes } from './prizes.js';
import { CARDS } from '../data/cards.js';
import { FOES } from '../data/duelFoes.js';
import { ECONOMY } from '../data/economy.js';

const R = ECONOMY.duels.rematch;

export const battleCards = {
  /** The three cards to choose from when this step is beaten for the first time. */
  choices(id, step) { return FOES[id].prizes[step] || []; },
  /** The step was beaten (for the first time, or since its prize got a new card): a choice for Daddy. */
  choice(id, step) { return prizes.offer('step', this.choices(id, step), { who: id, step }); },

  /** Every card a rematch against this friend can give: the Commons and Rares of their deck and of their choices. */
  pool(id) { return [...new Set([...FOES[id].cards, ...FOES[id].prizes.flat()])].filter((c) => R.odds[CARDS[c].rarity]); },
  /** How many rematch cards are left today, all friends together. */
  left() { const d = state.duels.cards; return R.perDay - (d.day === state.clock.day ? d.today : 0); },
  /** The first win of the day against a friend: a find ({ kind: 'card', … }), or null when it only gives coins. */
  rematch(id) {
    if (this.left() <= 0 || Math.random() >= R.chance) return null;
    const d = state.duels.cards, pool = this.pool(id), rarity = weighted(R.odds);
    Object.assign(d, { today: d.day === state.clock.day ? d.today + 1 : 1, day: state.clock.day });
    return { kind: 'card', ...cards.add(pick(pool.filter((c) => CARDS[c].rarity === rarity))) };
  },
};
