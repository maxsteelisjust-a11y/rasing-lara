// What Lara does at the painted pieces of a room (data/rooms.js `painted` says where they are; scenes/cosySpots.js plays it, systems/cosy.js picks one when she decides by herself), and the gentle rhythm of her day.
// Each spot: weight = how often she picks it on her own (before Daddy's habits, see COSY), hours = [from, to] in minutes she goes there by herself (over midnight is fine), when = a condition for that too,
//   gain = needs it does good (once, at the end), daddy = what happens when Daddy taps it, own = what she does by herself (one of the lists), instead = [{ if, steps or daddy / own, note }]: the first one whose condition holds
//   takes the place of those, note = a small message when Daddy tapped, show = the TV: a show from data/tvShows.js plays on its screen, here = Daddy's tap leaves her where she is. A piece with a `tap` of its own (tub, stove) needs no `daddy`.
// Conditions: { hours: [from, to] or a list of those, need: { hunger: [0, 70] }, cooked: minutes since Daddy cooked, jar: 'open' or 'shut' }; all of them must hold.
// Steps: { pose, ms (or [min, max]), line: [one of these], fx, act (a little scene: scenes/spotActs.js), times (repeat it), cuddle: true (a real cuddle, CUDDLE in data/ring.js), go: true (walk on to the piece's `along`),
//   ask: ['yarn', …] (she asks for one of these WISHES; a tap on the piece while she asks gives it) }.
// COSY: she favours the spots Daddy uses most. pull = how much more often she goes to a spot that gets all his taps (3 = four times as often),
//   sure = how many taps it takes to be sure of his taste, keep = what is left of a tap a game day later (so it drifts along with him), most = the most taps that are remembered.
export const COSY = { pull: 3, sure: 5, keep: 0.8, most: 12 };

