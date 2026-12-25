// Ten quests with a little scene of their own and something for the fingers (docs/QUEST_TWISTS.md; the words are the director's, exactly). Steps: data/meetings.js, which adds SCENES to its QUEST_SCENES.
// SCENES: a quest's `found` scene, played from the talk where it is handed in. places = where it can play (the friend is there anyway; without it: their usual place).
// BEATS: moments at the crack for the quests that dig (data/visitors.js `beats: true`), one for each find: right after the find card, or `before` the digging. steps(p) = around the crack at p; systems/questBeats.js keeps what was seen.
// AGAIN = what ▶ "Again" on the friend's page plays once a quest is done: the moments, then the scene, around the spot SPOT.
const OUTSIDE = ['park', 'town', 'circus_gate'];
export const SPOT = [450, 1240];

/** Round a crack: Lara close by, a friend beyond her, both towards the middle of the place. */
const round = ([x, y]) => { const s = x > 360 ? -1 : 1; return { her: [x + s * 106, y + 12], them: (far = 242, up = 25) => [x + s * far, y - up], flip: s < 0 }; };

export const SCENES = {
  vox_no_biscuit: {
    who: 'vox', places: OUTSIDE,
    steps: [
      { walk: [235, 1235] },
      { actor: 'vox', sprite: 'talk', at: [505, 1200] },
      { say: 'vox', lines: ['Thirty seconds, darling. You sit. You gaze at me. You don’t blink, and you do not look at the biscuit.', '[happy] There is no biscuit.'] },
      { hold: 7000, by: 'vox', air: 'ON AIR', tip: 'Keep your finger down: stay…', loose: 'idle',
        with: [{ do: 'lure', img: 'items/biscuit', by: 'vox', stops: [[770, 1290], [425, 1282], [375, 1270], [325, 1256]] }],
        early: { mood: 'annoyed', lines: ['CUT! She looked at the snack. EVERYBODY looked at the snack. Who approved a snack with more charisma than me?'] } },
      { sprite: { actor: 'vox', name: 'shy' } },
      { say: 'vox', mood: 'shy', lines: ['With a biscuit RIGHT there, and you looked at me. Do you know what I pay people for that, darling? Neither do they.'] },
      { lara: 'eat', ms: 1300 },
      { leave: 'lure' },
      { lara: 'happy', ms: 600 },
    ],
  },

  pomni_in_and_out: {
    who: 'pomni', places: OUTSIDE,
    steps: [
      { walk: [350, 1195] },
      { actor: 'pomni', sprite: 'sit', at: [215, 1185] },
      { lara: 'settle', ms: 500 },
      { say: 'pomni', mood: 'shy', lines: ['Okay. Show me. You just… sit there? And breathe? In what ORDER?'] },
      { breaths: 3, by: 'pomni', wild: [1, 0.5, 0], tip: 'Hold your finger: breathe in…', out: '…and let go: breathe out',
        between: { after: 2, mood: 'surprised', lines: ['What if I do the in and then I forget how the out works? Has anybody CHECKED?'] } },
      { sprite: { actor: 'pomni', name: 'liked' } },
    ],
  },

  pomni_same_tree: {
    who: 'pomni', places: OUTSIDE,
    steps: [
      { walk: [325, 1212] },
      { actor: 'pomni', sprite: 'sleepy', at: [205, 1200] },
      { actor: 'open_sign', at: [205, 1202], quick: true },
      { bring: 'open_sign', by: 'pomni', dx: 0, dy: 0.2, w: 0.62 },
      { taps: [[{ stride: 'pomni', dx: 55 }], [{ stride: 'pomni', dx: 55 }], [{ stride: 'pomni', dx: 55 }], [{ stride: 'pomni', dx: 55 }]], tip: 'Tap: one step together' },
      { wait: 500 },
      { leave: 'open_sign' },
      { sprite: { actor: 'pomni', name: 'surprised' } },
      { say: 'pomni', mood: 'surprised', lines: ['[surprised] Did it work? Are we out? …That’s the same tree. That’s the same damn TREE.'] },
    ],
  },

  smg4_two_garys: {
    who: 'smg4', places: OUTSIDE,
    steps: [
      { walk: [195, 1165] },
      { actor: 'smg4', sprite: 'film', at: [545, 1130] },
      { lot: [360, 1330], w: 210 },
      { rock: 'gary1', kind: 0, at: [170, 1312] },
      { eyes: 'gary1' },
      { rock: 'gary2', kind: 1, at: [550, 1312] },
      { eyes: 'gary2' },
      { say: 'smg4', lines: ['One space. Two rocks. Neither of them’s insured. ACTION!'] },
      { shove: ['gary1', 'gary2'], at: [360, 1312], pushes: 3, tip: 'Left, right, left… tap the Garys in' },
      { sprite: { actor: 'smg4', name: 'startled' } },
      { say: 'smg4', mood: 'surprised', lines: ['[surprised] Cut! …No, don’t cut! He’s getting out of the car! HOW’S HE GOT A CAR?'] },
      { lara: 'tilt', ms: 600 },
    ],
  },

  smg4_the_x: {
    who: 'smg4', places: OUTSIDE,
    steps: [
      { walk: [180, 1290] },
      { actor: 'smg4', sprite: 'film', at: [565, 1130] },
      { say: 'smg4', lines: ['See the X? Run to the X. Sit on the X. That X is the only thing on this set I still control.'] },
      { bait: [[430, 1310], [225, 1165], [420, 1215], [520, 1142]], icon: '❌', tip: 'Tap the X!',
        after: { 2: [{ sprite: { actor: 'smg4', name: 'startled' } }, { say: 'smg4', mood: 'annoyed', lines: ['Why’s it MOVING? Mario, that’s not a pizza! Put the tape DOWN!'] }] } },
      { lara: 'settle', ms: 700 },
      { sprite: { actor: 'smg4', name: 'filmLow' } },
      { say: 'smg4', mood: 'surprised', lines: ['…That’s my foot. She’s sat on my foot. Nobody move, it’s the best shot of the day.'] },
    ],
  },

  jax_on_a_string: {
    who: 'jax', places: OUTSIDE,
    steps: [
      { walk: [170, 1290] },
      { actor: 'jax', sprite: 'prank', at: [560, 1130] },
      { say: 'jax', lines: ['Oh look, a bone. Just lying there. Nobody’s holding the other end. Go on, fluffball.'] },
      { bait: [[380, 1310], [205, 1185], [365, 1180], [430, 1170]], img: 'items/bone', string: 'jax', tip: 'Tap the bone!',
        after: { 1: [{ say: 'jax', lines: ['Ooh. So close.'] }], 2: [{ say: 'jax', lines: ['You’re quick. For a pillow.'] }] } },
      { leave: 'bait' },
      { leave: 'line' },
      { sprite: { actor: 'jax', name: 'surprised' } },
      { tug: 'jax', img: 'items/bone', pulls: 5, tip: 'Tap, tap, tap: pull!', word: 'Grrr!' },
      { tumble: 'jax' },
      { shout: 'HONK.', ms: 1100 },
      { tumble: 'jax', up: true },
      { sprite: { actor: 'jax', name: 'disliked' } },
      { say: 'jax', mood: 'annoyed', lines: ['[annoyed] …The string was tied to me. You don’t get to know why.'] },
    ],
  },

  mahito_who_blinks: {
    who: 'mahito', places: OUTSIDE,
    steps: [
      { walk: [225, 1240] },
      { actor: 'mahito', sprite: 'plush', at: [535, 1165] },
      { actor: 'pumpkin', at: [390, 1250], fx: 'landing_poof' },
      { squeeze: 'pumpkin', fx: 'mahito_smoke' },
      { eyes: 'pumpkin', up: 0.5, apart: 0.4 },
      { sprite: { actor: 'mahito', name: 'idle' } },
      { say: 'mahito', lines: ['Look, it’s awake. It hasn’t found out what it is yet. Don’t tell it.', 'Stare at it with me, little one. Whoever blinks first gets to be the pumpkin.'] },
      { lara: 'idle', ms: 100 },
      { blink: 'pumpkin', by: 'mahito', tip: 'Tap when its eyes are really shut', early: { lines: ['That was you. I’ll let it go. It won’t.'] } },
      { sprite: { actor: 'mahito', name: 'celebrate' } },
      { say: 'mahito', mood: 'happy', lines: ['[happy] It blinked! It lost! It gets to… oh. It already is. Nobody ever plans these things.'] },
    ],
  },

  grinch_the_bell: {
    who: 'grinch', places: ['park'],
    steps: [
      { walk: [140, 1310] },
      { actor: 'grinch', sprite: 'annoyed', at: [560, 1165] },
      { actor: 'max', sprite: 'idle', at: [640, 1235] },
      { actor: 'handbell', at: [385, 1262] },
      { say: 'grinch', mood: 'annoyed', lines: ['Somebody left a BELL here. On MY afternoon. Take it away, pup. If it rings, I’ll hear it. I hear everything. It’s a curse.'] },
      { sprite: { actor: 'max', name: 'sleepy' } },
      { lie: 'grinch' },
      { tiptoe: [[225, 1300], [295, 1285], [345, 1276], [280, 1310], [195, 1330], [115, 1325]], by: 'grinch', thing: 'handbell', img: 'items/hat_bell', grab: 2, ding: '*ding*',
        tip: 'Tap while he snores: one step 💤', hush: 'Shh! Don’t tap!', caught: { mood: 'annoyed', lines: ['I HEARD that.'] } },
      { lara: 'happy', ms: 600 },
      { lie: 'grinch', up: true },
      { sprite: { actor: 'grinch', name: 'talk' } },
    ],
  },
};

