// Which seasonal event is on today (data/seasons.js), from the real date. `today` can be replaced for tests.
import { isOn } from '../core/content.js';
import { SEASONS } from '../data/seasons.js';

const key = ([m, d]) => m * 100 + d;
const within = (date, from, to) => {
  const v = (date.getMonth() + 1) * 100 + date.getDate();
  return key(from) <= key(to) ? v >= key(from) && v <= key(to) : v >= key(from) || v <= key(to);
};

export const seasons = {
  today: () => new Date(),
  /** The season's days are on (and the season is switched on). */
  active(id) { const s = SEASONS[id]; return isOn(s) && within(this.today(), s.from, s.to); },
  /** Its scene may play: from the scene day to the end of the season. */
  sceneOpen(id) { const s = SEASONS[id]; return isOn(s) && within(this.today(), s.scene, s.to); },
};
