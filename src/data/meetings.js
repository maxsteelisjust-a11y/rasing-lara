// How Lara meets each visitor (DESIGN §7.1): data only; systems/meetings.js checks the triggers and keeps what happened,
// scenes/meetingScene.js plays the steps. Lines follow docs/CHARACTERS.md + docs/VOICES.md (about 12 words a bubble).
// Each meeting:
//   who = the visitor (data/visitors.js), kind = 'event' | 'found' | 'arrives', hint = what the Friends page says before
//   they are met, locked = not playable yet (its place doesn't exist), at = where in the zone it happens.
//   trigger = everything that must be true (all keys optional):
//     day (from this game day), digs (dug at least this many times), zone (Daddy is in this place: a "!" marks `at`
//     and tapping it starts the scene), gate (Lara was stopped at the exit to this place), prop (Daddy tapped this
//     furniture action, e.g. 'tv'), friend ({ id, hearts }: another visitor's friendship).
//   steps = the little scene, in order:
//     { prop, state }             a furniture piece shows one of its states (data/furniture.js `states`; state null = normal again)
//     { actor, sprite, at, fx }   someone appears (sprite = a visitors.js sprite name; the goose = ACTORS below)
//     { sprite: { actor, name } } an actor changes picture        { leave: actor, to }   an actor walks off and fades
//     { say: actor, lines, mood }  dialogue panel (mood = head for the lines, default neutral; '[happy] …' tags one line)                  { lara: pose, ms, line }   Lara poses (and speaks)
//     { walk: [x, y] }            Lara trots somewhere             { fx, at }   an effect ('lara' = over her)
//     { trail: [[x, y], ...], tip }   tiny minigame: tap each paw print in turn, Lara sniffs along the trail
//     { bark: n, at: actor, tip, turn }  tiny minigame: tap n times, Lara barks and the actor hops back (turn: false = it keeps facing her)
//     { wait: ms }
//   result = { unlock (visitor), from: 'today' | 'tomorrow' (when they start visiting), points (a first heart), coins,
//     home (a HOMES id: their place, pinned on the Map), note (diary line) }.
// HOMES: each visitor's home zone. zone = the place it is in (null = not built yet: the Map shows it as "soon"),
//   spot = where Lara arrives when Daddy jumps there from the Map.
// ACTORS: scene extras that are not visitors (not in data/visitors.js). size = height next to Lara; sprites face left.
// TV_SHOWS: what the lounge TV shows when nothing special happens.
export const HOMES = {
  gojo_academy:   { name: 'Gojo’s academy', icon: '🏯', zone: null, note: 'deep in the woods, later' },
  prank_burrow:   { name: 'Prank Burrow',   icon: '🕳️', zone: 'park', spot: [600, 420] },   // under the right cherry tree
  lara_live:      { name: 'Lara Live studio', icon: '📺', zone: null, note: 'a TV-set place, later' },
  glitch_studio:  { name: 'SMG4’s Edit Bay', icon: '🎬', zone: null, note: 'a studio of glowing screens, later' },
  moonlit_circus: { name: 'Moonlit Circus', icon: '🎪', zone: null, note: 'found from the park, later' },
};

export const ACTORS = {
  goose: { size: 0.75, sprites: { honk: 'visitors/goose_honk', waddle: 'visitors/goose_waddle' } },
};

export const TV_SHOWS = ['📺 A cooking show. Lara drools a little.', '📺 Cartoon puppies! Lara tilts her head.', '📺 The weather: sunny, with a chance of treats.',
  '📺 A nature show about very fluffy sheep.'];

