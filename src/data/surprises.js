// The small surprises in the minigames (played by src/minigames/surprise.js): now and then one, never two in a game and never the same twice in a row. They happen beside the game: in the pause
// between two steps (when: 'after') or on her nose while Daddy goes on (when: 'during'), so they cost no time and change no rating.
// A minigame names its list with `fun` (data/minigames.js). after / on = the mechanics it fits. img = its picture.
export const SURPRISE_CHANCE = 0.55;
export const SURPRISES = {
  lick:    { when: 'after', after: ['crack', 'pour', 'whisk', 'chop', 'pan', 'top'], words: ['*slurp*', 'Just tasting!', '*lick*', 'Mine?'] },     // she hops over and steals a lick of the food
  sneeze:  { when: 'after', after: ['crack', 'pour', 'whisk', 'chop', 'pot', 'scrub', 'rinse'], words: ['Choo!', 'A-choo!', 'Pff-choo!'] },
  yawn:    { when: 'after', after: ['groom'], words: ['So cosy…', '*yaaawn*'] },
  bubble:  { when: 'during', on: ['scrub', 'rinse'], words: ['Pop!'] },                                   // a bubble grows on her nose
  odin:    { when: 'during', on: ['whisk', 'chop', 'pan', 'pot', 'oven', 'twirl'], words: ['*sniff sniff*', '*stare*', '*drool*'], img: 'odin/beg', glad: 'odin/happy' },   // Odin comes and begs until the step is done
  friend:  { when: 'during', on: ['whisk', 'pot', 'oven', 'chop'], words: [] },                                // whoever is visiting puts in a word (their own `hungry` lines, data/visitors.js)
  egg:     { when: 'during', on: ['whisk', 'pot', 'twirl'], words: ['Got it!', 'Not so fast!'], img: 'items/food_egg' },  // an egg rolls away: a tap catches it, or Lara's nose does
  duck:    { when: 'during', on: ['scrub', 'rinse'], words: ['Squeak!', 'Squeaky!'], img: 'items/toy_duck' },   // the rubber duck floats by; a tap squeaks
  stubborn: { when: 'during', on: ['groom'], words: ['Stubborn one!'] },                    // one tangle takes twice as long
  tuft:    { when: 'during', on: ['groom'], then: 'sneeze', words: [] },                               // a bit of fluff lands on her nose, and at the end of the step she sneezes it off
};
export const FUN = { cook: ['lick', 'odin', 'friend', 'egg', 'sneeze'], bath: ['bubble', 'duck', 'sneeze'], brush: ['tuft', 'stubborn', 'yawn'] };
/** What flies when she sneezes: a picture made in stage.js or loaded, and its size. */
export const SNEEZE_BITS = { cook: ['mg-bubble', 0.35, 0xffffff], bath: ['mg-bubble', 0.5], brush: ['ui/mg_tangle_smooth', 0.12] };
