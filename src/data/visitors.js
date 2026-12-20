// Visitors (DESIGN §7): famous friends who come to a zone at set hours. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they come), hours [from, to] in game minutes, spot [x, y] where they stand, size = height next to
//   Lara, portrait (dialogue panel), bubble = their speech bubble tint (docs/VOICES.md), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label }: throws an orb Lara fetches), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (one is picked at random; follow docs/VOICES.md: about 12 words a bubble), hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), locked = data only (their place doesn't exist yet), quests = their chain in order: id, title, ask (lines), need (one of
//   { skill, level } | { give: foodId } | { dig: count } dug while the quest runs), hint (what to do, shown in the
//   Journal), done (lines), reward ({ points, coins, toy }: a toy already owned turns into coins).
export const FRIENDSHIP = { perHeart: 10, max: 10, talk: 2, play: 3, gift: { liked: 5, ok: 2, disliked: 0 }, ownedToyCoins: 30 };

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', hours: [9 * 60, 19 * 60], spot: [140, 444], size: 1.9,
    portrait: 'visitors/friend58_gojo', bubble: '#e6f2ff',
    sprites: { idle: 'visitors/gojo', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
    play: { kind: 'orb', label: 'Orb fetch' },
    likes: ['treats', 'honey', 'biscuit'], dislikes: ['carrot', 'chicken'],
    lines: {
      greet: ['Yo, Lara! Did you miss the strongest friend in the park?', 'There she is. My favourite kiddo.', 'Relax, I\'m here. Nothing bad happens when I\'m here.', 'Hey hey! Ready for some fun, Lara?'],
      chat: ['Nothing gets past me. Not even snacks. Especially snacks.', 'Sweets are the best fuel, kiddo. Trust me.', 'Your Daddy spoils you. As he should.', 'I could teach you a trick or two. Just saying.', 'I nap under those cherry trees. Don\'t tell anyone.', 'Being the strongest is lonely. Good thing you\'re here.'],
      hungry: ['Is that a hungry tummy I hear? Go get a snack, kiddo.'],
      sleepy: ['You look sleepy, Lara. Even I nap sometimes.'],
      again: ['We already chatted today, kiddo. Come back tomorrow!', 'More? I like it. Tomorrow, okay?'],
      liked: ['Ooh, for me? You get me, Lara.', 'Sweets! Now THIS is a gift.'],
      ok: ['Huh, thanks! I\'ll keep it.', 'For me? That\'s sweet. Not candy sweet, but sweet.'],
      disliked: ['Vegetables? You\'re lucky you\'re cute.', 'I\'ll… hold on to that. For science.'],
      giftAgain: ['One gift a day is plenty. Okay, maybe I\'m spoiled.'],
      playStart: ['Watch this. Orb! …Okay, now you can catch it.', 'Infinity-speed throw! Go, Lara!'],
      playDone: ['Fast! Almost as fast as me. Almost.', 'Good girl! My fetch champion.'],
      playAgain: ['My arm needs a rest. Even the strongest naps. Tomorrow!'],
      bye: ['See ya, kiddo!', 'Later! Stay cute.', 'Bye bye! No trouble without me.'],
      away: ['Gojo comes to the park in the daytime.'],
    },
    hearts: {
      2: { lines: ['You know what, kiddo? You\'re fun.', 'Here, a friend of mine. Cheeky. Reminds me of me.'], reward: { card: 'cheeky_fox' } },
      4: { lines: ['Okay, it\'s official. We\'re friends.', 'I made you something. It\'s me! On a card.', 'Obviously the best card ever.'], reward: { card: 'gojo' } },
      6: { lines: ['I don\'t say this often… you\'re special, Lara.', 'A stag made of starlight. It suits you.'], reward: { card: 'starlight_stag' } },
    },
    quests: [
      { id: 'gojo_jump', title: 'Show me a jump',
        ask: ['So, can you jump, kiddo? Real hurdle jumps?', 'Train Jump on the mat. Show me level 1!'],
        need: { skill: 'jump', level: 1 }, hint: 'Train Jump on the park mat to level 1, then talk to Gojo.',
        done: ['Look at that form! Not bad at all.', 'A little reward. Spend it on treats. Obviously.'],
        reward: { points: 10, coins: 20 } },
      { id: 'gojo_sweets', title: 'Something sweet',
        ask: ['I\'m starving. By starving I mean I want sweets.', 'Bring me a Treat jar? The fridge Market has them.'],
        need: { give: 'treats' }, hint: 'Bring Gojo a Treat jar (buy one at the fridge Market).',
        done: ['A whole jar! You\'re the best, Lara.', '*munch* Okay, I owe you one. Here!'],
        reward: { points: 10, coins: 30 } },
      { id: 'gojo_friend', title: 'Treasure hunters',
        ask: ['Secret: this park is full of buried treasure.', 'Dig up two sparkly spots. Show me what you find!'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to Gojo.',
        done: ['Two treasures! You\'re a natural, kiddo.', 'And this is a Gojo plush. You\'re welcome.'],
        reward: { points: 10, toy: 'plush_gojo' } },
    ],
  },

  // Met through data/meetings.js (DESIGN §7.1). No quest chains yet; lines follow docs/CHARACTERS.md + docs/VOICES.md.
  mahito: {
    name: 'Mahito', zone: 'park', hours: [14 * 60, 21 * 60], spot: [648, 392], size: 1.9,
    portrait: 'visitors/friend58_mahito', bubble: '#e9f5e6',
    sprites: { idle: 'visitors/mahito_smirk', wave: 'visitors/mahito_laugh', celebrate: 'visitors/mahito_laugh', gift: 'visitors/mahito_offer_gift', plush: 'visitors/mahito_hold_plush' },
    likes: ['berries', 'pumpkin', 'bone'], dislikes: ['rice', 'water'],
    lines: {
      greet: ['Hee hee. Hello again, little one.', 'Ooh, it\'s you! Did you miss my tricks?', 'Little one! I moved a pebble. You\'ll never find it.'],
      chat: ['Hee hee. I only moved your cushion a tiny bit. Maybe.', 'Ooh, what\'s that? Can I poke it?', 'Why does your tail wag? Does it have a plan?', 'Shapes are funny. Yours is the fluffiest.', 'Don\'t look at me like that. It was funny!'],
      again: ['Again? Hee hee. Come back tomorrow, little one.'],
      liked: ['Ooh! A squishy new shape. I love it!', 'For me? Hee hee… I don\'t know what to say.'],
      ok: ['Hm! Interesting. I\'ll turn it into something.', 'A present? How curious. Thank you, little one.'],
      disliked: ['Boring shape. But you gave it, so… hee hee.', 'This one doesn\'t even wobble. Hmph.'],
      giftAgain: ['One gift a day. Even I know that rule.'],
      bye: ['Bye bye, little one! Hee hee.', 'Go on. I\'ll hide something for next time.'],
      away: ['Mahito likes the park in the afternoon and evening.'],
    },
    hearts: {
      2: { lines: ['I hid your ball. You found it so fast!', 'Here. A clever owl friend, just for you.'], reward: { card: 'wise_owl' } },
      4: { lines: ['Little one… what\'s a heart for, anyway?', 'Maybe for this. A card of me. Hee hee.'], reward: { card: 'mahito' } },
    },
    quests: [],
  },
  vox: {
    name: 'Vox', zone: 'park', hours: [10 * 60, 17 * 60], spot: [500, 580], size: 2.0,
    portrait: 'visitors/friend58_vox', bubble: '#fff1dc',
    sprites: { idle: 'visitors/vox_smug', wave: 'visitors/vox_smug', celebrate: 'visitors/vox_shop', glitch: 'visitors/vox_glitch', annoyed: 'visitors/vox_angry' },
    likes: ['honey', 'pupmilk', 'treats'], dislikes: ['flour', 'egg'],
    lines: {
      greet: ['Darling! My favourite guest star has arrived.', 'Lara Live starts in five! Smile for the camera, darling.', 'You, my dear, have star quality. Obviously.'],
      chat: ['Ugh, the signal\'s fuzzy. Ahem. As I was saying…', 'Premium content, darling. Only the best for my star.', 'The audience adores you. Well, I adore you. Same thing.', 'Exclusive tip: always find your light, darling.', 'That radio fella? Never heard of him.'],
      again: ['No more airtime today, darling. Tomorrow, same channel!'],
      liked: ['Premium! You understand quality, darling.', 'Exquisite taste. You\'re a natural star.'],
      ok: ['Hm. Acceptable. Thank you, my dear.', 'A gift for me? Naturally. Thank you, darling.'],
      disliked: ['Flour? Darling, I\'m a star, not a baker.', 'Ahem. Bzzt. Let\'s… cut that from the broadcast.'],
      giftAgain: ['One gift per episode, darling. I\'m not greedy. Mostly.'],
      bye: ['And that\'s a wrap, darling!', 'Stay tuned, my dear. Same time tomorrow!'],
      away: ['Vox does his show in the park in the daytime.'],
    },
    hearts: {
      2: { lines: ['Darling, you\'re invited to a taping!', 'Every star needs a sidekick. Here, a fox!'], reward: { card: 'cheeky_fox' } },
      4: { lines: ['Lara Live, episode one! And the star is… you.', 'A collector\'s card. Of me. You\'re welcome, darling.'], reward: { card: 'vox' } },
    },
    quests: [],
  },
  pierrot: {
    name: 'Pierrot', zone: 'park', hours: [17 * 60, 22 * 60], spot: [500, 350], size: 1.9,
    portrait: 'visitors/friend58_pierrot', bubble: '#ffe8ee',
    sprites: { idle: 'visitors/pierrot', wave: 'visitors/pierrot_bow', celebrate: 'visitors/pierrot_juggle', gift: 'visitors/pierrot_offer_gift', bye: 'visitors/pierrot_farewell' },
    likes: ['berries', 'biscuit', 'honey'], dislikes: ['chicken', 'carrot'],
    lines: {
      greet: ['*tips his hat* …Hello, little star.', '*a deep bow* 🌸 ♥', '*waves both hands, grinning* ✨'],
      chat: ['*juggles three balls, then four* 🎈🎈🎈… ✨', 'Oh, hello, little star. Shall I tell you a story?', '*mimes a tiny dog chasing its tail* 🐶 ♥', '*offers a pretend flower* 🌸 …For you.', '*points at the moon, then at you* 🌙 ✨'],
      again: ['*bows* …Tomorrow, little star. 🌙'],
      liked: ['*claps silently, eyes shining* ♥ ♥', 'A gift for me? …Thank you, little star.'],
      ok: ['*bows politely* 🌸', '*tucks it in his sleeve, ta-da!* ✨'],
      disliked: ['*a small polite frown, then a bow* …Mm.', '*pretends it is very heavy, smiling* 💦'],
      giftAgain: ['*shakes his head gently, then bows* 🌙'],
      bye: ['*a sweeping farewell bow* 🌙 ✨', 'Goodnight, little star.'],
      away: ['Pierrot comes to the park in the evening.'],
    },
    hearts: {
      2: { lines: ['*leaves a flower by your paws and bows* 🌸', '*hands you a card with a flourish* ✨'], reward: { card: 'starlight_stag' } },
      4: { lines: ['*a little juggling show, just for you* 🎈 ✨', '*presents his own card* …Ta-da, little star.'], reward: { card: 'pierrot' } },
    },
    quests: [],
  },
  // Locked until the Moonlit Circus exists (DESIGN §7.1, §7.2): data only, never in a zone yet.
  pomni: {
    name: 'Pomni', zone: 'circus', locked: true, hours: [17 * 60, 22 * 60], spot: [300, 500], size: 1.7,
    portrait: 'visitors/friend58_duo', bubble: '#ffeef0', sprites: { idle: 'visitors/duo' }, likes: ['treats', 'pupmilk'], dislikes: ['bone'],
    lines: { greet: ['Um… hi, Lara. You\'re not going to judge me, right?'], chat: ['Could we just sit here for a minute?'], bye: ['Bye, Lara! Um, thanks for staying.'] },
    hearts: {}, quests: [],
  },
  jax: {
    name: 'Jax', zone: 'circus', locked: true, hours: [17 * 60, 22 * 60], spot: [420, 500], size: 2.0,
    portrait: 'visitors/friend58_duo', bubble: '#efe6fb', sprites: { idle: 'visitors/duo' }, likes: ['bone', 'treats'], dislikes: ['milk'],
    lines: { greet: ['What\'s up, fluffball? Fetch something weird.'], chat: ['Heh. Nice room. I\'m not touching anything. Probably.'], bye: ['Later, fluffball. Don\'t miss me. Or do.'] },
    hearts: {}, quests: [],
  },
};
