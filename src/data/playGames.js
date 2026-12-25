// The friends' own little games behind their play button (docs/FRIENDS_PLAN.md §3), once a game day like Gojo's orb: friendship only, no coins. Runner: systems/playShow.js,
// started from the talk (ui/visitorTalk.js). A visitor points at one with `play: { kind }` (data/visitors.js). Each: who, game = a minigame (fields: data/minigames.js) with
// the friend on the stage (a step with needs / unless: a friend = only once / until Lara has met them): stage.guest adds hit / miss = the picture they show after a hit or a miss (their `good` / `miss` line comes with it), stage.meter = { label, at } a big
// number that hits push up. place = { zone, back, words }: once that place is open the game is played there: the words said on the way, and its picture behind the stage. here = { place: { picture, crop, shift } }: another place it may be played in too, with that place behind the stage, and how far the points of `ends` move there. lines = what they say, a pool per moment. Then either last = their last word by stars, or ends = what the game leads to, one after another by
// day: steps (data/meetings.js) played in the park and `last`, said after them. One with only `ends` is no minigame, just that scene.

const STEP = 0.045;   // length between the points a string is handed over as (area shares): a little more than the gap between two dots (mechanics/trace.js)

/** A smooth string through a few points (Catmull-Rom), as evenly spaced points for a trace step. */
function string(...pts) {
  const out = [pts[0]], at = (i) => pts[Math.min(pts.length - 1, Math.max(0, i))];
  let last = pts[0], run = 0;
  for (let i = 0; i < pts.length - 1; i++) for (let k = 1; k <= 60; k++) {
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)], t = k / 60;
    const p = [0, 1].map((n) => 0.5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t));
    run += Math.hypot(p[0] - last[0], p[1] - last[1]);
    last = p;
    if (run >= STEP) { out.push(p); run = 0; }
  }
  return out;
}

const MAHITO = [605, 1070], BY_MAHITO = [480, 1095];   // beside his burrow in the park; inside it: `here`
const he = (name) => ({ sprite: { actor: 'mahito', name } });

