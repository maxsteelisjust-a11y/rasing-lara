// Visitors (DESIGN §7): famous friends who come to a zone at set hours. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they come), hours [from, to] in game minutes, spot [x, y] where they stand, size = height next to
//   Lara (before the "Visitor size" setting, data/roomFit.js; fixedSize = the setting leaves them as they are), portrait (Friends page fallback), head = dialogue head pictures (head + '_neutral' / '_happy' / '_annoyed'), bubble = their speech bubble tint (docs/VOICES.md), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label }: throws an orb Lara fetches), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (one is picked at random; follow docs/VOICES.md: about 12 words a bubble). A line that names another
//   visitor is written { text, needs: id } and is skipped until Lara has met that one (the checker insists). hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), locked = data only (their place doesn't exist yet), quests = their chain in order: id, title, ask (lines), need (one of
//   { skill, level } | { give: foodId } | { dig: count } dug while the quest runs | { find: item (data/questItems.js), count }
//   lost in a zone while the quest runs), hint (what to do, shown in the Journal; nudge = said instead in the talk by someone
//   who doesn't speak), done (lines), reward ({ points, coins, toy }: a toy already owned turns into coins), after (a meeting id:
//   the quest waits until that scene has played), found (a data/meetings.js QUEST_SCENES id, played where the last thing is found).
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

