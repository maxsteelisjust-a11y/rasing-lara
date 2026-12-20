// Visitors (DESIGN §7): famous friends who come to a zone at set hours. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they come), hours [from, to] in game minutes, spot [x, y] where they stand, size = height next to
//   Lara, portrait (Friends page fallback), head = dialogue head pictures (head + '_neutral' / '_happy' / '_annoyed'), bubble = their speech bubble tint (docs/VOICES.md), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label }: throws an orb Lara fetches), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (one is picked at random; follow docs/VOICES.md: about 12 words a bubble), hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), locked = data only (their place doesn't exist yet), quests = their chain in order: id, title, ask (lines), need (one of
//   { skill, level } | { give: foodId } | { dig: count } dug while the quest runs), hint (what to do, shown in the
//   Journal), done (lines), reward ({ points, coins, toy }: a toy already owned turns into coins).
// MOODS: which dialogue head (head_<id>_<mood>, ui/dialogue.js) each kind of line shows. A single line can pick its own
// mood with a tag at its start: '[annoyed] Ugh, the signal…' (neutral when a mood has no picture).
export const MOODS = { greet: 'happy', chat: 'neutral', again: 'neutral', hungry: 'neutral', sleepy: 'neutral', liked: 'happy', ok: 'neutral',
  disliked: 'annoyed', giftAgain: 'neutral', playStart: 'happy', playDone: 'happy', playAgain: 'neutral', bye: 'happy', away: 'neutral',
  ask: 'neutral', hint: 'neutral', done: 'happy', heart: 'happy' };

