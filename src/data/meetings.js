// How Lara meets each visitor (DESIGN §7.1): data only; systems/meetings.js checks the triggers and keeps what happened,
// scenes/meetingScene.js plays the steps. Lines follow docs/CHARACTERS.md + docs/VOICES.md (about 12 words a bubble).
// Each meeting:
//   who = the visitor (data/visitors.js), kind = 'event' | 'found' | 'arrives', hint = what the Friends page says before
//   they are met (hintNow = said instead once their zone is open), locked = not playable yet (its place doesn't exist), at = where in the zone it happens.
//   trigger = everything that must be true (all keys optional):
//     season (a data/seasons.js event that is on today), offSeason (that event is NOT on), day (from this game day), digs (dug at least this many times), zone (Daddy is in this place: a "!" marks `at`
//     and tapping it starts the scene), trained (she has had a lesson), prop (Daddy tapped this
//     furniture action, e.g. 'tv'), friend ({ id, hearts }: another visitor's friendship).
//   (the Moonlit Circus is a place that opens: data/zones.js `opens`, systems/places.js; its pin shows what to do until then)
//   always = it plays even when Lara knows its visitor already (once all the same); result.job = The Present Job begins (data/presentJob.js).
//   auto = it starts by itself when Lara walks in (no tap on the "!" needed). again = { title, note }: what a save that already
//   knew the visitor is shown, once (state.meetings.again).
//   steps = the little scene, in order:
//     { prop, state }             a furniture piece (or the painted TV) shows one of its states (data/furniture.js, data/rooms.js `states`; state null = normal again)
//     { actor, sprite, at, fx, flip, quick }   someone appears (flip: true = facing right, quick = the next step starts almost at once; sprite = a visitors.js sprite name; air = hangs so high over that spot; the goose = ACTORS below; as: 'duck2' = a name for a second one of the same)
//     { sprite: { actor, name } } an actor changes picture        { leave: actor, to }   an actor walks off and fades
//     { say: actor, lines, mood }  dialogue panel (mood = head for the lines, default neutral; '[happy] …' tags one line)                  { lara: pose, ms, line }   Lara poses (and speaks)
//     { up: 'sofa' }              Lara hops up on a painted piece with a seat (data/rooms.js `painted`)
//     { walk: [x, y], run }       Lara trots (or runs) somewhere             { fx, at }   an effect ('lara' = over her)
//     { look: [x, y] }            the camera looks up at something high (a roof); { look: null } = back to Lara
//     { trail: [[x, y], ...], tip, icon }   tiny minigame: tap each mark (icon, default a paw print) in turn, Lara sniffs along the trail
//     { move: actor, to: [x, y], ms, go }   an actor hops / walks to a spot (go: true = the next step starts at once)
//     { bark: n, at: actor, tip, turn }  tiny minigame: tap n times, Lara barks and the actor hops back (turn: false = it keeps facing her; still: true = it stays put; word = what she says, default Woof!; pose = hers, default howl; grow = they sit up taller with each one)
//     { wait: ms }
//     { hop: [[x, y], ...], ms }  Lara jumps from point to point (ms each)     { dim: 0..1 }     the lights go down over the room (0 = back up)
//     { title, sub, img, ms }     a film title card over everything (img = a picture on it)   { lay: picture, at: [x, y], w }  a blanket on the floor (x, y = the middle of its front edge)
//     { tumble: actor, up }  falls over (up: true = gets up again)
//     { twirl: actor }            spins round                                    { toss: picture, over: [actors], words }  a ball bounces from one head to the next
//     { puppets: [pictures], by: actor, out, ms }   finger puppets up in front of someone (the next list replaces them; out = this one topples off)
//     { mime: actor, show, ms }   a picture bubble over someone who doesn't talk      { shout: word, sub, ms }  big lettering
//     { hand: actor, item | img } a lost thing (data/questItems.js) or a picture floats over to Lara                          { papers: [x, y], n }     flyers scatter
//     { sting: actor }            a sore red finger and stars                          { bonk: actor, word }     bumped (word over their head, default bonk)
//     { bag: actor }              a present hops to Lara and is gone     { paper: [lines], button }  a paper note to read and tap away
//     { post: [x, y] }            a lamp post to walk into
//     { offer: actor, img, tip } Daddy taps once to give them something
//   for the fingers (scenes/sceneTouch.js; a tip line each, nobody can lose):
//     { hold: ms, tip, pose, loose, by, early, min, with, air }   keep a finger down (early = what `by` says when it comes off, then again, shorter; min = may let go after so long; with = scenes/sceneWith.js)
//     { breaths: n, by, wild, between, tip, out, known, first }   in and out together     { quiet: ms, by, tip }   don't touch
//     { taps: [[steps], ...], tip, at, icon }   a tap for each little list     { either: [{ icon, label, steps }], tip, at }   one of two     { dash: n, path, lead, stops, tip }   tap to run
//   with things that lie there (scenes/sceneStones.js):
//     { rock: name, kind, at }  { eyes: name, up, apart }  { lot: [x, y], w }  { shove: [left, right], at, pushes, tip }   stones, eyes on them, a parking space, into it
//     { squeeze: name, fx }  { bring: name, by, dx, dy, w }  { stride: actor, dx }  { lie: actor, up }  { stick: '🌸', on }  { spin: n }  { clear: true }   squeezed, carried along, a step together, lies down, on top of it, Lara after her tail, everybody gone
//     { lamps: n, by }  { dizzy: actor, still }  { cover: who, img }   studio lights still on (0 = only `by`'s screen), sways till it is over, a blanket over somebody (scenes/sceneWith.js)
//     { mounds: [[x, y] × 3], good, shown, by, tip, dig, right, wrong }   where is it?     { bait: [[x, y], ...], img | icon, string, after, tip }   it jumps away
//     { tiptoe: [[x, y], ...], by, thing, img, grab, tip, hush, ding, caught }   only while they snore     { blink: name, by, tip, early }   a staring game
//     { leave, ..., carry: item } takes one along                                      backwards: true           faces away from the way they go
//   result = { unlock (visitor), acc (an accessory id given with it), from: 'today' | 'tomorrow' (when they start visiting), points (a first heart), coins,
//     home (a HOMES id: their place, pinned on the Map), quest (true = their first quest starts at once), note (diary line) }.
// QUEST_SCENES: the little scene a quest plays where it comes true (quest `found`: the last lost thing, or the place to visit), then it is handed in right there.
//   who = the visitor; an actor's at: 'beside' = next to Lara; places = where it can play, when that is more than their usual place.
// HOMES: each visitor's home zone. zone = the place it is in (null = not built yet: the Map shows it as "soon"),
//   spot = where Lara arrives when Daddy jumps there from the Map, also = the rooms behind it (whoever is in there counts as there on the Map).
// ACTORS: scene extras that are not visitors (not in data/visitors.js). size = height next to Lara; sprites face left. A step may add tint (a colour), float (it hangs in the air) or breathe.
import { JOB_TEXT } from './presentJob.js';
import { CLOSE_SCENES } from './closeScenes.js';
import { SCENES } from './questTwists.js';

