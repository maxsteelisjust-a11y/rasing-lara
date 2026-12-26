// What to do next: the hints of the Journal's Lara page and of the little guide 🧭 (ui/guide.js), for a player who wonders where to go (rules and order: systems/nextSteps.js). Only hints, never a reward.
// NEXT.steps, in the order they are told: { id, icon, short (one line, for the 🧭), text, go, now, when, done }. A step shows once everything in `when` is true and until everything in `done` is. The first
// NEXT.show of them are on the page. go = where its Go button leads (systems/wayTo.js); now: true = something is waiting there at this moment, so it comes before the rest.
// NEXT.first = the first ten minutes of a new game: these come first, one after another, and the thing itself glows until it is done. The entry { id: 'quests' } stands for every running quest.
// Keys of when / done (all optional): day (from this game day), before (until this day), skill { skill, level }, met: visitor id, digs, shifts (bakery), lesson (Gojo's card lesson had), pets (strokes and taps), fed (has eaten),
// noodle (evening shifts), stars (bakery), open: place id (data/zones.js), cup: ladder id (any skill), quest: [visitor id, how many quests done], asked: quest id (it is running), puppets (Pierrot's stories seen), close (true / false: a friend has their 6-heart quest to give), big (true / false: a friend has an 8 or 10 heart scene for today), bloopers (stills printed).
// cardCup: a battle of the Card Cup is waiting (true / false), picks: a card is waiting to be chosen (true / false).
// party: get-together id (data/groupEvents.js: enough friends are close), partied (it has been held). job: how far the Present Job is (systems/presentJob.js stage); a text may say {job} = who is still to be visited.
// NEXT.welcome = the first hello of a new game: toasts one after another, and note = the diary line that stays.
// story: the circus's own story has something to go to (true / false); {circus} = where and what (the hint of that part, data/circusStory.js).
// sleepy: she has too little energy for a cup or a lesson (true / false). due: meeting id (data/meetings.js) whose day, digs and lesson have come. scent (a trail of paw prints is waiting: true / false; {scent} = where), trails (scents followed: data/scents.js). hiring (the bakery), show (she may enter a Puppy Cup), acts (a circus act is open), curio (that shop is open).
// waits: true = nothing to do about it today: with only such steps on the page the day is done (the tip about the long sleep, ui/longSleep.js).
// Text: {sit} {jump} {stars} = where she is now. From day NEXT.ideasFrom on (before: once everything else has to wait) one of the places goes to something for today.
// NEXT.quest = the words for a friend's quest. IDEAS.list = the things for today (systems/todayIdeas.js works out if one is true, and its words): { id, icon, short(words), go(words), text(words) }, in turn a different one first each day.
import { span } from '../core/hours.js';
import { OPEN as NOODLE_HOURS } from './noodleBar.js';

