// The Present Job in a room (data/presentJob.js, systems/presentJob.js), played by the MeetingScenes `ms` (scenes/meetingScene.js): the 🎁 of the bakery window, the "!" of the count in the
// park, the scene at home, and what each of them brings. A friend's own 🎁 hangs over their head (scenes/visitors.js).
import { decor } from '../systems/decor.js';
import { presentJob } from '../systems/presentJob.js';
import { seasons } from '../systems/seasons.js';
import { state } from '../core/state.js';
import { TOYS } from '../data/toys.js';
import { TURN, HOME, BAKER, JOB_TEXT as T } from '../data/presentJob.js';
import { partyScenes } from '../ui/visitorTalk.js';
import { addNote } from '../ui/notes.js';
import { toast } from '../ui/toast.js';

const TREE = { room: 'lounge', slot: 'tree', id: 'tree_christmas' };
const later = (text, ms) => setTimeout(() => toast(text, 3200), ms);
const ownToy = () => (TOYS[state.lara.favToy] || TOYS[state.bag.toys.find((id) => TOYS[id])] || TOYS.bunny).img;

/** The job's marks in this place: { key: { at, go, icon, auto } }. */
export function jobMarks(ms) {
  const place = ms.room.place, stage = presentJob.stage();
  if (presentJob.can('baker') && place === presentJob.bakerPlace()) return { 'job:baker': { at: BAKER.spots[place], icon: T.icon, go: () => playTake(ms, 'baker') } };
  if (stage === 'turn' && place === 'park') return { 'job:turn': { at: TURN.mark, go: () => playTurn(ms) } };
  if (stage === 'home' && place === TREE.room) return { 'job:home': { at: HOME.mark, go: () => playHome(ms), auto: true } };
  return {};
}

const busy = (ms) => ms.running || ms.room.brain.sleeping;

/** One present: the creep-up, the gag, into the sack, and the Grinch is proud. spot = where that friend stands. */
export async function playTake(ms, id, spot = null) {
  if (busy(ms) || !presentJob.can(id)) return;
  await ms.stage(`job:${id}`, { who: id, steps: presentJob.steps(id, ms.room.place, spot) }, async () => {
    const r = presentJob.take(id);
    if (!r) return;
    toast(T.taken(r.n, r.of), 2400);
    if (r.scarf) later(T.scarf, 2600);
    ms.clearLayer();   // a card reveal needs the screen to itself
    await partyScenes(r.scenes);
  });
}

/** From 24 December: he counts, and there is one too many. */
export async function playTurn(ms) {
  if (busy(ms) || presentJob.stage() !== 'turn') return;
  await ms.stage('job:turn', { who: 'grinch', steps: presentJob.turnSteps() }, () => {
    presentJob.turn();
    addNote(T.icon, TURN.note);
    toast(TURN.toast, 3200);
  });
}

/** It all goes home, and he is not staying. */
export async function playHome(ms) {
  if (busy(ms) || presentJob.stage() !== 'home') return;
  await ms.stage('job:home', { who: 'grinch', steps: presentJob.homeSteps(ownToy()) }, async () => {
    const { waved } = presentJob.crowd(), r = presentJob.finish(), on = seasons.active('christmas');
    decor.choose(TREE.room, TREE.slot, TREE.id);
    addNote('🎄', HOME.note(waved.join(', ').replace(/, ([^,]*)$/, ' and $1')));
    toast(T.done(r.coins), 3200);
    later(on ? T.tree : T.treeLater, 3400);
    ms.clearLayer();
    await partyScenes(r.scenes);
  });
}
