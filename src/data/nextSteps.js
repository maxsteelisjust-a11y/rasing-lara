// What to do next: the small guide on the Journal's Lara page, for a new player who wonders where to go (rules: systems/nextSteps.js). Only hints, never a reward.
// NEXT.steps, in the order they are told: { id, icon, text, when, done }. A step shows once everything in `when` is true and until everything in `done` is. The first
// NEXT.show of them are on the page. Keys (all optional): day (from this game day), before (until this day), skill { skill, level }, met: visitor id, digs, shifts (bakery), lesson (Gojo's card lesson had),
// noodle (evening shifts), stars (bakery), open: place id (data/zones.js), cup: ladder id (any skill), quest: [visitor id, how many quests done], asked: quest id (it is running), puppets (Pierrot's stories seen), close (true / false: a friend has their 6-heart quest to give), big (true / false: a friend has an 8 or 10 heart scene for today), bloopers (stills printed).
// cardCup: a battle of the Card Cup is waiting (true / false), picks: a card is waiting to be chosen (true / false).
// party: get-together id (data/groupEvents.js: enough friends are close), partied (it has been held). job: how far the Present Job is (systems/presentJob.js stage); a text may say {job} = who is still to be visited.
// NEXT.welcome = the first hello of a new game: toasts one after another, and note = the diary line that stays.
// story: the circus's own story has something to go to (true / false); {circus} = where and what (the hint of that part, data/circusStory.js).
// due: meeting id (data/meetings.js) whose day, digs and lesson have come. scent (a trail of paw prints is waiting: true / false; {scent} = where), trails (scents followed: data/scents.js). hiring (the bakery), show (she may enter a Puppy Cup), acts (a circus act is open), curio (that shop is open).
// waits: true = nothing to do about it today: with only such steps on the page the day is done (the tip about the long sleep, ui/longSleep.js).
// Text: {sit} {jump} {stars} = where she is now. From day NEXT.ideasFrom on one of the places goes to something for today.
// IDEAS.list = the things for today (systems/todayIdeas.js works out if one is true, and its words): { id, icon, text(words) }, in turn a different one first each day.
import { span } from '../core/hours.js';
import { OPEN as NOODLE_HOURS } from './noodleBar.js';

