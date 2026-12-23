// The dog-show cups (DESIGN §5.2, Park Stage E5) as data. Every trainable skill has the same ladder of four cups; a show is
// 3 rounds of the skill's own minigame (data/skills.js `game`), played at `levels[i]` for round i (harder than training).
// Numbers for coins, rosettes and energy are in data/economy.js (ECONOMY.cups).
// Each cup: name, need = the skill level Lara needs to enter (the tier gate: she can only reach it after winning the cup
//   before), tier = the tier a win unlocks for that skill (TIERS in data/skills.js; leave out = no cap change),
//   levels = minigame level for the 3 rounds, card = a card the very first win gives (any skill), prize = per skill the
//   first 3-rosette prize: { acc } accessory id, { deco } furniture id (data/accessories.js, data/furniture.js).
// TROPHY = the picture of each skill's trophy. SHOW = the words of the show (judge, crowd, what the judge says).
import { TIERS } from './skills.js';
import { ECONOMY } from './economy.js';

export const CUPS = {
  puppy:  { name: 'Puppy Cup',  need: 3,  tier: 1, levels: [3, 4, 5],
    prize: { manners: { acc: 'collar13' }, come: { acc: 'collar21' }, jump: { acc: 'collar14' }, dig: { acc: 'collar18' } } },
  garden: { name: 'Garden Cup', need: 6,  tier: 2, levels: [6, 7, 8],
    prize: { manners: { acc: 'collar15' }, come: { acc: 'skyFeather' }, jump: { acc: 'collar16' }, dig: { acc: 'collar23' } } },
  moon:   { name: 'Moon Cup',   need: 8,  levels: [8, 9, 10], card: 'moon_sprite',
    prize: { manners: { acc: 'collar19' }, come: { acc: 'starlight' }, jump: { acc: 'collar22' }, dig: { deco: 'water_bowl_lilac' } } },
  star:   { name: 'Star Cup',   need: 10, levels: [10, 11, 12],
    prize: { manners: { acc: 'royalTiara' }, come: { acc: 'celestialHalo' }, jump: { deco: 'bed_teddy' }, dig: { deco: 'food_bowl_lilac' } } },
};

export const TROPHY = {
  manners: 'ui/champ55_obedience', come: 'ui/champ55_performance', jump: 'ui/champ55_agility', dig: 'ui/champ55_scent',
};
// SHELF = the little cup of each skill on the lounge shelf (a circus cup's: `shelf` in data/circusCups.js).
export const SHELF = { manners: 'items/trophy_manners', come: 'items/trophy_come', jump: 'items/trophy_jump', dig: 'items/trophy_dig' };

export const SHOW = {
  judge: { name: 'Judge Biscuit', icon: '🐰' },
  crowd: ['🐰', '🦊', '🦔', '🐥', '🐭', '🦆', '🐿️'],
  rounds: ['Round 1', 'Round 2', 'Final round'],
  open: ['Welcome, everyone, to the show! 🎀', 'The crowd is ready. Lara, show us your best!', 'Ribbons are polished. Let us begin!'],
  round: ['Round one! Nice and easy now.', 'Round two! The crowd is getting excited.', 'The final round! Everything you have, Lara!'],
  // What the judge says after a round: by rosette (yes / no).
  after: {
    gold:   ['Perfect! A golden rosette! 🌟', 'The crowd goes wild! Gold!'],
    silver: ['Lovely work! A silver rosette.', 'Very nice! That earns a rosette.'],
    none:   ['A brave try! No rosette this time.', 'Almost there! Keep going, Lara.'],
  },
  verdict: {
    win:    ['What a show! The cup is yours! 🏆', 'Lara wins the cup! Daddy must be so proud.'],
    close:  ['So close! One more rosette and the cup is yours.', 'A lovely show. Come back and win it!'],
    none:   ['Every champion starts somewhere. Practise and come back!', 'The crowd still loves you, Lara.'],
  },
};

/** The top level a skill can reach, from its cup record ({ cupId: { best } }): TIERS[highest tier of the cups won]. */
export function skillCap(record = {}) {
  let tier = 0;
  for (const [id, c] of Object.entries(CUPS)) if (c.tier && (record[id]?.best || 0) >= ECONOMY.cups.winRosettes) tier = Math.max(tier, c.tier);
  return TIERS[Math.min(tier, TIERS.length - 1)];
}
