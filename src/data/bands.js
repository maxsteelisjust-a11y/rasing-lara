// Screen fill + exits numbers. Rooms are square art on a tall phone, so the bands above and below are filled in code
// (scenes/roomBackdrop.js) and the lower band is floor she can walk on (scenes/Room.js walkBottom).
// SKY / GROUND: how the colour carried past the art's top and bottom edge fades (columns = colour samples across the width,
//   seam = height of the soft blend laid over the art's own edge, deepen = how much darker the far end of the band gets 0..100).
// WALK: how far below the art's floor line she may walk into the lower band (never under the dock; `dockGap` = room px kept clear).
// VISITORS: every visitor picture is drawn this share of its data size (they stood too big on a phone-sized screen).
// EXITS: the pulsing sign and arrow at each way out. near = how close Lara has to be for the sign to glow brighter,
//   inset = room px kept between a pinned edge sign and the screen edge, tap = least tap area (w, h), pulse = glow size range, hideNearBubble = a sign this close to her speech bubble fades, overLara = [x, y] reach within which a sign fades so it never covers her body.
export const SKY = { columns: 18, seam: 110, deepen: 26 };
export const GROUND = { columns: 18, seam: 90, deepen: 16 };
export const WALK = { below: 80, dockGap: 30 };
export const VISITORS = { scale: 0.7 };
export const EXITS = { near: 170, inset: 6, tap: [132, 96], pulse: [0.9, 1.25], hideNearBubble: 150, overLara: [64, 70] };