export const HOME_SPOTS = {
  // Lounge.
  sofa: {
    weight: 4, gain: { affection: 2 },
    daddy: [{ cuddle: true }, { pose: 'happy', ms: 1300, fx: 'belly_hearts' }, { pose: 'settle', ms: [6000, 9000], line: ['Stay here, Daddy~', 'Best spot in the house.', '*wiggles into the cushion*'] }],
    own: [
      [{ pose: 'happy', ms: 1500 }, { pose: 'settle', ms: [9000, 15000], line: ['Mine. All of it.', 'Soft…'] }],
      [{ pose: 'stretch', ms: 1500 }, { pose: 'belly', ms: [5000, 8000], line: ['*upside down* The room is funny!'] }, { pose: 'settle', ms: [4000, 7000] }],
      [{ pose: 'idle', ms: 2500 }, { pose: 'tilt', ms: 1800, line: ['Daddy? There’s room for you.'] }, { pose: 'settle', ms: [6000, 10000] }],
    ],
  },
  tv: { weight: 3, hours: [420, 1320], gain: { fun: 3 }, show: true },
  fire: {
    weight: 3, hours: [1020, 420], gain: { energy: 4 },
    daddy: [{ pose: 'happy', ms: 1200, line: ['Warm paws!', 'Toasty~'] }, { pose: 'settle', ms: [7000, 10000] }],
    own: [[{ pose: 'settle', ms: [6000, 9000] }]],
    instead: [{ if: { hours: [1020, 420] }, steps: [{ pose: 'yawn', ms: 1500, line: ['The fire is so warm…', 'Just five minutes…'] }, { pose: 'settle', ms: 1300 }, { pose: 'sleep', ms: 2600, fx: 'sleep_zs', times: 6 }, { pose: 'wake', ms: 1200 }, { pose: 'stretch', ms: 1400 }] }],
  },
  window: {
    weight: 3, hours: [420, 1050], gain: { fun: 2 },
    daddy: [{ pose: 'look', ms: [2500, 3500], line: ['Birdie! I saw a birdie!', 'The garden is so pretty.', 'A butterfly! Look, Daddy!'] }, { pose: 'tilt', ms: 1600 }, { pose: 'look', ms: [3000, 5000] }],
    own: [
      [{ pose: 'look', ms: [5000, 8000] }, { pose: 'tilt', ms: 1700, line: ['That squirrel again…'] }, { pose: 'look', ms: [4000, 7000] }],
      [{ pose: 'look', ms: [6000, 9000], line: ['The flowers are waving at me.'] }, { pose: 'happy', ms: 1500 }],
    ],
    instead: [{ if: { hours: [1140, 360] }, steps: [{ pose: 'look', ms: [3500, 5000], line: ['The moon is watching us.', 'So many stars…'] }, { pose: 'howl', ms: 1500, line: ['Awoo~'] }, { pose: 'settle', ms: [3000, 5000] }] }],
  },

  // Bedroom: birds by day and the moon at night, the shelf with her wishes, the hanging moon and stars.
  bed_window: {
    weight: 4, gain: { fun: 2 },
    daddy: [{ pose: 'look', ms: [3500, 4500], act: 'birds', line: ['Two birdies! Hello, birdies!', 'They wave with their whole arms, Daddy.', 'That one is my friend.'] }, { pose: 'tilt', ms: 1700 }, { pose: 'happy', ms: 1300 }],
    own: [
      [{ pose: 'look', ms: [4500, 6500], act: 'birds' }, { pose: 'tilt', ms: 1800, line: ['Where do they sleep?'] }, { pose: 'look', ms: [3000, 5000] }],
      [{ pose: 'look', ms: [4000, 6000], act: 'birds', line: ['I’m counting birds. One. Many.'] }, { pose: 'happy', ms: 1400 }],
    ],
    instead: [{ if: { hours: [1140, 420] }, steps: [{ pose: 'look', ms: [3500, 5000], line: ['Hello, moon. It’s me, Lara.', 'The moon came back! It always does.', 'It’s my night light, Daddy.'] }, { pose: 'tilt', ms: 1600 }, { pose: 'look', ms: [3000, 5000] }] }],
  },
  bed_shelf: {
    weight: 3, gain: { fun: 2 }, note: '🧶 Tap the shelf while she asks',
    daddy: [{ pose: 'sniff', ms: 1500, fx: 'sniff_puff' }, { go: true }, { pose: 'sniff', ms: 1300, fx: 'sniff_puff' }, { ask: ['yarn', 'treat'] }],
    own: [[{ pose: 'sniff', ms: 1800, fx: 'sniff_puff' }, { go: true }, { pose: 'sniff', ms: 1600, fx: 'sniff_puff' }, { ask: ['yarn', 'treat'] }]],
  },
  bed_moons: {
    weight: 2, gain: { fun: 1 }, here: true,
    daddy: [{ pose: 'look', ms: 2600, act: 'twinkle', line: ['Ooh… they’re awake!', 'Tinkle, tinkle~', 'Again, Daddy?'] }, { pose: 'happy', ms: 1300 }],
    own: [[{ pose: 'look', ms: [3500, 5000], line: ['I could reach it. If I were a giraffe.', 'So shiny…'] }, { pose: 'tilt', ms: 1800 }]],
  },

  // Kitchen: one cookie a game day from the jar, the splashy sink, the warm oven after cooking, the cushion while she waits for food.
  cookie_jar: {
    weight: 3, gain: { fun: 1 }, note: '🍪 Tap the jar again to give her one',
    daddy: [{ pose: 'tilt', ms: 900 }, { ask: ['cookie'] }],
    own: [[{ pose: 'look', ms: [1800, 2600] }, { ask: ['cookie'] }]],
    instead: [{ if: { jar: 'shut' }, note: '🍪 One a day. The jar opens again tomorrow.', steps: [{ pose: 'paw', ms: 2600, line: ['One more? For luck?', 'It’s shut. …And now? …Now?', 'I’ve forgotten the first one, Daddy.'] }, { pose: 'tilt', ms: 2200 }, { pose: 'settle', ms: [2500, 4000], line: ['Worth a try.', 'Tomorrow, jar. Tomorrow.'] }] }],
  },
  sink: {
    weight: 2, gain: { fun: 3 },
    daddy: [{ pose: 'look', ms: 700 }, { pose: 'startled', ms: 550, act: 'splash' }, { act: 'back' }, { pose: 'shake', ms: 800 }, { pose: 'happy', ms: 1700, line: ['Hee hee! It got my nose!', 'It started it, Daddy!', 'Splashy! Do it again!'] }],
    own: [[{ pose: 'look', ms: [2500, 3500], line: ['Drip. …I heard that.', 'The tap is thinking about it.'] }, { pose: 'tilt', ms: 1800 }, { pose: 'look', ms: [2000, 3500] }]],
  },
  stove: {   // Daddy's tap is the food menu
    weight: 14, when: { cooked: 90 }, gain: { fun: 1 },
    own: [
      [{ pose: 'sniff', ms: 2000, fx: 'sniff_puff', line: ['It still smells of yum.', 'Is there more in there?'] }, { pose: 'settle', ms: [4000, 6000] }, { pose: 'sniff', ms: 1800, fx: 'sniff_puff' }],
      [{ pose: 'sniff', ms: 2200, fx: 'sniff_puff' }, { pose: 'tilt', ms: 1800, line: ['Warm door. Good door.'] }, { pose: 'settle', ms: [4000, 7000] }],
    ],
  },
  cushion: {
    weight: 4, when: { need: { hunger: [0, 75] } }, gain: { energy: 2 },
    daddy: [{ pose: 'happy', ms: 1100, line: ['My waiting cushion!', 'Front row for dinner~'] }, { pose: 'settle', ms: [6000, 9000] }],
    own: [
      [{ pose: 'settle', ms: [7000, 11000], line: ['I’m not begging. I’m waiting.', 'Is it dinner yet?'] }, { pose: 'yawn', ms: 1500 }, { pose: 'settle', ms: [4000, 6000] }],
      [{ pose: 'idle', ms: 1800 }, { pose: 'settle', ms: [8000, 12000], line: ['Wake me when it’s soup.'] }],
    ],
  },

  // Bathroom: a peek in the tub (dirty? she has not seen it), warm towels, a quiet window, the rug.
  tub: {   // Daddy's tap is the bath
    weight: 3, gain: { fun: 2 },
    own: [[{ pose: 'look', ms: 2300, act: 'bubble', line: ['Anybody in there?', 'A bubble! Shh. Don’t scare it.'] }, { pose: 'paw', ms: 1100, act: 'pop', line: ['Pop!'] }, { pose: 'happy', ms: 1500 }]],
    instead: [{ if: { need: { hygiene: [0, 45] } }, steps: [{ pose: 'tilt', ms: 1900, line: ['Tub? What tub? I see no tub.', 'Just walking past. Not dirty. Bye.', 'That’s not mud. That’s my colour.'] }, { go: true }, { pose: 'idle', ms: [2500, 4000] }] }],
  },
  towels: {
    weight: 3, gain: { affection: 2 },
    daddy: [{ pose: 'sniff', ms: 1800, act: 'towel', line: ['Mmmf. Warm.', 'It smells like you, Daddy.'] }, { pose: 'sniff', ms: 1400 }, { pose: 'happy', ms: 1500, fx: 'belly_hearts' }],
    own: [[{ pose: 'sniff', ms: [2800, 3800], act: 'towel', line: ['Five more minutes in here…', 'Fluffy. Like me.'] }, { pose: 'happy', ms: 1500 }]],
  },
  bath_window: {
    weight: 2, gain: { fun: 1, energy: 1 },
    daddy: [{ pose: 'look', ms: [4000, 6000], line: ['It’s so quiet up there.', 'That cloud is a bunny.'] }, { pose: 'tilt', ms: 1800 }],
    own: [[{ pose: 'look', ms: [6000, 9000] }, { pose: 'tilt', ms: 1700 }, { pose: 'look', ms: [3000, 5000] }], [{ pose: 'look', ms: [6000, 9000], line: ['Hello, outside.'] }]],
    instead: [{ if: { hours: [1140, 420] }, steps: [{ pose: 'look', ms: [5000, 7000], line: ['Night-night, garden.', 'Even the trees are sleepy.'] }, { pose: 'yawn', ms: 1500 }] }],
  },
  rug: {
    weight: 4, gain: { fun: 2 },
    daddy: [{ pose: 'belly', ms: 1500, act: 'roll', line: ['Roly-poly!', 'Whee~ again!', 'Best floor in the house.'] }, { pose: 'belly', ms: 1500, act: 'roll' }, { pose: 'happy', ms: 1300 }],
    own: [[{ pose: 'belly', ms: 1600, act: 'roll' }, { pose: 'belly', ms: [2500, 4000], line: ['*upside down* Hello, ceiling.', 'So soft on my back…'] }, { pose: 'shake', ms: 900 }]],
  },
};

