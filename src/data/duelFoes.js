// The visitors as card-battle opponents (docs/CARDS.md §7, §13): data only. A visitor can be battled from FOE_HEARTS friendship hearts (systems/battles.js).
// Each foe: power (their hero power), cards = ten cards from their own world, their Legendary and their world's item among them. Everybody has the same four
// STEPS (the fourth plays by that friend's own silly rule, data/friendRules.js): beating one opens the next, and Daddy may always pick an easier one again (a Starter Deck manages step 1, the later ones ask for better cards).
// hearts = their own Hearts per step, so that everybody is fair. The goal (owner 25 Dec 2026) is for an ordinary player who makes mistakes (tools/test_duel.mjs ORDINARY): Gentle 80 to 92% (the
// Starter Deck at least 65%), Clever 60 to 65% and Tricky 55 to 60% with a small collection (12 finds), Friend's rules 55 to 60% with a good deck (45 finds). So a clever opponent has fewer Hearts than a silly one.
// prizes = per step the three cards Daddy chooses one from when it is beaten for the first time: Commons, Rares, then twice the item of a world or an Epic (systems/battleCards.js).
//   A card that comes out later may take a place here; a save that had beaten that step wins it once more (`again` in core/saveSteps.js).
// ruleCards = a stronger deck for the fourth step, for a friend whose usual one would be too easy there.
// pal = a second visitor who fights beside them and joins in the talking (they have no battle of their own), name = what the two are called on the table.
// What they say in a battle is in data/banter.js, what a win gives in economy.js `duels`, which table mat it wins in data/duels.js MATS.
// A new visitor needs one entry here and one in banter.js. tools/test_duel.mjs plays them all and prints how hard each one is.
// LESSON = the guided first battle with Gojo: lent cards, few Hearts, and a tip the first time each moment comes (ui/duelTalk.js):
//   start picked placed = Lara's first turn · hurt late = when it happens · then `order`, one a turn.
import { VISITORS } from './visitors.js';
import { LEVELS } from './duels.js';
import { FRIEND_RULES } from './friendRules.js';

export const FOE_HEARTS = 2;

export const STEPS = [
  { level: 'gentle', hearts: 10 },
  { level: 'clever', hearts: 15 },
  { level: 'tricky', hearts: 17 },
  { level: 'tricky', hearts: 15, rule: true, label: 'Friend’s rules' },
];
export const stepName = (i) => STEPS[i].label || LEVELS[STEPS[i].level].label;
/** The steps against one visitor: STEPS with their own Hearts, if they have some, and their rule on the last one. */
export const stepsOf = (id) => STEPS.map((s, i) => ({ ...s, hearts: FOES[id].hearts?.[i] ?? s.hearts, rule: s.rule ? FRIEND_RULES[id] : null, cards: (s.rule && FOES[id].ruleCards) || FOES[id].cards }));

/** What an opponent is called on the table. */
export const foeName = (id) => FOES[id]?.name || VISITORS[id].name;

