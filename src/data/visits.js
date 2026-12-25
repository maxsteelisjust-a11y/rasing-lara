// Friends who come to the house (docs/REFINE_PLAN.md §4): who knocks, when, in which room, what they get up to there and what they say. Data only: a new visit needs no new code.
// The rules (one knock a day, who is next, how long) are systems/visits.js with the numbers in ECONOMY.visits; scenes/roomVisit.js plays it; ui/visitSign.js is the knock and the little sign.
// The key = who knocks (a visitor id). room = a house room, hours = when they may knock (they leave an hour later, always before bedtime). knock = what they say at the door, later = when Daddy says
// "Not now" (never sulky). versions = the visits, one after the other each time they come:
//   cast:  [{ who, at: [x, y] = their feet, sprite (visitors.js `sprites`), flip, lean = degrees they lean over (standing up straight to talk), up: [x, y] = they sit up on something: the floor in front of it }]
//   state: { painted piece: look } while they are there (data/rooms.js `painted`: the open fridge, Vox on the TV); it goes back as it was. before: { piece: share } = the part of that
//          look right of this share of its width is in front of them (the fridge's open door: a head goes behind it).
//   hello: when Lara runs up. join = what she does next to them then: [{ pose, ms, say }].
//   idle:  what they say now and then ({ who } when it is not the first of the cast). tour = [{ at, line, sprite }] instead: they walk round, stop and say it.
//   thing: the one thing to tap: { img, at, size (share of Lara's height), hover = it floats this high } or { painted: a piece of the room }. Each tap plays the next of `taps`, then from the start again.
//   way:   (bathroom) if Lara needs the potty they move at once: { at, sprite, line, idle: what they say from then on }.
//   bye, note = their goodbye, and the line in the diary.
// A step (hello, taps, bye): { say: who, line, pose: their picture meanwhile } | { lara: pose, go: 'thing' | 'friend' = she runs there first, line, fx } | { thing: { img, to: [x, y], up, hop }, fx }. ms = how long, else by the
// length of the line. Lines follow docs/VOICES.md (12 words at most, one swear a visit); a silent friend's line is { text: the mime, words: said alone with her }; Max only barks.
export const VISITS = {
  gojo: {
    room: 'kitchen', hours: [600, 1200],
    knock: 'Yo. Door’s locked. Not that it would stop me.',
    later: 'Busy? Perfect. For once I get to be the one who says “I was here on time.”',
    versions: [
      {
        id: 'gojo_fridge',
        cast: [{ who: 'gojo', at: [338, 958], sprite: 'idle', lean: -42 }],
        state: { fridge: 'open' }, before: { fridge: 0.66 },
        hello: [{ say: 'gojo', line: 'It was empty when I got here. Mostly.' }, { lara: 'tilt', line: 'Your legs are in our kitchen!' }, { say: 'gojo', line: 'The rest of me is busy, kiddo.' }],
        join: [{ pose: 'sniff', ms: 1800 }, { pose: 'look', ms: 7000 }],
        idle: ['Found the light. It goes off when you close it. Suspicious.', 'Who eats carrots on purpose? Blink twice, kiddo.', 'It’s nice in here. Cool. Like me.'],
        thing: { img: 'items/dish_cake', at: [425, 1050], size: 0.4, taps: [
          [{ lara: 'sniff', go: 'thing' }, { say: 'gojo', line: 'That cake? Mine. I brought it. I’m hiding it from me.' }],
          [{ say: 'gojo', line: 'Don’t look at the bite. The strongest gets hungry.' }, { lara: 'tilt', line: 'It’s a big bite!' }],
          [{ say: 'gojo', line: 'Fine. One bite each. Tell your Daddy it was Infinity.', pose: 'liked' }, { lara: 'eat', go: 'thing', fx: 'food_crumbs' }, { lara: 'celebrate', line: 'Yum!' }],
        ] },
        bye: [{ say: 'gojo', line: 'I put everything back. Even the carrot. You’re welcome, kiddo.', pose: 'wave' }],
        note: 'Gojo spent an hour with his head in the fridge. Nothing is missing. He brought cake.',
      },
      {
        id: 'gojo_pancakes',
        cast: [{ who: 'gojo', at: [385, 1012], sprite: 'idle' }],
        hello: [{ say: 'gojo', line: 'I cooked. It floats. Nobody can touch my pancakes. Nobody.' }, { lara: 'tilt', line: 'Not even you?' }, { say: 'gojo', line: 'I was about to cover that. Stop skipping ahead, you’ll make the rest of the class look bad.', pose: 'surprised' }],
        join: [{ pose: 'look', ms: 7000 }],
        idle: ['They’re not burnt. They’re powerful.', 'I could eat them any time. I’m choosing not to.', 'Smell that? Talent. And a little smoke.'],
        thing: { img: 'items/dish_pancakes', at: [498, 1040], size: 0.42, hover: 60, taps: [
          [{ lara: 'pounce', go: 'thing' }, { thing: { hop: 50 }, fx: 'gojo_infinity' }, { say: 'gojo', line: 'See that last little gap? Halfway across, there’s another half. Then another. I can do this all day. You’re drooling.' }],
          [{ lara: 'paw', line: 'Pleeease?' }, { thing: { up: 24 } }, { say: 'gojo', line: 'Oh, very clever. You can’t reach the pancakes, so you’re working on the guy who can.', pose: 'shy' }],
          [{ thing: { up: 0 } }, { say: 'gojo', line: 'Infinity off. Eat. Ten out of ten, obviously. I cooked.', pose: 'celebrate' }, { lara: 'eat', go: 'thing', fx: 'food_crumbs' }, { thing: { up: 60 } }],
        ] },
        bye: [{ say: 'gojo', line: 'Kitchen’s clean. I looked at it and it got scared.', pose: 'wave' }],
        note: 'Gojo made pancakes that nobody could touch. Then he saw Lara’s eyes.',
      },
    ],
  },

  mahito: {
    room: 'bedroom', hours: [840, 1200],
    knock: 'Knock, knock. That’s what people do at doors. Isn’t it?',
    later: 'Later, then. I’m very good at waiting. Hee hee.',
    versions: [
      {
        id: 'mahito_duck',
        cast: [{ who: 'mahito', at: [285, 1195], sprite: 'sit' }],
        hello: [{ say: 'mahito', line: 'I improved it. You’re welcome. It has feelings.' }, { lara: 'startled', line: 'That was my ball!' }, { say: 'mahito', line: 'Was. Such a sad little word. Listen, it squeaks.', pose: 'liked' }],
        join: [{ pose: 'tilt', ms: 2500 }, { pose: 'look', ms: 6000 }],
        idle: ['It asked me its name. I said “ball”. It cried.', 'Don’t bounce it. It remembers.', 'Your whole basket is so quiet. So much potential.'],
        thing: { img: 'items/toy_duck', at: [440, 1190], size: 0.3, taps: [
          [{ lara: 'paw', go: 'thing' }, { thing: { img: 'items/toy_bunny', hop: 30 }, fx: 'mahito_smoke' }, { say: 'mahito', line: 'You tapped it. Now it’s nervous. Nervous things grow ears.' }],
          [{ thing: { img: 'items/toy_star', hop: 30 }, fx: 'mahito_smoke' }, { say: 'mahito', line: 'Ooh. Pointy. That’s its holiday shape.', pose: 'surprised' }, { lara: 'tilt', line: 'Ball, please?' }],
          [{ thing: { img: 'items/toy_ball', hop: 40 }, fx: 'mahito_smoke' }, { lara: 'pounce', go: 'thing', line: 'My ball!' }, { say: 'mahito', line: 'Round again, just as you asked. …Oh, look! You’re happier to see it now than you were before I took it.' }],
        ] },
        bye: [{ thing: { img: 'items/toy_ball' }, fx: 'mahito_smoke' }, { say: 'mahito', line: 'I put its soul back. Mostly the right way round.', pose: 'wave' }],
        note: 'Mahito turned Lara’s ball into a duck. It is a ball again. Probably.',
      },
      {
        id: 'mahito_bunny',
        cast: [{ who: 'mahito', at: [285, 1195], sprite: 'sit' }],
        hello: [{ say: 'mahito', line: 'I gave your bunny legs. Small ones. On the inside.' }, { lara: 'startled', line: 'It looked at me!' }, { say: 'mahito', line: 'It looks at everyone, little one. It’s new.', pose: 'liked' }],
        join: [{ pose: 'bow', ms: 2500 }, { pose: 'look', ms: 6000 }],
        idle: ['Shh. It’s deciding who it wants to be.', 'I only taught it to run. Where did it learn to run away?', 'It likes you best. I asked. It nodded.'],
        thing: { img: 'items/toy_bunny', at: [430, 1185], size: 0.32, taps: [
          [{ thing: { to: [535, 1130], hop: 60 } }, { say: 'mahito', line: 'There it goes! Freedom. It has no idea what that is.' }, { lara: 'bow', go: 'thing', line: 'Come back!' }],
          [{ thing: { to: [420, 1050], hop: 60 } }, { lara: 'pounce', go: 'thing' }, { say: 'mahito', line: 'Faster, little one! Its soul is mostly legs now.', pose: 'wave' }],
          [{ thing: { to: [430, 1185], hop: 40 } }, { lara: 'happy', go: 'thing', fx: 'belly_hearts' }, { say: 'mahito', line: 'Oh, it picked you. How did you do that? I was holding the strings.' }],
        ] },
        bye: [{ say: 'mahito', line: 'Legs off. It says thank you. It can’t, but still.', pose: 'wave' }],
        note: 'Mahito taught the bunny to run. It ran straight to Lara.',
      },
    ],
  },

  vox: {
    room: 'lounge', hours: [960, 1230],
    knock: 'Open up, darling! Your doorbell needs a theme song. Mine.',
    later: 'Booked solid? Give me the name of your agent. I’m buying the agency.',
    versions: [
      {
        id: 'vox_twice',
        cast: [{ who: 'vox', at: [292, 1020], sprite: 'talk' }],
        state: { tv: 'vox' },
        hello: [{ say: 'vox', line: 'Your sofa is on in five. I’m on now.' }, { lara: 'startled', line: 'There are two of you!' }, { say: 'vox', line: 'Two, darling. The world can barely cope with one.', pose: 'liked' }],
        join: [{ pose: 'look', ms: 8000 }],
        idle: ['He’s taller on screen. We don’t discuss it.', 'Ahem. He’s stealing my light. He IS my light.', 'Don’t clap for him first. I’ll hear about it.'],
        thing: { painted: 'tv', taps: [
          [{ fx: 'vox_glitch' }, { say: 'tv', line: 'Welcome back to me! Tonight: me, live, next to me.' }, { lara: 'tilt' }],
          [{ fx: 'vox_glitch' }, { say: 'vox', line: 'Did he just wink? That’s my wink. Bark at him, darling.', pose: 'annoyed' }, { lara: 'howl', line: 'Woof!' }],
          [{ lara: 'celebrate', line: 'Woof for both!' }, { fx: 'confetti' }, { say: 'vox', line: 'Both? Darling, you can’t vote twice. …Hold that thought. Get me the head of polling.', pose: 'liked' }],
        ] },
        bye: [{ say: 'vox', line: 'And we’re off air. Unplug the smug bastard before he gets his own show.', pose: 'wave' }],
        note: 'Vox was on the TV, and also next to it. They argued.',
      },
      {
        id: 'vox_sofa_talk',
        cast: [{ who: 'vox', at: [330, 1150], sprite: 'idle' }],   // his standing picture has its own armchair
        hello: [{ say: 'vox', line: 'Welcome to Sofa Talk. I brought my own chair. It’s taller.' }, { lara: 'tilt', line: 'Can I have a chair?' }, { say: 'vox', line: 'You’re the guest of honour. Stars get the good rug.' }],
        join: [{ pose: 'idle', ms: 2500 }, { pose: 'happy', ms: 6000 }],
        idle: ['Tonight’s big question: why am I so good at this?', 'My guest is adorable. The host is better. Moving on.', 'Cut to me. We’re on me? Good. Stay there.'],
        thing: { img: 'items/star_full', at: [478, 1180], size: 0.32, taps: [
          [{ thing: { hop: 26 }, fx: 'magic_twinkle' }, { say: 'vox', line: 'That star means applause, darling. Again. With feeling.' }, { lara: 'paw', go: 'thing' }],
          [{ thing: { hop: 26 }, fx: 'confetti' }, { lara: 'celebrate', line: 'Yay, Vox!' }, { say: 'vox', line: 'Thank you! Too kind! Don’t stop, I have all hour.', pose: 'celebrate' }],
          [{ thing: { hop: 40 }, fx: 'confetti' }, { say: 'vox', line: '[annoyed] She’s getting more applause than I am. On my show. …Keep rolling. I own the show.', pose: 'shy' }, { lara: 'happy', fx: 'belly_hearts' }],
        ] },
        bye: [{ say: 'vox', line: 'That’s our show! Same rug, another day. Bring snacks.', pose: 'celebrate' }],
        note: 'Vox held a talk show in the lounge. Lara was the guest of honour.',
      },
    ],
  },

  pierrot: {
    room: 'bedroom', hours: [1020, 1230],
    knock: '*stands outside. Has been there an hour. Did not knock.* 🌹',
    later: '*bows, points at tomorrow, sits down on the step anyway* 🌙',
    versions: [
      {
        id: 'pierrot_flower',
        cast: [{ who: 'pierrot', at: [340, 1215], sprite: 'shy' }],
        hello: [{ say: 'pierrot', line: { text: '*an hour… taps a wrist with no watch… a heart* ⌚ ♥', words: 'I waited one hour. …It was a lovely hour.' } }, { lara: 'tilt', line: 'You could have knocked!' },
          { say: 'pierrot', line: '*mimes a knock so soft nobody could hear it* 🚪 💤', pose: 'wave' }],
        join: [{ pose: 'happy', ms: 7000 }],
        idle: ['*counts the petals, then counts you: still one* 🌹', '*waves at the door, misses it a little* 🚪', '*dusts the lamp with his sleeve, bows to it* 💡'],
        thing: { img: 'items/forage_rose', at: [470, 1210], size: 0.36, hover: 46, taps: [
          [{ lara: 'sniff', go: 'thing', fx: 'sniff_puff' }, { say: 'pierrot', line: { text: '*holds it out with both hands, eyes shut* 🌹', words: 'One flower. I asked them all. This one said yes.' } }],
          [{ thing: { hop: 30 }, fx: 'magic_twinkle' }, { say: 'pierrot', line: '*picks the best petal, gives it to you, keeps nothing* ♥', pose: 'liked' }, { lara: 'happy', line: 'It’s so pretty!' }],
          [{ say: 'pierrot', line: { text: '*waters it with an invisible can, very proud* 💧 🌱', words: 'Keep the smell. I will carry the flower home.' } }, { lara: 'celebrate', fx: 'belly_hearts' }],
        ] },
        bye: [{ say: 'pierrot', line: { text: '*walks out backwards, bowing at every step* 🌙', words: 'Goodnight, little star. I will practise knocking.' }, pose: 'bye' }],
        note: 'Pierrot waited outside for an hour with one flower. He does not knock.',
      },
      {
        id: 'pierrot_bear',
        cast: [{ who: 'pierrot', at: [290, 1200], sprite: 'sit' }],
        hello: [{ say: 'pierrot', line: '*a finger on his lips: the bear is asleep* 🤫 🧸' }, { lara: 'tilt', line: 'It’s a toy!' }, { say: 'pierrot', line: '*gasps without a sound, covers its ears* 😱', pose: 'surprised' }],
        join: [{ pose: 'settle', ms: 8000 }],
        idle: ['*fans the bear with his hat* 🎩', '*takes its pulse, nods gravely* 🧸 ♥', { text: '*rocks an invisible cradle* 🌙', words: 'He had a long day. …He sat.' }],
        thing: { img: 'items/toy_bear', at: [445, 1192], size: 0.34, taps: [
          [{ thing: { hop: 36 } }, { say: 'pierrot', line: '*the bear sat up! He catches it, sweating* 💦', pose: 'surprised' }, { lara: 'startled', line: 'Oops!' }],
          [{ say: 'pierrot', line: '*sings a lullaby with no sound at all* 🎵 🌙' }, { lara: 'yawn' }],
          [{ say: 'pierrot', line: { text: '*tucks you in as well, just in case* 🛏️ ♥', words: 'You too, little star. …Just in case.' } }, { lara: 'settle', fx: 'pet_glow', ms: 3500 }],
        ] },
        bye: [{ say: 'pierrot', line: { text: '*hands you the bear, tiptoes out, waves nine times* 👋', words: 'He sleeps now. …So may you, soon.' }, pose: 'bye' }],
        note: 'Pierrot put the teddy to bed. The teddy had not asked.',
      },
    ],
  },

  pomni: {
    room: 'lounge', hours: [660, 1080],
    knock: 'It’s Pomni. Is this a bad time? You can say yes. I’m trying to get that to catch on.',
    later: 'Okay! That’s fine! Really! I like doors. Bye!',
    versions: [
      {
        id: 'pomni_sit',
        cast: [{ who: 'pomni', at: [318, 1105], sprite: 'sit' }],
        hello: [{ say: 'pomni', line: 'Your house has a door that works. Amazing.' }, { say: 'pomni', line: 'Um… can we just sit? Next to each other? Quietly?' }, { lara: 'happy', line: 'Sit with me!' }],
        join: [{ pose: 'settle', ms: 12000 }],
        idle: ['Nothing’s spinning. Is that normal? Is this what normal is?', 'Your ceiling stays where it is. I keep checking.', 'I counted your exits. Two. Both real. I might cry.'],
        thing: { img: 'items/toy_star', at: [452, 1150], size: 0.32, taps: [
          [{ thing: { hop: 20 } }, { say: 'pomni', line: 'Can I hold the pillow? It’s smiling. It knows something.' }, { lara: 'tilt' }],
          [{ say: 'pomni', line: 'Breathe in, breathe out. The pillow’s better at it.' }, { lara: 'yawn' }, { say: 'pomni', line: 'You yawned. Now I… oh no. Aaah. That’s nice.' }],
          [{ lara: 'settle', go: 'friend', fx: 'belly_hearts', ms: 1600 }, { say: 'pomni', line: 'She’s lying on my foot. I live here now.', pose: 'pet' }],
        ] },
        bye: [{ say: 'pomni', line: 'A whole hour without screaming. If anyone asks what we did, say nothing. I want to watch them try to process that.', pose: 'wave' }],
        note: 'Pomni came to sit down. That was the whole plan. It worked.',
      },
      {
        id: 'pomni_ball',
        cast: [{ who: 'pomni', at: [300, 1065], sprite: 'panic' }],
        hello: [{ say: 'pomni', line: 'It followed me here. The ball. Don’t make eye contact.' }, { lara: 'tilt', line: 'It’s just a ball!' }, { say: 'pomni', line: 'That’s what it wants you to think!' }],
        join: [{ pose: 'bow', ms: 2500 }, { pose: 'look', ms: 6000 }],
        idle: ['It rolled. Did it roll? The floor’s flat. Oh no.', 'Okay. It’s round. Round things are fine. Usually.', 'I drop nine a day. One was bound to come back.'],
        thing: { img: 'items/juggling_ball', at: [440, 1115], size: 0.28, taps: [
          [{ thing: { to: [500, 1175], hop: 12 } }, { say: 'pomni', line: 'It moved! I knew it! I hate being right!' }, { lara: 'bow', go: 'thing' }],
          [{ lara: 'pounce', go: 'thing', line: 'Grrr!' }, { thing: { to: [390, 1180], hop: 26 } }, { say: 'pomni', line: 'You bit it? You’re so brave. I’m so sweaty.', pose: 'surprised' }],
          [{ thing: { to: [440, 1115], hop: 12 } }, { say: 'pomni', line: 'Okay, ball. I’m sorry I screamed. You’re sorry you followed me home. That second part’s important.', pose: 'laugh' }, { lara: 'happy', fx: 'belly_hearts' }],
        ] },
        bye: [{ say: 'pomni', line: 'I’m taking it home. We talked. Well, I talked.', pose: 'wave' }],
        note: 'A juggling ball followed Pomni into the lounge. They made up.',
      },
    ],
  },

  jax: {
    room: 'bathroom', hours: [720, 1200],
    knock: 'Open up, fluffball. It’s the plumber. Obviously it’s me.',
    later: 'Ha! Left on the doormat. Respect. Later, fluffball.',
    versions: [
      {
        id: 'jax_lid',
        cast: [{ who: 'jax', at: [629, 704], sprite: 'sit', up: [590, 862] }],
        hello: [{ say: 'jax', line: 'Occupied. Obviously. Go in the garden, fluffball.' }, { lara: 'howl', line: 'That’s MY seat!' }, { say: 'jax', line: 'Don’t see your name on it. See mine? I just wrote it.' }],
        join: [{ pose: 'look', ms: 7000 }],
        idle: ['Best chair in the house. Don’t tell the sofa.', 'I’m thinking. This is where people do it. Apparently.', 'You’re staring. Take a number, like everybody else.'],
        thing: { img: 'items/rubber_chicken', at: [470, 930], size: 0.46, taps: [
          [{ lara: 'sniff', go: 'thing' }, { say: 'jax', line: 'That’s Gerald. He’s next in line.' }],
          [{ thing: { hop: 34 }, fx: 'surprise_bubble' }, { lara: 'startled', line: 'It honked!' }, { say: 'jax', line: 'You squeezed him? He was about to tell me something.', pose: 'surprised' }],
          [{ say: 'jax', line: 'He says you can cut in front of him. He’s lying. I taught him that.' }, { lara: 'happy', go: 'thing' }],
        ] },
        way: { at: [205, 1005], sprite: 'sulk', line: 'Fine! Damn. I’m up, I’m up. It was just getting warm.', idle: ['You took my seat. Fine. It was yours. Technically.', 'I’m not looking. Nobody’s looking. Gerald, turn around.'] },
        bye: [{ say: 'jax', line: 'Lid’s warm. I’m charging by the hour. You owe me for the last one.', pose: 'bye' }],
        note: 'Jax sat on the toilet lid for an hour. He called it thinking.',
      },
      {
        id: 'jax_shampoo',
        cast: [{ who: 'jax', at: [215, 1000], sprite: 'prank' }],
        hello: [{ say: 'jax', line: 'I touched nothing. Especially not the shampoo. Don’t check it.' }, { lara: 'tilt', line: 'What did you do?!' }, { say: 'jax', line: 'Me? I’m hurt. Go on. Check it.' }],
        join: [{ pose: 'look', ms: 7000 }],
        idle: ['Why’s everything purple in here? Feels like a family reunion.', 'Go on. Wash. What’s the worst that could happen?', 'I’ve never been this innocent. It’s boring as hell.'],
        thing: { img: 'items/shampoo_rose', at: [345, 1010], size: 0.42, taps: [
          [{ lara: 'sniff', go: 'thing' }, { thing: { hop: 20 }, fx: 'bath_foam' }, { say: 'jax', line: 'Ha! It foams! …It’s supposed to do that. Never mind.', pose: 'laugh' }],
          [{ say: 'jax', line: 'I swapped it. With the same shampoo. Think about it.' }, { lara: 'tilt', line: 'Huh?' }],
          [{ thing: { hop: 20 }, fx: 'bath_foam' }, { lara: 'shake', go: 'thing', fx: 'rinse_shake' }, { say: 'jax', line: 'Look at you. Still checking. Heh.', pose: 'shy' }],
        ] },
        way: { at: [205, 1005], sprite: 'sulk', line: 'Nope. Nope. Turning round. I was never here.', idle: ['All done? Good. I was humming. Loudly.', 'I heard nothing. You’re welcome, fluffball.'] },
        bye: [{ say: 'jax', line: 'You know what’s in the other bottle? …Later, fluffball.', pose: 'bye' }],
        note: 'Jax swapped the shampoo with the same shampoo. He is very proud.',
      },
    ],
  },

  smg4: {
    room: 'lounge', hours: [600, 1080],
    knock: 'Hey, it’s the film crew! It’s me. I’m the crew.',
    later: 'Rain check? Cool. I’ll film the door. It’s got range.',
    versions: [
      {
        id: 'smg4_tour',
        cast: [{ who: 'smg4', at: [318, 1120], sprite: 'film' }],
        hello: [{ say: 'smg4', line: 'Welcome to Lara’s Crib! Wipe your lens at the door.' }, { lara: 'happy', line: 'Am I the host?' }, { say: 'smg4', line: 'You’re the star. I talk, you hit your marks. We’ve been over this. You ate a mark.' }],
        join: [{ pose: 'celebrate', ms: 1500 }, { pose: 'happy', ms: 5000 }],
        tour: [
          { at: [318, 1120], sprite: 'filmLow', line: 'And this is a rug. Riveting stuff. Moving on.' },
          { at: [300, 1024], sprite: 'film', line: 'A fireplace. Warm. On brand. Who pays the gas bill?' },
          { at: [392, 1044], sprite: 'film', line: 'The sofa. Purple. Smells like dog. Five stars.' },
          { at: [318, 1120], sprite: 'film', line: 'And there’s the owner. Two hours lighting that sofa and the best shot’s her tail blocking it.' },
        ],
        thing: { img: 'items/popcorn_bowl', at: [462, 1170], size: 0.36, taps: [
          [{ lara: 'sniff', go: 'thing' }, { say: 'smg4', line: 'Don’t touch the popcorn. It’s a prop. It’s older than you.' }],
          [{ lara: 'eat', go: 'thing', fx: 'food_crumbs' }, { say: 'smg4', line: 'She’s eating the prop. Keep rolling. This is cinema.', pose: 'surprised' }],
          [{ fx: 'smg4_flash' }, { say: 'smg4', line: 'Fine, it’s fresh. I lied. Drama needs stakes, legend.', pose: 'laugh' }, { lara: 'celebrate' }],
        ] },
        bye: [{ say: 'smg4', line: 'That’s the tour. Who gave the rug two minutes? Shit. I did.', pose: 'bye' }],
        note: 'SMG4 filmed a tour of the lounge. The rug got a full two minutes.',
      },
      {
        id: 'smg4_dragon',
        cast: [{ who: 'smg4', at: [300, 1080], sprite: 'film' }],
        hello: [{ say: 'smg4', line: 'Special effects day! That tennis ball is a dragon.' }, { lara: 'tilt', line: 'It’s a ball!' }, { say: 'smg4', line: 'In post, legend! In post it’s a dragon. Be terrified.', pose: 'talk' }],
        join: [{ pose: 'bow', ms: 2500 }, { pose: 'look', ms: 5000 }],
        idle: ['The dragon’s budget was four coins. Can you tell?', 'I’ll add the fire later. And the wings. And the dragon.', 'Mario auditioned for the dragon. Sent me a three-hour video of an egg. Didn’t hatch.'],
        thing: { img: 'items/tennis', at: [446, 1120], size: 0.24, taps: [
          [{ lara: 'pounce', go: 'thing', line: 'Got it!' }, { say: 'smg4', line: 'No, no, you’re scared of it! Scared, Lara!', pose: 'surprised' }],
          [{ thing: { to: [500, 1180], hop: 40 } }, { lara: 'startled', line: 'Eek!' }, { say: 'smg4', line: 'Yes! Terror! Real terror! You’re a natural, legend.', pose: 'celebrate' }],
          [{ lara: 'pounce', go: 'thing', line: 'Grrr!' }, { thing: { to: [446, 1120], hop: 40 }, fx: 'smg4_flash' }, { say: 'smg4', line: 'There goes the dragon. And the sequel. And the theme park. …Run that back, that was brilliant.', pose: 'laugh' }],
        ] },
        bye: [{ say: 'smg4', line: 'Cut! Get the ball’s agent on the phone. We’re doing a prequel.', pose: 'bye' }],
        note: 'SMG4 filmed Lara and a dragon. The dragon was a tennis ball.',
      },
    ],
  },

  grinch: {
    room: 'kitchen', hours: [960, 1230], title: 'The Grinch and Max are at the door',
    knock: 'Max wanted to come. I’m only here to reach the handle.',
    later: 'No? Splendid. My favourite word. Come on, Max.',
    versions: [
      {
        id: 'grinch_tea',
        cast: [{ who: 'grinch', at: [372, 1012], sprite: 'talk' }, { who: 'max', at: [282, 1062], sprite: 'idle' }],
        hello: [{ say: 'grinch', line: 'It’s warm. It’s tidy. I hate it here. Tea?' }, { say: 'max', line: 'Woof! [wag]', pose: 'laugh' }, { lara: 'happy', line: 'You brought tea!' }],
        join: [{ pose: 'happy', ms: 7000 }],
        idle: ['Smells like happiness. You should get that looked at.', 'Nobody’s shouting. How does anyone relax in here?', { who: 'max', line: '*sniff sniff* …Woof!' }, 'Max, stop wagging. We’re suffering. Look like it.'],
        thing: { img: 'items/jug', at: [478, 1062], size: 0.44, taps: [
          [{ lara: 'sniff', go: 'thing' }, { say: 'grinch', line: 'It’s nettle. Bitter. It reminds me of me.' }],
          [{ lara: 'lap', go: 'thing' }, { say: 'grinch', line: 'You finished it? Nobody finishes it. …There’s more. Sit.', pose: 'liked' }],
          [{ say: 'max', line: 'Woof woof! [wag]', pose: 'laugh' }, { say: 'grinch', line: 'I’m not smiling, pup. It’s the steam.', pose: 'laugh' }, { lara: 'celebrate' }],
        ] },
        bye: [{ say: 'grinch', line: 'Well. That was unbearable. We’ll come again.' }, { say: 'max', line: 'Woof!', pose: 'laugh' }],
        note: 'The Grinch complained about the cosy kitchen for an hour. He had brought tea.',
      },
      {
        id: 'grinch_bell',
        cast: [{ who: 'grinch', at: [372, 1040], sprite: 'sulk' }, { who: 'max', at: [282, 1085], sprite: 'idle' }],
        hello: [{ say: 'grinch', line: 'I found this bell. It’s under arrest. Nobody rings it.' }, { lara: 'tilt', line: 'Can I ring it?' }, { say: 'grinch', line: 'No.', pose: 'annoyed' }, { say: 'max', line: '[head tilt]', pose: 'surprised' }],
        join: [{ pose: 'look', ms: 7000 }],
        idle: ['It’s looking at me. Smugly. Bells do that.', 'Your window’s cheerful. I’ve written it a letter.', { who: 'max', line: '*sniff sniff* Woof.' }, 'Max, guard the bell. Max. Don’t lick the bell.'],
        thing: { img: 'items/service_bell', at: [478, 1090], size: 0.34, taps: [
          [{ thing: { hop: 14 }, fx: 'magic_twinkle' }, { lara: 'paw', go: 'thing', line: 'Ding!' }, { say: 'grinch', line: 'Who the hell rang that? You? …With the little paw?', pose: 'annoyed' }],
          [{ thing: { hop: 14 }, fx: 'magic_twinkle' }, { say: 'max', line: 'Woof! [wag] [wag]', pose: 'laugh' }, { say: 'grinch', line: 'Max! You too? Betrayal. In a warm kitchen. Wonderful.' }],
          [{ say: 'grinch', line: 'Give it here. One ring. To check it’s broken.' }, { thing: { hop: 14 }, fx: 'magic_twinkle' }, { say: 'grinch', line: '…Again.', pose: 'laugh' }, { lara: 'celebrate', fx: 'belly_hearts' }],
        ] },
        bye: [{ say: 'grinch', line: 'The bell stays with me. For everyone’s safety. Come, Max.' }, { say: 'max', line: 'Woof!', pose: 'laugh' }],
        note: 'The Grinch arrested a bell. He was seen ringing it.',
      },
    ],
  },
};

// Where they come in and go out: the door or archway they use in each room (feet).
export const WAYS_IN = { bedroom: [125, 905], lounge: [45, 1040], kitchen: [45, 1150], bathroom: [150, 855] };

export const VISIT_TEXT = {
  door: (name) => `${name} is at the door`,
  yes: '🚪 Let them in', no: 'Not now',
  heard: ['Someone’s at the door!', 'Knock knock! Who is it?', 'Daddy! The door!'],
  came: 'They’re here!',
  sign: (name, room) => `${name} · ${room}`,
  gone: (name) => `${name} went home 👋`,
  left: (name) => `${name} saw themselves out 👋`,
  page: (room) => `At your house right now: ${room} 🏡`,
};
