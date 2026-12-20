// Visitors (DESIGN §7): famous friends who come to a zone at set hours. Data only; systems/friends.js runs friendship
// and quests, scenes/visitors.js puts them in the zone, ui/dialogue.js + ui/visitorTalk.js do the talking.
// FRIENDSHIP: points per heart, most hearts, what each kind of moment gives (talk / play once a day, one gift a day).
// Each visitor:
//   name, zone (where they come), hours [from, to] in game minutes, spot [x, y] where they stand, size = height next to
//   Lara, portrait (dialogue panel), sprites (idle, wave, throw, celebrate, pet: pictures for moments), play = their
//   activity ({ kind: 'orb', label }: throws an orb Lara fetches), likes / dislikes = food ids (data/food.js) for gifts,
//   lines = pools in their voice (one is picked at random), hearts = scenes at 2 / 4 / 6 hearts: lines + reward
//   ({ card } from data/cards.js), quests = their chain in order: id, title, ask (lines), need (one of
//   { skill, level } | { give: foodId } | { dig: count } dug while the quest runs), hint (what to do, shown in the
//   Journal), done (lines), reward ({ points, coins, toy }: a toy already owned turns into coins).
export const FRIENDSHIP = { perHeart: 10, max: 10, talk: 2, play: 3, gift: { liked: 5, ok: 2, disliked: 0 }, ownedToyCoins: 30 };

export const VISITORS = {
  gojo: {
    name: 'Gojo', zone: 'park', hours: [9 * 60, 19 * 60], spot: [140, 444], size: 1.9,
    portrait: 'visitors/friend58_gojo',
    sprites: { idle: 'visitors/gojo', wave: 'visitors/gojo_wave', throw: 'visitors/gojo_throw_orb', celebrate: 'visitors/gojo_celebrate', pet: 'visitors/gojo_crouch_pet' },
    play: { kind: 'orb', label: 'Orb fetch' },
    likes: ['treats', 'honey', 'biscuit'], dislikes: ['carrot', 'chicken'],
    lines: {
      meet: ['Yo! So you’re the famous Lara. Pink, fluffy… I approve.', 'I’m Gojo. The strongest. Also very good with puppies.', 'I hang around the park in the daytime. Come say hi, okay?'],
      greet: ['Yo, Lara! Miss me?', 'There she is. My favourite fluffball.', 'Relax, I’m here. Nothing bad happens when I’m here.', 'Hey hey! Ready to have some fun?'],
      chat: ['You know, being the strongest gets lonely. Good thing you’re here.', 'Sweets are the best fuel. Trust me on that.', 'Your Daddy spoils you. As he should.', 'I could teach you a trick or two. Just saying.', 'Those cherry trees? I like to nap under them. Don’t tell anyone.'],
      again: ['We already chatted today, fluffball. Come back tomorrow!', 'More? I like the enthusiasm. Tomorrow, okay?'],
      liked: ['Ooh, is that for me? You get me, Lara.', 'Sweets! Now THIS is a gift.'],
      ok: ['Huh, thanks! I’ll keep it.', 'For me? That’s sweet. Not as sweet as candy, but sweet.'],
      disliked: ['Uh… vegetables? You’re lucky you’re cute.', 'I’ll… hold on to that. For science.'],
      giftAgain: ['One gift a day is plenty. Don’t spoil me. Okay, maybe a little.'],
      playStart: ['Ready? Catch this!', 'Infinity-speed throw! Go, Lara!'],
      playDone: ['Wow, fast! You’re almost as fast as me. Almost.', 'Good girl! That’s my fetch champion.'],
      playAgain: ['My arm needs a rest. Even the strongest naps. Tomorrow!'],
      bye: ['See ya, fluffball!', 'Later! Stay cute.', 'Bye bye! Don’t get into trouble without me.'],
      away: ['Gojo isn’t here right now. He comes to the park in the daytime.'],
    },
    hearts: {
      2: { lines: ['You know what, Lara? You’re fun.', 'Here. A friend of mine. Fast, cheeky… reminds me of me.'], reward: { card: 'cheeky_fox' } },
      4: { lines: ['Okay, it’s official. We’re friends.', 'I made something just for you. It’s me! On a card. Obviously the best one.'], reward: { card: 'gojo' } },
      6: { lines: ['I don’t say this often… you’re special, Lara.', 'Take this. A stag made of starlight. It suits you.'], reward: { card: 'starlight_stag' } },
    },
    quests: [
      { id: 'gojo_jump', title: 'Show me a jump',
        ask: ['So, can you jump? Real jumps, over a hurdle?', 'Train Jump on the mat and show me level 1. I’ll be watching!'],
        need: { skill: 'jump', level: 1 }, hint: 'Train Jump on the park mat to level 1, then talk to Gojo.',
        done: ['Look at that form! Not bad, not bad at all.', 'Here, a little reward. Don’t spend it all on treats. Or do.'],
        reward: { points: 10, coins: 20 } },
      { id: 'gojo_sweets', title: 'Something sweet',
        ask: ['I’m starving. And by starving I mean I want sweets.', 'Could you bring me a Treat jar? The Market by the fridge sells them.'],
        need: { give: 'treats' }, hint: 'Bring Gojo a Treat jar (buy one at the fridge Market).',
        done: ['A whole jar! You’re the best, Lara.', '*munch* Okay, I owe you one. Here!'],
        reward: { points: 10, coins: 30 } },
      { id: 'gojo_friend', title: 'Treasure hunters',
        ask: ['Wanna know a secret? This park is full of buried treasure.', 'Dig up two sparkly spots for me. Let’s see what you find!'],
        need: { dig: 2 }, hint: 'Dig up 2 sparkly cracks in the park, then talk to Gojo.',
        done: ['Two treasures! You’re a natural.', 'And this… is a Gojo plush. For your collection. You’re welcome.'],
        reward: { points: 10, toy: 'plush_gojo' } },
    ],
  },
};