export const HOMES = {
  gojo_academy:   { name: 'Gojo’s academy', icon: '🏯', pic: 'ui/place_academy', zone: 'gojo_academy', spot: [390, 1130] },
  prank_burrow:   { name: 'Prank Burrow',   icon: '🕳️', pic: 'ui/place_burrow', zone: 'mahito_burrow', spot: [380, 1080] },   // its door is in the park; opens at 4 hearts (data/zonesFriends.js)
  lara_live:      { name: 'Lara Live studio', icon: '📺', pic: 'ui/place_studio', zone: 'lara_live', spot: [420, 1130] },
  glitch_studio:  { name: 'SMG4’s Edit Bay', icon: '🎬', pic: 'ui/place_editbay', zone: 'glitch_studio', spot: [330, 1130] },
  grinch_cave:    { name: 'Grinch’s mountain', icon: '🏔️', pic: 'ui/place_mountain', zone: 'grinch_ledge', also: ['grinch_den'], spot: [360, 1050] },   // opens when "One guest" is asked for (data/zones.js)
  moonlit_circus: { name: 'Moonlit Circus', icon: '🎪', pic: 'ui/place_circus', zone: 'circus_gate', also: ['circus_stage'], spot: [360, 900] },   // opens with Pierrot's 2nd heart (data/zones.js `opens`)
};