/** Friendship points as hearts. */
export const heartsOf = (points) => Math.min(FRIENDSHIP.max, Math.floor(points / FRIENDSHIP.perHeart));

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', hours: [9 * 60, 19 * 60], spot: [137, 1021], size: 1.9,
    portrait: 'visitors/friend58_gojo', head: 'visitors/head_gojo', bubble: '#e6f2ff',
    sprites: { idle: 'visitors/gojo', sulk: 'visitors/gojo_sulk', shy: 'visitors/gojo_shy', surprised: 'visitors/gojo_surprised', liked: 'visitors/gojo_liked', disliked: 'visitors/gojo_disliked', sit: 'visitors/gojo_sit', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
    play: { kind: 'orb', label: 'Orb fetch' },
    likes: ['treats', 'honey', 'biscuit'], dislikes: ['carrot', 'chicken'],
    lines: {
      greet: ['Yo, Lara! Miss me? Don’t answer. I can tell.', 'The strongest has arrived. You may wag now.', 'Relax, kiddo. Nothing touches you while I’m standing here.', 'There’s my favourite student. Shortest, fluffiest, no homework.'],
      chat: ['I see everything, kiddo. Yes, the biscuit you hid too.', 'Nothing gets past my Infinity. Except puppy eyes. Cheating.', 'Your Daddy’s cooking? Mid. Tell him. Don’t say who.', 'I’d teach you my best trick. You’d flatten the damn park.', 'I’m a brilliant teacher. My students disagree. They’re wrong.', 'Being the strongest is lonely. Anyway, look how cool I am.', 'Tired? Me? …Fine. Sit with me. Tell nobody.', 'Hell, kiddo, your ears got bigger. Terrifying. I approve.'],
      hungry: ['That was your stomach? Go eat, kiddo. Teacher’s orders.'],
      sleepy: ['Eyes closing, huh? Nap. I’ll keep watch. Obviously.'],
      again: ['That’s your Gojo ration for today. Tomorrow, kiddo.', 'Greedy. I respect it. Come back tomorrow, okay?'],
      liked: ['Sweets! See, this is why you’re my favourite.', 'For me? Correct answer. Full marks, kiddo.', 'Hell yes! My students only ever bring me complaints.'],
      ok: ['Huh. Not sweet. I’ll allow it, because it’s you.', 'A present? Cute. Next time, add sugar.'],
      disliked: ['That? To the strongest? Bold. Foolish, but bold.', 'Nope. My Infinity won’t even let that near me.', 'What the hell, kiddo. I trusted you.'],
      giftAgain: ['One a day. Yes, I’m spoiled. Rules are rules.'],
      playStart: ['Watch this. Orb! Yes, it glows. No, don’t lick it.', 'Infinity fastball! Try to keep up, weakling.'],
      playDone: ['Fast! Almost as fast as me. Almost.', 'Good girl! Second best in the world. I’m first.'],
      playAgain: ['My arm’s resting. Even legends rest the arm. Tomorrow.'],
      bye: ['Later, kiddo. Try not to miss me too hard.', 'Stay out of trouble. Or call me first. Then enjoy it.', 'Go on. Nothing bad happens while I’m around.'],
      away: ['Gojo comes to the park in the daytime.'],
    },
    hearts: {
      2: { lines: ['You’re fun, kiddo. That’s rare. Don’t waste it.', 'Meet my student. He’s a panda. Yes, really.'], reward: { card: 'panda' } },
      4: { lines: ['Okay, it’s official. We’re friends. Frame this moment.', 'I made you something. It’s me. On a card.', 'Obviously the best card ever printed.'], reward: { card: 'gojo' } },
      6: { lines: ['I don’t say this often… you’re special, Lara.', 'Anyone bothers you, I handle it. Politely. Once.', 'A radio demon. Never stops smiling. Suits you somehow.'], reward: { card: 'alastor' } },
    },
    quests: [
      { id: 'gojo_jump', title: 'Show me a jump',
        ask: ['Can you jump, kiddo? Real hurdles, not sofa ones.', 'Train Jump on the mat. Show me level 1!'],
        need: { skill: 'jump', level: 1 }, hint: 'Train Jump on the park mat to level 1, then talk to Gojo.',
        done: ['Look at that form! Somebody’s been watching me.', 'Here. Spend it on treats. Teacher’s orders.'],
        reward: { points: 10, coins: 20 } },
      { id: 'gojo_sweets', title: 'Something sweet',
        ask: ['I’m starving. By starving, I mean sugar. Urgently.', 'Bring me a Treat jar? The fridge Market has them.'],
        need: { give: 'treats' }, hint: 'Bring Gojo a Treat jar (buy one at the fridge Market).',
        done: ['A whole jar! You’re officially top of the class.', '*munch* Okay, I owe you one. Here!'],
        reward: { points: 10, coins: 30 } },
      { id: 'gojo_friend', title: 'Treasure hunters',
        ask: ['Secret: this park is stuffed with buried treasure.', 'Dig up two sparkly spots. I’m busy being tall.'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to Gojo.',
        done: ['Two treasures! Genius nose. Clearly my training.', 'And this is a Gojo plush. You’re welcome.'],
        reward: { points: 10, toy: 'plush_gojo' } },
    ],
  },

  // Met through data/meetings.js (DESIGN §7.1). No quest chains yet; lines follow docs/CHARACTERS.md + docs/VOICES.md.
  mahito: {
    name: 'Mahito', zone: 'park', hours: [14 * 60, 21 * 60], spot: [280, 720], size: 1.9,
    portrait: 'visitors/friend58_mahito', head: 'visitors/head_mahito', bubble: '#e9f5e6',
    sprites: { idle: 'visitors/mahito_smirk', sulk: 'visitors/mahito_sulk', shy: 'visitors/mahito_shy', surprised: 'visitors/mahito_surprised', liked: 'visitors/mahito_liked', disliked: 'visitors/mahito_disliked', sit: 'visitors/mahito_sit', wave: 'visitors/mahito_laugh', celebrate: 'visitors/mahito_laugh', gift: 'visitors/mahito_offer_gift', plush: 'visitors/mahito_hold_plush' },
    likes: ['berries', 'pumpkin', 'bone'], dislikes: ['rice', 'water'],
    lines: {
      greet: ['Hee hee. There you are. I felt your soul coming.', 'Little one! Come closer. I only want to look.', 'My favourite little puppet. Sit. …Oh, you listened!'],
      chat: ['I wonder what shape your soul is. Fluffy, probably.', 'I stepped on your shadow. You shivered. Hee hee.', 'People are just clay that talks too much.', 'Everyone has strings, little one. Shall I find who holds yours?', 'Why does your soul curl around your Daddy? Show me.', 'I made the burrow beetles dance. They never asked to.', { text: 'Gojo watches me very closely. So rude. So clever.', needs: 'gojo' }, 'I’m so damn bored. Do something interesting. Slowly.', 'I saved you a smooth stone. It’s nearly your shape.', 'You bark and your soul hops. I could watch all day.'],
      hungry: ['Your soul goes all droopy when you’re hungry. Eat something.'],
      sleepy: ['Sleepy souls go soft, like warm clay. Nap. I’m watching.'],
      again: ['I’ve seen today’s shape. Bring me a new one tomorrow.'],
      liked: ['Ooh! Perfect. You know what I like. How unsettling.', 'For me? Hee hee… my soul did a little flip.', 'I love it. I might even keep it in one piece.'],
      ok: ['Hm. Plain. I’ll twist it into something fun.', 'A present. What a strange habit. Thank you, little one.'],
      disliked: ['Dull shape. Did your Daddy pick it? Hee hee.', 'Ew. Even I can’t squish that into something fun.'],
      giftAgain: ['Only one a day? Rules are such ugly shapes. Boo.'],
      bye: ['Bye bye, little one. Your strings go home with you.', 'Run along. I’ll be tugging on something. Hee hee.', 'Come back soon. My dolls here are so quiet.'],
      away: ['Mahito likes the park in the afternoon and evening.'],
    },
    hearts: {
      2: { lines: ['I hid your ball. You found it. Your soul sparkled!', 'He only says rice-ball words. Hee hee. Keep him.'], reward: { card: 'toge' } },
      4: { lines: ['Little one… what’s a heart for, anyway?', 'Yours makes your tail go. Mine just… sits there.', 'Maybe it’s for this. A card of me. Hee hee.'], reward: { card: 'mahito' } },
    },
    quests: [],
  },
  vox: {
    name: 'Vox', zone: 'park', hours: [10 * 60, 17 * 60], spot: [503, 1280], size: 2.0,
    portrait: 'visitors/friend58_vox', head: 'visitors/head_vox', bubble: '#fff1dc',
    sprites: { idle: 'visitors/vox_smug', talk: 'visitors/vox_talk', shy: 'visitors/vox_shy', surprised: 'visitors/vox_surprised', liked: 'visitors/vox_liked', disliked: 'visitors/vox_disliked', sit: 'visitors/vox_sit', wave: 'visitors/vox_smug', celebrate: 'visitors/vox_shop', glitch: 'visitors/vox_glitch', annoyed: 'visitors/vox_angry' },
    likes: ['honey', 'pupmilk', 'treats'], dislikes: ['flour', 'egg'],
    lines: {
      greet: ['Darling! My favourite guest star. Late, but I’ll allow it.', 'Lara Live starts in five! Smile, darling. Look expensive.', 'There’s my ratings gold. Sit. Sparkle. Say nothing.'],
      chat: ['[annoyed] Ugh, the signal’s fuzzy. Ahem. As I was saying…', 'The audience adores you. I’ve decided they adore me more.', 'Exclusive tip: find your light. Then never, ever share it.', 'That radio fella? Never heard of him. Never. Ahem.', 'Other shows? Adorable. Like a puppy reading the news.', 'I own three hundred screens. You’re on two. Be grateful.', 'You have real star quality. Don’t get an agent. Ever.', '[annoyed] Damn this static. Technical difficulties, darling. Not my fault.'],
      again: ['No more airtime today, darling. I’m booked. Obviously.'],
      liked: ['Premium! At last, someone with taste. Shocking, darling.', 'Exquisite. Congratulations, you’re now a series regular.', 'Oh, that’s lovely. Give it to me again, slow motion.'],
      ok: ['Hm. Acceptable. We’ll fix it in the edit.', 'A gift? Naturally. Stars get gifts. Thank you.'],
      disliked: ['That? Darling, I’m a star, not a pantry.', 'Ahem. Bzzt. Cut that from the broadcast. Permanently.', 'What the hell, darling? On live television?!'],
      giftAgain: ['One gift per episode, darling. Save it for the sequel.'],
      bye: ['And that’s a wrap, darling! Do like and subscribe.', 'Stay tuned, my dear. Same time tomorrow. Don’t be late.', 'Off you go. Don’t you dare appear on another channel.'],
      away: ['Vox does his show in the park in the daytime.'],
    },
    hearts: {
      2: { lines: ['Darling, you’re invited to a taping! Wear something famous.', 'Every star needs a grumpy sidekick. Take the bartender.'], reward: { card: 'husk' } },
      4: { lines: ['Lara Live, episode one! And the star is… you. Fine.', 'I never share top billing. Don’t make it a habit.', 'A collector’s card. Of me. You’re welcome, darling.'], reward: { card: 'vox' } },
    },
    quests: [],
  },
  pierrot: {
    name: 'Pierrot', silent: true, zone: 'park',   // silent: actions and picture symbols only until quest 2 (docs/VOICES.md)
    hours: [17 * 60, 22 * 60], spot: [529, 1256], size: 1.9,
    portrait: 'visitors/friend58_pierrot', head: 'visitors/head_pierrot', bubble: '#ffe8ee',
    sprites: { idle: 'visitors/pierrot', sulk: 'visitors/pierrot_sulk', shy: 'visitors/pierrot_shy', surprised: 'visitors/pierrot_surprised', liked: 'visitors/pierrot_liked', disliked: 'visitors/pierrot_disliked', sit: 'visitors/pierrot_sit', wave: 'visitors/pierrot_bow', celebrate: 'visitors/pierrot_juggle', gift: 'visitors/pierrot_offer_gift', bye: 'visitors/pierrot_farewell', flyers: 'visitors/pierrot_flyers', plaster: 'visitors/pierrot_plaster' },
    likes: ['berries', 'biscuit', 'honey'], dislikes: ['chicken', 'carrot'],
    lines: {
      greet: ['*appears behind you without a sound, tips his hat* 🎩 ⭐', '*bows very low, never once looking away* 🌸 ♥', '*counts your paws, relieved all four came back* ✨'],
      chat: ['*juggles three balls, then four, watching only you* 🎈🎈🎈', '*pats the ground beside him* 🌙', '*mimes a dog chasing its tail, then points at you* 🐶 ♥', '*offers a pretend flower, then a real one* 🌸', '*winds an invisible music box, gives you the handle* 🎵', '*steps between you and the others, smiling* 💢 ❓', '*draws your picture in the air, then guards it* ✨'],
      again: ['*bows, and stays bowed until you leave* 🌙'],
      liked: ['*presses the gift to his heart, eyes shining* ♥ ♥', '*holds it, looks at you, holds it tighter* 🎁 ♾️', '*shows it to everyone else, very smug* ♥'],
      ok: ['*bows, hides it somewhere only he knows* 🌸'],
      disliked: ['*a tiny hurt frown, forgives you instantly* 🥺 ♥', '*pretends it weighs a ton, smiling too hard* 💦'],
      giftAgain: ['*shakes his head, then offers one back to you* 🌙'],
      bye: ['*a long, slow bow, watching until you’re gone* 🌙 ✨', '*tucks an invisible blanket, then sits to wait* 🌙 ⭐', '*still waving long after you turn around* 👋 ❓'],
      away: ['Pierrot comes to the park in the evening.'],
    },
    hearts: {
      2: { lines: ['*leaves one flower by your paws, then eleven more* 🌸', '*hands you a card with a flourish* ✨'], reward: { card: 'caine' } },
      4: { lines: ['*a juggling show with one seat: yours* 🎈 ✨', '*presents his own card, suddenly nervous* 🃏 ♥ ❓'], reward: { card: 'pierrot' } },
    },
    quests: [   // silent in public: his quest is all pantomime (his first spoken words come in quest 2, T4)
      { id: 'pierrot_flyers', title: 'Lost flyers', after: 'pierrot',
        ask: ['*shows four fingers, then points all around the street* 📄 ❓'],
        need: { find: 'flyer', count: 4 }, found: 'pierrot_count',
        hint: 'Find 4 lost flyers around the town street.', nudge: '*shows four fingers, then points down the street* 📄 ❓',
        done: ['*counts the flyers, then counts them all again* 📄 ✨', '*counts your paws too. Four. Such relief.* 🐾 ♥'],
        reward: { points: 10, coins: 25 } },
    ],
  },
  // Met through data/meetings.js (the park buffers, day 6 + 2 digs). Lines: docs/VOICES.md SMG4; hearts + quests: docs/CHARACTERS.md §7.
  smg4: {
    name: 'SMG4', zone: 'park', hours: [12 * 60, 20 * 60], spot: [130, 1406], size: 1.7,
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
      greet: ['Lara! Don’t move. Perfect lighting. Aaand… you moved.', 'Oh, hey! You’re in the shot. Stay in the shot.', 'Rolling! Act natural, legend. No, not that natural.', 'Mario’s busy. Spaghetti. Don’t ask. Anyway, hi!'],
      chat: ['Every video needs a good dog. That’s just science.', 'You hit your mark every time. Know how rare that is?', 'Mario ate a prop again. The prop was a chair.', 'I spent six hours on one joke. Worth it. Mostly.', 'Mario’s my best friend. Also an idiot. Mostly the second.', { text: 'Vox calls himself a producer. He’s a TV with opinions.', needs: 'vox' }, 'Damn it, my hard drive’s full again. It’s all you.', 'Honestly? Easiest actor I’ve ever had. Never change.'],
      hungry: ['Your tummy just ruined my audio. Snack break, legend.'],
      sleepy: ['You’re half asleep. Great bit, but nap. That’s a wrap.'],
      again: ['We got the shot today. The sequel’s tomorrow.', 'My SD card is literally crying. Tomorrow, legend!'],
      liked: ['Craft services! You’re hired. Forever. No contract, sorry.', 'Snacks between takes? Top of the credits for you.', 'Oh hell yes, that’s the good stuff. Thanks, legend!'],
      ok: ['Thanks, legend. I’ll eat it while this renders.', 'Not my usual, but free is free. Nice.'],
      disliked: ['Uh… I’m cutting that from the scene. Gently.', 'What the hell, legend. I’m a director, not a bin.'],
      giftAgain: ['One snack per scene, legend. Union rules.'],
      playStart: ['Okay, big smile. Three, two, one… take two!', 'Flash ball! Don’t blink, or you’ll miss your close-up.'],
      playDone: ['Perfect take! Don’t tell Mario I’m impressed.', 'Nailed it first try. Why can’t my friends do that?'],
      playAgain: ['That’s enough footage. The editor is me. Tomorrow!'],
      bye: ['That’s a wrap! Same time tomorrow, Lara.', 'Gotta edit. Wish me luck. See ya, legend!', 'Cut! Print it! …Okay, actually bye!'],
      away: ['SMG4 films in the park in the afternoon.'],
    },
    hearts: {
      2: { lines: ['Can I film you? Don’t answer, I’m filming.', 'First blooper: you, mid-sneeze. That’s pure gold.', 'Here, my co-star. She insists she’s the lead.'], reward: { card: 'meggy' } },
      4: { lines: ['Every good video needs a star. Guess who. Bow!', 'My Director’s Cut. A card. Of me. Yeah, awkward.', 'Keep it safe, legend. It’s my best work.'], reward: { card: 'smg4' } },
    },
    quests: [
      { id: 'smg4_mark', title: 'Hit your mark',
        ask: ['I need an actor who hits her mark. Can you Sit?', 'Train Sit / Wait / Paw on the mat. Level 1 is enough!'],
        need: { skill: 'manners', level: 1 }, hint: 'Train Sit / Wait / Paw on the park mat to level 1, then talk to SMG4.',
        done: ['Sat first try! My friends take six takes. Six!', 'Petty cash. Don’t tell accounting. I’m accounting.'],
        reward: { points: 10, coins: 20 } },
      { id: 'smg4_craft', title: 'Craft services',
        ask: ['Emergency: catering has zero bone biscuits. Career over.', 'Bring me a biscuit? The fridge Market sells them.'],
        need: { give: 'biscuit' }, hint: 'Bring SMG4 a bone biscuit (buy one at the fridge Market).',
        done: ['Biscuit! Lifesaver. *crunch* Cut, everybody, that’s lunch.', 'Okay, you’ve earned a bonus. Union rules.'],
        reward: { points: 10, coins: 30 } },
      { id: 'smg4_props', title: 'Props department',
        ask: ['Next video needs props. Sparkly. Buried. Extremely mysterious.', 'Dig up two sparkly spots. Finders keepers.'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to SMG4.',
        done: ['Two props! Under budget. Under the ground, even.', 'And this is an SMG4 plush. Don’t ask who made it.'],
        reward: { points: 10, toy: 'plush_smg4' } },
    ],
  },

  // Met at the Moonlit Circus Tent Gate (data/meetings.js pomni_jax), who visit it in the evening. Voices: docs/VOICES.md + CHARACTERS.md §4–5.
  // Hearts 2 / 4: small scenes, the Legendary cards at 4 (docs/CARDS.md "Duo"); a quest each, Jax's ends with the Pomni & Jax plush.
  pomni: {
    name: 'Pomni', zone: 'circus_gate', hours: [17 * 60, 22 * 60], spot: [180, 1070], size: 1.7,
    portrait: 'visitors/friend58_pomni', head: 'visitors/head_pomni', bubble: '#ffeef0',
    sprites: {
      idle: 'visitors/pomni', talk: 'visitors/pomni_talk', wave: 'visitors/pomni_wave', celebrate: 'visitors/pomni_celebrate',
      sulk: 'visitors/pomni_sulk', gift: 'visitors/pomni_gift', laugh: 'visitors/pomni_laugh', shy: 'visitors/pomni_shy',
      surprised: 'visitors/pomni_surprised', liked: 'visitors/pomni_liked', disliked: 'visitors/pomni_disliked', play: 'visitors/pomni_play',
      pet: 'visitors/pomni_pet', sit: 'visitors/pomni_sit', sleepy: 'visitors/pomni_sleepy', bye: 'visitors/pomni_bye',
      panic: 'visitors/pomni_panic', bow: 'visitors/pomni_bow' },
    likes: ['treats', 'pupmilk'], dislikes: ['bone'],
    lines: {
      greet: ['Um… hi. Was that a good hi? I practised.', 'Oh! You came back! People usually… never mind. Hi!', 'Hi! Only one tiny panic today. That’s a record!'],
      chat: ['Can we just sit? Sitting is safe. Probably.', 'Oh my god, I can’t do this. Okay. Doing it.', 'The tent’s bigger inside. I measured. Then it got bigger.', 'Have you seen an exit? Just asking. Very casually.', 'Jax says I worry too much. Jax is wrong. …Right?', 'You’re so calm. How? No, really, how? Sorry.', 'I like it when you’re here. The noise gets smaller.', 'That balloon is looking at me. It is. It absolutely is.'],
      hungry: ['Something growled! Was it the tent? Please be your tummy.'],
      sleepy: ['You’re yawning. Nap. I’ll keep watch. Nervously, but thoroughly.'],
      again: ['We talked today! Not complaining! I just need to recover.'],
      liked: ['For me? Really me? Oh. That’s actually really sweet.', 'I love it! Hide it. Jax can smell happiness.', 'You remembered what I like. Nobody does that. Thank you.'],
      ok: ['Thank you! I’ll keep it somewhere safe. Very, very safe.', 'So kind. Do I give something back? I’m panicking.'],
      disliked: ['Um… that’s a bone. I’m not a… thank you? Sorry!', 'Oh no. Is this a test? Did I fail it?'],
      giftAgain: ['You already gave me one today! Am I allowed two?'],
      bye: ['Bye, Lara! Um, thanks for staying. Nobody does that.', 'See you soon? Sorry. I mean, see you soon!', 'Watch the third tent pole. It moves. Bye!'],
      away: ['Pomni comes to the circus in the evening.'],
    },
    hearts: {
      2: { lines: ['Can I tell you something? I’m less scared of the tent now.', 'It’s mostly your fault. Sorry! The good kind of fault.'] },
      4: { lines: ['I made you something. Um… it’s me. On a card.', 'Jax says it looks nothing like me. Damn it, Jax!', 'It looks exactly like me. I checked. Please keep it.'], reward: { card: 'pomni' } },
    },
    quests: [
      { id: 'pomni_calm', title: 'A calm paw',
        ask: ['Um… could you teach me calm? Like, actually calm?', 'Learn Sit / Wait / Paw to level 2. I’ll copy you.'],
        need: { skill: 'manners', level: 2 }, hint: 'Train Sit / Wait / Paw on the park mat to level 2, then talk to Pomni.',
        done: ['You stayed so still. So did I! For whole seconds!', 'Here, a thank-you. Please don’t tell Jax I cried.'],
        reward: { points: 10, coins: 25 } },
    ],
  },
  jax: {
    name: 'Jax', zone: 'circus_gate', hours: [17 * 60, 22 * 60], spot: [535, 1070], size: 2.0,
    portrait: 'visitors/friend58_jax', head: 'visitors/head_jax', bubble: '#efe6fb',
    sprites: {
      idle: 'visitors/jax', talk: 'visitors/jax_talk', wave: 'visitors/jax_wave', celebrate: 'visitors/jax_celebrate',
      sulk: 'visitors/jax_sulk', gift: 'visitors/jax_gift', laugh: 'visitors/jax_laugh', shy: 'visitors/jax_shy',
      surprised: 'visitors/jax_surprised', liked: 'visitors/jax_liked', disliked: 'visitors/jax_disliked', play: 'visitors/jax_play',
      pet: 'visitors/jax_pet', sit: 'visitors/jax_sit', sleepy: 'visitors/jax_sleepy', bye: 'visitors/jax_bye',
      prank: 'visitors/jax_prank', jarswap: 'visitors/jax_jarswap' },
    likes: ['bone', 'treats'], dislikes: ['milk'],
    lines: {
      greet: ['Look what crawled in. Hey, fluffball.', 'Oh. You. I wasn’t waiting. I was standing. Nearby.', 'Perfect, a witness. You saw nothing. Obviously.', 'Fluffball! Hold this. Don’t ask what’s inside.'],
      chat: ['Heh. Nice fur. Did it come with instructions?', 'Relax, I’m a pain in the ass, not a monster.', 'I glued a coin to the floor. Pomni’s on minute eight.', 'I swapped the treat jars. Don’t look at the carrot one.', 'Pierrot stares at me. Constantly. Come get your mime.', 'The roof’s the best seat. Nobody looks up. Idiots.', 'You’re the only one here who isn’t annoying. Yet.', 'I didn’t save you a seat. It’s just empty. Shut up.', 'Pranked the ringmaster. He loved it. Ruined my whole day.'],
      hungry: ['Your stomach sounds like a dying trumpet. Go eat, fluffball.'],
      sleepy: ['You look like a melted marshmallow. Nap. I probably won’t doodle.'],
      again: ['That’s a full day’s worth of me. Shoo. Tomorrow.'],
      liked: ['Huh. Not garbage. Don’t look so proud.', 'Heh. You actually paid attention. Gross. …Thanks.', 'Okay, that’s good. Damn. You’re good at this.'],
      ok: ['Meh. I’ll eat it. Not thanking you. …Thanks.', 'Free food. My favourite flavour.'],
      disliked: ['Milk? What am I, a kitten? Pass.', 'Seriously? Lucky you’re cute, or this goes on Pomni.'],
      giftAgain: ['One a day, dummy. Fine, you’re keen. Tomorrow.'],
      bye: ['Later, fluffball. Don’t miss me. Or do.', 'Yeah, yeah, bye. Close the flap. Not that I care.', 'Off you go. Check your tail later. No reason.'],
      away: ['Jax hangs around the circus in the evening.'],
    },
    hearts: {
      2: { lines: ['Stop sniffing my shoes, fluffball. They’re new.', '…Fine. One sniff. You’re lucky I’m bored.'] },
      4: { lines: ['Here. A card. It’s me. Obviously the cool one.', 'Don’t make it weird. Pomni drew the hat. Not me.', '…You can stick around. That’s all you get.'], reward: { card: 'jax' } },
    },
    quests: [
      { id: 'jax_snack', title: 'Snack run',
        ask: ['Fluffball. I need a chew bone. For a thing. Legal.', 'The fridge Market. Chop chop. …Please. Don’t make it weird.'],
        need: { give: 'bone' }, hint: 'Bring Jax a Chew bone (buy one at the fridge Market).',
        done: ['Heh. Not bad. Mine now. Touch it and regret it.', 'Also, a plush of me and Pomni. She made it. Whatever.'],
        reward: { points: 10, toy: 'plush_duo' } },
    ],
  },

  // The Grinch + Max (docs/CHARACTERS.md 8 and 9; met in the Christmas scene or the park bench, data/meetings.js). All off with the Christmas batch (data/seasons.js).
  grinch: {
    name: 'The Grinch', zone: 'park', hours: [22 * 60, 24 * 60], spot: [503, 1280], size: 2.0, fixedSize: true, off: CHRISTMAS_OFF,
    portrait: 'visitors/friend58_grinch', head: 'visitors/head_grinch', bubble: '#e3f5e1',
    sprites: {
      idle: 'visitors/grinch', talk: 'visitors/grinch_talk', celebrate: 'visitors/grinch_celebrate', annoyed: 'visitors/grinch_annoyed', laugh: 'visitors/grinch_laugh',
      gift: 'visitors/grinch_gift', liked: 'visitors/grinch_liked', disliked: 'visitors/grinch_disliked', sulk: 'visitors/grinch_sulk',
      sneak: 'visitors/grinch_sneak', santa: 'visitors/grinch_santa', santagift: 'visitors/grinch_santagift' },
    likes: ['egg', 'chicken', 'biscuit'], dislikes: ['honey', 'treats'],
    lines: {
      greet: ['Oh. It’s you. The sniffing one. Wonderful.', 'Pup. You’re early. I’m not ready. Ever.', 'Stop wagging. Some of us are committed to misery.'],
      chat: ['Too bright. Too jingly. Who approved all this joy?', 'I’m not smiling. My face is cramping.', 'Max likes you. Max has terrible taste. Stay anyway.',
        'Who the hell hung bells here? Show me.', 'Fine. Sit. Quietly. Like a furry paperweight.', 'Rain. Finally, weather that understands me.', 'I saved you the dry spot. Don’t read into it.'],
      hungry: ['Your tummy’s louder than carol singers. Feed it, pup.'],
      sleepy: ['You’re drooping. Nap. I’ll growl at anyone cheerful.'],
      again: ['That was a year’s worth of chatting. Tomorrow.'],
      liked: ['Fine. This sits next to my pancakes. High honour.', 'Hmph. Not terrible. Max wants half. Typical.', '…It’s good. Stop looking at me like that.'],
      ok: ['Food. I’ll allow it. No speech.', 'Thanks. Tell anyone and I’ll deny everything.'],
      disliked: ['Hell no. Too sweet. Take it away.', 'Ugh. That tastes like a damn greeting card.'],
      giftAgain: ['One gift a day, pup. I need time to be suspicious.'],
      bye: ['Go. Shoo. …Come back, though. Quietly.', 'Bye, pup. Avoid cheerful people. It’s catching.', 'Leave. Max is getting attached. Only Max.'],
      away: ['The Grinch visits the park in the evening, with Max.'],
    },
    hearts: {
      2: { lines: ['Fine. I’m interested. A little. Don’t touch the sack.', '…What sack? There is no sack.'] },
      4: { lines: ['Max likes you more than me. Disgusting. Understandable.', 'Here. A card. Me, looking grumpy. Museum quality.'], reward: { card: 'grinch' } },
    },
    quests: [
      { id: 'grinch_quiet', title: 'Quiet, please',
        ask: ['Pup. I’m napping. Nobody breathes loudly. Especially you.', 'Learn Sit / Wait / Paw to level 2. Stay still.'],
        need: { skill: 'manners', level: 2 }, hint: 'Train Sit / Wait / Paw on the park mat to level 2, then talk to the Grinch.',
        done: ['Not a peep. Suspicious. …Well done, pup.', 'Take this. Don’t spend it on bells.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_shiny', title: 'Something shiny',
        ask: ['Max’s collar is dull. A tragedy. Fix it.', 'Dig up two sparkly spots, pup. Chop chop.'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to the Grinch.',
        done: ['Shiny. Max will pretend not to love it.', 'Here. Don’t tell anyone I’m generous.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_treat', title: 'Max\'s treat',
        ask: ['Max deserves a treat. Not me. Max. Obviously.', 'Bring a bone biscuit. The fridge Market sells them.'],
        need: { give: 'biscuit' }, hint: 'Bring the Grinch a bone biscuit (buy one at the fridge Market).',
        done: ['A biscuit! Max, look. …I never said “look”.', 'And a plush of us. Max insisted. I’m furious.'],
        reward: { points: 10, toy: 'plush_grinch' } },
    ],
  },
  max: {
    name: 'Max', zone: 'park', hours: [22 * 60, 24 * 60], spot: [384, 1288], size: 1.25, fixedSize: true, off: CHRISTMAS_OFF,
    portrait: 'visitors/friend58_max', head: 'visitors/head_max', bubble: '#fff1d6',
    sprites: {
      idle: 'visitors/max', celebrate: 'visitors/max_happy', liked: 'visitors/max_happy', wave: 'visitors/max_happy', bye: 'visitors/max_happy', laugh: 'visitors/max_happy',
      talk: 'visitors/max_tilt', surprised: 'visitors/max_tilt', sulk: 'visitors/max_sad', disliked: 'visitors/max_sad', sleepy: 'visitors/max_sleep',
      trot: 'visitors/max_trot', antlers: 'visitors/max_antlers' },
    likes: ['bone', 'biscuit'], dislikes: [],
    lines: {
      greet: ['Woof! [wag]', '*trots over, tail going round and round*', '*drags the Grinch over by one sleeve* Woof!'],
      chat: ['[head tilt]', '*sniff sniff* …Woof!', '[roll eyes at the Grinch]', '[sigh] …Woof.', '*brings you one of the Grinch’s socks* Woof.'],
      hungry: ['*tummy rumble* Woof?'],
      sleepy: ['*yawn* …woof.'],
      again: ['[sigh] Woof. Tomorrow?'],
      liked: ['Woof woof! [wag]', '*spins in a circle, then bows*', '*hides it from the Grinch, looks innocent* Woof.'],
      ok: ['Woof. [wag]'],
      disliked: ['[head tilt] …Woof?'],
      giftAgain: ['*gently nudges the gift back* Woof.'],
      bye: ['Woof! [wag]', '*one last tail wag*'],
      away: ['Max visits the park in the evening, beside the Grinch.'],
    },
    hearts: {
      2: { lines: ['Woof! [wag]', '*drops his favourite stick at your paws*'] },
      4: { lines: ['*curls up beside you, sighs happily*', '*nudges a card toward you* Woof.'], reward: { card: 'max' } },
    },
    quests: [],
  },
};
