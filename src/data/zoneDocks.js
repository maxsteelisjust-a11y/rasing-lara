// The bottom dock (DESIGN §12): 5 slots, Home always first and Map always last; the middle 3 change with the zone
// Daddy is in. ZONE_OF = which zone each place belongs to. Each middle slot: img = its picture (icon = emoji used
// until a picture exists), label (tiny, under the icon), act = what it opens (the actions live in ui/dock.js), or
// soon = what it says until that part of the game exists (later-zone pictures come when those areas are built).
export const ZONE_OF = { bedroom: 'home', lounge: 'lounge', kitchen: 'kitchen', bathroom: 'bathroom', park: 'park', town: 'town', trails: 'trails' };

export const DOCK_ENDS = {
  home: { img: 'ui/icon_home', label: 'Home' },
  map:  { img: 'ui/icon_map', label: 'Map' },
};

export const ZONE_DOCKS = {
  home: [
    { img: 'ui/icon_care', label: 'Care',  act: 'care' },
    { img: 'ui/icon_play', label: 'Play',  act: 'toys' },
    { img: 'ui/icon_decor', label: 'Decor', act: 'decorate' },
  ],
  lounge: [
    { img: 'ui/icon_collection', label: 'Collection', act: 'collection' },
    { icon: '🃏', label: 'Cards',      soon: 'Card collecting and card battles come later 🃏' },
    { img: 'ui/icon_dress', label: 'Dress',      act: 'wardrobe' },
  ],
  kitchen: [
    { img: 'ui/icon_market', label: 'Market',  act: 'market' },
    { img: 'ui/icon_recipes', label: 'Recipes', act: 'recipes' },
    { img: 'ui/icon_pantry', label: 'Pantry',  act: 'pantry' },
  ],
  bathroom: [
    { img: 'ui/icon_bath', label: 'Bath',  act: 'bath' },
    { img: 'ui/icon_brush', label: 'Brush', act: 'brush' },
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
