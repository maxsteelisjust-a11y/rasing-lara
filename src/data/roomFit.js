// Exit + visitor numbers for every room (the room art is portrait and fills the screen, see data/camera.js WORLD).
// VISITORS: every visitor picture is drawn this share of its data size (they stood too big on a phone-sized screen).
//   size = the "Visitor size (test)" slider in Settings, on top of that (1 = data size; base = default). The safe-zone check uses max.
// EXITS: the pulsing sign and arrow at each way out. near = how close Lara has to be for the sign to glow brighter,
//   inset = room px kept between a pinned edge sign and the screen edge, tap = least tap area (w, h), pulse = glow size range, hideNearBubble = a sign this close to her speech bubble fades, overLara = [x, y] reach within which a sign fades so it never covers her body.
//   area = where Daddy points when he means a way out (core/exitArea.js): strip = how far in from a side edge, beside = how far up and down from a path at that edge, bottom = [to each side of the spot, up from the floor's
//     lower edge], round = [x, y] round the spot in front of a door, an arch or a path, door = this far outside the painted door.
//   A tap there takes her out. The finger she follows has to rest there (hold = [ms, room px it may move]) while she is there too, so nobody leaves by walking past; letting go right at it (sure = share of the area) counts at once.
//   quiet = ms after coming in in which a tap on the floor is no way out (a tap too many must not take her on to the next room).
export const VISITORS = { scale: 0.7, size: { base: 1.15, min: 1, max: 1.35, step: 0.05 } };
export const EXITS = { near: 170, inset: 6, tap: [118, 112], pulse: [0.9, 1.25], hideNearBubble: 150, overLara: [64, 70],
  area: { strip: 160, beside: 210, bottom: [240, 120], round: [130, 100], door: 36 }, hold: [420, 34], sure: 0.55, quiet: 700 };

// SAFE ZONE (docs/ROOM_LAYOUT.md "Safe zone"; read by core/layout.js and tools/check_content.mjs, not by the game itself).
// Everything tappable must be fully on screen at the default zoom with the camera centred, never overlap another tappable
// (tap areas included), and stay clear of the top bar and the dock when Lara stands beside it.
//   inset = room units kept free at each screen edge. gap = least room units between two tappable things.
//   topPx / bottomPx = CSS px at the top / bottom of the phone that the bar / dock cover (bar ends at 62, dock starts 72 px above the bottom, plus a margin).
//   phones = the two test sizes (CSS px). signChar = about how wide one sign letter is (room units; real text width is only known in the browser), signHalf = half a sign's height.
//   bob = how far a sign floats up and down. padTop = room units of free air above a prop's top that Lara's head may need (not used for signs).
export const SAFE = { inset: 8, gap: 4, topPx: 70, bottomPx: 84, phones: [[360, 820], [412, 880]], signChar: 13.5, signHalf: 20, bob: 6 };

// NOTE: the paper on the door while everybody who lives there is out (scenes/doorNote.js), room units; small = only when they are back, a tap says the rest.
export const NOTE = { w: 196, h: 104, small: { w: 168, h: 44 } };

// VIEW: Lara is always to be seen (scenes/clearView.js). half = half of her width as a share of her height, air = the share of a friend's width at each side that hides nothing (hair, sleeves),
//   most = a friend may stand where they hide this share of her, no more (stepping aside they leave half of it), see = [solid again below, see-through above] this share, glass = how solid they still are then,
//   ms = how fast that comes and goes,
//   beside = room units between her and a friend who has stepped aside, calm = ms she must have stood still first.
export const VIEW = { half: 0.4, air: 0.12, most: 0.1, see: [0.13, 0.16], glass: 0.22, ms: 180, beside: 12, calm: 350 };
