// Circus Acts as data (DESIGN §7.2): the two games behind the Acts button. Pomni's juggling (tap each ball as it reaches Lara's nose) and Jax's hat
// shuffle (follow the biscuit, spot his cheating). Rules: systems/acts.js, numbers: ECONOMY.acts, screen: ui/acts.js, played by the minigame engine.
// Each act: who = the friend it belongs to (it opens once they qualify by the guest rule, systems/guests.js), levels = names of its three levels (the
// next opens with 3 stars on the one before), game = a minigame (fields: data/minigames.js) with the friend on the stage:
//   stage.picture = a room picture behind it, crop = the top of the square cut out of it (share of its height); stage.guest = { at, h, rest, bubble: [x, y]
//   of the speech bubble's middle }; walkOff = Skip leaves the show (nothing paid, nothing used up). grow = change per level.
// juggle steps: count balls, gap = ms between two arrivals, quicken = each gap × this, fall = ms in the air, odd = funny things thrown among the balls.
// hats steps: count = biscuits hidden, swaps = moves each time, ms = how long one swap takes, tricks = cheats each time, cheats = which ones he may use:
//   fake (starts a swap, goes back) · point (swears it is a hat it is not) · duck (sends a duck across while the hats go on, slowly) · sneak (the biscuit
//   hops into the next hat, in plain sight). He never hides anything: minigames/actPlans.js + tools/test_acts.mjs.
// lines = what they say, one pool per moment (docs/VOICES.md, 12 words at most); start and end1 / end2 / end3 (by stars) every act needs, the rest belong to its mechanic.
export const CIRCUS = { picture: 'rooms/circus_stage_night', crop: 0.11 };

