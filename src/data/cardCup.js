// The Card Cup: a small card-battle tournament on the circus stage, judged by Pierrot (docs/CARDS.md §8; rules: systems/cardCup.js, screens: ui/cardCup.js, the sign on the stage: scenes/cupSign.js).
// It has nothing to do with the dog-show cups (data/cups.js) and the circus cups (data/circusCups.js): always call it "the Card Cup", with 🃏.
// every / days = it opens every so many game days, for so long (the last days of that stretch: 4 and 5, 9 and 10…) · friends = how many friends must be ready to battle · battles = in one try,
//   each against another friend · judge = never an opponent · gate = this place must be open (then Lara may go to the stage).
// ranks: step = which battle step they play (data/duelFoes.js STEPS), hearts = Hearts more or less than usual there, so that an ordinary player with a fitting deck wins all three battles about 45 times in 100 at Paper and 35 to 40 at the others
//   (tools/test_duel.mjs), trophy = its picture (lounge shelf: board 0 up, 1 down), first = the prize of the very first win: { pack }, { choose: rarity } or { shiny } (a Legendary she owns);
//   prize = that in words. What a later win and a lost try pay: ECONOMY.cardCup.
export const CARD_CUP = {
  icon: '🃏', name: 'The Card Cup', place: 'circus_stage', gate: 'circus_gate', judge: 'pierrot',
  every: 5, days: 2, friends: 3, battles: 3,
  ranks: [
    { id: 'paper', name: 'Paper', step: 0, hearts: 0, trophy: 'items/trophy_card_paper', board: 0, first: { pack: true }, prize: 'a Friend Pack' },
    { id: 'ribbon', name: 'Ribbon', step: 1, hearts: -2, trophy: 'items/trophy_card_ribbon', board: 0, first: { choose: 'rare' }, prize: 'choose any Rare card' },
    { id: 'lantern', name: 'Lantern', step: 2, hearts: -1, trophy: 'items/trophy_card_lantern', board: 1, first: { choose: 'epic' }, prize: 'choose any Epic card' },
    { id: 'moonlit', name: 'Moonlit', step: 3, hearts: -2, trophy: 'items/trophy_card_moonlit', board: 1, first: { shiny: true }, prize: 'make a Legendary of hers shiny' },
  ],
  text: {
    what: 'Three battles in a row, each against another friend. It is saved between battles.', oneTry: 'One try a day. Losing never costs a card or coins.',
    rank: 'Which rank?', first: (prize) => `First win: ${prize}, and the trophy`, again: (coins) => `Won already ✓ Another win: ${coins ? `${coins} 🪙` : 'a Friend Pack'}`, locked: 'win the rank before',
    level: (step) => `Everybody plays “${step}” here`,
    start: 'Start the try', battle: (n, of, name) => `Battle ${n} of ${of}: ${name}`, go: (name) => `Battle ${name}!`, next: (name) => `Next: ${name}`, versus: 'now', beaten: 'beaten', later: 'later',
    lost: 'The try is over. Next one: ', tomorrow: 'tomorrow!', see: 'To the trophy! 🏆',
    won: (rank) => `${rank} rank won!`, opens: (rank) => `The ${rank} rank is open now.`, shelf: 'The trophy stands on the shelf in the lounge.', shinyWaits: 'The shiny card waits until she has a Legendary.', done: 'Done',
    pack: 'Open the Friend Pack', on: 'Open today', off: (day) => `Opens again on day ${day}`, tried: (day) => (day ? `Tried today. Next try: day ${day}` : 'Tried today. She may try again tomorrow!'), running: (rank, n, of) => `${rank} rank: battle ${n} of ${of} is waiting`,
    enter: 'To the circus stage', sleeping: 'Shh… Lara is sleeping 💤 The Card Cup can wait', busy: 'Something else is going on here right now',
    note: 'The Card Cup is open today and tomorrow! Pierrot waits at the circus stage.', toast: '🃏 The Card Cup is open, today and tomorrow!', wonNote: (rank) => `Lara won the Card Cup, ${rank} rank!`,
    needs: { lesson: 'Gojo’s card lesson', circus: 'The Moonlit Circus (Pierrot’s 2nd heart and his flyers open it)', friends: (n, of) => `Friends to battle: ${n} of ${of} (2 hearts, not Pierrot: he is the judge)` },
  },
  // Pierrot judges without words.
  says: {
    open: ['*shuffles cards nobody can see, fans them, bows deeply* 🃏', '*dusts off the smallest stage, offers you the best chair* 🎪', '*rolls a drum on his own hat* 🥁 ✨'],
    next: ['*holds up a paper number, upside down, then turns it* ✨', '*bows to you, bows to the other corner, steps back* 🎩'],
    win: ['*throws confetti he cut out himself* 🎉', '*claps without a sound, very fast* 👏', '*draws a big star in the air, right over you* ⭐'],
    lose: ['*gives you his handkerchief, then a coin from your ear* 🪙', '*bows lower to you than to the winner* ♥', '*mimes tomorrow: a sun, coming up again* ☀️'],
    champion: ['*kneels, holds the trophy up to you with both hands* 🏆 ♥', '*writes LARA in the air, underlines it twice* 🏆 ✨'],
  },
};