export const FOES = {
  // Jujutsu Kaisen
  gojo:    { power: 'moon', hearts: [10, 12, 12, 14], cards: ['yuji', 'yuji', 'megumi', 'megumi', 'toge', 'panda', 'panda', 'gojo', 'happy_hop', 'gojo_blindfold'],
    prizes: [['yuji', 'megumi', 'gojo_day_off'], ['toge', 'panda', 'tickle_time'], ['gojo_blindfold', 'nanami', 'wishing_star'], ['alastor', 'caine', 'smg4_blue_cap']] },
  mahito:  { power: 'cuddle', hearts: [9, 11, 10, 11], cards: ['yuji', 'yuji', 'megumi', 'gojo_day_off', 'toge', 'toge', 'panda', 'mahito', 'happy_hop', 'cosy_bow'],
    prizes: [['yuji', 'megumi', 'cosy_bow'], ['toge', 'panda', 'golden_collar'], ['gojo_blindfold', 'wishing_star', 'vaggie'], ['nanami', 'caine', 'gangle_comedy_mask']] },
  // Hazbin Hotel
  vox:     { power: 'cuddle', hearts: [10, 14, 13, 16], cards: ['niffty', 'niffty', 'charlie', 'vaggie', 'husk', 'husk', 'alastor', 'vox', 'cosy_bow', 'alastor_microphone'],
    prizes: [['niffty', 'cosy_bow', 'warm_cuddle'], ['charlie', 'husk', 'golden_collar'], ['alastor_microphone', 'alastor', 'vaggie'], ['wishing_star', 'smg3', 'gangle_comedy_mask']] },
  // The Amazing Digital Circus. Pierrot plays with their cards too: his own circus is what he gives away, not what he hits with.
  pomni:   { power: 'cuddle', hearts: [8, 16, 15, 14], cards: ['gangle', 'gangle', 'ragatha', 'ragatha', 'kinger', 'kinger', 'pomni', 'jax', 'warm_cuddle', 'gangle_comedy_mask'],
    ruleCards: ['gangle', 'gangle', 'ragatha', 'zooble', 'zooble', 'caine', 'pomni', 'jax', 'golden_collar', 'gangle_comedy_mask'],
    prizes: [['gangle', 'kinger', 'warm_cuddle'], ['zooble', 'tickle_time', 'golden_collar'], ['gangle_comedy_mask', 'caine', 'wishing_star'], ['jester', 'alastor', 'smg4_blue_cap']] },
  jax:     { power: 'cuddle', hearts: [9, 13, 13, 13], cards: ['gangle', 'gangle', 'zooble', 'zooble', 'ragatha', 'jax', 'pomni', 'tickle_time', 'tickle_time', 'gangle_comedy_mask'],
    ruleCards: ['gangle', 'zooble', 'zooble', 'caine', 'ragatha', 'jax', 'pomni', 'tickle_time', 'golden_collar', 'gangle_comedy_mask'],
    prizes: [['gangle', 'ragatha', 'kinger'], ['zooble', 'tickle_time', 'meggy'], ['gangle_comedy_mask', 'caine', 'vaggie'], ['wishing_star', 'alastor', 'alastor_microphone']] },
  pierrot: { power: 'cuddle', hearts: [9, 11, 11, 11], cards: ['gangle', 'gangle', 'ragatha', 'kinger', 'zooble', 'caine', 'pierrot', 'cosy_bow', 'gangle_comedy_mask', 'jingle_bell'],
    prizes: [['ragatha', 'kinger', 'jingle_bell'], ['ticket_master', 'golden_ticket', 'charlie'], ['jester', 'gangle_comedy_mask', 'caine'], ['vaggie', 'alastor', 'gojo_blindfold']] },
  // SMG4
  smg4:    { power: 'cuddle', hearts: [10, 16, 14, 13], cards: ['tari', 'tari', 'luigi', 'luigi', 'meggy', 'meggy', 'smg4', 'happy_hop', 'happy_hop', 'smg4_blue_cap'],
    ruleCards: ['tari', 'tari', 'luigi', 'luigi', 'meggy', 'meggy', 'smg4', 'golden_collar', 'smg4_blue_cap', 'smg4_blue_cap'],
    prizes: [['tari', 'luigi', 'happy_hop'], ['meggy', 'tickle_time', 'golden_collar'], ['smg4_blue_cap', 'smg3', 'wishing_star'], ['vaggie', 'alastor', 'alastor_microphone']] },
  // The Grinch and Max fight as one. They keep the cards of their own world to themselves (and give them as prizes), so the rest is "borrowed", from everybody. And the bell, because somebody had to confiscate it.
  grinch:  { pal: 'max', name: 'The Grinch & Max', power: 'cuddle', hearts: [9, 12, 11, 12], cards: ['tari', 'niffty', 'niffty', 'gangle', 'luigi', 'kinger', 'grinch', 'max', 'jingle_bell', 'cosy_bow'],
    prizes: [['niffty', 'jingle_bell', 'stolen_sack'], ['cindy_lou', 'meggy', 'toge'], ['alastor_microphone', 'smg4_blue_cap', 'wishing_star'], ['vaggie', 'caine', 'gojo_blindfold']] },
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
