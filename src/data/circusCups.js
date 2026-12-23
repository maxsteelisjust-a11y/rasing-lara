// The circus cups (Moonlit Circus Stage, DESIGN §7.2 "Performance cups") as data. A circus cup is a show of three ACTS: each act
// is the minigame of a different skill Lara has trained (data/skills.js), so the cups ask for a bit of everything, not one skill.
// Judged by Pierrot (a mime: his words are pantomime). Same rules as the dog-show cups (systems/cups.js, ui/cupShow.js): a round earns
// a rosette at 2+ stars, 2 rosettes win, three win the first-time prize. Numbers (coins, energy) are in data/economy.js (ECONOMY.cups).
// Each cup: name, need = the level every act's skill must have to enter (the dog-show cups lift her caps, so the circus follows them:
//   Ticket 3 · Big Top 6 · Gala 8), trophy = its picture, shelf = its medal on the lounge shelf, acts = [{ name, skill, level }] (level = the minigame level of that act),
//   prize = the first 3-rosette gift: { acc } accessory id or { deco } furniture id (data/accessories.js, data/furniture.js).
// The circus ladder is saved under state.cups.circus (state.cups[skill][cup]) like a skill's dog-show cups.
export const CIRCUS_ID = 'circus';

export const CIRCUS_CUPS = {
  ticket: { name: 'Ticket Cup', need: 3, trophy: 'ui/champ55_medal3', shelf: 'items/trophy_ticket', prize: { acc: 'fur_side' },
    acts: [{ name: 'Balancing act', skill: 'manners', level: 4 }, { name: 'Spotlight dash', skill: 'come', level: 4 }, { name: 'Hoop leap', skill: 'jump', level: 5 }] },
  bigtop: { name: 'Big Top Cup', need: 6, trophy: 'ui/champ55_medal2', shelf: 'items/trophy_big_top', prize: { deco: 'bed_bunny' },
    acts: [{ name: 'Statue trick', skill: 'manners', level: 6 }, { name: 'Ringmaster\u2019s call', skill: 'come', level: 7 }, { name: 'Flying hurdles', skill: 'jump', level: 8 }] },
  gala:   { name: 'Starlit Gala Cup', need: 8, trophy: 'ui/champ55_medal1', shelf: 'items/trophy_starlit_gala', prize: { deco: 'basket_lilac' },
    acts: [{ name: 'Grand pose', skill: 'manners', level: 9 }, { name: 'Moonlit dash', skill: 'come', level: 10 }, { name: 'Starry leap', skill: 'jump', level: 11 }] },
};

// The words of the show. Pierrot judges in pantomime; the crowd is emoji, plus Pomni's and Jax's heads once Lara has met them.
export const CIRCUS_SHOW = {
  judge: { name: 'Pierrot', head: 'visitors/head_pierrot_happy' },
  crowd: ['🎈', '🤡', '🎠', '🐰', '🎪', '🦊', '🎈'],
  fans: ['visitors/head_pomni_happy', 'visitors/head_jax_happy'],
  open: ['*sweeps off his hat and bows to the whole tent* 🎪', '*points at the moon, then at you… then at the rug* 🌙 ✨', '*drumroll on his knees, then jazz hands* 🥁 ⭐'],
  round: ['*raises one finger: the first act!* ☝️', '*two fingers, a spin, a flourish* ✌️', '*the grand finale! He throws his hat in the air* 🎩'],
  after: {
    gold:   ['*falls to his knees, applauding without a sound* 👏 ✨', '*pulls a golden rosette from his sleeve* 🌟'],
    silver: ['*claps, a happy little bow* 👏', '*a thumbs-up, then a silver rosette* 🥈'],
    none:   ['*a gentle shake of the head, then a hug* 🤗', '*mimes "again, again!" with a grin* 🎪'],
  },
  verdict: {
    win:    ['*lifts the cup high, then lifts Lara even higher* 🏆 ♥', '*tears of joy, mimed very loudly* 🏆 👏'],
    close:  ['*holds up one finger: just one more!* ☝️ 🌙', '*a deep, proud bow, one tiny pinch of air* 🤏 ⭐'],
    none:   ['*a very big hug, a very small bow* 🌙', '*points at the tent: come back tomorrow* 🎪'],
  },
};
