// The two who run the Moonlit Circus (docs/CHARACTERS.md §10, §11): the Jester and the Ticket Master. Residents, not friends: no hearts, gifts, battles, visits to the house, jobs or get-togethers,
// and nothing that counts friends counts them, so they are NOT in data/visitors.js. Rules: systems/residents.js, on their feet: scenes/residents.js, a talk with them: ui/residentTalk.js,
// what they say: data/residentLines.js, their little scenes: data/circusMoments.js, the story: data/circusStory.js. On the save: state.circus.
// RESIDENTS: name, sprites (one scale for all, like a friend's), head (moods neutral, happy, annoyed, laugh, surprised), bubble (tint of the talk), size = height next to Lara, as in data/visitors.js,
// most = they never get bigger than this on the Visitor size slider: their places are narrow. look = their speech bubble in a room.
import { VISITORS } from './visitors.js';

const pictures = (id, names) => Object.fromEntries(names.map((n) => [n, `visitors/${id}_${n}`]));
export const RESIDENTS = {
  jester: {
    name: 'The Jester', size: 1.9, most: 1.15, bubble: '#eedcf4', portrait: 'visitors/jester_idle', head: 'visitors/head_jester', look: { fill: 0xf6e9fb, line: 0xa268bd, text: '#4b2358' },
    sprites: { ...pictures('jester', ['idle', 'clap', 'laugh', 'annoyed', 'surprised', 'bow', 'sit']), noStaff: 'visitors/jester_no_staff' },
  },
  ticket_master: {
    name: 'The Ticket Master', size: 1.9, most: 1.15, bubble: '#f7e7bd', portrait: 'visitors/ticket_master_idle', head: 'visitors/head_ticket_master', look: { fill: 0xfdf4db, line: 0xc79a45, text: '#573f16' },
    sprites: pictures('ticket_master', ['idle', 'offer', 'laugh', 'annoyed', 'surprised', 'hush', 'sit']),
  },
};
/** Anybody with a name and a face: a friend or one of these two. */
export const personOf = (id) => VISITORS[id] || RESIDENTS[id];

// STANDS: a place, a picture, and spots: the first is where they are, more = they walk from one to the next. On the screen, on no sign, prop, mark or friend (tools/check_content.mjs looks).
export const STANDS = {
  booth: { zone: 'circus_gate', sprite: 'idle', spots: [[268, 900]] },
  stool: { zone: 'circus_gate', sprite: 'sit', spots: [[268, 900]] },
  round: { zone: 'circus_gate', sprite: 'idle', spots: [[470, 910]] },            // the inspection
  trunk: { zone: 'circus_stage', sprite: 'sit', spots: [[572, 850]] },            // counting the money; also his place for a show
  walk: { zone: 'circus_stage', sprite: 'idle', spots: [[572, 850], [480, 900], [500, 1130]] },
};
// DAYS: where they are, one list per day plan (PLANS in data/timetables.js): [from hour, what]. what = a key of STANDS.
// The Jester has to leave the Stage for a while in Pierrot's hours there: only then is Pierrot alone with Lara and has words (tools/test_circus_story.mjs looks).
const always = [[0, 'stool'], [6, 'booth'], [20, 'stool']];
export const DAYS = {
  ticket_master: { a: always, b: always, c: always },
  jester: {
    a: [[0, 'trunk'], [12, 'walk'], [13, 'round'], [14.5, 'walk'], [19, 'round'], [20.5, 'walk'], [22, 'trunk']],
    b: [[0, 'trunk'], [12, 'walk'], [16, 'round'], [17.5, 'walk'], [19.5, 'round'], [21, 'walk'], [22, 'trunk']],
    c: [[0, 'trunk'], [12, 'walk'], [15, 'round'], [16.5, 'walk'], [19, 'round'], [20.5, 'walk'], [22, 'trunk']],
  },
};
// GUESTS: where somebody from next door stands who comes over for a little moment, or because he is jealous. DOORS: where they come from and go back to.
export const GUESTS = { circus_gate: { jester: [470, 910], pierrot: [385, 1050] }, circus_stage: { ticket_master: [425, 1040], jester: [572, 850], pierrot: [250, 1010] } };
export const DOORS = { circus_gate: [370, 735], circus_stage: [400, 1390] };
// FRONT_ROW: his seat at a puppet story, beside Lara's (data/puppetShows.js SEAT).
export const FRONT_ROW = [134, 1115];

// LIFE: how they live there. ms, except where it says chance (0..1). sign / word = between two little signs / lines over the Ticket Master, word also for the Jester; rest = the Jester's stops on his walk;
// paw = Lara puts a paw on him by herself: how long she has to have been there first, how often it happens then (once a visit); jealous = how often Pierrot minds, sulk = how long until he gets over it by himself;
// moment = how long after she came in, show = longer than any puppet story.
export const LIFE = { sign: [9000, 16000], word: [22000, 38000], rest: [7000, 13000], pace: 11, paw: { after: 16000, chance: 0.4 }, jealous: 1 / 3, sulk: 30000, moment: 2600, show: 180000 };