export const ACTORS = {
  tree:  { size: 1.5, sprites: { idle: 'furniture/tree_christmas' } },
  present: { size: 0.36, sprites: { idle: 'items/present_neat' } },
  opened: { size: 0.34, sprites: { idle: 'items/present_open' } },
  odd:   { size: 0.36, sprites: { idle: 'items/present_badly_wrapped' } },
  loot:  { size: 0.62, sprites: { idle: 'items/present_sack' } },
  duck:  { size: 0.26, sprites: { idle: 'items/toy_duck' } },
  bowl:  { size: 0.4, sprites: { idle: 'items/bowl_water_3' } },   // Jax's prank (data/crossScenes.js)
  bell:  { size: 0.17, sprites: { idle: 'items/hat_bell' } },   // Pomni's lost hat bell
  hatbowl: { size: 0.4, sprites: { idle: 'items/handmade_hat' } },   // the Grinch's present, before anybody knows what it is (data/bigScenes.js)
  handbell: { size: 0.3, sprites: { idle: 'items/hat_bell' } },   // the one that must not ring (data/questTwists.js, like the next six)
  pumpkin: { size: 0.52, sprites: { idle: 'items/food_pumpkin' } },
  shut_sign: { size: 0.46, sprites: { idle: 'items/plaque_closed' } },
  open_sign: { size: 0.46, sprites: { idle: 'items/plaque_open' } },
  shiny: { size: 0.24, sprites: { idle: 'items/forage_moonstone' } },
  heap:  { size: 0.32, sprites: { idle: 'items/soil_mound' } },
  popcorn: { size: 0.34, sprites: { idle: 'items/popcorn_bowl' } },
  hurdle: { size: 0.72, sprites: { idle: 'furniture/train_hurdle' } },
  cones: { size: 0.42, sprites: { idle: 'furniture/train_cones' } },
  goose: { size: 0.75, sprites: { honk: 'visitors/goose_honk', waddle: 'visitors/goose_waddle', charge: 'visitors/goose_charge', steal: 'visitors/goose_steal', caught: 'visitors/goose_caught', pay: 'visitors/goose_pay' } },
};

export const QUEST_SCENES = {
  ...CLOSE_SCENES,
  ...SCENES,
  pierrot_count: {
    who: 'pierrot',
    steps: [
      { actor: 'pierrot', sprite: 'surprised', at: 'beside', fx: 'magic_twinkle' },
      { lara: 'tilt', ms: 600, line: '?' },
      { sprite: { actor: 'pierrot', name: 'flyers' } },
      { mime: 'pierrot', show: '📄 1', ms: 650 },
      { mime: 'pierrot', show: '📄 2', ms: 650 },
      { mime: 'pierrot', show: '📄 3', ms: 650 },
      { mime: 'pierrot', show: '📄 4 ✨', ms: 1100 },
      { mime: 'pierrot', show: '🐾 1 2 3 4', ms: 1800 },
      { sprite: { actor: 'pierrot', name: 'celebrate' } },
      { lara: 'happy', ms: 700, line: 'Woof!' },
    ],
  },
  // Pierrot's smallest show (quest pierrot_friend): finger puppets on the circus stage, for one.
  pierrot_puppets: {
    who: 'pierrot',
    steps: [
      { walk: [300, 1090] },   // her front-row seat (the same places as his stories, data/puppetShows.js)
      { actor: 'pierrot', sprite: 'wave', at: [385, 850], fx: 'magic_twinkle' },
      { mime: 'pierrot', show: '🎭 🎫 1', ms: 1300 },
      { lara: 'look', ms: 700, line: '?' },
      { sprite: { actor: 'pierrot', name: 'idle' } },
      { puppets: ['items/puppet_dog'], by: 'pierrot', ms: 700 },
      { mime: 'pierrot', show: '✨ ⭐', ms: 1000 },
      { puppets: ['items/puppet_dog', 'items/puppet_clown'], by: 'pierrot', ms: 700 },
      { mime: 'pierrot', show: '♥', ms: 1100 },
      { puppets: ['items/puppet_dog', 'items/puppet_clown', 'items/puppet_goose'], by: 'pierrot', ms: 600 },
      { mime: 'pierrot', show: '❗❗', ms: 900 },
      { lara: 'howl', ms: 800, line: 'Woof!' },
      { mime: 'pierrot', show: '🗳️ 👎', ms: 1200 },
      { puppets: ['items/puppet_dog', 'items/puppet_clown'], by: 'pierrot', out: 'items/puppet_goose', ms: 1100 },
      { sprite: { actor: 'pierrot', name: 'celebrate' } },
      { fx: 'confetti', at: 'lara' },
      { lara: 'happy', ms: 700 },
    ],
  },
};

