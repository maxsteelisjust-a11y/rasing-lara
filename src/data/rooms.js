// Rooms: an empty shell (day + night art) plus furniture slots filled from data/furniture.js.
// All positions are in the 720×720 room. light = the room's own colour laid over Lara (props get the
// day/night light only, like the walls). floor = walkable box. depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. home = where she trots back to (front middle).
// slots: key = slot type (or give `type` for a second slot of the same kind). x, y = middle of the
//   piece's bottom edge on the floor. default = piece used until Daddy picks another in Decorate.
//   tap = what tapping it does ('toys' opens the toy sheet, 'bowl', 'bed'). Carpets: w = width in
//   room pixels, tilt = how flat the floor makes it (height ÷ width), taper = far edge width share.
// plushSpots = pads where Lara's plushies sit (scenes/plushShelf.js).
// The Home button on the bottom bar brings Daddy back here from anywhere.
export const HOME_ROOM = 'bedroom';

export const ROOMS = {
  bedroom: {
    name: 'Bedroom',
    day: 'rooms/bedroom_shell_day',
    night: 'rooms/bedroom_shell_night',
    light: 0xfff0f5,
    slots: {
      carpet:     { x: 372, y: 560, w: 440, tilt: 0.36, taper: 0.84, default: 'carpet_rose' },
      bed:        { x: 560, y: 436, default: 'den_rose', tap: 'bed' },
      toy_basket: { x: 150, y: 640, default: 'basket_rose', tap: 'toys' },
      food_bowl:  { x: 505, y: 642, default: 'food_bowl_rose', tap: 'bowl' },
      water_bowl: { x: 592, y: 630, default: 'water_bowl_rose', tap: 'bowl' },
    },
    // Plush corner: one pad per plush (toys.js `spot`), in a row along the back wall.
    plushSpots: [{ x: 190, y: 470 }, { x: 242, y: 470 }, { x: 294, y: 470 }, { x: 346, y: 470 }, { x: 398, y: 470 }],
    lanterns: [
      { x: 32, y: 150, r: 72 }, { x: 178, y: 152, r: 64 },
      { x: 664, y: 64, r: 58, soft: true }, { x: 612, y: 96, r: 30, soft: true },
      { x: 702, y: 118, r: 30, soft: true }, { x: 266, y: 42, r: 42, soft: true },
    ],
    floor: { left: 95, right: 645, top: 385, bottom: 680 },
    depth: { top: 340, topScale: 0.55, bottom: 700, bottomScale: 1 },
    home: { x: 360, y: 640 },
    ambient: { day: 'petals', night: 'fireflies' },
  },
};
