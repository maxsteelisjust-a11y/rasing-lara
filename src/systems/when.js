// Named conditions, used by the What next? guide (data/nextSteps.js) and the news of something that opens (data/openings.js): holds({ day: 3, met: 'gojo' }) = all of them are true now.
// Every key a table may use stands here; what each means: the top of data/nextSteps.js.
import { state } from '../core/state.js';
import { MEETINGS } from '../data/meetings.js';
import { VISITORS } from '../data/visitors.js';
import { friends } from './friends.js';
import { bigScenes } from './bigScenes.js';
import { groupEvents } from './groupEvents.js';
import { places } from './places.js';
import { skills } from './skills.js';
import { presentJob } from './presentJob.js';
import { bakery } from './bakery.js';
import { acts } from './acts.js';
import { cups } from './cups.js';
import { cardCup } from './cardCup.js';
import { prizes } from './prizes.js';
import { seasons } from './seasons.js';
import { circusStory } from './circusStory.js';
import { scents } from './scents.js';

const is = {
  day: (d) => state.clock.day >= d,
  sleepy: (yes) => cups.tired() === yes,
  before: (d) => state.clock.day < d,
  skill: (gate) => skills.meets(gate),
  due: (id) => { const t = MEETINGS[id].trigger; return state.clock.day >= (t.day || 0) && (state.stats.digs || 0) >= (t.digs || 0) && (!t.trained || skills.trained()) && (!t.season || seasons.active(t.season)) && !(t.offSeason && seasons.active(t.offSeason)); },
  met: (id) => !!state.friends[id]?.met,
  lesson: (had) => state.duels.lesson === had,
  pets: (n) => (state.stats.pets || 0) + (state.stats.taps || 0) >= n,
  fed: (yes) => state.guide.fed === yes,
  digs: (n) => (state.stats.digs || 0) >= n,
  shifts: (n) => state.bakery.shifts >= n,
  noodle: (n) => state.noodle.shifts >= n,
  stars: (n) => state.bakery.stars >= n,
  scent: (yes) => !!scents.today() === yes,
  trails: (n) => state.scents.n >= n,
  open: (place) => places.open(place),
  cup: (id) => Object.keys(state.cups).some((skill) => cups.won(skill, id)),
  cardCup: (yes) => cardCup.waiting() === yes,
  picks: (yes) => prizes.ready().length > 0 === yes,
  puppets: (n) => state.puppets.count >= n,
  bloopers: (n) => state.reel.got.length >= n,
  hiring: () => bakery.hiring(),
  show: (yes) => cups.skills().some((skill) => !cups.lock(skill, 'puppy')) === yes,
  acts: (yes) => acts.ids().some((id) => !acts.lock(id)) === yes,
  curio: () => state.shop.curio,
  close: (yes) => bigScenes.asking() === yes,
  party: (id) => groupEvents.ready(id),
  partied: (id) => groupEvents.of(id).count > 0,
  job: (stage) => presentJob.stage() === stage,
  big: (yes) => bigScenes.any() === yes,
  story: (yes) => !!circusStory.hint() === yes,
  quest: ([who, n]) => (state.friends[who]?.quest || 0) >= n,
  asked: (id) => Object.keys(VISITORS).some((who) => state.friends[who]?.questOn && friends.next(who)?.id === id),
};

/** The condition names a table may use (the checker looks). */
export const WHEN = Object.keys(is);
/** Is everything in `rules` true right now? */
export const holds = (rules = {}) => Object.entries(rules).every(([k, v]) => is[k](v));
