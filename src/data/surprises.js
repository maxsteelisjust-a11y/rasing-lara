// The small surprises in the minigames (played by src/minigames/surprise.js): now and then one, never two in a game and never the same twice in a row. They happen beside the game: in the pause
// between two steps (when: 'after') or on her nose while Daddy goes on (when: 'during'), so they cost no time and change no rating.
// A minigame names its list with `fun` (data/minigames.js). after / on = the mechanics it fits; never = step fields it must not follow.
export const SURPRISE_CHANCE = 0.45;
export const SURPRISES = {
  lick:    { when: 'after', after: ['stir', 'ring', 'trace', 'hold'], words: ['*slurp*', 'Just tasting!', '*lick*', 'Mine?'] },     // she hops over and steals a lick of the food
  sneeze:  { when: 'after', after: ['stir', 'ring', 'trace', 'hold', 'rub'], never: 'keep', words: ['Choo!', 'A-choo!', 'Pff-choo!'] },
  yawn:    { when: 'after', after: ['ring', 'trace'], words: ['So cosy…', '*yaaawn*'] },
  zoomies: { when: 'after', after: ['ring', 'hold', 'rub'], words: ['Wheee!', 'Zoom!'] },
  bubble:  { when: 'during', on: ['rub', 'hold'], words: ['Pop!'] },                                   // a bubble grows on her nose
  tuft:    { when: 'during', on: ['trace'], then: 'sneeze', words: [] },                               // a bit of fluff lands on her nose, and at the end of the step she sneezes it off
};
export const FUN = { cook: ['lick', 'lick', 'sneeze'], bath: ['bubble', 'sneeze'], brush: ['tuft', 'yawn'], train: ['zoomies', 'sneeze'] };
/** What flies when she sneezes: a picture made in stage.js or loaded, and its size. */
export const SNEEZE_BITS = { cook: ['mg-bubble', 0.35, 0xffffff], bath: ['mg-bubble', 0.5], brush: ['ui/mg_tangle_smooth', 0.12], train: ['mg-heart', 0.5] };
