// Camera settings for home rooms: the Zoom slider in Settings and how the camera follows Lara.
// ZOOM: view = share of the room's width that fits on screen (0.85 = 85% of the room, 1 = the whole room
//   width). The slider runs from min (close, big Lara) to max (zoomed right out); default for new games.
//   glideMs = how softly the camera eases to a new zoom.
// FOLLOW: edge = share of the screen width at each side where Lara "nears the edge"; inside the middle the
//   camera stays still, and once she walks into an edge band it glides along with her.
//   glideMs = how softly the camera catches up (bigger = slower).
//   lift = how far below the screen's middle Lara stands (share of half the screen height); glideYMs = how softly it follows her up
//   and down; overshoot = room units the camera may look past the bottom of the picture, only while a sheet covers the bottom (so it never hides her).
// WORLD: every room is one tall portrait picture, 1080x2400 art pixels shown 720 x 1600 room units (positions in data are room units).
export const WORLD = { w: 720, h: 1600 };

export const ZOOM = { min: 0.5, max: 1, step: 0.01, default: 0.85, glideMs: 200 };

export const FOLLOW = { edge: 0.26, glideMs: 420, glideYMs: 520, lift: 0.18, overshoot: 220 };