export const NEXT = {
  show: 3, ideasFrom: 3,
  first: ['pet', 'eat', 'sit', 'dig1', 'dig'],
  firstDays: 2,   // after so many days they are over, whatever is still open
  drills: 3,  // after so many lessons on a day no idea asks for one more: she has done enough, and other things get their turn
  stale: 2,   // game days a hint may be the first one, then it steps back one place
  quest: { icon: '📜', short: (name, title) => `${name}: ${title}`, ready: (name, title) => `“${title}” is done. ${name} would love to hear about it.` },
  title: 'What next?',
  calm: 'Nothing left for today. Cook, play, dig, or hold her bed: a nap until evening, or a long sleep until tomorrow 🌙',
  welcome: {
    toasts: ['Hello, Daddy! This is Lara. She is yours now 🐾', 'Stroke her with your finger, or tap her 💗', 'Not sure what to do? Tap the 🧭 at the top 🐾'],
    note: ['🐾', 'Lara moved in today! Her page in this Journal says what to do next.'],
  },
  steps: [
    { id: 'job_hire', icon: '🎁', short: 'Who is that in the park?', go: { job: true }, now: true, text: 'Somebody in a bad Santa coat is lurking in the park. Look for the “!”.', when: { job: 'hire' }, done: { job: 'over' } },
    { id: 'job_take', icon: '🎁', short: 'The Present Job', go: { job: true }, now: true, text: 'The Present Job: {job}. Tap the 🎁.', when: { job: 'take' }, done: { job: 'over' } },
    { id: 'job_more', icon: '🎁', short: 'More presents tomorrow', text: 'Three presents a day is the limit. The Present Job goes on tomorrow.', waits: true, when: { job: 'tomorrow' }, done: { job: 'over' } },
    { id: 'job_wait', icon: '🎁', short: 'The Grinch counts on 24 December', text: 'The sack is full. The Grinch counts the presents in the park from 24 December.', waits: true, when: { job: 'wait' }, done: { job: 'over' } },
    { id: 'job_turn', icon: '🎁', short: 'The Grinch is counting presents', go: { job: true }, now: true, text: 'The Grinch is counting the presents in the park. Look for the “!”.', when: { job: 'turn' }, done: { job: 'over' } },
    { id: 'job_home', icon: '🎁', short: 'The presents are going home', go: { job: true }, now: true, text: 'The presents are going home. Take Lara to the lounge.', when: { job: 'home' }, done: { job: 'over' } },
    { id: 'circus', icon: '🎪', short: 'Something is on at the circus', go: { story: true }, now: true, text: '{circus}', when: { story: true }, done: { story: false } },
    { id: 'sleepy', icon: '💤', short: 'She is sleepy: time for a nap', go: { nap: true }, now: true, text: 'She is too sleepy for lessons, cups and shifts. Tap her bed: a nap helps.', when: { sleepy: true }, done: { sleepy: false } },
    { id: 'pet', icon: '💗', short: 'Stroke Lara', text: 'Stroke Lara with your finger. She loves that.', go: { care: 'pet' }, done: { pets: 1 } },
    { id: 'eat', icon: '🍳', short: 'Cook something for Lara', text: 'Lara would love something to eat. Tap the stove in the kitchen.', go: { care: 'food' }, done: { fed: true } },
    { id: 'sit', icon: '🐾', short: 'Teach her Sit', text: 'Teach her Sit: tap the training ring in the park.', go: { train: 'manners' }, done: { skill: { skill: 'manners', level: 1 } } },
    { id: 'dig1', icon: '⛏️', short: 'Teach her Dig', text: 'Something is buried in the park. Teach her Dig in the training ring first.', go: { train: 'dig' }, done: { skill: { skill: 'dig', level: 1 } } },
    { id: 'dig', icon: '⛏️', short: 'Dig in the park', text: 'She can dig now! Tap the crack in the grass in the park.', go: { crack: true }, done: { digs: 1 } },
    { id: 'gojo', icon: '🌼', short: 'Somebody watched her lesson', go: { meet: 'gojo' }, now: true, text: 'Somebody watched her lesson. Look for the “!” in the park.', when: { due: 'gojo' }, done: { met: 'gojo' } },
    { id: 'lesson', icon: '🃏', short: 'Gojo teaches card battles', go: { friend: 'gojo', ask: 'battle' }, text: 'Gojo can teach her card battles now. Talk to him in the park.', when: { day: 2, met: 'gojo' }, done: { lesson: true } },
    { id: 'picks', icon: '🎁', short: 'A card is waiting for you', go: { open: 'picks' }, now: true, text: 'A card is waiting to be chosen. Open the Journal: Cards.', when: { picks: true }, done: { picks: false } },
    { id: 'card_cup', icon: '🃏', short: 'A Card Cup battle is waiting', go: { cardCup: true }, now: true, text: 'A battle of the Card Cup is waiting on the circus stage. Tap the cards that hang there.', when: { cardCup: true }, done: { cardCup: false } },
    { id: 'wait_town', icon: '🏘️', short: 'The town opens tomorrow', go: { bed: true }, text: 'The town opens tomorrow. Until then: cook, play and train.', waits: true, when: { before: 2, skill: { skill: 'manners', level: 1 } }, done: { day: 2 } },
    { id: 'town', icon: '🏘️', short: 'The town is open!', go: { meet: 'pierrot' }, now: true, text: 'The town is open! Take the path on the left of the park.', when: { open: 'town' }, done: { met: 'pierrot' } },
    { id: 'job', icon: '🥐', short: 'The bakery is hiring', go: { shift: 'bakery' }, text: 'The bakery is hiring. Tap Jobs in town.', when: { open: 'bakery' }, done: { shifts: 1 } },
    { id: 'track', icon: '👃', short: 'Teach her Track', go: { train: 'track' }, text: 'Teach her Track in the training ring. Then her nose finds paw prints to follow.', when: { day: 2, met: 'gojo' }, done: { skill: { skill: 'track', level: 1 } } },
    { id: 'scent', icon: '👃', short: 'Paw prints to follow!', go: { scent: true }, now: true, text: 'Little paw prints to follow! {scent}. Tap them one by one and she sniffs along.', when: { scent: true }, done: { trails: 1 } },
    { id: 'flyers', icon: '📄', short: 'Pierrot’s lost flyers', go: { quest: 'pierrot' }, text: 'Pierrot lost his circus flyers in town. Find all four: he can’t open without them.', when: { asked: 'pierrot_flyers' }, done: { quest: ['pierrot', 1] } },
    { id: 'tent', icon: '🎪', short: 'A striped tent past the park', go: { meet: 'pomni_jax' }, now: true, text: 'A striped tent stands over Willow Bridge, past the park’s back arch. Go and sniff.', when: { open: 'circus_gate' }, done: { met: 'pomni' } },
    { id: 'stones', icon: '🌟', short: 'Train Jump for the stones', go: { train: 'jump' }, text: 'The stepping stones at Willow Bridge need Jump 3. She has Jump {jump}: train it in the park.', when: { met: 'pomni' }, done: { skill: { skill: 'jump', level: 3 } } },
    { id: 'tv', icon: '📺', short: 'The TV is acting strange', go: { meet: 'vox' }, now: true, text: 'The TV in the lounge is acting strange. Tap it.', when: { due: 'vox' }, done: { met: 'vox' } },
    { id: 'burrow', icon: '🕳️', short: 'A toy went missing in the park', go: { meet: 'mahito' }, now: true, text: 'A toy went missing in the park. Look for the “!”.', when: { due: 'mahito' }, done: { met: 'mahito' } },
    { id: 'lag', icon: '🎬', short: 'The park is laggy today', go: { meet: 'smg4' }, now: true, text: 'The park is laggy today. Look for the “!”.', when: { due: 'smg4' }, done: { met: 'smg4' } },
    { id: 'show', icon: '🎭', short: 'Pierrot is waiting on the stage', go: { quest: 'pierrot' }, text: 'Pierrot is waiting on the circus stage, through the tent.', when: { asked: 'pierrot_friend' }, done: { quest: ['pierrot', 4] } },
    { id: 'bench', icon: '🎄', short: 'A grump sits in the park', go: { meet: 'grinch_bench' }, now: true, text: 'A grump with a big sack sits in the park. Look for the “!”.', when: { due: 'grinch_bench' }, done: { met: 'grinch' } },
    { id: 'quests' },   // every quest that is running, or done and waiting to be handed in, stands here (systems/nextSteps.js)
    { id: 'cup', icon: '🏆', short: 'Ready for the Puppy Cup!', go: { cup: 'manners' }, text: 'She knows Sit 3: ready for the Puppy Cup! Tap Cups in the park.', when: { skill: { skill: 'manners', level: 3 } }, done: { cup: 'puppy' } },
    { id: 'sit3', icon: '🐾', short: 'Train Sit to level 3', go: { train: 'manners' }, text: 'Train Sit to level 3 (now {sit}). The bakery and the cups both ask for it.', when: { shifts: 1 }, done: { skill: { skill: 'manners', level: 3 } } },
    { id: 'stars', icon: '⭐', short: 'Bakery stars: {stars} of 4', go: { shift: 'bakery' }, text: 'Four bakery stars open an evening job; she has {stars}. Tap Stars in the bakery to see what is missing.', when: { shifts: 1 }, done: { stars: 4 } },
    { id: 'noodle', icon: '🍜', short: 'The Noodle Bar is hiring', go: { shift: 'noodle_bar' }, text: `The Noodle Bar is hiring. Tap its lantern in town, ${span(NOODLE_HOURS)}, and one of the day’s three shifts is kept for it.`, when: { stars: 4 }, done: { noodle: 1 } },
    { id: 'exit', icon: '🎪', short: 'Pomni has something to ask', go: { friend: 'pomni', ask: 'quest' }, text: 'Pomni has something to ask. Visit the circus in the evening.', when: { day: 6, quest: ['pomni', 2] }, done: { quest: ['pomni', 3] } },
    { id: 'puppets', icon: '🎭', short: 'Pierrot has puppet stories', go: { puppets: true }, now: true, text: 'Pierrot has puppet stories now: a new one each day on the circus stage.', when: { quest: ['pierrot', 4] }, done: { puppets: 1 } },
    { id: 'close', icon: '💗', short: 'A close friend wants to ask', go: { close: true }, now: true, text: 'A close friend has something to ask. Look for the “!” over their head.', when: { close: true }, done: { close: false } },
    { id: 'big', icon: '💗', short: 'A friend has something to tell', go: { big: true }, now: true, text: 'A friend has something to tell her today. Look for the 💗 in the park, at the circus or at their own place (Map).', when: { big: true }, done: { big: false } },
    { id: 'movie', icon: '🍿', short: 'Movie night in the lounge!', go: { party: 'movie' }, now: true, text: 'Movie night! Her friends come to the lounge between 17:00 and 21:30. Tap the 🍿.', when: { party: 'movie' }, done: { partied: 'movie' } },
    { id: 'picnic', icon: '🧺', short: 'A picnic in the park!', go: { party: 'picnic' }, now: true, text: 'A picnic! Her friends come to the park between 9:00 and 18:00. Tap the 🧺.', when: { party: 'picnic' }, done: { partied: 'picnic' } },
    { id: 'reel', icon: '🎞️', short: 'A blooper to print', go: { to: 'glitch_studio', at: 'dock:reel' }, text: 'SMG4 prints one blooper of Lara a day. His Edit Bay is on the Map.', when: { open: 'glitch_studio' }, done: { bloopers: 1 } },
  ],
};