export const MEETINGS = {
  gojo: {
    who: 'gojo', kind: 'event', hint: 'Somebody has opinions about lessons. Train Lara in the park…', at: [455, 1170],
    trigger: { zone: 'park', trained: true }, auto: true,   // he strolls over once her first lesson is over
    steps: [
      { walk: [285, 1195] },
      { actor: 'gojo', sprite: 'idle', at: [610, 1140], fx: 'gojo_infinity' },
      { move: 'gojo', to: [455, 1180], ms: 1500 },
      { say: 'gojo', mood: 'annoyed', lines: ['Hold on. That was a lesson? I’ve seen braver pancakes.'] },
      { lara: 'tilt', ms: 700, line: '?' },
      { say: 'gojo', lines: ['I’m Gojo. The strongest. Annoyingly great with puppies, too.', 'You’re weak, kiddo. Adorably weak. I can work with that.', '[happy] Want lessons? Daytime, here in the park. I’m free twenty minutes after whatever time we agree on.'] },
      { sprite: { actor: 'gojo', name: 'wave' } },
      { lara: 'happy', ms: 600, line: 'Woof!' },
      { say: 'gojo', mood: 'happy', lines: ['Ha! I’ll take that as “yes please, sensei”.'] },
    ],
    result: { unlock: 'gojo', from: 'today', points: 10, coins: 15, home: 'gojo_academy', note: 'Gojo strolled over in the middle of Lara’s training. He has opinions. He wants to train her!' },
  },

  mahito: {
    who: 'mahito', kind: 'found', hint: 'After a few days of digging, a toy might go missing…', at: [260, 1190],
    trigger: { zone: 'park', day: 5, digs: 1 },
    steps: [
      { lara: 'sniff', ms: 900, line: 'Hm? Where did my toy go?' },
      { fx: 'pawprint_trail', at: [250, 1215] },
      { trail: [[250, 1215], [325, 1195], [385, 1170], [430, 1140]], tip: 'Follow the paw prints! Tap each one 🐾' },
      { fx: 'mahito_smoke', at: [597, 800] },
      { actor: 'mahito', sprite: 'wave', at: [575, 1115] },
      { say: 'mahito', lines: ['[surprised] Oh! You found me. What a clever little doll.', 'I only borrowed your toy. Borrowed its shape, too.', 'It bounces now. Things are better once I’ve played with them.', 'I’m Mahito. Now, if I borrowed your shape, little one, what would you like to be instead?'] },
      { sprite: { actor: 'mahito', name: 'gift' } },
      { lara: 'happy', ms: 700, line: 'My toy!' },
      { say: 'mahito', mood: 'happy', lines: ['Oh, take your time. I’ll ask you again next time we play.'] },
    ],
    result: { unlock: 'mahito', from: 'today', points: 10, coins: 15, home: 'prank_burrow', note: 'Lara followed a trail of paw prints and met Mahito. He gave her toy back (bouncier).' },
  },

  vox: {
    who: 'vox', kind: 'arrives', hint: 'The lounge TV has been fuzzy lately…', at: [149, 748],
    trigger: { zone: 'lounge', prop: 'tv', day: 4 },
    steps: [
      { prop: 'tv', state: 'vox' },
      { wait: 700 },
      { fx: 'vox_glitch', at: [149, 748] },
      { walk: [465, 1060] },
      { actor: 'vox', sprite: 'glitch', at: [320, 1040], size: 1.1 },
      { lara: 'tilt', ms: 800, line: '?!' },
      { say: 'vox', lines: ['[surprised] Bzzt! Testing, testing… oh, hello. You’re live, darling.', 'Look at that face. Do you know what that’s worth?', 'I’m Vox. You’re watching Lara Live. You’re also starring in it. We’ll discuss your share after the break.', 'Park. Tomorrow. Bring your good side. All of it.'] },
      { sprite: { actor: 'vox', name: 'idle' } },
      { lara: 'happy', ms: 600, line: 'Woof woof!' },
      { leave: 'vox', fx: 'vox_glitch' },
      { prop: 'tv', state: null },
    ],
    result: { unlock: 'vox', from: 'tomorrow', points: 10, coins: 15, home: 'lara_live', note: 'Vox appeared on the lounge TV! He will be in the park from tomorrow.' },
  },

  // Pierrot, on Lara's way to work (docs/TOWN_PLAN.md §3): in the town the first time she walks in. He says not one word here: only
  // pantomime and picture bubbles. A save that met him before the town existed (state.meetings.again) sees it once as `again`.
  pierrot: {
    who: 'pierrot', kind: 'event', hint: 'Something is honking in town…', at: [420, 860], auto: true,
    trigger: { zone: 'town' },
    steps: [
      { post: [660, 936] },
      { walk: [170, 900] },
      { actor: 'pierrot', sprite: 'flyers', at: [420, 860] },
      { mime: 'pierrot', show: '🎪 🌙 ❓', ms: 1500 },
      { lara: 'look', ms: 1500, line: '…?' },
      { actor: 'goose', sprite: 'charge', at: [690, 880] },
      { move: 'goose', to: [505, 880], ms: 420 },
      { sprite: { actor: 'pierrot', name: 'surprised' }, quick: true },
      { papers: [420, 790], n: 7 },
      { bonk: 'pierrot', word: 'peck!' },
      { sprite: { actor: 'goose', name: 'honk' } },
      { shout: 'HONK.', sub: '[extremely rude]', ms: 1700 },
      { sprite: { actor: 'pierrot', name: 'shy' }, quick: true },
      { sprite: { actor: 'goose', name: 'charge' }, quick: true },
      { move: 'goose', to: [560, 880], ms: 260 },
      { move: 'goose', to: [490, 878], ms: 200 },
      { bonk: 'pierrot', word: 'peck!' },
      { move: 'pierrot', to: [385, 860], ms: 350 },
      { move: 'goose', to: [525, 880], ms: 220 },
      { move: 'goose', to: [455, 878], ms: 200 },
      { sting: 'pierrot' },
      { sprite: { actor: 'goose', name: 'honk' } },
      { mime: 'pierrot', show: '🪿 💢 🥺', ms: 1700 },
      { walk: [200, 900] },
      { mime: 'pierrot', show: '🐶 ❓', ms: 1300 },
      { bark: 4, at: 'goose', turn: false, tip: 'The goose is hurting him! Tap to bark 🐶' },
      { sprite: { actor: 'goose', name: 'waddle' } },
      { leave: 'goose', to: [810, 900], carry: 'flyer' },
      { walk: [215, 892] },
      { sting: 'pierrot' },
      { mime: 'pierrot', show: '☝️ 🤕', ms: 1500 },
      { offer: 'pierrot', img: 'items/plaster', tip: 'Put a plaster on his sore finger 🩹' },
      { sprite: { actor: 'pierrot', name: 'plaster' } },
      { mime: 'pierrot', show: '🩹 …', ms: 2200 },
      { mime: 'pierrot', show: '🩹 ♥', ms: 1600 },
      { sprite: { actor: 'pierrot', name: 'wave' } },
      { wait: 900 },
      { sprite: { actor: 'pierrot', name: 'gift' } },
      { hand: 'pierrot', item: 'flyer' },
      { lara: 'happy', ms: 800, line: 'Woof!' },
      { sprite: { actor: 'pierrot', name: 'bye' } },
      { move: 'pierrot', to: [585, 932], ms: 2200, backwards: true },
      { bonk: 'pierrot' },
      { mime: 'pierrot', show: '💫 👋', ms: 1300 },
      { leave: 'pierrot', to: [790, 940], backwards: true },
    ],
    again: { title: 'The goose is back… 🪿', note: 'The goose is back, and Lara chased it off Pierrot again. He is still admiring the plaster.' },
    result: { unlock: 'pierrot', from: 'today', points: 10, coins: 15, home: 'moonlit_circus', quest: true, note: 'Lara shooed a rude goose off Pierrot in town and gave him a plaster. He bowed very low and gave her his last flyer.' },
  },

  // SMG4: the park buffers (spinning blue ring), Lara barks it back to life (DESIGN §7.1). He is on the scene from the start,
  // behind his laptop, because the bark minigame needs someone to bark at.
  smg4: {
    who: 'smg4', kind: 'event', hint: 'The park has been a little… laggy lately.', at: [430, 1190],
    trigger: { zone: 'park', day: 6, digs: 2 },
    steps: [
      { fx: 'smg4_buffer', at: [545, 1030] },
      { walk: [335, 1205] },
      { actor: 'smg4', sprite: 'startled', at: [545, 1140] },
      { fx: 'smg4_buffer', at: [545, 1030] },
      { lara: 'tilt', ms: 800, line: '?!' },
      { say: 'smg4', mood: 'surprised', lines: ['Whoa, whoa, nobody touch anything! The park’s buffering.', 'Come on, come on… damn it, not during golden hour!'] },
      { walk: [345, 1205] },
      { bark: 3, at: 'smg4', tip: 'Tap to bark! Wake the park back up 🐶' },
      { fx: 'smg4_flash', at: [545, 1030] },
      { sprite: { actor: 'smg4', name: 'surprised' } },
      { say: 'smg4', lines: ['[surprised] …Oh. Hi. A dog. A very fluffy dog.', 'You fixed it? With a bark?! Okay, you’re in the video.'] },
      { sprite: { actor: 'smg4', name: 'wave' } },
      { lara: 'happy', ms: 600, line: 'Woof!' },
      { say: 'smg4', mood: 'happy', lines: ['I’m SMG4. I make videos. Mostly of friends being idiots.', 'Mario was supposed to walk through the park. He dragged the progress bar back so he could pass himself. Now I’ve got a traffic jam made entirely of that fucker.', 'Park, afternoons. Bring that bark. I’m not restarting the whole damn sun for one shot.'] },
    ],
    result: { unlock: 'smg4', from: 'today', points: 10, coins: 15, home: 'glitch_studio', note: 'The park froze and Lara barked it back to life. A director named SMG4 wants her in his video!' },
  },

  // Pomni + Jax (DESIGN §7.1, §7.2): at the Moonlit Circus Tent Gate once Pierrot is a friend (the circus opens then). Pomni is
  // shy behind the flowers and Lara creeps up on her quietly (the moon trail); Jax is caught on the tent roof with a prank. One
  // scene, two friends: `also` is met together, each gets a first heart. Pierrot's result already pins the circus on the Map.
  pomni_jax: {
    who: 'pomni', also: 'jax', kind: 'found', hint: 'A striped tent appears once Pierrot trusts Lara…', hintNow: 'Somebody is at the striped tent, past the park’s back arch…', at: [355, 1020],
    trigger: { zone: 'circus_gate', friend: { id: 'pierrot', hearts: 2 } },
    steps: [
      { lara: 'sniff', ms: 900, line: 'Sniff… sniff?' },
      { actor: 'pomni', sprite: 'shy', at: [165, 1070], fx: 'magic_twinkle' },
      { lara: 'tilt', ms: 700, line: '…?' },
      { trail: [[420, 1330], [405, 1240], [390, 1160], [370, 1085]], icon: '🌙', tip: 'Shh… creep closer. Tap each moon softly 🌙' },
      { sprite: { actor: 'pomni', name: 'surprised' } },
      { say: 'pomni', mood: 'surprised', lines: ['Eep! Oh god, you made zero sound. Zero!', '[annoyed] I’m Pomni. I’m hiding behind a bush because I wanted five minutes without somebody jumping out at me.', 'Pierrot mimed you’d come. For an hour. Are you… Lara?'] },
      { lara: 'happy', ms: 600, line: 'Woof!' },
      { sprite: { actor: 'pomni', name: 'wave' } },
      { say: 'pomni', mood: 'happy', lines: ['[happy] Oh my god. He mimed “puppy” and it’s actually a puppy. I was expecting a man in a dog suit who’d make me solve a riddle.'] },
      { look: [360, 0] },
      { actor: 'jax', sprite: 'prank', at: [360, 545], fx: 'surprise_bubble' },
      { say: 'jax', lines: ['Aww. A bush, a dog and a nervous wreck. Adorable.', 'Guy in the dog suit’s on the roof, by the way. He wants his turn.'] },
      { sprite: { actor: 'pomni', name: 'panic' } },
      { say: 'pomni', mood: 'surprised', lines: ['JAX! What’s on the roof? What the hell did you do?!'] },
      { move: 'jax', to: [545, 1070], ms: 800 },
      { sprite: { actor: 'jax', name: 'jarswap' } },
      { fx: 'landing_poof', at: [545, 1070] },
      { look: null },
      { say: 'jax', lines: ['Just the suit. Guy’s still looking for it. I’m Jax.', '[happy] Hey, fluffball. Wanna make a quick buck? Help me rent it back to him.'] },
      { sprite: { actor: 'pomni', name: 'bow' } },
      { say: 'pomni', mood: 'happy', lines: ['Come by the stage this evening, Lara. I could use that nose. I’m looking for a way out and I’m down to sniffing walls.', 'And if he tells you he knows a shortcut, bite the map.'] },
    ],
    result: { unlock: 'pomni', also: 'jax', from: 'today', points: 10, coins: 20, note: 'Lara found Pomni hiding at the circus. Jax dropped in off the roof. Pomni wants a way out. Both are at the circus in the evening.' },
  },

  // The Grinch + Max (CHARACTERS 8 and 9). At Christmas: The Present Job begins (data/presentJob.js has the rest), whether Lara knows him already or not. Outside the season: a short sulk in the park.
  grinch_job: {
    who: 'grinch', also: 'max', kind: 'event', always: true, hint: 'Somebody in a bad Santa coat is lurking in the park…', at: [250, 1250],
    trigger: { zone: 'park', season: 'christmas' },
    steps: [
      { lara: 'sniff', ms: 900, line: 'Sniff… dog?' },
      { actor: 'grinch', sprite: 'sneak', at: [545, 1090], fx: 'landing_poof' },
      { actor: 'max', sprite: 'antlers', at: [435, 1155] },
      { walk: [285, 1220] },
      { lara: 'tilt', ms: 700, line: '?!' },
      { say: 'grinch', lines: ['You. Small. Quiet. Nobody suspects a cushion.'] },
      { sprite: { actor: 'grinch', name: 'santa' } },
      { say: 'grinch', lines: [{ text: 'I’m the Grinch. Criminal mastermind. That’s Max. He’s the muscle.', unless: 'grinch' }, { text: 'You already know who I am. Forget it. I’m in disguise. That’s Max. He’s the muscle.', needs: 'grinch' }] },
      { sprite: { actor: 'max', name: 'sulk' } },
      { say: 'max', mood: 'shy', lines: ['[sigh] …Woof.'] },
      { say: 'grinch', mood: 'happy', lines: ['We’re taking their presents. All of them. It’s a statement.', '[neutral] One from each friend. Three a day. I need naps.'] },
      { hand: 'grinch', img: 'accessories/santa_hat' },
      { say: 'grinch', lines: ['Your disguise. You’re hired. Tell no one. Wag less.'] },
      { sprite: { actor: 'max', name: 'celebrate' } },
      { lara: 'happy', ms: 900, line: 'Woof!' },
      { say: 'max', mood: 'happy', lines: ['[wag] Woof!'] },
    ],
    result: { unlock: 'grinch', also: 'max', from: 'today', points: 10, coins: 20, job: true, home: 'grinch_cave', note: JOB_TEXT.hired },
  },
  grinch_bench: {
    who: 'grinch', also: 'max', kind: 'found', hint: 'A grump with a sack sulks in the park sometimes…', at: [330, 1250],
    trigger: { zone: 'park', offSeason: 'christmas', day: 7 },
    steps: [
      { actor: 'grinch', sprite: 'sulk', at: [560, 1070] },
      { actor: 'max', sprite: 'sleepy', at: [480, 1165] },
      { walk: [310, 1200] },
      { lara: 'sniff', ms: 900, line: 'Sniff sniff… who’s that?' },
      { say: 'grinch', mood: 'annoyed', lines: ['Don’t look in the sack. Those are borrowed. Very borrowed.', 'I’ll give them back. Eventually. Damn it.'] },
      { sprite: { actor: 'max', name: 'celebrate' } },
      { move: 'max', to: [440, 1165], ms: 700 },
      { say: 'max', mood: 'happy', lines: ['[wag] Woof!'] },
      { sprite: { actor: 'grinch', name: 'talk' } },
      { say: 'grinch', lines: ['Max likes you. Max has terrible taste. Fine.', 'I’m the Grinch, pup. Come by in the evening. Quietly.'] },
    ],
    result: { unlock: 'grinch', also: 'max', from: 'today', points: 10, coins: 20, home: 'grinch_cave', note: 'Lara found a grumpy sulker with a sack of borrowed decorations, and his dog Max picked her side.' },
  },
};
