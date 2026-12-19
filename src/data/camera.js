// Camera settings for home rooms: the Zoom choices in Settings and how the camera follows Lara.
// view   = share of the room's width that fits on screen (0.70 = 70% of the room).
// edge   = share of the screen width at each side where Lara "nears the edge"; inside the middle the
//          camera stays still, and once she walks into an edge band it glides along with her.
// glideMs = how softly the camera catches up (bigger = slower). below = share of any spare screen
//          height that becomes extra floor under the room (the rest becomes wall above it).
export const ZOOMS = [
  { id: 'close',  label: 'Close',  note: 'big Lara',     view: 0.56 },
  { id: 'normal', label: 'Normal', note: '70% of room',  view: 0.70 },
  { id: 'wide',   label: 'Wide',   note: 'whole room',   view: 0.86 },
];
export const DEFAULT_ZOOM = 'normal';

export const FOLLOW = { edge: 0.26, glideMs: 420, below: 0.3 };
