// The bottom dock (DESIGN §12): 5 slots, Home always first and Map always last; the middle 3 change with the zone
// Daddy is in. ZONE_OF = which zone each place belongs to. Each middle slot: icon, label (tiny, under the icon),
// act = what it opens (the actions live in ui/dock.js), or soon = what it says until that part of the game exists.
export const ZONE_OF = { bedroom: 'home', lounge: 'lounge', kitchen: 'kitchen', bathroom: 'bathroom', park: 'park', town: 'town', trails: 'trails' };

export const DOCK_ENDS = {
  home: { icon: '🏠', label: 'Home' },
  map:  { icon: '🗺️', label: 'Map' },
};

export const ZONE_DOCKS = {
  home: [
    { icon: '🧺', label: 'Care',  act: 'care' },
    { icon: '🎾', label: 'Play',  act: 'toys' },
    { icon: '🛋️', label: 'Decor', act: 'decorate' },
  ],
  lounge: [
    { icon: '🎀', label: 'Collection', act: 'collection' },
    { icon: '🃏', label: 'Cards',      soon: 'Card collecting and card battles come later 🃏' },
    { icon: '👗', label: 'Dress',      act: 'wardrobe' },
  ],
  kitchen: [
    { icon: '🛒', label: 'Market',  act: 'market' },
    { icon: '🍳', label: 'Recipes', act: 'recipes' },
    { icon: '🧊', label: 'Pantry',  act: 'pantry' },
  ],
  bathroom: [
    { icon: '🛁', label: 'Bath',  act: 'bath' },
    { icon: '🪮', label: 'Brush', act: 'brush' },
    { icon: '🚽', label: 'Potty', soon: 'Potty trips come in a later update 🚽' },
  ],
  park: [
    { icon: '🏅', label: 'Train',    soon: 'Training opens with the park 🏅' },
    { icon: '🏆', label: 'Cups',     soon: 'Dog-show cups open with the park 🏆' },
    { icon: '💌', label: 'Visitors', soon: 'Visitors come with the park 💌' },
  ],
  town: [
    { icon: '🛍️', label: 'Shops', soon: 'The town opens later 🛍️' },
    { icon: '💼', label: 'Jobs',  soon: 'The town opens later 💼' },
    { icon: '⚔️', label: 'Arena', soon: 'The town opens later ⚔️' },
  ],
  trails: [
    { icon: '🎒', label: 'Bag',    soon: 'Trails open later 🎒' },
    { icon: '🏅', label: 'Skills', soon: 'Trails open later 🏅' },
    { icon: '⛺', label: 'Camp',   soon: 'Trails open later ⛺' },
  ],
};
