// Friend's rules: the fourth battle step of every friend (data/duelFoes.js STEPS, `rule`). One silly rule each, the same for both sides, shown before the battle (ui/duelMenu.js) and on the
// table (ui/duel.js). rules = numbers and switches laid over RULES (data/duels.js), read by the engine (systems/duel.js):
//   dodge = the first hit of every turn does nothing · mix = at the start of a turn two friends of that side trade lanes · loud = each round one lane hits this much harder ·
//   cheaper = the first card of a turn costs this much less · steal = side 1 takes a card out of the other hand once, then side 0 may do it once · takeTwo = each side may take back the
//   card it just played, once · noHeal = nobody can heal · and any number of RULES itself (draw, hand…)
// say = what the friend says about it on the battle's first page (at most 12 words, in their own voice: docs/VOICES.md).
export const FRIEND_RULES = {
  gojo: { name: 'Infinity', icon: '🌀', text: 'The first hit of every turn does nothing.', rules: { dodge: true },
    say: 'House rule: nobody gets touched. Not on the first try, anyway.' },
  mahito: { name: 'Soul swap', icon: '🔀', text: 'At the start of a turn, two friends of that side trade lanes.', rules: { mix: true },
    say: 'I’ll keep rearranging your friends. Mine too. Fair’s fair.' },
  vox: { name: 'Prime time', icon: '📺', text: 'Every round the audience picks a lane. Friends there hit 2 harder.', rules: { loud: 2 },
    say: 'The audience picks the hot lane. I own the audience. Allegedly.' },
  pierrot: { name: 'First one’s cheap', icon: '🎟️', text: 'The first card of every turn costs 1 ★ less.', rules: { cheaper: 1 },
    say: '*stamps a ticket, tears it in half, gives you the bigger half*' },
  pomni: { name: 'Too many cards', icon: '🎪', text: 'Everybody draws 2 cards a turn, but can hold only 4.', rules: { draw: 2, hand: 4 },
    say: 'Draw two every turn, hold four. Where the hell do the rest go?' },
  jax: { name: 'Sticky fingers', icon: '🧤', text: 'Jax steals a card from Lara’s hand, once. After that Lara may steal one too, once.', rules: { steal: true },
    say: 'I steal one card. You steal one back. Good luck finding the right pocket.' },
  smg4: { name: 'Take two', icon: '🎬', text: 'Once a battle, each side may take back the card it just played.', rules: { takeTwo: true },
    say: 'If I mess up, we cut! You get one retake too.' },
  grinch: { name: 'No healing', icon: '🚫', text: 'Nobody can heal. Cards that only heal do nothing.', rules: { noHeal: true },
    say: 'No healing. No hugs. No get-well cards. My cave, my rules.' },
};
