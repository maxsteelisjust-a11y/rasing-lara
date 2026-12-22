// Exit + visitor numbers for every room (the room art is portrait and fills the screen, see data/camera.js WORLD).
// VISITORS: every visitor picture is drawn this share of its data size (they stood too big on a phone-sized screen).
// EXITS: the pulsing sign and arrow at each way out. near = how close Lara has to be for the sign to glow brighter,
//   inset = room px kept between a pinned edge sign and the screen edge, tap = least tap area (w, h), pulse = glow size range, hideNearBubble = a sign this close to her speech bubble fades, overLara = [x, y] reach within which a sign fades so it never covers her body.
export const VISITORS = { scale: 0.7 };
export const EXITS = { near: 170, inset: 6, tap: [132, 96], pulse: [0.9, 1.25], hideNearBubble: 150, overLara: [64, 70] };
