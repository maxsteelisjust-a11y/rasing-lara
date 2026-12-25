// The Present Job (docs/REFINE_PLAN.md §2): at Christmas the Grinch hires Lara to steal her friends' presents. Everybody has noticed and everybody lets it happen.
// Data only: systems/presentJob.js has the rules (who is next, three a day, the 24th, rewards), scenes/presentJobScenes.js plays it. Numbers: ECONOMY.presentJob.
// JOBS = one present per friend Lara has met, taken where that friend stands (their usual spot or their own place). Each:
//   box = where the present is, tint = its paper's colour, gag = the steps after the creep-up (data/meetings.js), back = their one line when it comes home (voices: docs/VOICES.md).
//   Steps say where with { by: [x, y] }: that far from the friend, x towards the side with more room, y down; it is scaled to how far back they stand.
//   { bag: 'present' } = Lara takes it. A line that waits for another friend is { text, needs: id }.
// BAKER = the extra job while she has met fewer than ECONOMY.presentJob.bakerBelow friends: at the bakery window, or by the town path while the town is still shut.
// TRAIL = the creep-up, TURN / HOME = the two scenes at the end, PROUD = the Grinch after each job, prouder every time. TEXT = the small words.
const LARA = [215, 22], BOX = [112, 30];
const TAKE = [{ bag: 'present' }, { lara: 'happy', ms: 500 }];

export const TRAIL = {
  icon: '🐾', start: [400, 130], end: LARA,
  tip: 'Shh! Creep up. Tap the paw prints 🐾', first: 'Quiet as a cushion! Tap each paw print to creep up 🐾',
};

export const JOBS = {
  gojo: {
    box: [82, -190], float: true, tint: 0xdfecff,
    gag: [
      { say: 'gojo', mood: 'happy', lines: ['I see everything, kiddo.'] },
      { lara: 'look', ms: 900, line: '…' },
      { say: 'gojo', mood: 'happy', lines: ['Go on. Take it. I’m grading the getaway.'] },
      ...TAKE,
    ],
    back: 'Back already? Ten for speed. Zero for returning to the scene of the crime. Want to see how I’d do it?',
  },
  mahito: {
    box: BOX, breathe: true, tint: 0xe4f0e1,
    gag: [
      { say: 'mahito', mood: 'happy', lines: ['Careful. It bites. Hee hee. No, it doesn’t.'] },
      { bonk: 'present', word: 'burp' },
      { lara: 'tilt', ms: 800, line: '?!' },
      { say: 'mahito', lines: ['I wrapped it twice. The first one escaped.'] },
      ...TAKE,
    ],
    back: 'It came home! It was getting so homesick. And hungry.',
  },
  vox: {
    box: BOX, tint: 0xffd2a8,
    gag: [
      { fx: 'vox_glitch', at: { by: [0, -200] } },
      { sprite: { actor: 'vox', name: 'talk' } },
      { say: 'vox', mood: 'happy', lines: ['Breaking news! A robbery! Of me! Ratings are superb!'] },
      { lara: 'look', ms: 700 },
      { say: 'vox', mood: 'happy', lines: ['Slower, darling. Label towards the camera. The sponsor paid for the robbery.'] },
      { lara: 'bow', ms: 800 },
      ...TAKE,
    ],
    back: 'Exclusive! Green man confesses! More after this message. From me.',
  },
  pierrot: {
    box: BOX, tint: 0xffb9c6,
    gag: [
      { mime: 'pierrot', show: '🎁 = 🐶 ♥', ms: 1500 },
      { sprite: { actor: 'pierrot', name: 'gift' } },
      { bag: 'present' },
      { lara: 'tilt', ms: 500, line: '?' },
      { mime: 'pierrot', show: '➕ 🎩', ms: 800 },
      { hand: 'pierrot', img: 'accessories/star_hat' },
      { mime: 'pierrot', show: '➕ 🌹', ms: 800 },
      { hand: 'pierrot', img: 'items/forage_rose' },
      { mime: 'pierrot', show: '➕ 🏠 ❓', ms: 1300 },
      { sprite: { actor: 'pierrot', name: 'celebrate' } },
      { lara: 'happy', ms: 600 },
    ],
    back: '*hugs his present, then gives it to you again* 🎁 ➡️ ⭐',
  },
  pomni: {
    box: BOX, tint: 0xffe3b0,
    gag: [
      { sprite: { actor: 'pomni', name: 'panic' } },
      { say: 'pomni', mood: 'surprised', lines: ['Is this a robbery?! Fine, take it! Why am I getting robbed by a DOG?'] },
      { lara: 'tilt', ms: 700, line: '…Woof?' },
      { sprite: { actor: 'pomni', name: 'gift' } },
      { say: 'pomni', mood: 'shy', lines: ['Do you need a bag? I have a bag.'] },
      ...TAKE,
    ],
    back: 'You brought it back? I’d already forgiven you. Twice. Just in case.',
  },
  jax: {
    box: BOX, tint: 0xd9c6ff,
    gag: [
      { sprite: { actor: 'jax', name: 'prank' } },
      { bag: 'present' },
      { actor: 'loot', at: { by: [105, 34] }, fx: 'landing_poof' },
      { bonk: 'loot', word: 'rustle' },
      { lara: 'tilt', ms: 700, line: 'Hey!' },
      { say: 'jax', lines: ['What? I’m helping. Him. You. Whoever’s winning.'] },
      { lara: 'look', ms: 900, line: '…' },
      { sprite: { actor: 'jax', name: 'shy' } },
      { hand: 'jax', img: 'items/present_neat' },
      { say: 'jax', mood: 'annoyed', lines: ['I put it back. You saw me steal it. That’s where the story ends.'] },
      { leave: 'loot' },
    ],
    back: 'Huh. It’s lighter. I’m not accusing anybody. Yet. Fluffball.',
  },
  smg4: {
    box: BOX, tint: 0xdbf5f2,
    gag: [
      { sprite: { actor: 'smg4', name: 'film' } },
      { bag: 'present' },
      { fx: 'smg4_flash', at: { by: [0, -170] } },
      { say: 'smg4', mood: 'annoyed', lines: ['Cut! The light was terrible. Steal it again.'] },
      { actor: 'present', at: { by: BOX }, fx: 'landing_poof' },
      { walk: { by: [390, 110] } },
      { shout: 'TAKE TWO', sub: '[same crime, better light]', ms: 1100 },
      { walk: { by: LARA }, run: true },
      { bag: 'present' },
      { fx: 'smg4_flash', at: { by: [0, -170] } },
      { say: 'smg4', mood: 'happy', lines: ['Perfect. Best crime all year.'] },
    ],
    back: 'Great ending. Zero witnesses. Forty-two camera angles. Merry whatever, legend.',
  },
};

