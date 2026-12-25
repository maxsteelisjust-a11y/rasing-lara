// The little moments at a crack for the quests that dig (data/questTwists.js BEATS), and what "▶ Again" plays. Only cracks in the park count for these quests. state.friends[id].questBeat = how many moments of the
// running quest were seen: one that was cut off, or had to wait for another friend's, is still owed and plays the next time it is calm there. scenes/meetingScene.js plays them.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { VISITORS } from '../data/visitors.js';
import { BEATS, SPOT } from '../data/questTwists.js';
import { QUEST_SCENES } from '../data/meetings.js';
import { friends } from './friends.js';
import { whereabouts } from './whereabouts.js';

export const BEATS_IN = 'park';
const cast = (b) => [b.who, b.also].filter(Boolean);
/** Everybody whose digging quest is running: { who, quest, dug, need, beat }. */
const running = () => Object.keys(BEATS).map((quest) => ({ quest, who: BEATS[quest].who }))
  .filter(({ quest, who }) => state.friends[who]?.questOn && friends.quest(who)?.id === quest)
  .map((r) => ({ ...r, dug: friends.dug(r.who), need: friends.quest(r.who).need.dig, beat: friends.of(r.who).questBeat }));

export const questBeats = {
  /** Somebody who has a word with her before she digs here: { key, who, cast, steps(p) }, or null. */
  before(place) {
    const r = place === BEATS_IN && running().find(({ quest, dug, need }) => BEATS[quest].before && dug < need);
    return r ? { key: `${r.quest} ${r.dug + 1}`, who: r.who, cast: cast(BEATS[r.quest]), steps: BEATS[r.quest][r.dug + 1] } : null;
  },
  /** A moment that is due after a find, the one that has waited longest first: { key, who, cast, steps(p) }, or null. */
  owed(place) {
    const r = place === BEATS_IN && running().filter(({ quest, dug, need, beat }) => !BEATS[quest].before && beat < Math.min(dug, need)).sort((a, b) => a.beat - a.dug - (b.beat - b.dug))[0];
    return r ? { key: `${r.quest} ${r.beat + 1}`, who: r.who, cast: cast(BEATS[r.quest]), steps: BEATS[r.quest][r.beat + 1] } : null;
  },
  seen(who) { friends.of(who).questBeat++; bus.emit('quest:beat', { id: who }); bus.emit('save:now'); },

  /** Finished quests of this friend whose scene can play here and now: they are in this place too. [{ id, title }] */
  again(who, place = state.place) {
    if (whereabouts.at(who)?.zone !== place || whereabouts.at(who).visit) return [];
    return (VISITORS[who].quests || []).filter((q) => friends.finished(q.id) && (BEATS[q.id] || QUEST_SCENES[q.found]?.places) && (BEATS[q.id] ? [BEATS_IN] : QUEST_SCENES[q.found].places).includes(place)).map(({ id, title }) => ({ id, title }));
  },
  /** All of it, one after another. */
  whole(quest) {
    const b = BEATS[quest], who = b?.who || Object.keys(VISITORS).find((w) => VISITORS[w].quests?.some((q) => q.id === quest)), last = QUEST_SCENES[VISITORS[who].quests.find((q) => q.id === quest).found]?.steps;
    const parts = [...(b ? [b[1](SPOT), b[2](SPOT)] : []), ...(last ? [last] : [])];
    return { who, cast: b ? cast(b) : [who], steps: parts.flatMap((steps, i) => (i ? [{ clear: true }, ...steps] : steps)) };
  },
};
