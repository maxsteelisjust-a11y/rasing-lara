// Care routines played as minigames (data/minigames.js) and what each does for Lara (DESIGN §4.2, §4.3).
// fill = needs raised to at least this (the bath always leaves her fully clean), gain = needs added on top;
// stars add ECONOMY.starBonus. room = where it happens (Daddy is taken there first; none = anywhere).
// done = first line on the results banner. say = what she says afterwards (one at random).
export const CARE = {
  bath: {
    name: 'Bath', icon: '🛁', game: 'bath', room: 'bathroom', fill: { hygiene: 100 }, gain: { fun: 4, affection: 4 },
    done: '🫧 Squeaky clean!', say: ['Squeaky clean!', 'I smell like roses~', '*shake shake* Sparkly!'],
  },
  brush: {
    name: 'Brushing', icon: '🪮', game: 'brush', fill: {}, gain: { hygiene: 15, affection: 10 },
    done: '✨ Soft, shiny fur!', say: ['So fluffy!', 'My fur is all shiny!', 'More brushies please~'],
  },
};
