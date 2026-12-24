// Which things have opened and were not told yet (data/openings.js). Data and state only (tools/test_days.mjs). Saved in state.told: ids; '*' = a save from before this list: what it has open is no news.
import { state } from '../core/state.js';
import { OPENINGS } from '../data/openings.js';
import { holds } from './when.js';

/** Everything that is open and not told yet, written down as told: [{ id, icon, text }]. */
export function openings() {
  const news = Object.keys(OPENINGS).filter((id) => !state.told.includes(id) && holds(OPENINGS[id].when)), old = state.told.includes('*');
  state.told = [...state.told.filter((id) => id !== '*'), ...news];
  return old ? [] : news.map((id) => ({ id, ...OPENINGS[id] }));
}
