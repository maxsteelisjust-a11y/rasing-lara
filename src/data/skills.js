// Skills Lara learns by training in the park (DESIGN §5, §5.1). Data only: systems/skills.js reads it.
// Levels run 1–10 in tiers (TIERS = the top level of each tier). Training adds XP inside a tier; going past a tier's top
// needs a win at that skill's Cup (data/cups.js, DESIGN §5.2), so a skill starts capped at TIERS[0]. Level 0 = not learned yet.
// Track has no cup: the scents she has followed lift its cap (`trails` = how many for each next tier, data/scents.js).
// XP.need[n] = XP to go from level n to n+1. A training session gives XP.base plus XP.stars[stars] (stars = bonus XP).
// TRAIN: what a session does to her needs, and the least energy she needs to train (she's too sleepy below it).
// Each skill: name, short (used in "Lara needs Jump 2"), icon, game = its minigame in data/minigames.js,
//   what = one line for the picker, trails = see above.
export const TIERS = [3, 6, 10];

export const XP = {
  need: [10, 20, 30, 45, 60, 80, 100, 125, 150, 180],
  base: 15,
  stars: { 1: 0, 2: 7, 3: 15 },
};

export const TRAIN = { gain: { fun: 6, affection: 5, energy: -6 }, energyMin: 15 };

export const SKILLS = {
  manners: { name: 'Sit / Wait / Paw', short: 'Sit', icon: '🐾', pic: 'ui/icon_sit', game: 'train_manners',
    what: 'Do what Daddy’s bubble says, and remember it' },
  come:    { name: 'Come', short: 'Come', icon: '📣', pic: 'ui/icon_come', game: 'train_come',
    what: 'Down the lawn to Daddy, past everything in the way' },
  jump:    { name: 'Jump', short: 'Jump', icon: '🌟', pic: 'ui/icon_jump', game: 'train_jump',
    what: 'A course of hurdles, cones and more: hop or big jump' },
  dig:     { name: 'Dig', short: 'Dig', icon: '⛏️', pic: 'ui/icon_dig', game: 'train_dig',
    what: 'Her nose tells how near the bones are' },
  track:   { name: 'Track', short: 'Track', icon: '👃', pic: 'ui/icon_track', game: 'train_track', trails: [3, 8],
    what: 'Follow the prints: who was here?' },
};

/** The top level of a skill that grows with the scents she has followed (n of them). */
export const trailCap = (id, n) => TIERS[Math.min(TIERS.length - 1, SKILLS[id].trails.filter((t) => n >= t).length)];