export const NEXT = {
  show: 3, ideasFrom: 3,
  title: 'What next?',
  calm: 'Nothing left for today. Cook, play, dig, or hold her bed: a nap until evening, or a long sleep until tomorrow 🌙',
  welcome: {
    toasts: ['Hello, Daddy! This is Lara. She is yours now 🐾', 'Stroke her with your finger, or tap her 💗', 'Not sure what to do? The Journal at the top says what’s next 📔'],
    note: ['🐾', 'Lara moved in today! Her page in this Journal says what to do next.'],
  },
  steps: [
    { id: 'job_hire', icon: '🎁', text: 'Somebody in a bad Santa coat is lurking in the park. Look for the “!”.', when: { job: 'hire' }, done: { job: 'over' } },
    { id: 'job_take', icon: '🎁', text: 'The Present Job: {job}. Tap the 🎁.', when: { job: 'take' }, done: { job: 'over' } },
    { id: 'job_more', icon: '🎁', text: 'Three presents a day is the limit. The Present Job goes on tomorrow.', waits: true, when: { job: 'tomorrow' }, done: { job: 'over' } },
    { id: 'job_wait', icon: '🎁', text: 'The sack is full. The Grinch counts the presents in the park from 24 December.', waits: true, when: { job: 'wait' }, done: { job: 'over' } },
    { id: 'job_turn', icon: '🎁', text: 'The Grinch is counting the presents in the park. Look for the “!”.', when: { job: 'turn' }, done: { job: 'over' } },
    { id: 'job_home', icon: '🎁', text: 'The presents are going home. Take Lara to the lounge.', when: { job: 'home' }, done: { job: 'over' } },
    { id: 'circus', icon: '🎪', text: '{circus}', when: { story: true }, done: { story: false } },
    { id: 'sit', icon: '🐾', text: 'Teach her Sit: tap the training ring in the park.', done: { skill: { skill: 'manners', level: 1 } } },
    { id: 'dig', icon: '⛏️', text: 'Something is buried in the park. Tap the crack in the grass.', done: { digs: 1 } },
    { id: 'dig1', icon: '⛏️', text: 'Teach her Dig in the training ring. Then she can dig in the park every day.', when: { digs: 1 }, done: { skill: { skill: 'dig', level: 1 } } },
    { id: 'gojo', icon: '🌼', text: 'Somebody watched her lesson. Look for the “!” in the park.', when: { due: 'gojo' }, done: { met: 'gojo' } },
    { id: 'lesson', icon: '🃏', text: 'Gojo can teach her card battles now. Talk to him in the park.', when: { day: 2, met: 'gojo' }, done: { lesson: true } },
    { id: 'picks', icon: '🎁', text: 'A card is waiting to be chosen. Open the Journal: Cards.', when: { picks: true }, done: { picks: false } },
    { id: 'card_cup', icon: '🃏', text: 'A battle of the Card Cup is waiting on the circus stage. Tap the cards that hang there.', when: { cardCup: true }, done: { cardCup: false } },
    { id: 'wait_town', icon: '🏘️', text: 'The town opens tomorrow. Until then: cook, play and train.', waits: true, when: { before: 2, skill: { skill: 'manners', level: 1 } }, done: { day: 2 } },
    { id: 'town', icon: '🏘️', text: 'The town is open! Take the path on the left of the park.', when: { open: 'town' }, done: { met: 'pierrot' } },
    { id: 'job', icon: '🥐', text: 'The bakery is hiring. Tap Jobs in town.', when: { open: 'bakery' }, done: { shifts: 1 } },
    { id: 'track', icon: '👃', text: 'Teach her Track in the training ring. Then her nose finds paw prints to follow.', when: { day: 2, met: 'gojo' }, done: { skill: { skill: 'track', level: 1 } } },
    { id: 'scent', icon: '👃', text: 'Little paw prints to follow! {scent}. Tap them one by one and she sniffs along.', when: { scent: true }, done: { trails: 1 } },
    { id: 'flyers', icon: '📄', text: 'Pierrot lost his circus flyers in town. Find all four: he can’t open without them.', when: { asked: 'pierrot_flyers' }, done: { quest: ['pierrot', 1] } },
    { id: 'tent', icon: '🎪', text: 'A striped tent stands over Willow Bridge, past the park’s back arch. Go and sniff.', when: { open: 'circus_gate' }, done: { met: 'pomni' } },
    { id: 'stones', icon: '🌟', text: 'The stepping stones at Willow Bridge need Jump 3. She has Jump {jump}: train it in the park.', when: { met: 'pomni' }, done: { skill: { skill: 'jump', level: 3 } } },
    { id: 'tv', icon: '📺', text: 'The TV in the lounge is acting strange. Tap it.', when: { due: 'vox' }, done: { met: 'vox' } },
    { id: 'burrow', icon: '🕳️', text: 'A toy went missing in the park. Look for the “!”.', when: { due: 'mahito' }, done: { met: 'mahito' } },
    { id: 'lag', icon: '🎬', text: 'The park is laggy today. Look for the “!”.', when: { due: 'smg4' }, done: { met: 'smg4' } },
    { id: 'show', icon: '🎭', text: 'Pierrot is waiting on the circus stage, through the tent.', when: { asked: 'pierrot_friend' }, done: { quest: ['pierrot', 4] } },
    { id: 'bench', icon: '🎄', text: 'A grump with a big sack sits in the park. Look for the “!”.', when: { due: 'grinch_bench' }, done: { met: 'grinch' } },
    { id: 'cup', icon: '🏆', text: 'She knows Sit 3: ready for the Puppy Cup! Tap Cups in the park.', when: { skill: { skill: 'manners', level: 3 } }, done: { cup: 'puppy' } },
    { id: 'sit3', icon: '🐾', text: 'Train Sit to level 3 (now {sit}). The bakery and the cups both ask for it.', when: { shifts: 1 }, done: { skill: { skill: 'manners', level: 3 } } },
    { id: 'stars', icon: '⭐', text: 'Four bakery stars open an evening job; she has {stars}. Tap Stars in the bakery to see what is missing.', when: { shifts: 1 }, done: { stars: 4 } },
    { id: 'noodle', icon: '🍜', text: `The Noodle Bar is hiring. Tap its lantern in town, ${span(NOODLE_HOURS)}, and one of the day’s three shifts is kept for it.`, when: { stars: 4 }, done: { noodle: 1 } },
    { id: 'exit', icon: '🎪', text: 'Pomni has something to ask. Visit the circus in the evening.', when: { day: 6, quest: ['pomni', 2] }, done: { quest: ['pomni', 3] } },
    { id: 'puppets', icon: '🎭', text: 'Pierrot has puppet stories now: a new one each day on the circus stage.', when: { quest: ['pierrot', 4] }, done: { puppets: 1 } },
    { id: 'close', icon: '💗', text: 'A close friend has something to ask. Look for the “!” over their head.', when: { close: true }, done: { close: false } },
    { id: 'big', icon: '💗', text: 'A friend has something to tell her today. Look for the 💗 in the park, at the circus or at their own place (Map).', when: { big: true }, done: { big: false } },
    { id: 'movie', icon: '🍿', text: 'Movie night! Her friends come to the lounge between 17:00 and 21:30. Tap the 🍿.', when: { party: 'movie' }, done: { partied: 'movie' } },
    { id: 'picnic', icon: '🧺', text: 'A picnic! Her friends come to the park between 9:00 and 18:00. Tap the 🧺.', when: { party: 'picnic' }, done: { partied: 'picnic' } },
    { id: 'reel', icon: '🎞️', text: 'SMG4 prints one blooper of Lara a day. His Edit Bay is on the Map.', when: { open: 'glitch_studio' }, done: { bloopers: 1 } },
  ],
};

