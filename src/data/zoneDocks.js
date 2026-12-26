// The bottom dock (DESIGN §12): 5 slots, Home always first and Map always last; the middle 3 change with the zone
// Daddy is in. ZONE_OF = which zone each place belongs to. Each middle slot: img = its picture (icon = emoji used
// until a picture exists), label (tiny, under the icon), act = what it opens (the actions live in ui/dock.js), or
// soon = what it says until that part of the game exists (later-zone pictures come when those areas are built).
export const ZONE_OF = { bedroom: 'home', lounge: 'lounge', kitchen: 'kitchen', bathroom: 'bathroom', park: 'park', town: 'town', bakery: 'bakery', noodle_bar: 'noodle_bar', circus_willow_bridge: 'circus', circus_lantern_lane: 'circus', circus_gate: 'circus', circus_stage: 'circus', gojo_academy: 'gojo_academy', lara_live: 'lara_live', glitch_studio: 'glitch_studio', grinch_ledge: 'grinch_ledge', grinch_den: 'grinch_den', mahito_burrow: 'mahito_burrow' };

export const DOCK_ENDS = {
  home: { img: 'ui/icon_home', label: 'Home' },
  map:  { img: 'ui/icon_map', label: 'Map' },
};

export const ZONE_DOCKS = {
  home: [
    { img: 'ui/icon_care', label: 'Care',  act: 'care' },
    { img: 'ui/icon_play', label: 'Toys',  act: 'toys' },
    { img: 'ui/icon_decor', label: 'Decorate', act: 'decorate' },
  ],
  lounge: [
    { img: 'ui/icon_collection', label: 'Collection', act: 'collection' },
    { img: 'furniture/card_binder', label: 'Cards', act: 'cards' },
    { img: 'ui/icon_dress', label: 'Dress up',      act: 'wardrobe' },
  ],
  kitchen: [
    { img: 'ui/icon_market', label: 'Market',  act: 'market' },
    { img: 'ui/icon_recipes', label: 'Cook',    act: 'recipes' },
    { img: 'ui/icon_pantry', label: 'Fridge',  act: 'pantry' },
  ],
  bathroom: [
    { img: 'ui/icon_bath', label: 'Bath',  act: 'bath' },
    { img: 'ui/icon_brush', label: 'Brush', act: 'brush' },
    { icon: '🚽', label: 'Potty', act: 'potty' },
  ],
  park: [
    { img: 'ui/icon_train', label: 'Train',    act: 'train' },
    { img: 'ui/icon_cups', label: 'Cups',     act: 'cups' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  circus: [
    { img: 'ui/icon_cups', label: 'Cups',     act: 'circusCups' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
    { img: 'ui/icon_acts', label: 'Acts',  act: 'acts' },
  ],
  town: [
    { img: 'ui/icon_shops', label: 'Shops', act: 'shops' },
    { img: 'items/bake_bun', label: 'Jobs', act: 'jobs' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  bakery: [
    { img: 'items/service_bell', label: 'Shift', act: 'shift' },
    { img: 'items/star_full', label: 'Job', act: 'jobs' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  noodle_bar: [
    { img: 'items/service_bell', label: 'Shift', act: 'shift' },
    { img: 'items/noodle_base_ramen', label: 'Job', act: 'jobs' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  gojo_academy: [
    { img: 'ui/icon_orb', label: 'Orb', act: 'friendGame' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  lara_live: [
    { img: 'ui/icon_tv', label: 'On air', act: 'friendGame' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  glitch_studio: [
    { img: 'ui/icon_film', label: 'Bloopers', act: 'reel' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  mahito_burrow: [
    { icon: '🧵', label: 'String', act: 'friendGame' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  grinch_ledge: [
    { img: 'ui/icon_collection', label: 'Collection', act: 'collection' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
  grinch_den: [
    { icon: '🤫', label: 'Nap', act: 'friendGame' },
    { img: 'ui/icon_dress', label: 'Dress up', act: 'wardrobe' },
    { img: 'ui/icon_visitors', label: 'Friends', act: 'visitors' },
  ],
};