const WIDE = 135;   // from one mound to the next: room for a thumb on each
/** Three mounds round the crack, the treasure under the one it is in; `lies` = he points at another one. */
const lying = (lies, right, wrong, ask) => ([x, y]) => {
  const far = x > 490, i = far ? 2 : x < 260 ? 0 : x > 380 ? 2 : 1, m0 = x - i * WIDE, mounds = [0, 1, 2].map((n) => [m0 + n * WIDE, y]), shown = lies ? (i + 1) % 3 : i;
  return [
    { walk: far ? [m0 - 90, y + 16] : [Math.max(80, m0 - 70), Math.min(1420, y + 46)] },
    { actor: 'gojo', sprite: 'idle', at: [far ? m0 - 255 : Math.min(645, m0 + 2 * WIDE + 145), y - 30], fx: 'gojo_infinity' },
    { say: 'gojo', lines: ask },
    { mounds, good: i, shown, by: 'gojo', tip: 'Tap a mound: she sniffs at it', dig: 'Dig here', right, wrong },
  ];
};

export const BEATS = {
  gojo_friend: {
    who: 'gojo', before: true,
    1: lying(true, { mood: 'surprised', lines: ['[surprised] You ignored me. Me! …Good. Do that again.'] }, { lines: ['And there we have a beautiful hole with nothing in it. Who told you to listen to me?'] }, ['That one. Trust me. I’m the strongest.']),
    2: lying(false, { mood: 'happy', lines: ['[happy] I told you the truth and you still checked. THAT was the lesson.'] }, { lines: ['I told you the truth and you didn’t believe me. Fair. I wouldn’t either.'] }, ['That one. And this time I mean it. Or do I?']),
  },
  smg4_props: {
    who: 'smg4',
    1: (p) => [
      { rock: 'gary1', kind: 0, at: p },
      { walk: round(p).her },
      { actor: 'smg4', sprite: 'idle', at: round(p).them() },
      { eyes: 'gary1' },
      { sprite: { actor: 'smg4', name: 'celebrate' } },
      { say: 'smg4', mood: 'happy', lines: ['Look at him. A million years underground and he already looks late for work. Everybody, this is Gary.'] },
    ],
    2: (p) => [
      { rock: 'gary2', kind: 1, at: p },
      { walk: round(p).her },
      { actor: 'smg4', sprite: 'idle', at: round(p).them() },
      { eyes: 'gary2' },
      { sprite: { actor: 'smg4', name: 'laugh' } },
      { say: 'smg4', mood: 'happy', lines: ['And this prick’s never used an indicator in his life. Also Gary.'] },
    ],
  },
  pomni_exit: {
    who: 'pomni',
    1: (p) => [
      { actor: 'shut_sign', at: p, fx: 'magic_twinkle' },
      { walk: round(p).her },
      { actor: 'pomni', sprite: 'surprised', at: round(p).them(230) },
      { say: 'pomni', mood: 'surprised', lines: ['That’s a door. That’s a picture of a DOOR. With a lock on it. Okay. Okay! You don’t lock nothing. Something’s in there. Or we are.'] },
    ],
    2: (p) => [
      { actor: 'open_sign', at: p, fx: 'magic_twinkle' },
      { walk: round(p).her },
      { actor: 'pomni', sprite: 'panic', at: round(p).them(230) },
      { say: 'pomni', mood: 'surprised', lines: ['[surprised] It’s open. Lara. The door’s OPEN.'] },
    ],
  },
  grinch_shiny: {
    who: 'grinch', also: 'max',
    1: (p) => [
      { actor: 'shiny', at: p, fx: 'magic_twinkle' },
      { walk: round(p).her },
      { actor: 'grinch', sprite: 'gift', at: round(p).them() },
      { actor: 'max', sprite: 'idle', at: round(p).them(350, -5), flip: round(p).flip },
      { say: 'grinch', lines: ['There. One shiny thing. Hand it over, pup. Slowly. That is worth more than this entire cheerful, revolting… MAX.'] },
      { sprite: { actor: 'max', name: 'trot' } },
      { move: 'max', to: [p[0], p[1] - 4], ms: 420 },
      { bring: 'shiny', by: 'max', dx: -0.34, dy: 0.42 },
      { say: 'max', mood: 'happy', lines: ['[wag]'] },
      { sprite: { actor: 'grinch', name: 'annoyed' } },
      { move: 'grinch', to: [600, 1120], ms: 900, go: true },
      { chase: 'max', path: [[600, 1330], [500, 1060], [170, 1075], [105, 1290]], away: true },
      { trail: [[215, 1300], [325, 1215], [430, 1150]], tip: 'After him! Tap the paw prints 🐾' },
      { actor: 'heap', at: [370, 1150] },
      { stick: '🌸', on: 'heap' },
      { say: 'grinch', mood: 'annoyed', lines: ['He buried it. Under a flower. I wanted a hound and I raised a florist.'] },
    ],
    2: (p) => [
      { actor: 'shiny', at: [p[0], p[1] - 4], fx: 'magic_twinkle' },
      { walk: round(p).her },
      { actor: 'grinch', sprite: 'annoyed', at: round(p).them() },
      { actor: 'max', sprite: 'idle', at: [p[0], p[1] - 2], fx: 'landing_poof', flip: !round(p).flip },
      { say: 'grinch', mood: 'annoyed', lines: ['Max. Get up. Get UP. You’re sitting on my generosity.'] },
      { taps: [[{ sprite: { actor: 'max', name: 'celebrate' } }, { fx: 'affection_heart', at: [p[0], p[1] - 80] }, { lie: 'max' }]], at: 'max', icon: '🖐️', tip: 'Stroke Max once' },
      { say: 'max', mood: 'happy', lines: ['[happy sigh]'] },
    ],
  },
};
