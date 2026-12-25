// When a job in town is open and who a quest makes her wait for, in words: the door in the street, the top of the Jobs page, the Map and a running quest all ask here.
// The hours are the job's own (`hours` in data/bakery.js, data/noodleBar.js), the friends' come from data/timetables.js. Words: data/shift.js HOURS.
import { state } from '../core/state.js';
import { hm, span } from '../core/hours.js';
import { HOURS as T } from '../data/shift.js';
import { VISITORS } from '../data/visitors.js';
import { bakery } from './bakery.js';
import { noodleBar } from './noodleBar.js';
import { friends } from './friends.js';
import { whereabouts } from './whereabouts.js';

const DAY = 1440, SOON = 60;   // "Closes at …" from this many minutes before
const JOBS = { [bakery.def.id]: bakery, [noodleBar.def.id]: noodleBar };

export const jobHours = {
  /** The jobs she may already work at: { place: job }. */
  all() { return Object.fromEntries(Object.entries(JOBS).filter(([, job]) => job.hiring())); },

  /** On its door in the street: { open, text }. */
  door(place) {
    const job = JOBS[place], { hours } = job.def, open = job.doorOpen();
    return { open, text: open ? T.open(span(hours)) : job.inHours() ? T.sold(hm(hours[0])) : T.shut(hm(hours[0])) };
  },
  /** For the Map: open or shut, and until when. */
  brief(place) {
    const job = JOBS[place], [from, to] = job.def.hours;
    return job.inHours() ? T.until(hm(to)) : T.opens(hm(from));
  },
  /** The first line of its Jobs page: the time now and the hours; in the last hour, that it is about to close. */
  now(place) {
    const job = JOBS[place], [from, to] = job.def.hours, m = state.clock.minutes;
    return T.now(hm(m), job.inHours() ? (to - m <= SOON ? T.closes(hm(to)) : T.open(span(job.def.hours))) : T.shut(hm(from)));
  },

  /** Does this friend's running quest wait for them in town? */
  waits(id) { const need = friends.of(id).questOn && !friends.done(id) && friends.quest(id)?.need; return !!need && (need.serve !== undefined || need.craft !== undefined); },
  /** Everybody a running quest waits for in the bakery. */
  guests() { return Object.keys(bakery.wants()).filter((id) => bakery.wants()[id].serve !== undefined); },
  /** The next stretch in which a running quest's friend can be served (or stands at the bench): { from, to } in minutes from today's midnight, or null. The hour the quest asks for
   *  (Vox: after nine) is inside their time in town and the bakery's hours. */
  next(id) {
    const need = friends.quest(id).need, m = state.clock.minutes;
    const cut = (s) => { const d = Math.floor(s.from / DAY) * DAY, h = need.serve ? bakery.def.hours : [0, DAY]; return { from: Math.max(s.from, d + h[0], d + (need.from || 0) * 60), to: Math.min(s.to, d + h[1]) }; };
    return whereabouts.stays(id, 'town').map(cut).find((s) => s.to > Math.max(m, s.from)) || null;
  },
  /** "Mahito comes 10:00 to 15:00 · here now" / "in 2 hours" / "tomorrow from 10:00", or '' when their quest waits for nobody. */
  comes(id) {
    const next = this.waits(id) && this.next(id);
    if (!next) return '';
    return T.comes(VISITORS[id].name, span([next.from % DAY, (next.to - 1) % DAY + 1]), this.wait(next.from));
  },
  /** How long until then: "here now", "in 20 minutes", "in 2 hours", "tomorrow from 10:00". */
  wait(from) {
    const left = from - state.clock.minutes;
    return left <= 0 ? T.here : from >= DAY ? T.tomorrow(hm(from % DAY)) : left < 60 ? T.minutes(Math.max(5, Math.round(left / 5) * 5)) : T.hours(Math.round(left / 60));
  },
};
