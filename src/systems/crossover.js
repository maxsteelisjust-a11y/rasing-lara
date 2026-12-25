// The friends and each other, the rules: which chat comes next on a walk (CHATS in data/strolls.js), and when one of the little scenes (data/crossScenes.js) may play. Extra fun only: nothing here gives anything, and nothing
// asks here first. A scene plays once, one a game day at most, and waits for another day as long as anybody in it has something else for Lara.
// Data and state only, so plain Node can test it (tools/test_crossover.mjs). Saved in state.cross { day: the last scene's game day, seen: [ids], heard: { company: [numbers of its chats] } }.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { CHATS } from '../data/strolls.js';
import { CROSS, CROSS_SCENES } from '../data/crossScenes.js';
import { atHome } from './atHome.js';
import { bigScenes } from './bigScenes.js';
import { friends } from './friends.js';
import { places } from './places.js';
import { presentJob } from './presentJob.js';
import { residents } from './residents.js';
import { whereabouts } from './whereabouts.js';

const C = () => state.cross;
const company = (chat) => [...new Set(chat.map(([who]) => who))].sort().join('+');
/** Every company that has chats, with its own in order (the save counts them by that number). */
const BY_COMPANY = CHATS.reduce((all, chat) => { (all[company(chat)] ||= []).push(chat); return all; }, {});
const cast = (s) => [...s.here, ...s.over];

export const crossover = {
  // ---- a few words on a walk ----
  /** A chat between some of these friends that has not been heard yet, or null. Once a company has had all of theirs they start again, but not with the last one. */
  chat(free, random = Math.random) {
    const left = Object.entries(BY_COMPANY).filter(([key]) => key.split('+').every((who) => free.includes(who))).flatMap(([key, list]) => {
      const heard = C().heard[key] || [], fresh = list.map((_, i) => i).filter((i) => !heard.includes(i));
      return (fresh.length ? fresh : list.map((_, i) => i).filter((i) => list.length < 2 || i !== heard.at(-1))).map((i) => ({ key, i, again: !fresh.length }));
    });
    if (!left.length) return null;
    const { key, i, again } = left[Math.floor(random() * left.length)];
    C().heard[key] = again ? [i] : [...(C().heard[key] || []), i];
    return BY_COMPANY[key][i];
  },

  // ---- the little scenes ----
  seen: (id) => C().seen.includes(id),
  /** Has everything it waits for happened, whatever the day and the hour? */
  ready(id) {
    const { after = {}, place } = CROSS_SCENES[id];
    return state.clock.day >= CROSS.day && places.open(place) && cast(CROSS_SCENES[id]).every((who) => whereabouts.about(who) && friends.hearts(who) >= CROSS.hearts)
      && (after.quests || []).every((who) => bigScenes.close(who)) && (after.seen || []).every((x) => bigScenes.seen(x)) && (after.scenes || []).every((x) => this.seen(x));
  },
  /** Nobody in it has a "!", a 💗 or a 🎁 for Lara, or is at her house. */
  free: (id) => cast(CROSS_SCENES[id]).every((who) => !['new', 'ready'].includes(friends.questState(who)) && !bigScenes.due(who) && !presentJob.can(who) && !atHome(who)),
  /** The scene that can begin in this place right now, or null. What else waits in the place itself: scenes/meetingScene.js. */
  due(place) {
    if (C().day === state.clock.day) return null;
    const hour = state.clock.minutes / 60;
    return Object.keys(CROSS_SCENES).find((id) => {
      const { place: where, hours: [from, to] = [0, 24], here } = CROSS_SCENES[id];
      return where === place && !this.seen(id) && hour >= from && hour < to && here.every((who) => whereabouts.in(who, place)) && this.ready(id) && this.free(id);
    }) || null;
  },
  cast: (id) => cast(CROSS_SCENES[id]),
  /** Its steps today: without the two of the circus while Lara has not met them, and whoever is there by their own day does not go home. */
  steps(id) {
    const { place, steps } = CROSS_SCENES[id];
    return steps.filter((s) => (s.if !== 'residents' || residents.known()) && !(s.visit && whereabouts.in(s.leave, place)));
  },
  /** It has played. Returns its diary page. */
  finish(id) {
    if (!this.seen(id)) C().seen.push(id);
    C().day = state.clock.day;
    bus.emit('save:now');
    return CROSS_SCENES[id].note;
  },
};