// What she can ask for at a piece (`ask`): line = her words, thanks = when Daddy gives it, gain = the good it does (a cookie; a treat is a normal snack from the fridge). ms = how long she asks. one a game day = the cookie (state.cookie).
export const WISHES = {
  cookie: { ms: 9000, line: ['Cookie? *biggest eyes*', 'Please, Daddy? I’ve been so good.', 'It’s calling my name. Listen.'], thanks: ['Cookie! Cookie cookie!', '*crunch* Best day.', 'I’ll love you forever. Until tomorrow.'], gain: { hunger: 4, affection: 3 } },
  yarn: { ms: 7000, line: ['The yarn ball, Daddy? Please?', 'That ball looks lonely up there.'], thanks: ['Got you, yarn!', 'It’s getting away! Hee hee!'], gain: { fun: 4 } },
  treat: { ms: 7000, line: ['That jar smells of treats.', 'One treat? I’ll share. Maybe.'], none: ['None left? …I’ll be brave.'] },
};

// The gentle rhythm of her day. The first entry whose `if` holds counts: spots = how much more often she goes to those spots, first = what she does before them, room = where she would like to be: in another room of the
// house she may ask at the door (`ask`), but only Daddy ever changes rooms. ASK: again = game minutes between two asks, most = asks per entry a game day.
export const ASK = { again: 60, most: 2 };
export const RHYTHM = [
  { id: 'sleepy', if: { need: { energy: [0, 28] } }, room: 'bedroom', ask: ['Bed, Daddy? My eyes are closing.', 'My paws are sleepy. Bedroom?'] },
  { id: 'morning', if: { hours: [420, 540] }, spots: { bed_window: 4, window: 4, bath_window: 4 }, first: [{ pose: 'stretch', ms: 1600, line: ['Good morning, everything!', 'Big stretch~'] }] },
  { id: 'meal', if: { hours: [[540, 630], [720, 810], [1050, 1140]], need: { hunger: [0, 85] } }, room: 'kitchen', spots: { cushion: 3, cookie_jar: 1.5 }, ask: ['Kitchen, Daddy? My tummy is talking.', 'I smell food. Or I hope I do.', 'The bowls miss us, Daddy.'] },
  { id: 'evening', if: { hours: [1140, 1260] }, room: 'lounge', spots: { sofa: 1.6, fire: 1.6, tv: 1.3 }, ask: ['Sofa time, Daddy?', 'The fire is on. Come and see?', 'Lounge? I’ll keep your seat warm.'] },
  { id: 'bedtime', if: { hours: [1260, 1320] }, room: 'bedroom', ask: ['Is it bedtime? I’m not sleepy. *yawn*', 'My bed is calling, Daddy.'] },
];
