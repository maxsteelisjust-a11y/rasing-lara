// Which help Daddy still needs (numbers: data/help.js). A minigame's help card shows the first few times per type of move and comes back once after bad goes
// in a row; a little how-to line (help.first) shows a few times and then stays away. "Show help again" in Settings starts it all over.
import { state } from '../core/state.js';
import { HELP } from '../data/help.js';

export const help = {
  /** Should this move (a minigame mechanic) still be explained? care = in a game with a stage of its own (bath, brushing, cooking): there a hand shows it (HELP.care). */
  wants: (move, care = false) => (state.help.cards[move] || 0) < (care ? HELP.care : HELP.cards),
  shown(move) { state.help.cards[move] = (state.help.cards[move] || 0) + 1; },
  /** A go at this move is over. True when it was bad often enough in a row that its card comes back once. */
  played(move, well, care = false) {
    const { poor, cards } = state.help;
    poor[move] = well ? 0 : (poor[move] || 0) + 1;
    if (poor[move] < HELP.poor) return false;
    poor[move] = 0;
    cards[move] = Math.min(cards[move] || 0, (care ? HELP.care : HELP.cards) - 1);
    return true;
  },
  /** True the first few times a how-to line comes up (and counts it). */
  first(id) {
    const { tips } = state.help, n = tips[id] || 0;
    if (n >= HELP.tips) return false;
    tips[id] = n + 1;
    return true;
  },
  /** How often a line came up, and: it never has to come again. */
  count: (id) => state.help.tips[id] || 0,
  enough(id) { state.help.tips[id] = Math.max(state.help.tips[id] || 0, HELP.tips); },
  again() { for (const map of Object.values(state.help)) for (const k of Object.keys(map)) delete map[k]; },
};
