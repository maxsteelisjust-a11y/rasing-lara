// Rooms: art pair, furniture, lantern glows, where Lara can walk, her den spot and ambient particles.
// All positions are in the 720×720 room. floor = walkable box. depth = perspective: at y=top she is
// drawn at topScale, at y=bottom at full size. den = where she curls up to sleep.
// On tall phones the camera zooms in and follows Lara, so the room can be wider than the screen.
export const ROOMS = {
  bedroom: {
    name: 'Bedroom',
    day: 'rooms/bedroom_day',
    night: 'rooms/bedroom_night',
    furniture: [
      { id: 'den', img: 'furniture/den3', x: 606, y: 388, w: 238 },
    ],
    lanterns: [
      { x: 34, y: 168, r: 70 }, { x: 180, y: 160, r: 60 },
      { x: 662, y: 70, r: 55, soft: true }, { x: 108, y: 60, r: 45, soft: true },
      { x: 522, y: 250, r: 34 }, { x: 690, y: 250, r: 34 },
    ],
    floor: { left: 190, right: 600, top: 520, bottom: 660 },
    depth: { top: 390, topScale: 0.55, bottom: 640, bottomScale: 1 },
    home: { x: 390, y: 625 },
    den: { x: 604, y: 398 },
    ambient: { day: 'petals', night: 'fireflies' },
  },
};
