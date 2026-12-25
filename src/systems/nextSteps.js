// What to do next (data/nextSteps.js), for the Journal's Lara page: the steps of the guide that are true right now, and always something for today (systems/todayIdeas.js).
import { state } from '../core/state.js';
import { NEXT } from '../data/nextSteps.js';
import { holds } from './when.js';
import { presentJob } from './presentJob.js';
import { skills } from './skills.js';
import { scents } from './scents.js';
import { circusStory } from './circusStory.js';
import { todayIdeas } from './todayIdeas.js';

const fill = { circus: () => circusStory.hint(), job: () => presentJob.who(), sit: () => skills.level('manners'), jump: () => skills.level('jump'), scent: () => scents.where(), stars: () => state.bakery.stars };   // {name} in a step's text

/** Nothing left to do today? Only things that wait for another day are on the list. */
export const doneForToday = () => nextSteps().every((s) => s.waits);

/** The hints to show now, first things first: [{ id, icon, text }]. One place is kept for something she can do today, once the first days are over. */
export function nextSteps() {
  const steps = NEXT.steps.filter((s) => holds(s.when) && !holds(s.done)).map((s) => ({ ...s, text: s.text.replace(/\{(\w+)\}/g, (_, k) => fill[k]()) }));
  const told = steps.slice(0, NEXT.show).map((s) => s.done?.skill?.skill);                              // one hint a skill is enough
  const ideas = state.clock.day >= NEXT.ideasFrom ? todayIdeas().filter((i) => !i.trains || !told.includes(i.trains)) : [];
  return [...steps.slice(0, ideas.length ? NEXT.show - 1 : NEXT.show), ...ideas].slice(0, NEXT.show);
}
