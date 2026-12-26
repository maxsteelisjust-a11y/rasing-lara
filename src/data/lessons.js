// The five lessons on the training ring (docs/MINIGAMES.md "The lessons"): their numbers. What each does with them is in src/minigames/lessons/, what comes when is drawn there too (plans.js).
// `from` = the level at which something new comes in; a pair [a, b] = at level 1 and what every level above adds. px = pixels of the 720-wide game, times in ms unless it says so.
export const LESSONS = {
  // Jump, "The course": she runs by herself. Tap = hop, hold = a big jump.
  course: {
    speed: [430, 13], most: 580,          // px a second
    gap: [2.05, -0.055], least: 1.45,     // seconds from one thing to the next
    first: 2.2, things: [8, 0.35],        // seconds until the first one; how many
    // height she needs over it, half = half its width where it can be touched (px); jump = what it takes (for the little signs); weight = how often
    kinds: {
      hurdle: { from: 1, weight: 5, need: 62, half: 14, jump: 'tap' },
      cones:  { from: 1, weight: 3, need: 48, half: 92, jump: 'hold' },
      pair:   { from: 2, weight: 3, jump: 'tap', apart: 0.8 },         // two hurdles, `apart` seconds between them
      tunnel: { from: 4, weight: 2, half: 150, jump: 'none' },
      treat:  { from: 6, weight: 2, high: 330, reach: 95, jump: 'tap' },
      goose:  { from: 8, weight: 2, need: 118, half: 26, jump: 'hold', walks: 70 },
    },
    hop: { up: 900, fall: 2900, hold: 500, from: 130, to: 380, early: 150 },   // px/s and px/s²: a tap flies 0.6 s and 140 px high; held from `from` to `to` ms she falls slower: 0.9 s, 235 px. early = a tap so long before she lands still counts
    // The very first of each kind of jump waits for him, just where the jump has to begin (lessons/once.js): so many seconds before the middle of the thing, and what stands there.
    teach: { hop: 0.31, leap: 0.45, catch: 0.42 },
    words: { hop: 'Now! Tap to jump', leap: 'Now! Press and hold', catch: 'Now! Tap to catch it' },
    trip: 520, sparkle: 3,                // how long she is out of step after a bump; so many clean jumps in a row make her sparkle
  },
  // Come, "Run to Daddy": she runs towards us down three lanes. Tap or swipe to change the lane.
  dash: {
    speed: [400, 13], most: 560,          // px a second
    gap: [1.5, -0.03], least: 1.2,       // seconds between two rows of things
    first: 1.7, rows: [12, 0.35],         // seconds until the first; how many rows
    hearts: 0.3,                          // share of the good things that are hearts (they lie beside something in the way)
    bad: [0.55, 0.05, 0.95],              // share of rows with something in the way at level 1, more per level, at most; the share with two at once is `two` times that
    two: [0, 0.05, 0.5],
    lane: 150,                            // ms to change the lane
    reach: 62, touch: 44,                 // px along the lane: so near is caught; so near is a bump
    trip: 480,
    toy: { from: 2, taps: 4, secs: 2.4, pull: 0.35 },    // a squeaky toy beside the way: so many quick taps call her back; `pull` = how slow she gets
    goose: { from: 4, walks: 150 },       // the goose crosses all lanes (px a second)
    balls: { from: 6, rolls: 190 },       // balls that roll from side to side
    bend: { from: 8, n: 6, apart: 0.3 },  // a row of treats that bends through the lanes: how many, seconds between two
    teach: 330,                           // px before her: there the very first treat and the first thing in her way wait for him (lessons/once.js), with these words
    words: { catch: (way) => `Tap ${way} to catch it!`, dodge: (way) => `Look out! Tap ${way}`, toy: 'She wants the toy!\nTap, tap, tap to call her' },
    bads: ['puddle', 'items/tennis', 'items/toy_chewed_sock', 'items/yarn_ball'],
  },
  // Dig, "Where is it?": bones under a lawn of patches; every hole tells how near the next bone is.
  search: {
    grid: [3, 4], big: { from: 6, grid: [4, 4] },
    bones: 3, digs: 9, bigDigs: 11,
    taps: 3,                              // quick taps for one hole
    stone: { from: 2, costs: 1 },         // a stone under a patch: one more dig gone
    chest: { from: 4, gives: 1 },         // a treasure chest: one more dig
    mole: { from: 8, after: 3 },          // moves a bone next door, once, after so many holes
    near: { hot: 1, warm: 2 },            // steps to the next bone (not across corners); further is cold
    // What stands there in his first lesson (lessons/once.js): a hole takes more than one tap, and what her nose means.
    words: { dig: 'Tap a patch 3 times to dig', nose: 'Hot = a bone is next to this hole\nWarm = near   Cold = far' },
    par: 4, bigPar: 4, step: 0.055,        // all bones with so many digs = full marks, and what every further one takes off
    some: [0.35, 0.48, 0.66],             // the score with none, one or two of them
  },
  // Track, "Who was here?": prints show one after the other and fade; tap along the way.
  trail: {
    rounds: 2, prints: [5, 0.45], most: 9,
    show: [380, -14], showLeast: 250, stays: 900,      // ms from one print to the next, and how long each is seen
    near: { perfect: 62, great: 104, good: 150 },       // px beside a print that still count (forgiving: a fingertip is about 60 wide)
    wait: 4200,                                        // so long without a tap and the next print shows itself
    duck: { from: 2 }, cross: { from: 4 }, cover: { from: 6, taps: 3 }, two: { from: 8, more: 2 },
    // The line under the window. duck = the first time wrong prints lie there too.
    words: { look: 'Watch the prints…', duck: 'Not the orange duck feet!', tap: 'Tap the prints, one by one', more: 'And on it goes…', leaves: 'Tap the leaves away', trot: 'There she goes!', found: 'Look who it was!' },
    apart: [118, 176],                                 // px from one print to the next
    toys: ['items/toy_bunny', 'items/toy_bear', 'items/toy_honking_goose', 'items/toy_duck'],
  },
  // Sit / Wait / Paw, "Daddy says": tap what the bubble says. Wait = hold while something passes, let go when it is gone.
  says: {
    orders: [8, 0.3],                     // orders in a game, single ones and those in rows
    rows: { 2: 2, 4: 3, 8: 4 },           // from this level there are rows of so many to remember
    row: [0.36, 0.03, 0.6],               // share of the orders that come in rows at level 2, more per level, at most
    waits: 0.26,                          // share of single orders that are a Wait
    goose: { from: 6, turns: 3 },         // the goose holds up a wrong bubble in so many rounds
    show: [640, -22], showLeast: 420, showNew: 1000,     // how long each order of a row is shown; showNew = in his very first row
    time: [4000, -170], timeLeast: 2500, twice: 3,       // ms he has for an order; up to level `twice` she only tilts her head when they are over, and he has them once more
    quick: { perfect: 1050, great: 1600 },               // ms from the bubble to the tap, slower is good; each level above the first takes `faster` off, down to `least` of it
    faster: 0.02, least: 0.78,
    pass: [2300, -60], passLeast: 1700,   // how long something tempting takes to go past her
    near: 230,                            // px: so near her it is a mistake to let go; before that she only looks up and the order goes on, after it he may
    tap: 500,                             // ms: a touch on Wait as short as this is never a mistake
    free: { perfect: 620, great: 1100, last: 1900 },     // letting go: rated by how long he took; after `last` she is free anyway
    pause: 420, act: 620, tell: 1250,     // before the next round; how long she shows what she did; how long it says what was right after a mistake
    tempt: ['items/biscuit', 'items/toy_ball', 'items/toy_honking_goose', 'items/toy_duck', 'items/toy_pizza_frisbee', 'visitors/goose_waddle'],
    // What stands there the first time something new comes (lessons/once.js), and what he is told on the way.
    words: { hold: 'Press Wait and keep holding', stay: 'Keep holding till it has gone past', row: 'Tap them in the same order', goose: 'Only listen\nto Daddy!', watch: 'Watch…', turn: 'Your turn!', go: 'Let go!', more: 'Hold it!', early: 'Too early!', was: (word) => `It was ${word}!` },
  },
};

/** A pair [at level 1, per level above] at this level. */
export const atLevel = ([a, b], level) => a + b * (level - 1);

// Something small beside the game now and then (lessons/extras.js): in so many lessons out of one, one of these; after so many ms (at least, and up to so many more); how long the butterfly sits on her nose.
export const EXTRAS = { chance: 0.36, kinds: ['friend', 'butterfly', 'goose'], after: [3500, 6000], sits: 5200 };
