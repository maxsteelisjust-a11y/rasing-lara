// Visitors (DESIGN §7): famous friends with a day of their own. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: how many quests a friend finishes with her on one day, points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they and Lara met: their quests end and their big scenes play there; when they are where: data/timetables.js), size = height next to
//   Lara (before the "Visitor size" setting, data/roomFit.js; fixedSize = the setting leaves them as they are), portrait (Friends page fallback), head = dialogue head pictures (head + '_neutral' / '_happy' / '_annoyed'), bubble = their speech bubble tint (docs/VOICES.md), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label, icon }: throws an orb Lara fetches; any other kind = their own game in data/playGames.js), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (the one heard longest ago is next, systems/talks.js; how long: docs/VOICES.md). Hello, chat and goodbye by hearts stand in data/friendLines.js, small talks in data/talks.js. A line that names another
//   visitor is written { text, needs: id } and is skipped until Lara has met that one (the checker insists). hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), locked = data only (their place doesn't exist yet), quests = their chain in order: id, title, ask (lines), need (one of
//   { skill, level } | { give: foodId } | { dig: count } dug while the quest runs | { find: item (data/questItems.js), count }
//   lost in a zone while the quest runs), hint (what to do, shown in the Journal; nudge = said instead in the talk by someone
//   who doesn't speak), done (lines), reward ({ points, coins, toy }: a toy already owned turns into coins), after (a meeting id:
//   the quest waits until that scene has played), found (a data/meetings.js QUEST_SCENES id, played where the quest comes true).
//   Other needs, counted while the quest runs: { serve: n } that visitor at the bakery (right: the right tray; flawless: and no wrong
//   piece touched; order: exactly that; from = only from this hour on, and then nobody else comes in) | { great: n } three-star customers | { clean: n } shifts without a wrong tray |
//   { goose: n } shifts with the goose barked off | { craft: n } things reshaped | { visit: place } go there, a zone or a room of the house (plays `found`).
//   { act: n, game (data/acts.js id), stars } n shows of that circus act with at least so many stars.
//   den = their own place, once it is open (data/zones.js `opens`): { zone, spot }; no spot = they walk about there (Mahito round his burrow).
//   out = the picture (a sprite) they walk about with in the park and in town, when their usual one has furniture in it (Vox and his armchair).
//   festive = what they wear while a season is on: { season (data/seasons.js), look: a sprite } (systems/whereabouts.js).
//   loner = keeps out of big groups: never at movie night or the picnic, no house piece or costume as a present, no present of theirs to steal (the Grinch and Max).
//   gate = what it waits for before it is offered ({ hearts, day (from this game day), hired (she works at the bakery), earned (they come to town), met (another visitor) }).
//   A line may also wait for hearts: { text, from: 6 }. The seven friends' 6-heart quests and closer lines: data/closeFriends.js, added at the bottom.
//   alone = handed in only when nobody else is around. reward may also hold { card, food, recipe }.
//   A silent visitor (silent) has `speaks`: the quest after which they talk, but only alone with her; a line is then { text: the mime, words: said alone }.
// MOMENTS / MOMENT_FALLBACK: which standing picture a kind of line shows (scenes/visitors.js pose()). A visitor's `sprites` may hold
//   any of the standard moments: idle talk wave celebrate sulk gift laugh shy surprised liked disliked play pet sit sleepy bye
//   (+ their own signatures). A moment a visitor has no picture for falls back along MOMENT_FALLBACK, then stays standing.
// MOODS: which dialogue head (head_<id>_<mood>, ui/dialogue.js) each kind of line shows. A single line can pick its own
// mood with a tag at its start: '[annoyed] Ugh, the signal…'. Moods: neutral happy annoyed surprised shy (= sad); neutral when a mood has no picture.
export const MOODS = { greet: 'happy', chat: 'neutral', again: 'neutral', hungry: 'surprised', sleepy: 'neutral', liked: 'happy', ok: 'neutral', treat: 'happy',
  disliked: 'annoyed', giftAgain: 'shy', playStart: 'happy', playDone: 'happy', playAgain: 'neutral', bye: 'happy', away: 'neutral',
  ask: 'neutral', hint: 'neutral', done: 'happy', heart: 'happy' };

export const MOMENTS = { greet: 'wave', chat: 'talk', again: 'shy', giftAgain: 'shy', sleepy: 'sleepy', hungry: 'surprised',
  liked: 'liked', treat: 'liked', disliked: 'disliked', playDone: 'laugh', bye: 'bye', done: 'celebrate', heart: 'celebrate' };
export const MOMENT_FALLBACK = { liked: ['celebrate'], disliked: ['annoyed', 'sulk'], laugh: ['celebrate'], bye: ['wave'], play: ['throw'], talk: ['wave'], sleepy: ['sit'] };

import { CLOSER, CLOSE_QUESTS, LATER_QUESTS } from './closeFriends.js';
import { FRIEND_LINES, byHearts } from './friendLines.js';

export const FRIENDSHIP = { quests: 2, perHeart: 10, max: 10, talk: 2, play: 3, gift: { treat: 7, liked: 5, ok: 2, disliked: 0 }, ownedToyCoins: 30 };

