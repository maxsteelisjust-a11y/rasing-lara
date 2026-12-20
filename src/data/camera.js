// Camera settings for home rooms: the Zoom slider in Settings and how the camera follows Lara.
// ZOOM: view = share of the room's width that fits on screen (0.70 = 70% of the room, 1 = the whole room
//   width). The slider runs from min (close, big Lara) to max (zoomed right out); default for new games.
//   glideMs = how softly the camera eases to a new zoom.
// FOLLOW: edge = share of the screen width at each side where Lara "nears the edge"; inside the middle the
//   camera stays still, and once she walks into an edge band it glides along with her.
//   glideMs = how softly the camera catches up (bigger = slower). below = share of any spare screen
//   height that becomes extra floor under the room (the rest becomes wall above it).
export const ZOOM = { min: 0.5, max: 1, step: 0.01, default: 0.7, glideMs: 200 };

export const FOLLOW = { edge: 0.26, glideMs: 420, below: 0.5 };
