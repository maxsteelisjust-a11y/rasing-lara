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
// MOMENTS / MOMENT_FALLBACK: which standing picture a kind of line shows (scenes/visitors.js pose()). A visitor's `sprites` may hold
//   any of the standard moments: idle talk wave celebrate sulk gift laugh shy surprised liked disliked play pet sit sleepy bye
//   (+ their own signatures). A moment a visitor has no picture for falls back along MOMENT_FALLBACK, then stays standing.
// MOODS: which dialogue head (head_<id>_<mood>, ui/dialogue.js) each kind of line shows. A single line can pick its own
// mood with a tag at its start: '[annoyed] Ugh, the signal…'. Moods: neutral happy annoyed surprised shy (= sad); neutral when a mood has no picture.
export const MOODS = { greet: 'happy', chat: 'neutral', again: 'neutral', hungry: 'surprised', sleepy: 'neutral', liked: 'happy', ok: 'neutral',
  disliked: 'annoyed', giftAgain: 'shy', playStart: 'happy', playDone: 'happy', playAgain: 'neutral', bye: 'happy', away: 'neutral',
  ask: 'neutral', hint: 'neutral', done: 'happy', heart: 'happy' };

export const MOMENTS = { greet: 'wave', chat: 'talk', again: 'shy', giftAgain: 'shy', sleepy: 'sleepy', hungry: 'surprised',
  liked: 'liked', disliked: 'disliked', playDone: 'laugh', bye: 'bye', done: 'celebrate', heart: 'celebrate' };
export const MOMENT_FALLBACK = { liked: ['celebrate'], disliked: ['annoyed', 'sulk'], laugh: ['celebrate'], bye: ['wave'], play: ['throw'], talk: ['wave'], sleepy: ['sit'] };

import { CHRISTMAS_OFF } from './seasons.js';

