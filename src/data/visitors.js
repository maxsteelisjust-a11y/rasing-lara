// Visitors (DESIGN §7): famous friends who come to a zone at set hours. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they come), hours [from, to] in game minutes, spot [x, y] where they stand, size = height next to
//   Lara, portrait (dialogue panel), bubble = their speech bubble tint (docs/VOICES.md), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label }: throws an orb Lara fetches), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (one is picked at random; follow docs/VOICES.md: about 12 words a bubble), hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), quests = their chain in order: id, title, ask (lines), need (one of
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
      meet: ['Yo! So you\'re the famous Lara. I approve.', 'I\'m Gojo. The strongest. Also great with puppies.', 'I\'m in the park in the daytime. Come say hi, kiddo.'],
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
};