export const ACTS = {
  juggle: {
    who: 'pomni', name: 'Pomni’s juggling', icon: '🤹', hint: 'Tap when a ball reaches Lara’s nose.',
    levels: ['Warm-up', 'Showtime', 'Full panic'],
    game: {
      title: 'Boop the ball!', walkOff: true,
      stage: { ...CIRCUS, lara: { pose: 'look', at: [0.7, 0.97], h: 0.42, flip: true }, guest: { at: [0.21, 0.95], h: 0.52, rest: 'play', bubble: [0.3, 0.13] } },
      steps: [
        { mechanic: 'juggle', title: 'Round 1', tip: 'Tap when a ball reaches her nose', onLara: true, count: 5, gap: 1500, quicken: 0.98, fall: 1500, grow: { gap: -110, fall: -90 } },
        { mechanic: 'juggle', title: 'Round 2', tip: 'A little faster. Pomni is fine. Probably.', onLara: true, count: 7, gap: 1300, quicken: 0.97, fall: 1400, odd: ['items/toy_duck'], grow: { gap: -110, fall: -90 } },
        { mechanic: 'juggle', title: 'Grand finale', tip: 'Keep booping! Do not tell Pomni it is the finale', onLara: true, count: 9, gap: 1150, quicken: 0.97, fall: 1300, odd: ['items/toy_duck', 'items/toy_honking_goose'], grow: { gap: -90, fall: -90 } },
      ],
    },
    lines: {
      start: ['Okay. Balls. Round ones. We’ve got this. Do we?', 'I throw, you boop. Simple. Why is it never simple?', 'You’re here. Good. Then I can do this. Probably.'],
      good: ['You booped it! With your FACE!', 'Good nose! Best nose! Keep the nose there!', 'How are you so calm? Teach me. Later. BALL!', 'That’s one! I’m not crying! You’re crying!'],
      miss: ['It’s fine! The floor’s part of the act now!', 'My fault! I blinked. I’m never blinking again.', 'Nobody saw. Keep smiling. Why am I still smiling?', 'You’re okay! I’m okay! Is anyone okay?!'],
      fast: ['Why are they faster?! I’m not doing that!', '*HONK*! *HONK*! Sorry, Lara! That’s my mouth! BALL!', 'Is the music speeding up? THERE’S NO MUSIC!'],
      odd: ['That’s not a ball. WHO GAVE ME THAT?!', 'It looked at me! Boop it! BOOP IT!'],
      end1: ['Gravity hates me personally. You were perfect, though.', 'The floor caught most of them. Such a supportive floor.'],
      end2: ['We dropped some and survived. That’s a standing ovation.', 'That was good! I only left my body twice.'],
      end3: ['We did it! They clapped! Are they real? Who cares!', 'Every ball! I’m only shaking because I’m happy. I think.'],
    },
  },
  hats: {
    who: 'jax', name: 'Jax’s hat shuffle', icon: '🎩', hint: 'Follow the biscuit. He cheats.',
    levels: ['Fair-ish', 'His rules', 'Full Jax'],
    game: {
      title: 'Which hat?', walkOff: true,
      stage: { ...CIRCUS, lara: { pose: 'look', at: [0.17, 0.66], h: 0.33 }, guest: { at: [0.5, 0.68], h: 0.6, rest: 'idle', bubble: [0.77, 0.14] } },
      steps: [
        { mechanic: 'hats', title: 'Fair and square', tip: 'Watch the hat with the biscuit, then tap it', onLara: true, count: 2, swaps: 3, ms: 640, tricks: 0, cheats: [], grow: { swaps: 1, ms: -60 } },
        { mechanic: 'hats', title: 'His rules', tip: 'When Jax points at a hat, he is lying', onLara: true, count: 2, swaps: 4, ms: 600, tricks: 1, cheats: ['fake', 'point'], grow: { swaps: 1, ms: -60, tricks: 0.5 } },
        { mechanic: 'hats', title: 'Full Jax', tip: 'Biscuits can jump. Ducks can fly. Eyes on the hat', onLara: true, count: 2, swaps: 4, ms: 580, tricks: 1, cheats: ['sneak', 'duck', 'point'], grow: { swaps: 1, ms: -60, tricks: 0.5 } },
      ],
    },
    lines: {
      start: ['Three hats, one biscuit. Eyes open, fluffball.', 'No tricks tonight. Scout’s honour. I was never a scout.', 'You again? Good. Pomni just screams at the hats.'],
      go: ['Round and round. Dizzy yet? Good.', 'Follow the hat. Or my gorgeous face. Your call.', 'Watch closely. Or don’t. I win either way.'],
      fake: ['Psych.', 'Ooh, almost swapped. Almost.'],
      sneak: ['What? Biscuits jump. It’s science.', 'You saw nothing. Blink twice if you saw nothing.'],
      duck: ['Look, a duck! Look at the damn duck!', 'Wow. A flying duck. Ignore the hats.'],
      point: ['It’s that one. Trust me. Everybody trusts me.', 'That hat. Would this face lie to you?'],
      pick: ['Go on. Use the nose.', 'Tick tock, fluffball. No pressure. Some pressure.'],
      right: ['Lucky sniff. Do it again, I dare you.', 'Your nose is cheating. I respect that.', 'Huh. Clever fluffball. Don’t let it go to your ears.'],
      wrong: ['Wrong hat. Take the biscuit anyway. I licked it.', 'Nope! God, I love this job. Here. Biscuit.', 'So wrong. Take the damn biscuit. It’s only been on the floor twice.'],
      end1: ['Robbed by a rabbit. Don’t worry, it’s a big club.', 'You lost. Don’t look at me. Look under the hats. Oh, wait.'],
      end2: ['Not bad, fluffball. Next time it’s four hats and no biscuit.', 'You keep coming back for this. Some people never learn. I love those people.'],
      end3: ['Every hat? Disgusting. Same time tomorrow?', 'You beat me. Check your pockets. Oh, right, you don’t have any. I checked.'],
    },
  },
};

// Words of the Acts sheet (ui/acts.js) and the results card.
export const ACT_TEXT = {
  title: '🤹 Circus acts',
  hint: 'Short shows with a friend on the circus stage. 3 stars open the next level.',
  unmet: 'Someone at the Tent Gate does this one',
  hearts: (n, name, now) => `${n} ♥ with ${name} (now ${now})`,
  stars: (n, now) => `${n} bakery stars (now ${now})`,
  town: (name, back) => `${name} is out. Back at the circus at ${back}`,
  left: (n, of, energy) => `${n} of ${of} paid shows left today · ⚡ ${energy} each`,
  sold: 'No paid shows left today. Play on for fun, free',
  tired: 'Too tired for a paid show. Play for fun, free',
  sleeping: 'Shh… Lara is sleeping 💤 The show can wait',
  locked: (name) => `Get 3 stars on ${name} first ⭐`,
  fun: 'Just for fun 🎈',
  opened: (name) => `New level: ${name}! 🎉`,
};