export const FRIENDSHIP = { perHeart: 10, max: 10, talk: 2, play: 3, gift: { liked: 5, ok: 2, disliked: 0 }, ownedToyCoins: 30 };

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', hours: [9 * 60, 19 * 60], spot: [153, 893], size: 1.9,
    portrait: 'visitors/friend58_gojo', head: 'visitors/head_gojo', bubble: '#e6f2ff',
    sprites: { idle: 'visitors/gojo', sulk: 'visitors/gojo_sulk', shy: 'visitors/gojo_shy', surprised: 'visitors/gojo_surprised', liked: 'visitors/gojo_liked', disliked: 'visitors/gojo_disliked', sit: 'visitors/gojo_sit', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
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
      disliked: ['That? Disrespectful. I\'m the strongest. The strongest have standards.', 'I\'ll… hold on to that. As evidence against you.', 'You\'re giving me that? What the hell, kiddo. Betrayal.'],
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
    name: 'Mahito', zone: 'park', hours: [14 * 60, 21 * 60], spot: [289, 780], size: 1.9,
    portrait: 'visitors/friend58_mahito', head: 'visitors/head_mahito', bubble: '#e9f5e6',
    sprites: { idle: 'visitors/mahito_smirk', sulk: 'visitors/mahito_sulk', shy: 'visitors/mahito_shy', surprised: 'visitors/mahito_surprised', liked: 'visitors/mahito_liked', disliked: 'visitors/mahito_disliked', sit: 'visitors/mahito_sit', wave: 'visitors/mahito_laugh', celebrate: 'visitors/mahito_laugh', gift: 'visitors/mahito_offer_gift', plush: 'visitors/mahito_hold_plush' },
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
    name: 'Vox', zone: 'park', hours: [10 * 60, 17 * 60], spot: [575, 1280], size: 2.0,
    portrait: 'visitors/friend58_vox', head: 'visitors/head_vox', bubble: '#fff1dc',
    sprites: { idle: 'visitors/vox_smug', talk: 'visitors/vox_talk', shy: 'visitors/vox_shy', surprised: 'visitors/vox_surprised', liked: 'visitors/vox_liked', disliked: 'visitors/vox_disliked', sit: 'visitors/vox_sit', wave: 'visitors/vox_smug', celebrate: 'visitors/vox_shop', glitch: 'visitors/vox_glitch', annoyed: 'visitors/vox_angry' },
    likes: ['honey', 'pupmilk', 'treats'], dislikes: ['flour', 'egg'],
    lines: {
      greet: ['Darling! My favourite guest star has arrived. Late, but fine.', 'Lara Live starts in five! Smile, darling. Look expensive.', 'You, my dear, have star quality. Barely. I\'m working on it.'],
      chat: ['[annoyed] Ugh, the signal\'s fuzzy. Ahem. As I was saying…', 'Premium content, darling. Only the best. Which is me.', 'The audience adores you. Well, they adore me. You\'re adjacent.', 'Exclusive tip: always find your light. And never share it.', 'That radio fella? Never heard of him. Never. Ahem.', 'Other shows? Cute. Like a puppy trying to read.', 'Damn this signal. Ahem. Sorry, darling. Technical difficulties.'],
      again: ['No more airtime today, darling. I\'m a busy man. Obviously.'],
      liked: ['Premium! At last, someone with taste. Surprising, darling.', 'Exquisite. You may stay on my show.'],
      ok: ['Hm. Acceptable. Barely. Thank you, my dear.', 'A gift? Naturally. I deserved it.'],
      disliked: ['That? Darling, I\'m a star, not a baker. Disgusting.', 'Ahem. Bzzt. Let\'s cut that from the broadcast. Permanently.', 'That?! What the hell, darling. I\'m a star.'],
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
    name: 'Pierrot', zone: 'park', hours: [17 * 60, 22 * 60], spot: [474, 1220], size: 1.9,
    portrait: 'visitors/friend58_pierrot', head: 'visitors/head_pierrot', bubble: '#ffe8ee',
    sprites: { idle: 'visitors/pierrot', sulk: 'visitors/pierrot_sulk', shy: 'visitors/pierrot_shy', surprised: 'visitors/pierrot_surprised', liked: 'visitors/pierrot_liked', disliked: 'visitors/pierrot_disliked', sit: 'visitors/pierrot_sit', wave: 'visitors/pierrot_bow', celebrate: 'visitors/pierrot_juggle', gift: 'visitors/pierrot_offer_gift', bye: 'visitors/pierrot_farewell' },
    likes: ['berries', 'biscuit', 'honey'], dislikes: ['chicken', 'carrot'],
    lines: {
      greet: ['*appears right behind you, tips his hat* …Hello, little star.', '*a deep bow, never looking away* 🌸 ♥', '*waves both hands, grinning a little too wide* ✨'],
      chat: ['*juggles three balls, then four, watching only you* 🎈🎈🎈…', '…Stay. *pats the ground beside him* 🌙', '*mimes a dog chasing its tail, then points at you* 🐶 ♥', '*offers a pretend flower, then a real one* 🌸 …Only for you.', '*points at the moon, then you, then himself* 🌙 ✨ …Us.', '*glances at the other visitors, then back at you* …Only me? 💢'],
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
  // Met through data/meetings.js (the park buffers, day 6 + 2 digs). Lines: docs/VOICES.md SMG4; hearts + quests: docs/CHARACTERS.md §7.
  smg4: {
    name: 'SMG4', zone: 'park', hours: [12 * 60, 20 * 60], spot: [109, 1400], size: 1.7,
    portrait: 'visitors/friend58_smg4', head: 'visitors/head_smg4', bubble: '#dcf6f2',
    sprites: {
      idle: 'visitors/smg4', talk: 'visitors/smg4_talk', wave: 'visitors/smg4_wave', celebrate: 'visitors/smg4_celebrate',
      sulk: 'visitors/smg4_sulk', gift: 'visitors/smg4_gift', laugh: 'visitors/smg4_laugh', shy: 'visitors/smg4_shy',
      surprised: 'visitors/smg4_surprised', liked: 'visitors/smg4_liked', disliked: 'visitors/smg4_disliked', play: 'visitors/smg4_play',
      throw: 'visitors/smg4_play', pet: 'visitors/smg4_pet', sit: 'visitors/smg4_sit', sleepy: 'visitors/smg4_sleepy', bye: 'visitors/smg4_bye',
      film: 'visitors/smg4_film', filmLow: 'visitors/smg4_film_low', startled: 'visitors/smg4_startled', edit: 'visitors/smg4_edit' },
    play: { kind: 'orb', label: 'Take two!' },
    likes: ['biscuit', 'berries', 'treats'], dislikes: ['carrot', 'flour'],
    lines: {
      greet: ['Oh, hey Lara! Don\'t mind the camera. Or do. Smile!', 'Lara! Perfect timing. I need a hero shot.', 'Okay, rolling. Act natural, legend.', 'Mario\'s busy. Spaghetti. Don\'t ask. Anyway, hi!'],
      chat: ['Every good video needs a good puppy. Probably a law.', 'You hit your mark every time. Know how rare that is?', 'Okay, that one\'s going in the blooper reel.', 'I once spent six hours on one joke. Worth it. Mostly.', 'Mario\'s my best friend. Also an idiot. Mostly the second one.', 'Vox calls himself a producer. I call him a TV with opinions.', 'Damn it, the footage is shaky again. Lara, stop being so fast.'],
      hungry: ['Your tummy just did a sound effect. Snack break, legend.'],
      sleepy: ['You look tired, Lara. Take five. That\'s a wrap.'],
      again: ['We got the shot today. Come back tomorrow for the sequel.', 'Okay, okay, enough footage. My SD card is crying. Tomorrow!'],
      liked: ['Craft services! You\'re hired, Lara.', 'Snacks between takes? Okay, you\'re officially my favourite crew.', 'Oh hell yes, that\'s the good stuff. Thanks, legend!'],
      ok: ['Thanks, legend. I\'ll eat it between takes.', 'Not my usual, but hey. Free food is free food.'],
      disliked: ['Uh… I\'m cutting that from the scene. Thanks, though.', 'What the hell, legend. I\'m a director, not a caterer.'],
      giftAgain: ['One snack per scene, legend. Union rules.'],
      playStart: ['Okay, big smile. Three, two, one… take two!', 'Flash ball! Catch it. Don\'t blink, you\'ll miss the shot.'],
      playDone: ['Perfect take! Don\'t tell the others I\'m impressed.', 'Nailed it. First try. Why can\'t my friends do that?'],
      playAgain: ['That\'s enough footage for today. Tomorrow!'],
      bye: ['That\'s a wrap! See you tomorrow, Lara.', 'Gotta edit. See ya, legend!', 'Cut! Print it! …Okay, bye!'],
      away: ['SMG4 films in the park in the afternoon.'],
    },
    hearts: {
      2: { lines: ['Can I film you? Don\'t answer, I\'m filming.', 'Look, your first blooper: mid-sneeze. Okay, that\'s gold.', 'Here, a wise old owl. Great extra, zero ad-libs.'], reward: { card: 'wise_owl' } },
      4: { lines: ['Every good video needs a star. Take two!', 'This is my Director\'s Cut. A card. Of me. Awkward.', 'Keep it safe, legend. It\'s my best work.'], reward: { card: 'smg4' } },
    },
    quests: [
      { id: 'smg4_mark', title: 'Hit your mark',
        ask: ['I need an actor who hits her mark. Can you Sit?', 'Train Sit / Wait / Paw on the mat. Level 1 is enough!'],
        need: { skill: 'manners', level: 1 }, hint: 'Train Sit / Wait / Paw on the park mat to level 1, then talk to SMG4.',
        done: ['Sat first try! My friends take six takes. Six!', 'Here, petty cash. Spend it on treats.'],
        reward: { points: 10, coins: 20 } },
      { id: 'smg4_craft', title: 'Craft services',
        ask: ['Quick one: set catering needs a bone biscuit.', 'Bring me a biscuit? The fridge Market sells them.'],
        need: { give: 'biscuit' }, hint: 'Bring SMG4 a bone biscuit (buy one at the fridge Market).',
        done: ['Biscuit! You\'re a lifesaver. *crunch* Great take.', 'Okay, you\'ve earned a bonus. Union rules.'],
        reward: { points: 10, coins: 30 } },
      { id: 'smg4_props', title: 'Props department',
        ask: ['The next video needs props. Sparkly, buried, mysterious.', 'Dig up two sparkly spots. Finders keepers.'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to SMG4.',
        done: ['Two props! That\'s a wrap on the shopping.', 'And this is an SMG4 plush. Don\'t ask who made it.'],
        reward: { points: 10, toy: 'plush_smg4' } },
    ],
  },

  // Met at the Moonlit Circus Tent Gate (data/meetings.js pomni_jax), who visit it in the evening. Voices: docs/VOICES.md + CHARACTERS.md §4–5.
  // Hearts 2 / 4: small scenes, the Legendary cards at 4 (docs/CARDS.md "Duo"); a quest each, Jax's ends with the Pomni & Jax plush.
  pomni: {
    name: 'Pomni', zone: 'circus_gate', hours: [17 * 60, 22 * 60], spot: [185, 960], size: 1.7,
    portrait: 'visitors/friend58_pomni', head: 'visitors/head_pomni', bubble: '#ffeef0',
    sprites: {
      idle: 'visitors/pomni', talk: 'visitors/pomni_talk', wave: 'visitors/pomni_wave', celebrate: 'visitors/pomni_celebrate',
      sulk: 'visitors/pomni_sulk', gift: 'visitors/pomni_gift', laugh: 'visitors/pomni_laugh', shy: 'visitors/pomni_shy',
      surprised: 'visitors/pomni_surprised', liked: 'visitors/pomni_liked', disliked: 'visitors/pomni_disliked', play: 'visitors/pomni_play',
      pet: 'visitors/pomni_pet', sit: 'visitors/pomni_sit', sleepy: 'visitors/pomni_sleepy', bye: 'visitors/pomni_bye',
      panic: 'visitors/pomni_panic', bow: 'visitors/pomni_bow' },
    likes: ['treats', 'pupmilk'], dislikes: ['bone'],
    lines: {
      greet: ['Um… hi, Lara. You\'re not going to judge me, right?', 'Oh! Lara! You came back. Sorry. I mean, thank you!', 'Hi! I only panicked a little today. Progress!'],
      chat: ['Could we just sit here for a minute?', 'Oh my god, I can\'t do this. Okay. I can do this.', 'The tent is a lot bigger on the inside. I checked. Twice.', 'Pierrot never says a word and I understand everything. Weird?', 'Jax says I worry too much. Jax is wrong. …Probably.', 'You\'re so calm. Can you teach me? Sorry, no, that\'s a lot.'],
      hungry: ['Lara, your tummy just growled. A snack? I have… nothing. Sorry!'],
      sleepy: ['You look sleepy, Lara. Maybe a nap? I\'ll be super quiet.'],
      again: ['We talked already today! Not complaining! Just… maybe tomorrow, to recover.'],
      liked: ['For me? Oh. That\'s… actually really sweet. Thank you!', 'Oh, I love this! Don\'t tell Jax. He\'ll steal it.'],
      ok: ['Oh! Thank you. I\'ll… keep this somewhere safe. Very safe.', 'That\'s so kind. I don\'t know what to say. Thank you!'],
      disliked: ['Um… that\'s a bone. I\'m not a… sorry. Thank you? I think?', 'Oh no, I made your gift weird by looking at it. Sorry!'],
      giftAgain: ['You already gave me something today! I feel spoiled. Is that okay?'],
      bye: ['Bye, Lara! Um, thanks for staying.', 'See you soon? Sorry. I mean, see you soon!'],
      away: ['Pomni comes to the circus in the evening.'],
    },
    hearts: {
      2: { lines: ['Can I tell you something? I\'m less scared of the tent now.', 'It\'s mostly your fault. Sorry! The good kind of fault.'] },
      4: { lines: ['I made you something. Um… it\'s me. On a card. Sorry!', 'Jax said it looks nothing like me. It looks exactly like me.'], reward: { card: 'pomni' } },
    },
    quests: [
      { id: 'pomni_calm', title: 'A calm paw',
        ask: ['Um… could you show me how to stay calm? Really calm?', 'Learn Sit / Wait / Paw to level 2. I\'ll learn too.'],
        need: { skill: 'manners', level: 2 }, hint: 'Train Sit / Wait / Paw on the park mat to level 2, then talk to Pomni.',
        done: ['You stayed so calm. I felt calm just watching! Is that allowed?', 'Here. A little thank-you. Please don\'t tell Jax I cried a bit.'],
        reward: { points: 10, coins: 25 } },
    ],
  },
  jax: {
    name: 'Jax', zone: 'circus_gate', hours: [17 * 60, 22 * 60], spot: [525, 960], size: 2.0,
    portrait: 'visitors/friend58_jax', head: 'visitors/head_jax', bubble: '#efe6fb',
    sprites: {
      idle: 'visitors/jax', talk: 'visitors/jax_talk', wave: 'visitors/jax_wave', celebrate: 'visitors/jax_celebrate',
      sulk: 'visitors/jax_sulk', gift: 'visitors/jax_gift', laugh: 'visitors/jax_laugh', shy: 'visitors/jax_shy',
      surprised: 'visitors/jax_surprised', liked: 'visitors/jax_liked', disliked: 'visitors/jax_disliked', play: 'visitors/jax_play',
      pet: 'visitors/jax_pet', sit: 'visitors/jax_sit', sleepy: 'visitors/jax_sleepy', bye: 'visitors/jax_bye',
      prank: 'visitors/jax_prank', jarswap: 'visitors/jax_jarswap' },
    likes: ['bone', 'treats'], dislikes: ['milk'],
    lines: {
      greet: ['What\'s up, fluffball? Fetch something weird.', 'Oh. It\'s you. Heh. I wasn\'t waiting. Probably.', 'Fluffball. Perfect timing. I need a witness. For nothing.'],
      chat: ['Heh. Nice fur. I\'m not touching it. Probably.', 'Relax, fluffball. I\'m a pain in the ass, not a monster.', 'Pomni\'s panicking again. Hell, it\'s funny every time.', 'I swapped the treat jars. Don\'t look at the carrot one.', 'Pierrot stares at me. All the time. I can feel it. Rude.', 'The roof\'s the best seat in the house. Nobody looks up. Idiots.'],
      hungry: ['Your stomach sounds like a dying trumpet, fluffball. Go eat.'],
      sleepy: ['You look like a sleepy dumpling. Nap. Nobody\'s stopping you.'],
      again: ['We talked. That\'s a full day of me. Go away. Tomorrow.'],
      liked: ['Hm. Not bad, fluffball. Don\'t look so proud.', 'Heh. You actually listened. Weird. Thanks. Don\'t make it weird.'],
      ok: ['Meh. Fine. I\'ll eat it. I\'m not thanking you. …Thanks.', 'Free food. I\'ll allow it.'],
      disliked: ['Milk? What am I, a kitten? Pass. Hell, I\'ll still take it.', 'Seriously? You\'re lucky you\'re cute, fluffball.'],
      giftAgain: ['One gift a day, dummy. Fine, you\'re keen. I respect that. Tomorrow.'],
      bye: ['Later, fluffball. Don\'t miss me. Or do.', 'Yeah, yeah, bye. Close the tent flap. Not that I care.'],
      away: ['Jax hangs around the circus in the evening.'],
    },
    hearts: {
      2: { lines: ['Stop sniffing my shoes, fluffball.', '…They\'re new. Fine. One sniff. One.'] },
      4: { lines: ['Here. A card. It\'s me. Obviously the cool one.', 'Don\'t make it weird. Pomni drew the little hat. Not me.'], reward: { card: 'jax' } },
    },
    quests: [
      { id: 'jax_snack', title: 'Snack run',
        ask: ['Fluffball. Fetch me a chew bone. Don\'t ask why.', 'The fridge Market. Chop chop. …Please. Don\'t make it weird.'],
        need: { give: 'bone' }, hint: 'Bring Jax a Chew bone (buy one at the fridge Market).',
        done: ['Heh. Not bad. This one\'s mine. Don\'t touch.', 'And a plush of me and Pomni. She made it. Holding it.'],
        reward: { points: 10, toy: 'plush_duo' } },
    ],
  },

  // The Grinch + Max (docs/CHARACTERS.md 8 and 9; met in the Christmas scene or the park bench, data/meetings.js). All off with the Christmas batch (data/seasons.js).
  grinch: {
    name: 'The Grinch', zone: 'park', hours: [17 * 60, 22 * 60], spot: [626, 1292], size: 2.0, off: CHRISTMAS_OFF,
    portrait: 'visitors/friend58_grinch', head: 'visitors/head_grinch', bubble: '#e3f5e1',
    sprites: {
      idle: 'visitors/grinch', talk: 'visitors/grinch_talk', celebrate: 'visitors/grinch_celebrate', annoyed: 'visitors/grinch_annoyed', laugh: 'visitors/grinch_laugh',
      gift: 'visitors/grinch_gift', liked: 'visitors/grinch_liked', disliked: 'visitors/grinch_disliked', sulk: 'visitors/grinch_sulk',
      sneak: 'visitors/grinch_sneak', santa: 'visitors/grinch_santa', santagift: 'visitors/grinch_santagift' },
    likes: ['egg', 'chicken', 'biscuit'], dislikes: ['honey', 'treats'],
    lines: {
      greet: ['Oh. It\'s you. The sniffing one.', 'Pup. You\'re early. I\'m not ready. Ever.', 'Don\'t look so happy. It\'s unsettling.'],
      chat: ['Too bright. Too jingly. Why is everything so cheerful?', 'I\'m not smiling. My face is just tired.', 'Max likes you. Max has terrible taste. Stay anyway.',
        'Who hung bells here? Who the hell hung bells here?', 'Fine. Sit here. Quietly. Like a good pup.', 'Rain. Finally, weather that understands me.'],
      hungry: ['Your tummy growls like my neighbours. Loud. Feed it, pup.'],
      sleepy: ['You\'re drooping, pup. Nap. I\'ll glare at anyone loud.'],
      again: ['We talked. That\'s my whole year of chatting. Tomorrow.'],
      liked: ['Fine. This can sit next to my pancakes. High honour, pup.', 'Hmph. Not terrible. Max will want half. Typical.'],
      ok: ['Hm. Food. I\'ll allow it. Don\'t expect a speech.', 'Fine. Thanks. Don\'t tell anyone I said that.'],
      disliked: ['Hell no. Take it back. Take this damn bell too.', 'Ugh. Too sweet, too cheerful. What were you thinking, pup?'],
      giftAgain: ['One gift a day, pup. I need time to be suspicious.'],
      bye: ['Go. Shoo. …Come back, though. Quietly.', 'Bye, pup. Mind the cheerful people. They bite.'],
      away: ['The Grinch visits the park in the evening, with Max.'],
    },
    hearts: {
      2: { lines: ['Fine. I\'m interested. A little. Don\'t touch the sack.', '…What sack? There is no sack.'] },
      4: { lines: ['Max likes you more than me. Disgusting. Fine.', 'Here. A card. It\'s me, looking grumpy. Accurate.'], reward: { card: 'grinch' } },
    },
    quests: [
      { id: 'grinch_quiet', title: 'Quiet, please',
        ask: ['Pup. I\'m napping. Nobody breathes loudly.', 'Learn Sit / Wait / Paw to level 2. Stay still.'],
        need: { skill: 'manners', level: 2 }, hint: 'Train Sit / Wait / Paw on the park mat to level 2, then talk to the Grinch.',
        done: ['Not a peep. Almost suspicious. Well done, pup.', 'Take this. Don\'t spend it on bells.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_shiny', title: 'Something shiny',
        ask: ['Max\'s collar is dull. A tragedy. Find something shiny.', 'Dig up two sparkly spots, pup.'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to the Grinch.',
        done: ['Shiny. Max will pretend not to love it.', 'Here. Don\'t tell anyone I\'m generous.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_treat', title: 'Max\'s treat',
        ask: ['Max deserves a treat. Not me. Max.', 'Bring a bone biscuit. The fridge Market sells them.'],
        need: { give: 'biscuit' }, hint: 'Bring the Grinch a bone biscuit (buy one at the fridge Market).',
        done: ['A biscuit! Max, look. …Don\'t tell anyone I said "look".', 'And a plush of us. Max insisted. I\'m furious.'],
        reward: { points: 10, toy: 'plush_grinch' } },
    ],
  },
  max: {
    name: 'Max', zone: 'park', hours: [17 * 60, 22 * 60], spot: [324, 1241], size: 1.25, off: CHRISTMAS_OFF,
    portrait: 'visitors/friend58_max', head: 'visitors/head_max', bubble: '#fff1d6',
    sprites: {
      idle: 'visitors/max', celebrate: 'visitors/max_happy', liked: 'visitors/max_happy', wave: 'visitors/max_happy', bye: 'visitors/max_happy', laugh: 'visitors/max_happy',
      talk: 'visitors/max_tilt', surprised: 'visitors/max_tilt', sulk: 'visitors/max_sad', disliked: 'visitors/max_sad', sleepy: 'visitors/max_sleep',
      trot: 'visitors/max_trot', antlers: 'visitors/max_antlers' },
    likes: ['bone', 'biscuit'], dislikes: [],
    lines: {
      greet: ['Woof! [wag]', '*trots over, tail going round and round*'],
      chat: ['[head tilt]', '*sniff sniff*', '[roll eyes at the Grinch]', '[sigh] …Woof.'],
      hungry: ['*tummy rumble* Woof?'],
      sleepy: ['*yawn* …woof.'],
      again: ['[sigh] Woof. Tomorrow?'],
      liked: ['Woof woof! [wag]', '*spins in a circle, then bows*'],
      ok: ['Woof. [wag]'],
      disliked: ['[head tilt] …Woof?'],
      giftAgain: ['*gently nudges the gift back* Woof.'],
      bye: ['Woof! [wag]', '*one last tail wag*'],
      away: ['Max visits the park in the evening, beside the Grinch.'],
    },
    hearts: {
      2: { lines: ['Woof! [wag]', '*drops a stick at your paws*'] },
      4: { lines: ['*curls up beside you, sighs happily*', '*nudges a card toward you* Woof.'], reward: { card: 'max' } },
    },
    quests: [],
  },
};