export const IDEAS = {
  short: (n) => ` ${n} more to go.`,
  list: [
    { id: 'care', icon: '💗', short: (w) => w.short, go: (w) => ({ care: w.job }), text: (w) => `Good care day ${w.n} of ${w.of}. Still to do today: ${w.left}.` },
    { id: 'heart', icon: '💞', short: (w) => `Say hello to ${w.name}`, go: (w) => ({ friend: w.id, ask: 'chat' }), text: (w) => `${w.name} is close to ${w.n} hearts. Say hello: ${w.where}.` },
    { id: 'show', icon: '🏆', short: (w) => `Ready for the ${w.cup}`, go: (w) => ({ cup: w.id }), text: (w) => `She is ready for the ${w.cup} (${w.skill}). Tap Cups in the park.` },
    { id: 'battle', icon: '⚔️', short: (w) => `Battle ${w.name}`, go: () => ({ open: 'battle' }), text: (w) => `Next card battle: ${w.name}, ${w.step}. Journal, Cards, Battle.` },
    { id: 'recipe', icon: '🍳', short: (w) => `Cook ${w.name}`, go: (w) => ({ cook: w.id }), text: (w) => `She hasn’t tasted ${w.name} yet. The kitchen stove is waiting.` },
    { id: 'party', icon: '🍿', short: (w) => `${w.name} again?`, go: (w) => ({ party: w.id }), text: (w) => `${w.name} can be held again. Her friends would love that.` },
    { id: 'shop', icon: '🎀', short: (w) => (w.more ? `Save up for the ${w.name}` : `Bow Shop: ${w.name}`), go: (w) => (w.more ? { shift: 'bakery' } : { shop: 'bow' }), text: (w) => `In the Bow Shop today: ${w.name}, ${w.price} 🪙.${w.more}` },
    { id: 'scent', icon: '👃', short: () => 'Paw prints to follow!', go: () => ({ scent: true }), text: (w) => `Paw prints to follow today: ${w.where}. Something is at the end of them.` },
    { id: 'trick', icon: '🎓', short: (w) => `${w.name} teaches a trick`, go: (w) => ({ friend: w.id, ask: 'trick' }), text: (w) => `${w.name} wants to teach her a trick. Talk to them: ${w.where}.` },
    { id: 'puppet', icon: '🎭', short: () => 'Pierrot has a puppet story', go: () => ({ puppets: true }), text: (w) => `Pierrot has a puppet story for today on the circus stage${w.when ? `, from ${w.when}` : ''}.` },
    { id: 'train', icon: '🐾', short: (w) => `Train ${w.skill}`, go: (w) => ({ train: w.trains }), text: (w) => `${w.skill} is at level ${w.now}. With ${w.need} she may enter the ${w.cup}.` },
    { id: 'reel', icon: '🎞️', short: () => 'A blooper to print', go: () => ({ to: 'glitch_studio', at: 'dock:reel' }), text: () => 'SMG4 has a new blooper to print in the Edit Bay.' },
    { id: 'page', icon: '🃏', short: (w) => `Fill the page “${w.name}”`, go: () => ({ open: 'cards' }), text: (w) => `${w.n} card${w.n === 1 ? '' : 's'} to go and the page “${w.name}” in the binder is full.` },
    { id: 'ticket', icon: '🎫', short: () => 'Lara’s ticket wants a punch', go: () => ({ ticket: true }), text: (w) => `Lara’s circus ticket: ${w.n} of ${w.of}. The Ticket Master punches it at the Tent Gate, once a day.` },
    { id: 'stars', icon: '🌟', short: (w) => `Cook ${w.name} again?`, go: (w) => ({ cook: w.id }), text: (w) => `${w.name}: ${w.n} of 3 stars so far. Cook it again?` },
  ],
};
