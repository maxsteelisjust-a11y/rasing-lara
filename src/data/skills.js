// Skills Lara learns by training in the park (DESIGN §5, §5.1). Data only: systems/skills.js reads it.
// Levels run 1–10 in tiers (TIERS = the top level of each tier). Training adds XP inside a tier; going past a tier's top
// needs that skill's Cup (DESIGN §5.2, Stage E5), so for now every skill stops at CAP. Level 0 = not learned yet.
// XP.need[n] = XP to go from level n to n+1. A training session gives XP.base plus XP.stars[stars] (stars = bonus XP).
// TRAIN: what a session does to her needs, and the least energy she needs to train (she's too sleepy below it).
// Each skill: name, short (used in "Lara needs Jump 2"), icon, game = its minigame in data/minigames.js,
//   what = one line for the picker, soon = shown instead of training while its lessons are not built yet.
export const TIERS = [3, 6, 10];
export const CAP = 3;            // cups lift this to the next tier (E5)

export const XP = {
  need: [10, 20, 30, 45, 60, 80, 100, 125, 150],
  base: 6,
  stars: { 1: 0, 2: 3, 3: 6 },
};

export const TRAIN = { gain: { fun: 6, affection: 3, energy: -6 }, energyMin: 15 };

export const SKILLS = {
  manners: { name: 'Sit / Wait / Paw', short: 'Sit', icon: '🐾', game: 'train_manners',
    what: 'Sit on cue, wait nicely, give a paw' },
  come:    { name: 'Come', short: 'Come', icon: '📣', game: 'train_come',
    what: 'Run back to Daddy when called' },
  jump:    { name: 'Jump', short: 'Jump', icon: '🌟', game: 'train_jump',
    what: 'Hop over hurdles and logs' },
  dig:     { name: 'Dig', short: 'Dig', icon: '⛏️', game: 'train_dig',
    what: 'Dig without hitting the stones' },
  track:   { name: 'Track', short: 'Track', icon: '👃',
    what: 'Follow a scent trail', soon: 'Tracking lessons come later 👃' },
};