export const BAKER = {
  name: 'the bakery window', tint: 0xf3d3b0,
  spots: { town: [250, 800], park: [105, 762] },   // park = beside the town path, only while the town is still shut
  note: ['Take it. It’s bread.', '—B.'],
  take: '🎁 Take it',
  home: ['The bread was for you two anyway.', '—B.'],   // read out at the end when it was in the sack
};

export const PROUD = [
  'Flawless. They suspect nothing.',
  'Flawless. Again. They suspect nothing. It’s almost sad.',
  '[happy] Flawless! They suspect NOTHING! Write that down, Max.',
  '[happy] Flawless. They WAVED at us, pup. The fools.',
  '[happy] Flawless! They’ll teach this in schools. Bad schools.',
  '[happy] Flawless! I should have a theme tune. A quiet one.',
  '[happy] FLAWLESS! The crime of the century! They suspect NOTHING!',
];

// The turn, in the park from 24 December: he counts them, and there is one too many. `row` = where the presents stand.
export const TURN = {
  mark: [250, 1250],
  row: [[340, 1190], [405, 1205], [470, 1190], [535, 1205], [355, 1275], [420, 1290], [485, 1275], [550, 1290]],
  start: [
    { actor: 'grinch', sprite: 'santa', at: [500, 1100] },
    { actor: 'max', sprite: 'antlers', at: [620, 1140] },
    { actor: 'loot', at: [350, 1135] },
    { walk: [200, 1330] },
    { say: 'grinch', mood: 'happy', lines: ['The big count. Quiet. I’m savouring this.'] },
    { leave: 'loot', fx: 'landing_poof' },
  ],
  count: [
    { actor: 'odd', at: [610, 1240], fx: 'surprise_bubble' },
    { mime: 'grinch', show: '➕ 1 ❓', ms: 1500 },
    { sprite: { actor: 'grinch', name: 'annoyed' } },
    { say: 'grinch', mood: 'annoyed', lines: ['That’s one too many. Criminals can count, you know.', '[neutral] Who’s this one from? There’s no name. There’s drool.'] },
    { sprite: { actor: 'max', name: 'talk' } },
    { say: 'max', lines: ['[looks at Lara] [looks at the Grinch] …Woof.'] },
    { lara: 'happy', ms: 1100, line: '♥' },
    { sprite: { actor: 'grinch', name: 'santa' } },
    { wait: 1900 },
    { say: 'grinch', mood: 'surprised', lines: ['…It’s for me?', '[surprised] I didn’t steal this one.'] },
    { sprite: { actor: 'grinch', name: 'santagift' } },
    { leave: 'odd' },
    { wait: 1500 },
    { say: 'grinch', mood: 'annoyed', lines: ['There’s been an accounting error. A disgusting one.', '[shy] Fine. They go back. All of it. Don’t look at me.'] },
    { sprite: { actor: 'max', name: 'celebrate' } },
    { say: 'max', mood: 'happy', lines: ['[wag] [wag] [wag]'] },
  ],
  end: [
    { sprite: { actor: 'grinch', name: 'sneak' }, quick: true },
    { leave: 'max', to: [800, 1180] },
    { leave: 'grinch', to: [800, 1090] },
  ],
  note: 'One present too many. It was from Lara, for the Grinch. He says it is an accounting error. The presents go home to the lounge.',
  toast: '🎁 It all goes back. Home, to the lounge!',
};