export const IDEAS = {
  short: (n) => ` ${n} more to go.`,
  list: [
    { id: 'care', icon: '💗', text: (w) => `Good care day ${w.n} of ${w.of}. Still to do today: ${w.left}.` },
    { id: 'heart', icon: '💞', text: (w) => `${w.name} is close to ${w.n} hearts. Say hello: ${w.where}.` },
    { id: 'show', icon: '🏆', text: (w) => `She is ready for the ${w.cup} (${w.skill}). Tap Cups in the park.` },
    { id: 'battle', icon: '⚔️', text: (w) => `Next card battle: ${w.name}, ${w.step}. Journal, Cards, Battle.` },
    { id: 'recipe', icon: '🍳', text: (w) => `She hasn’t tasted ${w.name} yet. The kitchen stove is waiting.` },
    { id: 'party', icon: '🍿', text: (w) => `${w.name} can be held again. Her friends would love that.` },
    { id: 'shop', icon: '🎀', text: (w) => `In the Bow Shop today: ${w.name}, ${w.price} 🪙.${w.more}` },
    { id: 'scent', icon: '👃', text: (w) => `Paw prints to follow today: ${w.where}. Something is at the end of them.` },
    { id: 'trick', icon: '🎓', text: (w) => `${w.name} wants to teach her a trick. Talk to them: ${w.where}.` },
    { id: 'puppet', icon: '🎭', text: (w) => `Pierrot has a puppet story for today on the circus stage${w.when ? `, from ${w.when}` : ''}.` },
    { id: 'train', icon: '🐾', text: (w) => `${w.skill} is at level ${w.now}. With ${w.need} she may enter the ${w.cup}.` },
    { id: 'reel', icon: '🎞️', text: () => 'SMG4 has a new blooper to print in the Edit Bay.' },
    { id: 'page', icon: '🃏', text: (w) => `${w.n} card${w.n === 1 ? '' : 's'} to go and the page “${w.name}” in the binder is full.` },
    { id: 'ticket', icon: '🎫', text: (w) => `Lara’s circus ticket: ${w.n} of ${w.of}. The Ticket Master punches it at the Tent Gate, once a day.` },
    { id: 'stars', icon: '🌟', text: (w) => `${w.name}: ${w.n} of 3 stars so far. Cook it again?` },
  ],
};