export const FRIENDSHIP = { perHeart: 10, max: 10, talk: 2, play: 3, gift: { liked: 5, ok: 2, disliked: 0 }, ownedToyCoins: 30 };

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', hours: [9 * 60, 19 * 60], spot: [140, 444], size: 1.9,
    portrait: 'visitors/friend58_gojo', head: 'visitors/head_gojo', bubble: '#e6f2ff',
    sprites: { idle: 'visitors/gojo', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
    play: { kind: 'orb', label: 'Orb fetch' },
    likes: ['treats', 'honey', 'biscuit'], dislikes: ['carrot', 'chicken'],
    lines: {
      greet: ['Yo, Lara! Miss the strongest? Obviously you did.', 'There\'s my favourite weakling. Adorably weak. Come here.', 'Relax, I\'m here. Nothing scary happens near me.', 'Hey hey! Ready to lose at fetch again?'],
      chat: ['Nothing gets past me. Not even snacks. Especially snacks.', 'Your Daddy\'s cooking? Mid. Tell him. Don\'t tell him.', 'I could teach you a trick or two. You\'d still be weak.', 'I nap under those cherry trees. Touch my spot, regret it.', 'Being the strongest is lonely. Also hilarious. Mostly hilarious.', 'Honestly? I\'m the best thing that ever happened to this park.', 'Hell yeah, I\'m the strongest. Say it with me, kiddo.'],
      hungry: ['Your tummy\'s louder than my ego. Go eat, kiddo.'],
      sleepy: ['You look sleepy, Lara. Even the strongest naps. Constantly.'],
      again: ['We chatted already, kiddo. Come back tomorrow. I\'m busy being great.', 'More? Greedy. I like it. Tomorrow, okay?'],
      liked: ['Sweets! Finally, someone with taste. You, obviously.', 'Ooh, for me? You\'re my favourite. Don\'t tell anyone.', 'Hell yes, sweets! You\'re a damn legend, Lara.'],
      ok: ['Huh. Thanks. Not sweets, but I\'ll allow it.', 'For me? Meh. Fine. Sweet of you anyway.'],
      disliked: ['Vegetables? Disrespectful. I\'m the strongest, not a rabbit.', 'I\'ll… hold on to that. As evidence against you.', 'Vegetables? What the hell, kiddo. Betrayal.'],
      giftAgain: ['One gift a day. Okay, I\'m spoiled. Sue me.'],
      playStart: ['Watch this. Orb! …Okay, now you can catch it. Barely.', 'Infinity-speed throw! Try to keep up, weakling.'],
      playDone: ['Fast! Almost as fast as me. Almost. Cute.', 'Good girl! Second-best fetcher in the world.'],
      playAgain: ['My arm needs a rest. Even legends nap. Tomorrow!'],
      bye: ['See ya, kiddo! Try not to miss me too much.', 'Later! Stay cute. Stay weak. I\'ve got you.', 'Bye bye! Nothing bad happens when I\'m around.'],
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
    portrait: 'visitors/friend58_mahito', head: 'visitors/head_mahito', bubble: '#e9f5e6',
    sprites: { idle: 'visitors/mahito_smirk', wave: 'visitors/mahito_laugh', celebrate: 'visitors/mahito_laugh', gift: 'visitors/mahito_offer_gift', plush: 'visitors/mahito_hold_plush' },
    likes: ['berries', 'pumpkin', 'bone'], dislikes: ['rice', 'water'],
    lines: {
      greet: ['Hee hee. Oh, it\'s you. I was getting bored.', 'Little one! I moved a pebble. You\'ll never find it.', 'Ooh, a fluffy thing. Hold still. I just want to look.'],
      chat: ['Hee hee. I moved your cushion. You didn\'t even notice.', 'Humans are so loud. You\'re nicer. You just bark.', 'I wonder what shape your soul is. Fluffy, probably.', 'Don\'t look at me like that. Your face is funny!', 'Shapes are fun. You can stretch things. Not you. Probably.', 'Gojo keeps watching me. Rude. Hee hee.', 'Humans are so damn boring. You\'re the exception. Barely.'],
      again: ['Again? You\'re getting boring, little one. Come back tomorrow.'],
      liked: ['Ooh! Squishy! I love it. I might keep it forever.', 'For me? Hee hee… I almost feel something. Weird.'],
      ok: ['Hm. Boring. But I\'ll turn it into something.', 'A present? Odd. Thank you, little one. I think.'],
      disliked: ['Ew. Dull shape. Hee hee, I\'ll pretend I like it.', 'This doesn\'t even wobble. Hmph. Terrible gift.'],
      giftAgain: ['One gift a day. Even I know that rule. Boo.'],
      bye: ['Bye bye, little one! Hee hee.', 'Go on. I\'ll hide something annoying for next time. Lovely.'],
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
    portrait: 'visitors/friend58_vox', head: 'visitors/head_vox', bubble: '#fff1dc',
    sprites: { idle: 'visitors/vox_smug', wave: 'visitors/vox_smug', celebrate: 'visitors/vox_shop', glitch: 'visitors/vox_glitch', annoyed: 'visitors/vox_angry' },
    likes: ['honey', 'pupmilk', 'treats'], dislikes: ['flour', 'egg'],
    lines: {
      greet: ['Darling! My favourite guest star has arrived. Late, but fine.', 'Lara Live starts in five! Smile, darling. Look expensive.', 'You, my dear, have star quality. Barely. I\'m working on it.'],
      chat: ['[annoyed] Ugh, the signal\'s fuzzy. Ahem. As I was saying…', 'Premium content, darling. Only the best. Which is me.', 'The audience adores you. Well, they adore me. You\'re adjacent.', 'Exclusive tip: always find your light. And never share it.', 'That radio fella? Never heard of him. Never. Ahem.', 'Other shows? Cute. Like a puppy trying to read.', 'Damn this signal. Ahem. Sorry, darling. Technical difficulties.'],
      again: ['No more airtime today, darling. I\'m a busy man. Obviously.'],
      liked: ['Premium! At last, someone with taste. Surprising, darling.', 'Exquisite. You may stay on my show.'],
      ok: ['Hm. Acceptable. Barely. Thank you, my dear.', 'A gift? Naturally. I deserved it.'],
      disliked: ['Flour? Darling, I\'m a star, not a baker. Disgusting.', 'Ahem. Bzzt. Let\'s cut that from the broadcast. Permanently.', 'Flour? What the hell, darling. I\'m a star.'],
      giftAgain: ['One gift per episode, darling. I\'m generous, not stupid.'],
      bye: ['And that\'s a wrap, darling! Don\'t forget to subscribe.', 'Stay tuned, my dear. Same time tomorrow. Be on time.'],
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
    portrait: 'visitors/friend58_pierrot', head: 'visitors/head_pierrot', bubble: '#ffe8ee',
    sprites: { idle: 'visitors/pierrot', wave: 'visitors/pierrot_bow', celebrate: 'visitors/pierrot_juggle', gift: 'visitors/pierrot_offer_gift', bye: 'visitors/pierrot_farewell' },
    likes: ['berries', 'biscuit', 'honey'], dislikes: ['chicken', 'carrot'],
    lines: {
      greet: ['*appears right behind you, tips his hat* …Hello, little star.', '*a deep bow, never looking away* 🌸 ♥', '*waves both hands, grinning a little too wide* ✨'],
      chat: ['*juggles three balls, then four, watching only you* 🎈🎈🎈…', '…Stay. *pats the ground beside him* 🌙', '*mimes a little dog chasing its tail, then points at you* 🐶 ♥', '*offers a pretend flower, then a real one* 🌸 …Only for you.', '*points at the moon, then at you, then at himself* 🌙 ✨ …Us.', '*glances at the other visitors, then back at you* …Only me? 💢'],
      again: ['*bows slowly, not wanting to leave* …Tomorrow, little star. 🌙'],
      liked: ['*presses the gift to his heart, eyes shining* ♥ ♥', 'A gift from you? …I will keep it forever.'],
      ok: ['*bows politely, tucks it away, never lets go* 🌸'],
      disliked: ['*a small hurt frown, forgives you instantly* …Mm.', '*pretends it is very heavy, smiling too hard* 💦'],
      giftAgain: ['*shakes his head, bows… then offers one back to you* 🌙'],
      bye: ['*a long, slow farewell bow, watching you go* 🌙 ✨', 'Goodnight, little star. …I will be here.'],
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
    portrait: 'visitors/friend58_duo', head: 'visitors/head_pomni', bubble: '#ffeef0', sprites: { idle: 'visitors/duo' }, likes: ['treats', 'pupmilk'], dislikes: ['bone'],
    lines: { greet: ['Um… hi, Lara. You\'re not going to judge me, right?'], chat: ['Could we just sit here for a minute?', 'Oh my god, I can\'t do this. Okay. I can do this.'], bye: ['Bye, Lara! Um, thanks for staying.'] },
    hearts: {}, quests: [],
  },
  jax: {
    name: 'Jax', zone: 'circus', locked: true, hours: [17 * 60, 22 * 60], spot: [420, 500], size: 2.0,
    portrait: 'visitors/friend58_duo', head: 'visitors/head_jax', bubble: '#efe6fb', sprites: { idle: 'visitors/duo' }, likes: ['bone', 'treats'], dislikes: ['milk'],
    lines: { greet: ['What\'s up, fluffball? Fetch something weird.'], chat: ['Heh. Nice room. I\'m not touching anything. Probably.', 'Relax, fluffball. I\'m a pain in the ass, not a monster.', 'Pomni\'s panicking again. Hell, it\'s funny every time.'], bye: ['Later, fluffball. Don\'t miss me. Or do.'] },
    hearts: {}, quests: [],
  },
};
