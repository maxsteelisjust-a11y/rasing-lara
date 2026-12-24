// What to do next (data/nextSteps.js): which hints of the guide are true right now, for the Journal's Lara page.
import { state } from '../core/state.js';
import { NEXT } from '../data/nextSteps.js';
import { VISITORS } from '../data/visitors.js';
import { friends } from './friends.js';
import { bigScenes } from './bigScenes.js';
import { groupEvents } from './groupEvents.js';
import { places } from './places.js';
import { skills } from './skills.js';
import { presentJob } from './presentJob.js';
import { cups } from './cups.js';
import { cardCup } from './cardCup.js';
import { prizes } from './prizes.js';

const is = {   // one per NEXT_RULES
  day: (d) => state.clock.day >= d,
  before: (d) => state.clock.day < d,
  skill: (gate) => skills.meets(gate),
  met: (id) => !!state.friends[id]?.met,
  lesson: (had) => state.duels.lesson === had,
  digs: (n) => (state.stats.digs || 0) >= n,
  shifts: (n) => state.bakery.shifts >= n,
  noodle: (n) => state.noodle.shifts >= n,
  stars: (n) => state.bakery.stars >= n,
  open: (place) => places.open(place),
  cup: (id) => Object.keys(state.cups).some((skill) => cups.won(skill, id)),
  cardCup: (yes) => cardCup.waiting() === yes,
  picks: (yes) => prizes.ready().length > 0 === yes,
  puppets: (n) => state.puppets.count >= n,
  bloopers: (n) => state.reel.got.length >= n,
  close: (yes) => bigScenes.asking() === yes,
  party: (id) => groupEvents.ready(id),
  partied: (id) => groupEvents.of(id).count > 0,
  job: (stage) => presentJob.stage() === stage,
  big: (yes) => bigScenes.any() === yes,
  quest: ([who, n]) => (state.friends[who]?.quest || 0) >= n,
  asked: (id) => Object.keys(VISITORS).some((who) => state.friends[who]?.questOn && friends.next(who)?.id === id),
};
const all = (rules = {}) => Object.entries(rules).every(([k, v]) => is[k](v));

/** The hints to show now, first things first. */
export const nextSteps = () => NEXT.steps.filter((s) => all(s.when) && !all(s.done)).slice(0, NEXT.show)
  .map((s) => (s.text.includes('{job}') ? { ...s, text: s.text.replace('{job}', presentJob.who()) } : s));
