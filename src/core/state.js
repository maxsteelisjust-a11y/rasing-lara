// The single game state object. Everything that is saved lives here (bump SAVE_VERSION on changes).
import { NEEDS } from '../data/needs.js';
import { STARTER_ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { TOYS } from '../data/toys.js';
import { liveIds } from './content.js';
import { ECONOMY } from '../data/economy.js';
import { CARD_CUP } from '../data/cardCup.js';
import { NORMAL } from '../data/settings.js';
import { SKILLS } from '../data/skills.js';

export const SAVE_VERSION = 67;

// Free-form maps (any keys, e.g. food ids) are kept exactly as saved; other objects get new fields filled in.
const MAP = Symbol('map');
export const asMap = (o = {}) => Object.defineProperty(o, MAP, { value: true });
export const isMap = (o) => !!o?.[MAP];

export function freshState() {
  return {
    version: SAVE_VERSION,
    welcomed: false,                       // the love letter at the very start has been read, Play tapped (ui/welcomeNote.js)
    lara: {
      name: 'Lara',
      age: 'puppy',                 // egg | puppy | young | grown | awakened
      needs: Object.fromEntries(Object.entries(NEEDS).map(([k, n]) => [k, n.start])),
      activity: 'awake',            // awake | sleeping
      lightsOut: false,             // Daddy put the lamp out for bedtime (scenes/roomBedtime.js)
      x: 360, y: 1180, facing: 1,   // where she was in the room (a new game: the middle of the bedroom)
      wear: { fur: null, neck: null, charm: null, head: null },   // a new game: only her painted bow (owner); the starter pieces wait in the wardrobe
      toyLove: {},                  // fondness each toy gained from play
      favToy: null,                 // favourite toy picked in the house toy sheet (null = the most loved one)
    },
    daddy: { coins: ECONOMY.startCoins, level: 1, xp: 0, giftDay: 1, busyDay: 0 }, // giftDay = last game day the morning coins came, busyDay = last one on which he did something with her (systems/wallet.js)
    // furniture and toys of a new game: the first set of everything. The rest is bought in town, won at cups or given by friends.
    bag: { accessories: [...STARTER_ACCESSORIES], furniture: liveIds(FURNITURE).filter((id) => FURNITURE[id].unlock.start),
      toys: liveIds(TOYS).filter((id) => !TOYS[id].stock && !TOYS[id].earn), finds: asMap(), recipes: [] }, // finds = what she dug up (data/loot.js); recipes = learned from quests
    shop: { day: 0, shelf: [], hold: null, seen: [], curio: false }, // the Bow Shop's shelf of game day `day`, the held thing, what has been shown; curio = that shop is open
    fridge: asMap({ ...ECONOMY.starterFridge }),  // food in stock: { egg: 2, biscuit: 1 } (data/food.js ids)
    bowls: { food_bowl: 0, water_bowl: 0 }, // game time each bowl is full again (0 = full now)
    skills: Object.fromEntries(Object.keys(SKILLS).map((id) => [id, { level: 0, xp: 0 }])), // data/skills.js; level 0 = not learned
    cups: asMap(),                         // cup results: { jump: { puppy: { best: 2, runs: 3, prize: false } }, circus: { ticket: {…} } } (data/cups.js, data/circusCups.js, systems/cups.js)
    cards: { owned: asMap(), seen: [], pity: 0, starter: false, // data/cards.js: copies owned, looked at, digs since a card, starter chest found
      decks: [0, 1, 2].map(() => ({ auto: true, cards: [] })), deck: 0, hero: 'cuddle', // 3 decks (auto = filled from the owned cards), the one in use, hero power (systems/decks.js)
      packs: { day: 0, today: 0, opened: 0, gone: [] }, picks: [], shiny: [], pages: [] }, // Friend Packs opened, gone = shop cards that are sold out for good (systems/packs.js); cards won but not chosen yet (systems/prizes.js); the ones that shimmer; binder pages that have paid (systems/cardPages.js)
    duels: { lesson: false, foes: asMap(), cards: { day: 0, today: 0 } }, // systems/battles.js: Gojo's lesson done; cards = how many rematches gave today (systems/battleCards.js); per visitor { best: highest step beaten, wins, losses, winDay, loseDay, again: beaten steps whose prize has a new card in it, to win once more }
    cardCup: { day: 0, run: null, won: CARD_CUP.ranks.map(() => 0), last: [], told: 0 }, // the Card Cup (systems/cardCup.js): day of the last try, the running one { rank, foes, n: battles won }, wins per rank, the last try's friends, which opening Daddy has heard of
    bakery: { shifts: 0, points: 0, stars: 0, day: 0, today: 0,   // Lara's job (systems/bakery.js): finished shifts, star points, stars; shifts done on game day `day`
      special: { day: 0, id: null, berry: false }, last: [], served: asMap(), // the day's special (berry = a wild berry made a second one), the last shift's customers, per visitor the day they were last served
      sign: { day: 0, sniffed: false, noted: false } },                       // the Help wanted sign: day it was first seen, Lara sniffed it, B.'s first note was read
    noodle: { shifts: 0, day: 0, today: 0, special: { day: 0, id: null, berry: false }, last: [], sign: { noted: false, told: false } }, // the Noodle Bar (systems/noodleBar.js): the same things for her evening job; the day's shifts, points and stars are the bakery's; day/today = how many of them were here. told = Daddy knows it is hiring
    acts: asMap(),                         // circus acts (systems/acts.js): { juggle: { day, today: paid shows that day, friendDay, best: [stars per level] } }
    puppets: { day: 0, count: 0 },         // Pierrot's puppet stories (systems/puppetShows.js): the last show's game day, shows seen
    cross: { day: 0, seen: [], heard: {} },   // the friends and each other (systems/crossover.js): the last little scene's game day, scenes seen, chats heard per company
    talks: { told: [], heard: asMap(), today: asMap() },   // what friends have told her (systems/talks.js): conversations (data/talks.js), lines heard per list { 'gojo:chat': [3, 0] }, today's short lines per friend
    stories: { day: 0, seen: [] },         // the 8 and 10 heart scenes (systems/bigScenes.js): the last one's game day, scenes seen
    circus: { story: { n: 0, part: 0, day: 0, choice: null }, // the two who run the circus: their story (systems/circusStory.js): scenes done, parts done of the one that is on, game day of the last one, what Daddy chose
      ticket: { n: 0, day: 0, full: 0, room: 0 },          // Lara's ticket (systems/ticket.js): punches on this card, game day of the last one, full cards, furniture she had then
      log: asMap(), told: asMap(),                         // what the Ticket Master has noted since then { place: { day, … } }, which wording of each he used last
      heard: asMap(), moment: { day: 0, seen: [] } },      // systems/residents.js: lines heard per pool { 'jester:idle': [0, 3] }; the little moments: game day of the last one, the ones seen
    reel: { day: 0, got: [] },             // SMG4's Blooper reel (systems/bloopers.js): the last print's game day, stills printed
    digs: asMap(),
    tricks: asMap(),                       // tricks friends taught her (systems/tricks.js): { untouchable: times done }
    habits: asMap(),                       // what Daddy did with her lately (systems/habits.js): { game day: { dig: points } }
    odin: { room: 'lounge', day: 0, next: asMap(), need: null, ill: null, well: 0, fed: 0, bite: 0, stared: 0, sweet: 0, thanked: 0, told: 0, cares: 0, met: false, last: [], heard: asMap() }, // the small dog who lives here (systems/odin.js)
    scents: { n: 0, last: 0, now: null, zone: null, found: [], rug: false }, // trails of paw prints (systems/scents.js): how many followed, game day of the last, today's { thing, zone, day }, keepsakes found, the prize is out
    friends: asMap(),                      // per visitor: points, met, quest step… (systems/friends.js)
    presents: { got: [], tell: [] },       // the friends' house pieces and costumes (systems/presents.js): handed over; ones an old save got whose words are still to be said
    events: asMap(),                       // movie night and the picnic (systems/groupEvents.js): { movie: { day: the last one, count, told: the invitation came } }
    job: { on: false, got: [], day: 0, today: 0, turned: false, done: false }, // the Present Job at Christmas (systems/presentJob.js): hired, presents in the sack, the last job's game day and how many that day, counted, all home
    meetings: { done: [], again: [] },     // meeting events played (data/meetings.js, systems/meetings.js); again = ones to see once more (their visitor is already known)
    cooked: asMap(),                       // best stars per recipe: { pancakes: 3 }
    threes: asMap(),                       // how often a recipe was cooked with three stars: from ECONOMY.quickFrom on there is a short way
    home: asMap(),                         // decor picks per room: { bedroom: { bed: 'den_rose', ... } }
    burrow: { n: 0, day: 0 },              // Mahito's hellos in his burrow (scenes/burrowDoor.js): how many, the last one's game day
    cosy: asMap(),                         // the cosy spots at home (systems/cosy.js): { sofa: { n: Daddy's taps, fading, day: the last one's game day } }
    careDays: { day: 0, did: [], good: 0 }, // good care days (systems/careDays.js): what was done on game day `day`, how many good days so far
    cookie: { day: 0 },                    // the kitchen's cookie jar: game day of her last cookie (one a day)
    visits: { day: 0, who: asMap(), now: null }, // friends who come to the house (systems/visits.js): game day of the last knock; per friend { asked, seen, n }; the visit going on
    notices: { trick: 0, cup: 0, said: asMap(), last: asMap() }, // what friends notice (systems/notices.js): game day of her last new trick and cup, the line each said last
    clock: { minutes: 8 * 60, day: 1 }, // game minutes since midnight
    settings: { ...NORMAL, duelMat: 'quilt' }, // the Settings page (data/settings.js); duelMat = the card duel's table picture (data/duels.js MATS)
    place: 'bedroom',
    unlocked: { rooms: ['bedroom'] },
    help: { cards: asMap(), poor: asMap(), tips: asMap() }, // how often help was shown (systems/help.js): per minigame move, bad goes in a row per move, per how-to line
    guide: { first: true, fed: false, drill: [0, 0], lead: asMap() }, // the little guide (systems/nextSteps.js): the first ten minutes are still on, she has eaten, today's lessons [day, how many], and on how many game days each hint was the first one { sit3: [days, the last one] }
    skillHint: false,                   // the stepping stones have explained skill gates once (scenes/creek.js)
    chapter: { day: 0, key: null, done: null, line: null, card: 1, told: 0, since: asMap(), led: asMap(), been: [] }, // the main thing of the day (systems/chapter.js)
    told: [],                           // things that have opened and were told once (data/openings.js)
    memories: [],                       // what happened lately, for her dreams: { id, key, day } (systems/memories.js)
    notes: [],                          // bell notifications, newest first
    notesSeen: 0,                       // time Daddy last opened the bell
    stats: { pets: 0, taps: 0, digs: 0, started: Date.now() },
    lastSaved: Date.now(),
  };
}

export const state = freshState();

export function replaceState(next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
}