// The return, in the lounge: everybody she took something from is there. At most two stand about (`seats`), Vox is on the TV, the rest wave (the diary says so).
export const HOME = {
  mark: [360, 1130],
  seats: [[505, 1034], [590, 1122]],   // with the Grinch, Max and Lara that is five, the most this room holds
  start: [
    { walk: [290, 1262] },
  ],
  drop: [
    { actor: 'grinch', sprite: 'sneak', at: [365, 1090], fx: 'landing_poof' },
    { actor: 'max', sprite: 'antlers', at: [462, 1160] },
    { actor: 'loot', at: [270, 1120], fx: 'landing_poof' },
    { sprite: { actor: 'grinch', name: 'santa' } },
    { say: 'grinch', lines: ['I found these. In my sack. Where I put them.'] },
    { actor: 'opened', at: [410, 1325], fx: 'magic_twinkle' },
    { everyone: 'celebrate' },
  ],
  baker: [
    { sprite: { actor: 'grinch', name: 'annoyed' } },
    { say: 'grinch', mood: 'surprised', lines: ['He KNEW? Who talked? Max. Was it Max?'] },
  ],
  gifts: [
    { leave: 'loot', fx: 'landing_poof' },
    { leave: 'opened' },
    { sprite: { actor: 'grinch', name: 'santagift' } },
    { hand: 'grinch', img: 'toy' },   // her own toy: the picture of her favourite
    { say: 'grinch', mood: 'annoyed', lines: ['Here. Your slobbery thing. I’m keeping the paper.', '[shy] It’s good paper. Shut up.'] },
    { sprite: { actor: 'grinch', name: 'santa' } },
    { mime: 'max', show: '🦌 ➡️ 🐶', ms: 1300 },
    { hand: 'max', img: 'accessories/reindeer_antlers' },
    { sprite: { actor: 'max', name: 'celebrate' } },
    { actor: 'tree', at: [192, 1215], fx: 'magic_twinkle' },
    { say: 'grinch', lines: ['And that. It was in my way. In my cave.'] },
    { lay: 'items/movie_quilt', at: [420, 1318], w: 230 },
    { move: 'max', to: [420, 1300], ms: 700 },
    { sprite: { actor: 'max', name: 'sleepy' } },
    { up: 'sofa' },
    { lara: 'happy', ms: 900, line: 'Sofa! Woof!' },
    { sprite: { actor: 'grinch', name: 'annoyed' } },
    { say: 'grinch', mood: 'annoyed', lines: ['I’m not staying.'] },
    { move: 'grinch', to: [474, 850], ms: 900, backwards: true },
    { sprite: { actor: 'grinch', name: 'sulk' } },
    { dim: 0.6 },
    { title: 'One hour later', sub: 'He is still not staying.', ms: 2600 },
    { dim: 0 },
    { lara: 'settle', ms: 1400, line: '♥' },
    { say: 'grinch', mood: 'shy', lines: ['…Somebody has to guard that tree. From people like me.'] },
    { fx: 'affection_heart', at: 'lara' },
    { wait: 900 },
  ],
  note: (waved) => `Every present went home. The Grinch says he found them. He stayed an hour and a tree longer than planned.${waved ? ` ${waved} waved from the door.` : ''}`,
};

export const JOB_TEXT = {
  icon: '🎁',
  label: '🎁 The Job',
  start: '🎁 The Present Job: tap a friend with a 🎁 over their head. Three a day.',
  hired: 'The Grinch hired Lara to steal every present in town. She got a Santa hat for it. Nobody will ever know. Everybody knows.',
  page: '🎁 Lara still has to “steal” their present',
  taken: (n, of) => `🎁 In the sack: ${n} of ${of}`,
  scarf: '🧣 A scarf, for the cold work: Winter Scarf, in Dress up (Collars)',
  done: (coins) => `🎄 The Present Job is done! +${coins} 🪙 · Reindeer Antlers`,
  tree: '🎄 The tree stands in the lounge until 6 January',
  treeLater: '🎄 The tree is packed away until next Christmas',
  // what the Grinch says about it when asked, by how far it is ({who} = who is still to be visited)
  ask: {
    take: ['Still to rob: {who}. Quietly.', 'Nobody suspects a cushion, pup. Go.'],
    tomorrow: ['Three a day. A fourth would be greedy. Tomorrow.'],
    wait: ['The sack is full. We count on the twenty-fourth. Criminals respect calendars.'],
    turn: ['It’s time to count. In the park. Look for my “!”.'],
    home: ['We take it all back. Your lounge. Don’t make it nice.'],
  },
};
