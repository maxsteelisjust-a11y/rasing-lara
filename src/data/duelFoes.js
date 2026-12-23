// The visitors as card-battle opponents (docs/CARDS.md §7, §13): data only. A visitor can be battled from FOE_HEARTS friendship hearts (systems/battles.js).
// Each foe: power (their hero power), cards = ten cards from their own world, their Legendary and their world's item among them. Everybody has the same three
// STEPS: beating one opens the next, and Daddy may always pick an easier one again (a Starter Deck manages step 1, the later ones ask for better cards).
// hearts = their own Hearts per step, for a foe whose deck is so strong that the usual ones would be unfair. Goal with a small collection (12 finds): Clever is won
// about half the time or better, Tricky 1 in 4 or better, for everybody.
// pal = a second visitor who fights beside them and joins in the talking (they have no battle of their own), name = what the two are called on the table.
// What they say in a battle is in data/banter.js, what a win gives in economy.js `duels`, which table mat it wins in data/duels.js MATS.
// A new visitor needs one entry here and one in banter.js. tools/test_duel.mjs plays them all and prints how hard each one is.
// LESSON = the guided first battle with Gojo: lent cards, few Hearts, and a tip the first time each moment comes (ui/duelTalk.js):
//   start picked placed = Lara's first turn · hurt late = when it happens · then `order`, one a turn.
import { VISITORS } from './visitors.js';

export const FOE_HEARTS = 2;

export const STEPS = [
  { level: 'gentle', hearts: 10 },
  { level: 'clever', hearts: 15 },
  { level: 'tricky', hearts: 17 },
];
/** The three steps against one visitor: STEPS with their own Hearts, if they have some. */
export const stepsOf = (id) => STEPS.map((s, i) => ({ ...s, hearts: FOES[id].hearts?.[i] ?? s.hearts }));

/** What an opponent is called on the table. */
export const foeName = (id) => FOES[id]?.name || VISITORS[id].name;

export const FOES = {
  // Jujutsu Kaisen
  gojo:    { power: 'moon', hearts: [10, 14, 15], cards: ['yuji', 'yuji', 'megumi', 'megumi', 'toge', 'panda', 'panda', 'gojo', 'happy_hop', 'gojo_blindfold'] },
  mahito:  { power: 'cuddle', hearts: [10, 12, 14], cards: ['yuji', 'yuji', 'megumi', 'megumi', 'toge', 'toge', 'panda', 'mahito', 'happy_hop', 'cosy_bow'] },
  // Hazbin Hotel
  vox:     { power: 'cuddle', cards: ['niffty', 'niffty', 'charlie', 'vaggie', 'husk', 'husk', 'alastor', 'vox', 'cosy_bow', 'alastor_microphone'] },
  // The Amazing Digital Circus. Pierrot has no cards of his own world, so he borrows the ringmaster and hands out presents.
  pomni:   { power: 'cuddle', cards: ['gangle', 'gangle', 'ragatha', 'ragatha', 'kinger', 'kinger', 'pomni', 'jax', 'warm_cuddle', 'gangle_comedy_mask'] },
  jax:     { power: 'cuddle', cards: ['gangle', 'gangle', 'zooble', 'zooble', 'ragatha', 'jax', 'pomni', 'tickle_time', 'tickle_time', 'gangle_comedy_mask'] },
  pierrot: { power: 'cuddle', hearts: [10, 14, 15], cards: ['gangle', 'gangle', 'ragatha', 'kinger', 'zooble', 'caine', 'pierrot', 'cosy_bow', 'gangle_comedy_mask', 'jingle_bell'] },
  // SMG4
  smg4:    { power: 'cuddle', cards: ['tari', 'tari', 'luigi', 'luigi', 'meggy', 'meggy', 'smg4', 'happy_hop', 'happy_hop', 'smg4_blue_cap'] },
  // The Grinch and Max fight as one. They have no other cards of their own world, so the rest is "borrowed", from everybody. And the bell, because somebody had to confiscate it.
  grinch:  { pal: 'max', name: 'The Grinch & Max', power: 'cuddle', hearts: [10, 14, 14], cards: ['tari', 'niffty', 'niffty', 'gangle', 'luigi', 'kinger', 'grinch', 'max', 'jingle_bell', 'cosy_bow'] },
};

export const LESSON = {
  who: 'gojo', level: 'gentle', hearts: 10, power: 'cuddle',
  day: 2,   // the first game day he teaches it
  cards: ['tari', 'niffty', 'gangle', 'gangle', 'luigi', 'luigi', 'kinger', 'cosy_bow'],
  deck: ['tari', 'tari', 'niffty', 'niffty', 'luigi', 'luigi', 'yuji', 'megumi', 'happy_hop', 'cosy_bow'],      // lent to Lara, so the tips always fit
  title: 'Lesson with Gojo',
  intro: 'Card battles, kiddo. I’m unbeatable, so I’ll hold back. A lot.',
  note: 'Gojo lends Lara a deck. After this lesson, friends with 2 hearts can be battled.',
  tips: {
    start: 'Tap the glowing card, kiddo. The ★ on it is the price.',
    picked: 'Now tap a glowing lane. That’s where it stands and fights.',
    placed: 'Look at you! Press End turn: your friends attack straight across.',
    hurt: 'You took a hit. Good Girl! heals 2 for one ★. Use it.',
    late: 'Sudden Death is next. Everybody starts losing 💗. So finish me. Try.',
    lanes: 'Empty lane across? The hit lands on the hero. Block mine. Hit me.',
    scoot: 'Once a turn a friend can scoot. Tap it, then another lane.',
    hold: 'Hold any card to see it big. Stuck? 💡 Hint knows things.',
  },
  order: ['lanes', 'scoot', 'hold'],
  won: 'You beat me. Me! I was holding back. Obviously. …Good girl.',
  lost: 'I won. Shocking, I know. Lesson passed anyway. Go bother the others.',
};