export const PLAY_GAMES = {
  // Mahito ties an invisible string to someone; Lara sniffs out who is on the other end. Three strings, each more tangled.
  string: {
    who: 'mahito',
    here: { mahito_burrow: { picture: 'rooms/mahito_burrow_day', crop: 0.24, shift: [-50, 60] } },
    game: {
      title: 'Follow the string', walkOff: true,
      stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.6 }, back: 'ui/mg_bg_park', guest: { at: [0.85, 0.985], h: 0.36, rest: 'idle', bubble: [0.68, 0.1], hit: 'wave', miss: 'sulk' } },
      steps: [
        { mechanic: 'trace', title: 'A loose string', tip: 'Follow it with your finger, arrow to star', pose: 'sniff', glint: 'magic_twinkle',
          paths: [string([0.12, 0.6], [0.28, 0.4], [0.46, 0.56], [0.64, 0.38], [0.86, 0.46])] },
        { mechanic: 'trace', title: 'Somebody pulled', tip: 'Go round the loop, don’t cut it short', pose: 'sniff', glint: 'magic_twinkle',
          paths: [string([0.12, 0.38], [0.36, 0.56], [0.58, 0.5], [0.54, 0.3], [0.38, 0.32], [0.4, 0.52], [0.62, 0.6], [0.88, 0.4])] },
        { mechanic: 'trace', title: 'A proper knot', tip: 'Two loops! Keep your nose on the string', pose: 'sniff', glint: 'magic_twinkle',
          paths: [string([0.12, 0.62], [0.3, 0.6], [0.42, 0.42], [0.3, 0.28], [0.18, 0.4], [0.32, 0.56], [0.56, 0.6], [0.72, 0.44], [0.62, 0.28], [0.5, 0.4], [0.64, 0.54], [0.88, 0.5])] },
      ],
    },
    lines: {
      good: ['Ooh. Good nose. Closer. Closer…', 'Yes. Pull. Somebody just twitched.', 'You feel it too? How delightful.'],
      miss: ['Careful. That was somebody’s Tuesday.', 'You dropped it. Now they’re limping. Hee hee.'],
    },
    ends: [
      { id: 'sock', steps: [{ actor: 'mahito', sprite: 'idle', at: MAHITO }, { walk: BY_MAHITO }, { lara: 'sniff', ms: 800, line: 'Sniff… sniff!' }, { mime: 'mahito', show: '🧵 ➡️ 🧦', ms: 1700 }, he('wave'), { lara: 'happy', ms: 700, line: 'Daddy’s sock!' }],
        last: '[happy] Your Daddy’s sock. Such a loud little soul.' },
      { id: 'goose', steps: [{ actor: 'mahito', sprite: 'idle', at: MAHITO }, { walk: BY_MAHITO }, { actor: 'goose', sprite: 'honk', at: [335, 1180] }, { shout: 'HONK.', sub: '[it was holding the other end]', ms: 1600 }, he('surprised'), { sprite: { actor: 'goose', name: 'waddle' } }, { leave: 'goose', to: [-110, 1200] }],
        last: '[happy] Hee hee. The goose. I would NOT pull that again.' },
      { id: 'himself', steps: [{ actor: 'mahito', sprite: 'idle', at: MAHITO }, { walk: BY_MAHITO }, { lara: 'sniff', ms: 800, line: 'Sniff?' }, { walk: [500, 1090] }, { mime: 'mahito', show: '🧵 ➡️ ❓', ms: 1500 }, he('surprised'), { lara: 'happy', ms: 700, line: 'Found you!' }],
        last: '[surprised] It’s tied to ME? …Pull it again. Which bit of me moved?' },
    ],
  },

  // Vox puts Lara on air: Sit, Paw, Howl on cue. Hits push the ratings up, misses make him glitch.
  live: {
    who: 'vox',
    place: { zone: 'lara_live', back: 'ui/mg_bg_live', words: 'To the studio, darling! The real stage. My stage. Ours. Mine.' },
    game: {
      title: 'Lara Live', walkOff: true,
      stage: { lara: { pose: 'look', at: [0.69, 0.97], h: 0.5 }, back: 'ui/mg_bg_park', guest: { at: [0.2, 0.97], h: 0.52, rest: 'talk', bubble: [0.28, 0.1], hit: 'liked', miss: 'glitch' }, meter: { label: 'RATINGS', at: [0.76, 0.1] } },
      steps: [
        { mechanic: 'ring', title: 'Cue: Sit!', tip: 'We’re on air! Tap when the ring closes', count: 3, ms: 1500, spot: 'seat', size: 0.075, onLara: true, pose: 'look' },
        { mechanic: 'ring', title: 'Cue: Paw!', tip: 'Camera two! Tap when the ring meets the biscuit', count: 3, ms: 1400, img: 'items/biscuit', imgSize: 0.08, at: [0.88, 0.6], act: 'hop', onLara: true, pose: 'paw', stand: [0.58, 0.97] },
        { mechanic: 'ring', title: 'Cue: Howl!', tip: 'The big finish! Tap when the ring closes', count: 3, ms: 1300, spot: 'song', size: 0.07, onLara: true, pose: 'howl' },
      ],
    },
    lines: {
      good: ['Yes! The numbers! Look at my numbers!', 'Flawless, darling. I taught you that.', 'Hold it… beautiful. Sell it!', 'They’re weeping at home. I can feel it.'],
      miss: ['Bzzt! Technical. Technical! Keep smiling!', 'Cut to me. CUT TO ME! …Mic’s off? Then cut the fucking feed!', '…And we’ll fix that in the edit.'],
    },
    last: { 1: '[annoyed] We’ll blame the weather, darling.', 2: 'Decent. For daytime.', 3: '[happy] Record ratings! I’m a genius.' },
  },

  // The Grinch naps. Three noisy things go past, and none of them may make a sound. `needs` / `unless` = a round only once (or until) Lara has met that friend.
  silence: {
    who: 'grinch',
    place: { zone: 'grinch_den', picture: 'rooms/mountain_den', crop: 0.33, words: 'Not here. My den. Quietly.' },
    game: {
      title: 'Absolute silence', walkOff: true,
      stage: { lara: { pose: 'idle', at: [0.5, 0.97], h: 0.6 }, back: 'ui/mg_bg_park', guest: { at: [0.8, 0.77], h: 0.44, rest: 'sulk', bubble: [0.66, 0.1], hit: 'sulk', miss: 'annoyed' } },
      steps: [
        { mechanic: 'hold', title: 'The bell', tip: 'Hold to hush it, let go in the pink zone', count: 2, fillMs: 1700, zone: [0.6, 0.86], img: 'items/hat_bell', size: 0.24, at: [0.4, 0.42], wriggle: true },
        { mechanic: 'hold', title: 'The goose', tip: 'Hold its beak! Let go in the pink zone', count: 2, fillMs: 1500, zone: [0.6, 0.83], img: 'items/toy_honking_goose', size: 0.36, at: [0.4, 0.42], wriggle: true },
        { needs: 'vox', mechanic: 'hold', title: 'Vox, live', tip: 'Mute him! Hold, let go in the pink zone', count: 2, fillMs: 1350, zone: [0.6, 0.8], img: 'visitors/head_vox_happy', size: 0.34, at: [0.4, 0.42], wriggle: true },
        { unless: 'vox', mechanic: 'hold', title: 'The squeaky duck', tip: 'Not a squeak! Let go in the pink zone', count: 2, fillMs: 1350, zone: [0.6, 0.8], img: 'items/toy_duck', size: 0.3, at: [0.4, 0.42], wriggle: true },
      ],
    },
    lines: {
      good: ['Zzz… good… nobody… zzz.', 'Mmh. Lovely nothing.', 'Zzz. Finally. Silence with fur on.'],
      miss: ['Not. One. Jingle.', 'I heard that. I hear EVERYTHING.', 'Max! …Oh. The cushion. Shh.'],
    },
    last: { 1: '[annoyed] I slept four seconds. One was nice.', 2: 'Adequate. I only dreamed of one goose.', 3: '[shy] Best nap all year. Don’t clap. DON’T clap.' },
  },

  // Max, Lara's only dog friend: no minigame, just two dogs being dogs. A chase and a tug of war take turns.
  romp: {
    who: 'max',
    ends: [
      { id: 'chase', steps: [
        { actor: 'max', sprite: 'talk', at: [430, 1180] }, { walk: [260, 1230] }, { lara: 'bow', ms: 700, line: 'Woof?' }, { say: 'max', mood: 'happy', lines: ['WOOF!'] },
        { chase: 'max', path: [[590, 1010], [520, 1160], [150, 1170], [230, 1290], [540, 1310], [420, 1165]] },
        { sprite: { actor: 'max', name: 'celebrate' } }, { fx: 'happy_bounce', at: 'lara' }, { lara: 'happy', ms: 800, line: 'Got you!' }],
        last: '*flops over, tongue out* Woof… woof… woof.' },
      { id: 'tug', steps: [
        { actor: 'max', sprite: 'idle', at: [430, 1200] }, { walk: [235, 1205] }, { mime: 'max', show: '🧦 ❗', ms: 1200 },
        { tug: 'max', img: 'items/toy_chewed_sock', pulls: 7, tip: 'Tap to help her pull! 🧦', word: 'Grrr!' },
        { sprite: { actor: 'max', name: 'celebrate' } }, { lara: 'happy', ms: 900, line: 'Mine! …Ours!' }],
        last: '*lets her win, looks very innocent* Woof. [wag]' },
    ],
  },
};