export const MEETINGS = {
  gojo: {
    who: 'gojo', kind: 'event', hint: 'Someone keeps an eye on the meadow gate…', at: [612, 380],
    trigger: { gate: 'meadow' },
    steps: [
      { actor: 'gojo', sprite: 'idle', at: [612, 380], fx: 'gojo_infinity' },
      { say: 'gojo', lines: ['Whoa there, kiddo. Not yet.', 'That meadow needs a nose for trails. Track 2, at least. You\'re weak.', 'I\'m Gojo. The strongest. Also great with puppies. Cute ones.', '[happy] Want training? I\'ll be around the park in the daytime.'] },
      { sprite: { actor: 'gojo', name: 'wave' } },
      { lara: 'happy', ms: 600, line: 'Woof!' },
      { say: 'gojo', mood: 'happy', lines: ['Ha! I\'ll take that as a yes.'] },
    ],
    result: { unlock: 'gojo', from: 'today', points: 10, coins: 15, home: 'gojo_academy', note: 'Lara met Gojo at the meadow gate. He wants to train her!' },
  },

  mahito: {
    who: 'mahito', kind: 'found', hint: 'After a few days of digging, a toy might go missing…', at: [300, 600],
    trigger: { zone: 'park', day: 5, digs: 1 },
    steps: [
      { lara: 'sniff', ms: 900, line: 'Hm? Where did my toy go?' },
      { fx: 'pawprint_trail', at: [300, 600] },
      { trail: [[300, 600], [440, 560], [540, 480], [600, 430]], tip: 'Follow the paw prints! Tap each one 🐾' },
      { fx: 'mahito_smoke', at: [660, 360] },
      { actor: 'mahito', sprite: 'wave', at: [660, 392] },
      { say: 'mahito', lines: ['[surprised] Oh! You found me, little one. Slowly.', 'I only borrowed your toy. A tiny bit.', 'I made it bouncier. See? Much better.', 'I\'m Mahito. You\'re fun. Can I poke you?'] },
      { sprite: { actor: 'mahito', name: 'gift' } },
      { lara: 'happy', ms: 700, line: 'My toy!' },
      { say: 'mahito', mood: 'happy', lines: ['Come play again. I live in that burrow. Hee hee.'] },
    ],
    result: { unlock: 'mahito', from: 'today', points: 10, coins: 15, home: 'prank_burrow', note: 'Lara followed a trail of paw prints and met Mahito. He gave her toy back (bouncier).' },
  },

  vox: {
    who: 'vox', kind: 'arrives', hint: 'The lounge TV has been fuzzy lately…', at: [258, 400],
    trigger: { prop: 'tv', day: 4 },
    steps: [
      { prop: 'tv', state: 'vox' },
      { wait: 700 },
      { fx: 'vox_glitch', at: [258, 400] },
      { actor: 'vox', sprite: 'glitch', at: [258, 446], size: 1.1 },
      { lara: 'tilt', ms: 800, line: '?!' },
      { say: 'vox', lines: ['[surprised] Bzzt! Testing, testing… ah, there you are, darling.', 'You, my dear, have star quality. Barely.', 'I\'m Vox. And you are going to be on Lara Live!', 'Meet me in the park tomorrow. Bring your best smile.'] },
      { sprite: { actor: 'vox', name: 'idle' } },
      { lara: 'happy', ms: 600, line: 'Woof woof!' },
      { leave: 'vox', fx: 'vox_glitch' },
      { prop: 'tv', state: null },
    ],
    result: { unlock: 'vox', from: 'tomorrow', points: 10, coins: 15, home: 'lara_live', note: 'Vox appeared on the lounge TV! He will be in the park from tomorrow.' },
  },

  // Stand-in until the town exists (DESIGN §7.1): at the park's back gate instead of in town. The goose is a placeholder.
  pierrot: {
    who: 'pierrot', kind: 'event', hint: 'Something is honking near the park gate…', at: [560, 340],
    trigger: { zone: 'park', day: 3 },
    steps: [
      { actor: 'pierrot', sprite: 'idle', at: [520, 336] },
      { actor: 'goose', sprite: 'honk', at: [596, 352] },
      { lara: 'tilt', ms: 700, line: 'HONK?' },
      { say: 'pierrot', lines: ['[surprised] *holds his hat, the goose honks at him* 💦', '*looks at you, hopeful, never blinking* …Help?'] },
      { walk: [470, 388] },
      { bark: 4, at: 'goose', turn: false, tip: 'Tap to bark! Shoo the grumpy goose 🐶' },
      { sprite: { actor: 'goose', name: 'waddle' } },
      { leave: 'goose', to: [780, 330] },
      { sprite: { actor: 'pierrot', name: 'wave' } },
      { say: 'pierrot', mood: 'happy', lines: ['*a deep, grateful bow* ✨', '*offers a pretend flower* 🌸 …Thank you, little star.', '*grips your paw gently and will not let go* …Stay?', '*mimes a tent and a moon* 🎪 🌙 …Someday.'] },
    ],
    result: { unlock: 'pierrot', from: 'today', points: 10, coins: 15, home: 'moonlit_circus', note: 'Lara shooed a grumpy goose away from Pierrot. He bowed and called her "little star".' },
  },

  // SMG4: the park buffers (spinning blue ring), Lara barks it back to life (DESIGN §7.1). He is on the scene from the start,
  // behind his laptop, because the bark minigame needs someone to bark at.
  smg4: {
    who: 'smg4', kind: 'event', hint: 'The park has been a little… laggy lately.', at: [420, 540],
    trigger: { zone: 'park', day: 6, digs: 2 },
    steps: [
      { fx: 'smg4_buffer', at: [470, 420] },
      { actor: 'smg4', sprite: 'startled', at: [470, 470] },
      { fx: 'smg4_buffer', at: [470, 420] },
      { lara: 'tilt', ms: 800, line: '?!' },
      { say: 'smg4', mood: 'surprised', lines: ['Whoa, whoa, nobody touch the park! It\'s buffering.', 'Come on, come on… damn it, why now?'] },
      { walk: [390, 520] },
      { bark: 3, at: 'smg4', tip: 'Tap to bark! Wake the park back up 🐶' },
      { fx: 'smg4_flash', at: [470, 420] },
      { sprite: { actor: 'smg4', name: 'surprised' } },
      { say: 'smg4', lines: ['[surprised] …Oh. Hi. A dog. A very fluffy dog.', 'You fixed it? With a bark?! Okay, you\'re in the video.'] },
      { sprite: { actor: 'smg4', name: 'wave' } },
      { lara: 'happy', ms: 600, line: 'Woof!' },
      { say: 'smg4', mood: 'happy', lines: ['I\'m SMG4. I make videos. Mostly of friends being idiots.', 'Mario\'s off eating spaghetti. Be right back. Actually, don\'t wait.', 'Find me in the park in the afternoon. Bring snacks!'] },
    ],
    result: { unlock: 'smg4', from: 'today', points: 10, coins: 15, home: 'glitch_studio', note: 'The park froze and Lara barked it back to life. A director named SMG4 wants her in his video!' },
  },

  // Locked until the Moonlit Circus is built (after E5 and the circus art).
  pomni_jax: {
    who: 'pomni', also: 'jax', kind: 'found', locked: true, hint: 'Found at the Moonlit Circus, once Pierrot trusts Lara (later).',
    trigger: { friend: { id: 'pierrot', hearts: 2 } },
    steps: [], result: { unlock: 'pomni', also: 'jax', from: 'today', points: 10, home: 'moonlit_circus' },
  },
};