/** Friendship points as hearts. */
export const heartsOf = (points) => Math.min(FRIENDSHIP.max, Math.floor(points / FRIENDSHIP.perHeart));

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', size: 1.9,
    portrait: 'visitors/friend58_gojo', head: 'visitors/head_gojo', bubble: '#e6f2ff',
    sprites: { idle: 'visitors/gojo', sulk: 'visitors/gojo_sulk', shy: 'visitors/gojo_shy', surprised: 'visitors/gojo_surprised', liked: 'visitors/gojo_liked', disliked: 'visitors/gojo_disliked', sit: 'visitors/gojo_sit', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
    play: { kind: 'orb', label: 'Orb fetch', icon: '🔮' },
    den: { zone: 'gojo_academy', spot: [190, 960] },
    likes: ['treats', 'honey', 'biscuit'], dislikes: ['carrot', 'chicken'],
    lines: {
      hungry: ['That was your stomach? Go eat, kiddo. Teacher’s orders.'],
      sleepy: ['Eyes closing, huh? Nap. I’ll keep watch. Obviously.'],
      again: ['That’s your Gojo ration for today. Tomorrow, kiddo.', 'Greedy. I respect it. Come back tomorrow, okay?'],
      liked: ['Finally, a student who understands how grades work.', 'For me? Correct answer. Full marks, kiddo.', 'Yes! My other students only bring me complaints. In writing now. Very organised.'],
      ok: ['Hmm. Six out of ten. Nine if you can convince Daddy to put icing on it.', 'A present? Cute. Next time, add sugar.'],
      disliked: ['That? To the strongest? Bold. Foolish, but bold.', 'Nope. My Infinity won’t even let that near me.', 'Oh, wow. You got past Infinity. It wanted a second opinion on how bad that is.'],
      giftAgain: ['One a day. Yes, I’m spoiled. Rules are rules.'],
      playStart: ['Watch this. Orb! Yes, it glows. No, don’t lick it.', 'Infinity fastball! Try to keep up, weakling.'],
      playDone: ['Fast! Almost as fast as me. Almost.', 'Good girl! Second best in the world. I’m first.'],
      playAgain: ['My arm’s resting. Even legends rest the arm. Tomorrow.'],
      away: ['Gojo comes to the park in the daytime.'],
      treat: ['Sweet cream mochi?! Kiddo, you absolute genius.', 'This is why you’re my favourite. Don’t tell the panda.'],
    },
    hearts: {
      2: { lines: ['You’re fun, kiddo. That’s rare. Don’t waste it.', 'Meet my student. He’s a panda. Yes, really.'], reward: { card: 'panda' } },
      4: { lines: ['Congratulations, kiddo. You’re officially my student. Here’s your certificate.', 'Yes, it’s a card with my face on it. Turn it over.', 'My signature. Pretty big, right? Your name’s in the little loop.'], reward: { card: 'gojo' } },
      6: { lines: ['You know what I noticed the first day? You kept looking at where I put my feet. Everybody else looks at the blindfold.', 'You were working out how to knock me over. Keep it up, Lara. One day I’ll actually have to move.', 'Here. A radio demon. Watch the smile. If you’re waiting for it to change before you make your move, you’ve lost.'], reward: { card: 'alastor' } },
    },
    quests: [
      { id: 'gojo_jump', title: 'Show me a jump',
        ask: ['Can you jump, kiddo? Real hurdles, not sofa ones.', 'Get Jump to level 1 at the training ring in the park, then come see me. I’ll be the tall one doing absolutely nothing.'],
        need: { skill: 'jump', level: 1 }, hint: 'Train Jump in the training ring to level 1, then talk to Gojo.',
        done: ['You looked past the hurdle just before you jumped. See? You land where you look. That’s why I stood over there. Hard to look anywhere else.', 'Here. Spend it on treats. Teacher’s orders.'],
        reward: { points: 10, coins: 20 } },
      { id: 'gojo_sweets', title: 'Something sweet',
        ask: ['I’m starving. By starving, I mean sugar. Urgently.', 'Bring me a Treat jar? The fridge Market has them.'],
        need: { give: 'treats' }, hint: 'Bring Gojo a Treat jar (buy one at the fridge Market).',
        done: ['A whole jar! You’re officially top of the class.', '*munch* Top of a class of one. Still counts. Here, lunch money. I ate the lunch.'],
        reward: { points: 10, coins: 30 } },
      { id: 'gojo_friend', title: 'Treasure hunters',
        ask: ['New lesson, kiddo. The ground sparkles, you dig, everybody claps. Boring. Today the ground lies to you, and so do I.', 'Two cracks in the park. Follow your nose, not my finger. My finger is very convincing.'],
        need: { dig: 2 }, beats: true, hint: 'Dig up 2 sparkly cracks in the park, then talk to Gojo.',
        done: ['Your nose knew before you did. Both times. You just kept looking at my finger.', 'Here, a Gojo plush. Squeeze him if you need a second opinion. He agrees with me.'],
        reward: { points: 10, toy: 'plush_gojo' } },
      { id: 'gojo_secret', title: 'The strongest dessert', gate: { earned: true },
        ask: ['I’m ordering the strongest dessert known to man.', 'Serve me at the bakery tonight. Every single extra, kiddo. I want the person behind me to have to sit down.'],
        need: { serve: 1, right: true }, hint: 'Serve Gojo at the bakery, with every one of his extras.',
        done: ['Every extra. Flawless. Did you see the guy behind me? He had to sit down.', 'You get my ramen recipe. The first step is to finish dessert. I’ll demonstrate.'],
        reward: { points: 10, recipe: 'ramen' } },
    ],
  },

  // Met through data/meetings.js (DESIGN §7.1). No quest chains yet; lines follow docs/CHARACTERS.md + docs/VOICES.md.
  mahito: {
    name: 'Mahito', zone: 'park', den: { zone: 'mahito_burrow', spot: [520, 1160] }, size: 1.9,
    portrait: 'visitors/friend58_mahito', head: 'visitors/head_mahito', bubble: '#e9f5e6',
    sprites: { idle: 'visitors/mahito_smirk', sulk: 'visitors/mahito_sulk', shy: 'visitors/mahito_shy', surprised: 'visitors/mahito_surprised', liked: 'visitors/mahito_liked', disliked: 'visitors/mahito_disliked', sit: 'visitors/mahito_sit', wave: 'visitors/mahito_laugh', celebrate: 'visitors/mahito_laugh', gift: 'visitors/mahito_offer_gift', plush: 'visitors/mahito_hold_plush' },
    play: { kind: 'string', label: 'Follow the string', icon: '🧵' },
    likes: ['berries', 'pumpkin', 'bone'], dislikes: ['rice', 'water'],
    lines: {
      hungry: ['Your soul goes all droopy when you’re hungry. Eat something.'],
      sleepy: ['Sleepy souls go soft, like warm clay. Nap. I’m watching.'],
      again: ['I’ve seen today’s shape. Bring me a new one tomorrow.'],
      liked: ['Ooh! Perfect. You know what I like. How unsettling.', 'For me? Hee hee… my soul did a little flip.', 'I love it. I might even keep it in one piece.'],
      ok: ['Hm. Plain. I’ll twist it into something fun.', 'A present. What a strange habit. Thank you, little one.'],
      disliked: ['Dull shape. Did your Daddy pick it? It feels like him.', 'Ew. Even I can’t squish that into something fun.'],
      giftAgain: ['Only one a day? What if I come back as somebody else?'],
      playStart: ['Pull that one, little one. Gently. Somebody’s having lunch on the other end.', 'I tied one to somebody. Sniff out who. Hee hee.'],
      playAgain: ['The strings are resting. So are their owners. Tomorrow.'],
      away: ['Mahito likes the park in the afternoon and evening.'],
      treat: ['No shape at all! Hee hee. You get me.', 'It could be anything. Like you, little one.'],
    },
    hearts: {
      2: { lines: ['I hid your ball, and when you found it your soul sparkled. Here, have this card. He only says rice-ball words.', 'Where’s your ball? Hee hee. You looked down at the card for a whole second.'], reward: { card: 'toge' } },
      4: { lines: ['I hid the ball again. This time your soul started wiggling before you found it. Right about when you looked at me.', 'Let’s see if I can make your soul wiggle without hiding anything. Look, little one. A card of me.', 'Ooh, there it goes! Come through the curtain next time. I’ll show you what I was doing on the other side.'], reward: { card: 'mahito' } },
    },
    quests: [
      { id: 'mahito_shapes', title: 'What is it really?', gate: { earned: true },
        ask: ['When you pick something up, how do you know it’s finished being whatever you found?', 'Come to my bench in the Curio Shop. Reshape two finds for me. They won’t mind. I asked one of them.'],
        need: { craft: 2 }, hint: 'Reshape 2 finds at Mahito’s bench in the Curio Shop.',
        done: ['I liked the first one. I think the second one liked you.', 'Here, your coins. I left them round so you can spend them.'],
        reward: { points: 10, coins: 25 } },
      { id: 'mahito_cake', title: 'It moved', gate: { earned: true, hearts: 3 },
        ask: ['I want a cake that squirms. Make it for me.', 'Serve me the right shape at the bakery. You might have to hold it still.'],
        need: { serve: 1, right: true }, hint: 'Serve Mahito the right shape at the bakery.',
        done: ['It wriggled the whole way down. Delicious.', 'Here are your coins. Did you feel it trying to get away? Good puppet.'],
        reward: { points: 10, coins: 30 } },
      { id: 'mahito_friend', title: 'Better this way', gate: { hearts: 4 },
        ask: ['Bring me a Pumpkin from the fridge Market. I want to see if I can make it smile without carving it.', 'Trust me. Nothing is best the way it started.'],
        need: { give: 'pumpkin' }, found: 'mahito_who_blinks', hint: 'Bring Mahito a Pumpkin (buy one at the fridge Market).',
        done: ['Better this way. See? Now it smiles back.', 'A little me. It blinks once. I won’t say when.'],
        reward: { points: 10, toy: 'plush_mahito' } },
    ],
  },
  vox: {
    name: 'Vox', zone: 'park', size: 2.0,
    portrait: 'visitors/friend58_vox', head: 'visitors/head_vox', bubble: '#fff1dc',
    sprites: { idle: 'visitors/vox_smug', talk: 'visitors/vox_talk', shy: 'visitors/vox_shy', surprised: 'visitors/vox_surprised', liked: 'visitors/vox_liked', disliked: 'visitors/vox_disliked', sit: 'visitors/vox_sit', wave: 'visitors/vox_smug', celebrate: 'visitors/vox_shop', glitch: 'visitors/vox_glitch', annoyed: 'visitors/vox_angry' },
    play: { kind: 'live', label: 'Lara Live', icon: '📺' },
    den: { zone: 'lara_live', spot: [235, 980] }, out: 'talk',
    likes: ['honey', 'pupmilk', 'treats'], dislikes: ['flour', 'egg'],
    lines: {
      again: ['No more airtime today, darling. I’m booked. Obviously.'],
      liked: ['Premium! At last, someone with taste. Shocking, darling.', 'Exquisite. Congratulations, you’re now a series regular.', 'Oh, that’s lovely. Give it to me again, slow motion.'],
      ok: ['Hm. Acceptable. We’ll fix it in the edit.', 'Naturally, I accept. We’ll tell the public I’m matching every donation. We won’t say with what.'],
      disliked: ['That? Darling, I’m a star, not a pantry.', 'Ahem. Bzzt. Cut that from the broadcast. Permanently.', '[annoyed] Are we clear? Good. Who the fuck let that get past Standards?'],
      giftAgain: ['One gift per episode, darling. Save it for the sequel.'],
      playStart: ['We’re live in three, two… Sit. Paw. Howl. Don’t blink.', 'Lara Live! Three cues, one star. Two, technically. Smile!'],
      playAgain: ['One show a day, darling. Scarcity. It’s called business.'],
      away: ['Vox does his show in the park in the daytime.'],
      treat: ['My own face. Edible. Darling, finally, good taste.', 'I’m delicious. I always suspected it. Thank you.'],
    },
    hearts: {
      2: { lines: ['Darling, you’re invited to a taping! Wear something famous.', 'Every star needs a grumpy sidekick. Take the bartender.'], reward: { card: 'husk' } },
      4: { lines: ['Every time you bark, somebody makes money. Sign here and I’ll see to it that it’s somebody you know.', 'Paw print at the bottom. You keep the paw. I get the print, the bark and every squeak you make in your sleep.', 'Here’s your first piece of official merchandise. A card of me. Your percentage is on the back. Yes, darling, it’s blank.'], reward: { card: 'vox' } },
    },
    quests: [
      { id: 'vox_advert', title: 'Thirty seconds of fame',
        ask: ['Darling, I need a dog who sits on cue. Prime time.', 'Get Sit / Wait / Paw to level 2 at the training ring in the park, then come see me. Your understudy’s already there.'],
        need: { skill: 'manners', level: 2 }, found: 'vox_no_biscuit', hint: 'Train Sit / Wait / Paw in the training ring to level 2, then talk to Vox.',
        done: ['Perfect hold. Thirty seconds of pure me. And you.', 'Your fee. Don’t spend it all on dignity.'],
        reward: { points: 10, coins: 30 } },
      { id: 'vox_ratings', title: 'Numbers don’t lie', gate: { hired: true },
        ask: ['Your bakery has ratings, darling. They’re so low they were hiding under mine.', 'Give five customers three-star service at the bakery. I’ll be there for the miraculous turnaround. Look surprised when I take the credit.'],
        need: { great: 5 }, hint: 'Give 5 customers a 3-star service at the bakery.',
        done: ['Numbers up! I take full credit, naturally. …Darling. Look surprised.', 'A cut of the profits. A tiny, tiny cut.'],
        reward: { points: 10, coins: 40 } },
      { id: 'vox_friend', title: 'One viewer', gate: { earned: true, hearts: 4 },
        ask: ['Start a shift at the bakery after nine tonight, darling. I’m coming in without a camera crew.', 'Serve me yourself. I’m testing a new format. One viewer, close enough to see if the smile slips.'],
        need: { serve: 1, from: 21 }, hint: 'Start a shift at the bakery after 21:00 and serve Vox. Nobody else comes in.',
        done: ['Well? At what point did you want to change the channel? …You were watching my tie? Get my tailor on the phone.', 'A plush of me. Limited edition. There are nine thousand of them.'],
        reward: { points: 10, toy: 'plush_vox' } },
    ],
  },
  pierrot: {
    name: 'Pierrot', silent: true, speaks: 'pierrot_table', zone: 'park',   // mime only; after quest 2 words too, but only alone with her (docs/VOICES.md)
    den: { zone: 'circus_stage', spot: [250, 1010] }, size: 1.9,
    portrait: 'visitors/friend58_pierrot', head: 'visitors/head_pierrot', bubble: '#ffe8ee',
    sprites: { idle: 'visitors/pierrot', sulk: 'visitors/pierrot_sulk', shy: 'visitors/pierrot_shy', surprised: 'visitors/pierrot_surprised', liked: 'visitors/pierrot_liked', disliked: 'visitors/pierrot_disliked', sit: 'visitors/pierrot_sit', wave: 'visitors/pierrot_bow', celebrate: 'visitors/pierrot_juggle', gift: 'visitors/pierrot_offer_gift', bye: 'visitors/pierrot_farewell', flyers: 'visitors/pierrot_flyers', plaster: 'visitors/pierrot_plaster' },
    likes: ['berries', 'biscuit', 'honey'], dislikes: ['chicken', 'carrot'],
    lines: {
      again: [{ text: '*bows, and stays bowed until you leave* 🌙', words: '*stays bowed until you leave* …Tomorrow. 🌙' }],
      liked: [{ text: '*presses the gift to his heart, eyes shining* ♥ ♥', words: 'For me? …I will keep it forever. Forever.' }, '*holds it, looks at you, holds it tighter* 🎁 ♾️', { text: '*shows it to everyone else, very smug* ♥', words: '*shows it to the lamp, the bench and the moon, very smug* …Mine. ♥' }],
      ok: ['*bows, hides it somewhere only he knows* 🌸'],
      disliked: [{ text: '*a tiny hurt frown, forgives you instantly* 🥺 ♥', words: '*a tiny frown, forgives you instantly* …Mm. ♥' }, '*pretends it weighs a ton, smiling too hard* 💦'],
      giftAgain: ['*shakes his head, then offers one back to you* 🌙'],
      away: ['Pierrot comes to the park in the evening.'],
      treat: [{ text: '*holds the tart like it is your paw* ♥ ♾️', words: 'For me. I will never eat it.' }, { text: '*sets a tiny table, saves you the chair* 🥧 ♥', words: 'Sit with me, little star.' }],
    },
    hearts: {
      2: { lines: ['*leaves one flower by your paws, then eleven more* 🌸', '*hands you a card with a flourish* ✨'], reward: { card: 'caine' } },
      4: { lines: ['*a juggling show with one seat: yours. He hid the other chairs* 🎈 ✨', { text: '*presents his own card, suddenly nervous* 🃏 ♥ ❓', words: '*presents his own card, nervous* …Keep me? ♥' }], reward: { card: 'pierrot' } },
    },
    quests: [
      { id: 'pierrot_flyers', title: 'Lost flyers', after: 'pierrot',
        ask: ['*shows four fingers, then points all around the street* 📄 ❓'],
        need: { find: 'flyer', count: 4 }, found: 'pierrot_count',
        hint: 'Find 4 lost flyers around the town street.', nudge: '*shows four fingers, then points down the street* 📄 ❓',
        done: ['*counts the flyers, then counts them all again* 📄 ✨', '*counts your paws too. Four. Such relief.* 🐾 ♥'],
        reward: { points: 10, coins: 25 } },
      { id: 'pierrot_table', title: 'A table for one', gate: { hired: true }, alone: true,
        ask: ['*sets a tiny table with one chair, looks at you* 🍽️ ♥', '*mimes a little tart with berries, hopes* 🥧 🍓'],
        need: { serve: 1, order: ['tart', 'berry'], right: true },
        hint: 'Serve Pierrot a Berry Tart at the bakery.', nudge: '*mimes a berry tart, glances at the bakery* 🥧 🍓', later: '*looks at the others, a finger on his lips* 🤫 🌙',
        done: ['*the shop empties. He sits, very still* 🕯️', 'You came back.', 'They never come back.', 'Thank you, little star.'],
        reward: { points: 10, coins: 25, food: 'treat_pierrot' } },
      { id: 'pierrot_goose', title: 'It returns', gate: { hired: true },
        ask: [{ text: '*mimes a goose honking, points at the door* 🪿', words: 'It will come back. The goose.' }, { text: '*holds up a rubber chicken, very serious* 🐔 ⚔️', words: 'I will protect you. With this.' }],
        need: { goose: 2 }, hint: 'Chase the goose off in 2 bakery shifts. Pierrot “guards” the door.', nudge: '*practises with the rubber chicken. It squeaks* 🐔',
        done: [{ text: '*waves the rubber chicken at the empty door* 🐔 ✨', words: 'It did not fear the chicken. …Then it looked at my face.' }, { text: '*presents a goose card like a trophy* 🪿 🃏', words: 'For you. He will not need it.' }],
        reward: { points: 10, card: 'goose_attack' } },
      { id: 'pierrot_friend', title: 'The smallest show', gate: { hearts: 4, day: 3 },
        ask: [{ text: '*mimes curtains, one seat, the circus tent* 🎭 ♥', words: 'Come to the circus stage. One seat. Yours.' }],
        need: { visit: 'circus_stage' }, found: 'pierrot_puppets', hint: 'Visit the Circus Stage while this quest runs.', nudge: '*taps one little ticket, points at the tent* 🎫 🎪',
        done: [{ text: '*three finger puppets bow to you alone* 🐶 🤡 🪿', words: 'The goose is voted out. Unanimously.' }, { text: '*gives you a tiny stuffed clown* 🧸 ♥', words: 'Keep me close, little star.' }],
        reward: { points: 10, toy: 'plush_pierrot' } },
    ],
  },
  // Met through data/meetings.js (the park buffers, day 6 + 2 digs). Lines: docs/VOICES.md SMG4; hearts + quests: docs/CHARACTERS.md §7.
  smg4: {
    name: 'SMG4', zone: 'park', size: 1.7,
    portrait: 'visitors/friend58_smg4', head: 'visitors/head_smg4', bubble: '#dcf6f2',
    sprites: {
      idle: 'visitors/smg4', talk: 'visitors/smg4_talk', wave: 'visitors/smg4_wave', celebrate: 'visitors/smg4_celebrate',
      sulk: 'visitors/smg4_sulk', gift: 'visitors/smg4_gift', laugh: 'visitors/smg4_laugh', shy: 'visitors/smg4_shy',
      surprised: 'visitors/smg4_surprised', liked: 'visitors/smg4_liked', disliked: 'visitors/smg4_disliked', play: 'visitors/smg4_play',
      throw: 'visitors/smg4_play', pet: 'visitors/smg4_pet', sit: 'visitors/smg4_sit', sleepy: 'visitors/smg4_sleepy', bye: 'visitors/smg4_bye',
      film: 'visitors/smg4_film', filmLow: 'visitors/smg4_film_low', startled: 'visitors/smg4_startled', edit: 'visitors/smg4_edit' },
    play: { kind: 'orb', label: 'Take two!', icon: '🔮' },
    den: { zone: 'glitch_studio', spot: [530, 990] },
    likes: ['biscuit', 'berries', 'treats'], dislikes: ['carrot', 'flour'],
    lines: {
      hungry: ['Your tummy just ruined my audio. Snack break, legend.'],
      sleepy: ['You’re half asleep. Great bit, but nap. That’s a wrap.'],
      again: ['We got the shot today. The sequel’s tomorrow.', 'My SD card is literally crying. Tomorrow, legend!'],
      liked: ['Craft services! You’re hired. Forever. No contract, sorry.', 'Snacks between takes? Top of the credits for you.', 'Oh hell yes, that’s the good stuff. Thanks, legend!'],
      ok: ['Cheers. I’ll have it while this renders. It’s at ninety-nine per cent, so I’ve got the weekend.', 'Not my usual, but free is free. Nice.'],
      disliked: ['Cut. Delete. Empty bin. Why the hell is it still in the cloud?', 'What the hell, legend. I’m a director, not a bin.'],
      giftAgain: ['One snack per scene, legend. Union rules.'],
      playStart: ['Okay, big smile. Three, two, one… take two!', 'Flash ball! Don’t blink, or you’ll miss your close-up.'],
      playDone: ['Perfect take! Save it three times. Last time I trusted a backup I got a JPEG of the word “backup”.', 'Nailed it first try. Why can’t my friends do that?'],
      playAgain: ['That’s enough footage. The editor is me. Tomorrow!'],
      away: ['SMG4 films in the park in the afternoon.'],
      treat: ['Spaghetti. In BREAD. Mario would commit crimes.', 'Holy shit. I was going to get a shot of that first. …Can we get another one?'],
    },
    hearts: {
      2: { lines: ['Can I film you? Don’t answer, I’m filming.', 'First blooper: you, mid-sneeze. That’s pure gold.', 'Here, my co-star. She insists she’s the lead.'], reward: { card: 'meggy' } },
      4: { lines: ['Got my Director’s Cut cards printed. I sent them one photo of me and a screenshot with a big red arrow saying “DO NOT USE THIS ONE”.', 'Guess which one they used.', 'Here. Limited edition. I’m driving down there to make bloody sure of that.'], reward: { card: 'smg4' } },
    },
    quests: [
      { id: 'smg4_mark', title: 'Hit your mark',
        ask: ['I need an actor who hits her mark. Can you Sit?', 'Train Sit / Wait / Paw to level 1 at the training ring in the park, then come talk to me. That’s already more rehearsal than the rest of the cast gets.'],
        need: { skill: 'manners', level: 1 }, found: 'smg4_the_x', hint: 'Train Sit / Wait / Paw in the training ring to level 1, then talk to SMG4.',
        done: ['You sat first try. It took Mario six takes and a diagram to get his arse on the right side of the chair.', 'Petty cash. Don’t tell accounting. I’m accounting.'],
        reward: { points: 10, coins: 20 } },
      { id: 'smg4_craft', title: 'Craft services',
        ask: ['I promised the crew bone biscuits. We’re out. The crew’s on strike. I’m the crew and I’m not budging.', 'Bring me a bone biscuit from the fridge Market before I start making demands.'],
        need: { give: 'biscuit' }, hint: 'Bring SMG4 a bone biscuit (buy one at the fridge Market).',
        done: ['Biscuit! Lifesaver. *crunch* …This is for dogs, isn’t it? …*crunch*', 'Strike’s over. Here’s your bonus. The union took a cut. I’m the union.'],
        reward: { points: 10, coins: 30 } },
      { id: 'smg4_props', title: 'Props department',
        ask: ['I’m shooting a nature documentary about two rocks fighting over a parking space. I need two props that look like they’ve been underground for a million years.', 'Dig up two sparkly cracks in the park, then come show me what you got. I’ll stick eyes on whatever comes out.'],
        need: { dig: 2 }, beats: true, found: 'smg4_two_garys', hint: 'Dig up 2 sparkly cracks in the park, then talk to SMG4.',
        done: ['Perfect. This one’s reversing in. This prick’s coming in nose first. That’s forty minutes of tension right there.', 'Here, an SMG4 plush. Squeeze it. If it says “move your fucking car”, I’ve put the wrong sound chip in.'],
        reward: { points: 10, toy: 'plush_smg4' } },
      { id: 'smg4_pasta', title: 'Prop food', gate: { earned: true },
        ask: ['I need two bakery orders for a before and after shot. Mario put the first one through a time machine and now I’ve got wheat.', 'Serve me twice at the bakery. I’m filming in real time, before that idiot invents farming.'],
        need: { serve: 2 }, hint: 'Serve SMG4 two orders at the bakery.',
        done: ['Great. Two matching shots. Hang on, why’s there a little Mario in the background teaching a caveman to plough?', 'The spaghetti recipe. Guard it with your life.'],
        reward: { points: 10, recipe: 'spaghetti' } },
    ],
  },

  // Met at the Moonlit Circus Tent Gate (data/meetings.js pomni_jax), who visit it in the evening. Voices: docs/VOICES.md + CHARACTERS.md §4–5.
  // Hearts 2 / 4: small scenes, the Legendary cards at 4 (docs/CARDS.md "Duo"); a quest each, Jax's ends with the Pomni & Jax plush.
  pomni: {
    name: 'Pomni', zone: 'circus_gate', den: { zone: 'circus_gate', spot: [210, 1126] }, size: 1.7,
    portrait: 'visitors/friend58_pomni', head: 'visitors/head_pomni', bubble: '#ffeef0',
    sprites: {
      idle: 'visitors/pomni', talk: 'visitors/pomni_talk', wave: 'visitors/pomni_wave', celebrate: 'visitors/pomni_celebrate',
      sulk: 'visitors/pomni_sulk', gift: 'visitors/pomni_gift', laugh: 'visitors/pomni_laugh', shy: 'visitors/pomni_shy',
      surprised: 'visitors/pomni_surprised', liked: 'visitors/pomni_liked', disliked: 'visitors/pomni_disliked', play: 'visitors/pomni_play',
      pet: 'visitors/pomni_pet', sit: 'visitors/pomni_sit', sleepy: 'visitors/pomni_sleepy', bye: 'visitors/pomni_bye',
      panic: 'visitors/pomni_panic', bow: 'visitors/pomni_bow' },
    likes: ['treats', 'pupmilk'], dislikes: ['bone'],
    lines: {
      hungry: ['Something growled! Was it the tent? Please be your tummy.'],
      sleepy: ['You’re yawning. Nap. I’ll keep watch. Nervously, but thoroughly.'],
      again: ['Okay, that’s all the conversation I can manage today. Any more and I start agreeing to things.'],
      liked: ['For me? Really me? Oh. That’s actually really sweet.', 'I love it! Hide it. Jax can smell happiness.', 'You remembered! I mentioned it once, halfway through a perfectly reasonable screaming fit.'],
      ok: ['Thanks. I’ll put it with my stuff. Apparently I have stuff here now. Hate that.', 'Wait, are we exchanging gifts? Oh god. How long was I supposed to have known about this?'],
      disliked: ['No. That was my face saying no before I could think of a nice way to say it.', 'Oh no. Is this a test? Did I fail it?'],
      giftAgain: ['You already gave me one today! Am I allowed two?'],
      away: ['Pomni comes to the circus in the evening.'],
      treat: ['Oh, it’s warm. For a second I thought it had a pulse.', 'It’s warm and it’s normal. I love it so much.'],
    },
    hearts: {
      2: { lines: ['Can I tell you something? I’m less scared of the tent now.', 'That’s your fault. It’s hard to be scared of something you’ve seen a puppy pee on.'] },
      4: { lines: ['I made you something. Um… it’s me. On a card.', 'Jax says it looks nothing like me. Damn it, Jax!', 'It looks exactly like me. I checked twice. See that tiny little smile? That’s me asking when I can leave. Here, it’s yours.'], reward: { card: 'pomni' } },
    },
    quests: [
      { id: 'pomni_calm', title: 'A calm paw',
        ask: ['Everyone keeps telling me to calm down. Okay. How? Do I get a demonstration or do we just keep yelling it at me?', 'Get Sit / Wait / Paw to level 2 at the training ring in the park, then come talk to me. I’m taking instructions from a dog. That’s where we are.'],
        need: { skill: 'manners', level: 2 }, found: 'pomni_in_and_out', hint: 'Train Sit / Wait / Paw in the training ring to level 2, then talk to Pomni.',
        done: ['I did it. I sat still. Then I started wondering who the hell we were waiting for.', 'Here’s your pay. If Jax asks, yes, I cried. He can find a new hobby.'],
        reward: { points: 10, coins: 25 } },
      { id: 'pomni_quiet', title: 'Just a normal shift', gate: { hired: true },
        ask: ['Can you do one shift where nothing goes wrong?', 'One bakery shift, every order right. I need proof it’s physically possible.'],
        need: { clean: 1 }, hint: 'Finish a bakery shift with every order right.',
        done: ['Nothing went wrong. NOTHING. Is that allowed?', 'Here. You earned these coins. I’m still waiting for the part where the oven starts clapping.'],
        reward: { points: 10, coins: 25 } },
      { id: 'pomni_exit', title: 'Looking for the exit', gate: { day: 6 },
        ask: ['I had a thought. What if the exit’s… underground?', 'Dig up two sparkly cracks in the park, then come tell me what you find. You’ve got a nose. I’ve been knocking on dirt.'],
        need: { dig: 2 }, beats: true, found: 'pomni_same_tree', hint: 'Dig up 2 sparkly cracks in the park, then talk to Pomni.',
        done: ['It’s a door to where I already am. Somebody sat down and MADE that. Somebody put little roses on it.', 'Here, take the coins. I’m keeping the locked one. At least that one was honest. …We try again Thursday.'],
        reward: { points: 10, coins: 30 } },
    ],
  },
  jax: {
    name: 'Jax', zone: 'circus_gate', den: { zone: 'circus_gate', spot: [610, 1130] }, size: 2.0,
    portrait: 'visitors/friend58_jax', head: 'visitors/head_jax', bubble: '#efe6fb',
    sprites: {
      idle: 'visitors/jax', talk: 'visitors/jax_talk', wave: 'visitors/jax_wave', celebrate: 'visitors/jax_celebrate',
      sulk: 'visitors/jax_sulk', gift: 'visitors/jax_gift', laugh: 'visitors/jax_laugh', shy: 'visitors/jax_shy',
      surprised: 'visitors/jax_surprised', liked: 'visitors/jax_liked', disliked: 'visitors/jax_disliked', play: 'visitors/jax_play',
      pet: 'visitors/jax_pet', sit: 'visitors/jax_sit', sleepy: 'visitors/jax_sleepy', bye: 'visitors/jax_bye',
      prank: 'visitors/jax_prank', jarswap: 'visitors/jax_jarswap' },
    likes: ['bone', 'treats'], dislikes: ['milk'],
    lines: {
      hungry: ['Your stomach sounds like a dying trumpet. Go eat, fluffball.'],
      sleepy: ['You look like a melted marshmallow. Nap. I probably won’t doodle.'],
      again: ['That’s a full day’s worth of me. Shoo. Tomorrow.'],
      liked: ['Huh. Not garbage. Don’t look so proud.', 'I’ll take two. Oh, you only brought one? Huh. I guess we’re both disappointed.', 'Damn. How many tricks did you have to do for this? I just stood here.'],
      ok: ['Sure, I’ll take it. I’m throwing out some of my stuff anyway. Mostly yours.', 'Free food. My favourite flavour.'],
      disliked: ['Pass. Put it back where you found it. Was it under something dead?', 'Seriously? Hold it up higher. I wanna see how far away Pomni can smell it.'],
      giftAgain: ['One a day, dummy. Come back at midnight. Bring a clock I can mess with.'],
      away: ['Jax hangs around the circus in the evening.'],
      treat: ['A burger bun. Heh. You know how long a guy’ll sit there waiting for the rest of his order?', 'You made this yourself? Here, sign the bag. I’m returning it for cash.'],
    },
    hearts: {
      2: { lines: ['Stop sniffing my shoes, fluffball. They’re new.', '…Fine. Left one. I stepped in something on the way over and I’m not getting down there to check.'] },
      4: { lines: ['Here. Stole you a card.', 'Yeah, it’s me. Stole it from me, too. You should’ve seen my face.', 'Keep it in your paw and look innocent. I’m about to report a theft.'], reward: { card: 'jax' } },
    },
    quests: [
      { id: 'jax_snack', title: 'Snack run',
        ask: ['Fluffball. I need a chew bone. For a thing. Legal.', 'Get it at the fridge Market. If they ask what happened to the last one, bark. You’re a dog. Use it.'],
        need: { give: 'bone' }, found: 'jax_on_a_string', hint: 'Bring Jax a Chew bone (buy one at the fridge Market).',
        done: ['Keep it. I’ll get another one and tie it to the back of Daddy’s slipper. Let’s see him teach you “stay” now.', 'Here. Plush of me and Pomni. Squeeze her side. Mine’s off duty.'],
        reward: { points: 10, toy: 'plush_duo' } },
      { id: 'jax_shift', title: 'Employee of the month', gate: { earned: true },
        ask: ['I’m gonna swap your labels. For science.', 'Serve me at the bakery. Right tray, first try, no wrong taps. Go on. I wanna see you read.'],
        need: { serve: 1, right: true, flawless: true }, hint: 'Serve Jax at the bakery: right tray, no wrong taps.',
        done: ['First try? Ugh, disgusting. Employee of the month.', 'Pizza recipe. Stole it. Don’t ask from who.'],
        reward: { points: 10, recipe: 'pizza' } },
    ],
  },

  // The Grinch + Max (docs/CHARACTERS.md 8 and 9; met when the Present Job starts at Christmas, data/presentJob.js, or on the park bench, data/meetings.js).
  grinch: {
    name: 'The Grinch', zone: 'park', size: 2.0, fixedSize: true, loner: true,
    festive: { season: 'christmas', look: 'santa' },
    den: { zone: 'grinch_den', spot: [180, 1110] },
    portrait: 'visitors/friend58_grinch', head: 'visitors/head_grinch', bubble: '#e3f5e1',
    sprites: {
      idle: 'visitors/grinch', talk: 'visitors/grinch_talk', celebrate: 'visitors/grinch_celebrate', annoyed: 'visitors/grinch_annoyed', laugh: 'visitors/grinch_laugh',
      gift: 'visitors/grinch_gift', liked: 'visitors/grinch_liked', disliked: 'visitors/grinch_disliked', sulk: 'visitors/grinch_sulk',
      sneak: 'visitors/grinch_sneak', santa: 'visitors/grinch_santa', santagift: 'visitors/grinch_santagift' },
    play: { kind: 'silence', label: 'Absolute silence', icon: '🤫' },
    likes: ['egg', 'chicken', 'biscuit'], dislikes: ['honey', 'treats'],
    lines: {
      hungry: ['Your tummy’s louder than carol singers. Feed it, pup.'],
      sleepy: ['You’re drooping. Nap. I’ll growl at anyone cheerful.'],
      again: ['That was a year’s worth of chatting. Tomorrow.'],
      playStart: ['Nap time. Nobody jingles. Nobody even breathes festively.', 'I’m closing my eyes. If it honks, it’s your fault.'],
      playDone: ['Hmph. That was nearly quiet.'],
      playAgain: ['One nap a day. I’m not a cat.'],
      liked: ['Fine. This sits next to my pancakes. High honour.', 'Hmph. Not terrible. Max wants half. Typical.', '…It’s good. Stop looking at me like that.'],
      ok: ['Food. I’ll allow it. No speech.', 'Thanks. Tell anyone and I’ll deny everything.'],
      disliked: ['Hell no. Too sweet. Take it away.', 'Ugh. That tastes like a damn greeting card.'],
      giftAgain: ['One gift a day, pup. I need time to be suspicious.'],
      away: ['The Grinch is with Max, at home or in the park.'],
    },
    hearts: {
      2: { lines: ['Fine. I’m interested. A little. Don’t touch the sack.', '…What sack? There is no sack.'] },
      4: { lines: ['Max gave you his side of the blanket. I’ve been asking for that side for nine years. Disgusting. Understandable.', 'Here. A card. Me, looking grumpy. Museum quality.'], reward: { card: 'grinch' } },
    },
    quests: [
      { id: 'grinch_quiet', title: 'Quiet, please',
        ask: ['Pup. I’m napping. Nobody breathes loudly. Especially you.', 'Learn Sit / Wait / Paw to level 2. Stay still.'],
        need: { skill: 'manners', level: 2 }, found: 'grinch_the_bell', hint: 'Train Sit / Wait / Paw in the training ring to level 2, then talk to the Grinch.',
        done: ['I slept. Eleven whole minutes. I woke up and hated nothing for a second. It was awful. …Well done, pup.', 'Take this. Don’t spend it on bells.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_shiny', title: 'Something shiny',
        ask: ['Max’s collar is dull. A tragedy. Fix it.', 'Dig up two sparkly spots, pup. Chop chop.'],
        need: { dig: 2 }, beats: true, hint: 'Dig up 2 sparkly cracks in the park, then talk to the Grinch.',
        done: ['Look at him. He’s walked past that puddle nine times to see himself. Disgusting. …Very shiny, though.', 'Here. Don’t tell anyone I’m generous.'],
        reward: { points: 10, coins: 30 } },
      { id: 'grinch_treat', title: 'Max’s treat',
        ask: ['Max deserves a treat. Not me. Max. Obviously.', 'Bring a bone biscuit. The fridge Market sells them.'],
        need: { give: 'biscuit' }, hint: 'Bring the Grinch a bone biscuit (buy one at the fridge Market).',
        done: ['Max! Biscuit! That’s my good… dog. That’s a dog. I own a dog.', 'He’s giving you his sock. It was my sock. I’m furious.'],
        reward: { points: 10, toy: 'chewed_sock' } },
    ],
  },
  max: {
    name: 'Max', zone: 'park', size: 1.25, fixedSize: true, loner: true,
    festive: { season: 'christmas', look: 'antlers' },
    den: { zone: 'grinch_den', spot: [545, 1070] },
    portrait: 'visitors/friend58_max', head: 'visitors/head_max', bubble: '#fff1d6',
    sprites: {
      idle: 'visitors/max', celebrate: 'visitors/max_happy', liked: 'visitors/max_happy', wave: 'visitors/max_happy', bye: 'visitors/max_happy', laugh: 'visitors/max_happy',
      talk: 'visitors/max_tilt', surprised: 'visitors/max_tilt', sulk: 'visitors/max_sad', disliked: 'visitors/max_sad', sleepy: 'visitors/max_sleep',
      trot: 'visitors/max_trot', antlers: 'visitors/max_antlers' },
    play: { kind: 'romp', label: 'Play with Max', icon: '🐕' },
    likes: ['bone', 'biscuit'], dislikes: [],
    lines: {
      hungry: ['*tummy rumble. Looks at the Grinch’s lunch. Looks at you. Fetches it* Woof?'],
      sleepy: ['*yawns, drags his blanket over, gives you the bigger half* …woof.'],
      again: ['[sigh] Woof. [looks at the moon]', '*rolls over and pretends to sleep*'],
      playStart: ['WOOF! [wag] [wag]', '*play bow* Woof woof!'],
      playDone: ['*flops down beside you* Woof.'],
      playAgain: ['*yawns, too tired to run* …Woof.'],
      liked: ['Woof woof! [wag]', '*spins in a circle, then bows*', '*hides it from the Grinch, looks innocent* Woof.'],
      ok: ['Woof. [wag]'],
      disliked: ['[head tilt] …Woof?'],
      giftAgain: ['*gently nudges the gift back* Woof.'],
      away: ['Max visits the park in the evening, beside the Grinch.'],
    },
    hearts: {
      2: { lines: ['Woof! [wag]', '*drops his favourite stick at your paws*'] },
      4: { lines: ['*curls up beside you, sighs happily. There’s a card under his chin. He isn’t supposed to have it*', '*nudges it toward you, then puts a leaf where it was* Woof.'], reward: { card: 'max' } },
      6: { lines: ['*falls asleep against you, one ear on your paw. The other ear is still on duty*', '*opens one eye: the Grinch is tucking a scarf round you both. Closes it again* …woof… zzz… [wag]'] },
      8: { lines: ['*digs a hole, looks at you, digs another beside it. Then climbs into yours*', 'Woof. [wag]'] },
      10: { lines: ['*puts his head on your back and stays there*', '[happy sigh] Woof.'] },
    },
    quests: [],
  },
};

for (const [id, pools] of Object.entries(FRIEND_LINES)) for (const [pool, lists] of Object.entries(pools)) VISITORS[id].lines[pool] = byHearts(lists);
for (const [id, lines] of Object.entries(CLOSER)) VISITORS[id].lines.chat.push(...lines);
for (const list of [CLOSE_QUESTS, LATER_QUESTS]) for (const [id, quest] of Object.entries(list)) VISITORS[id].quests.push(quest);
