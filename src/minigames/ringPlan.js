// Where a ring goes and how big it is, pure (tools/test_minigames.mjs proves the rules): it goes round the thing and never over it, starts no wider than
// the window allows, and the closing ring has exactly the target's size at the perfect moment.
export const RING = {
  width: 12, gold: 18,     // line of both rings, and in the good window
  room: 22,                // gap between the thing and the middle of the line
  start: 2.5,              // the closing ring starts this many times the target's size …
  least: 2.1,              // … or smaller near the window's edge, but never less than this (the bit outside the window is left out)
  inset: 14,               // both rings stay this far inside the window
};

/** Size of the target ring round a thing of this radius. */
export const ringAround = (radius) => radius + RING.room;

/** How far from the middle the window's nearest edge is. win = { x, y, w, h }. */
export const edgeRoom = (c, win) => Math.min(c.x - win.x, win.x + win.w - c.x, c.y - win.y, win.y + win.h - c.y) - RING.inset;

/** The closing ring's size when it appears. */
export const startSize = (c, R, win) => Math.min(R * RING.start, Math.max(R * RING.least, edgeRoom(c, win)));

/** The closing ring's size t ms after it appeared: exactly R at t = ms, then it slips inside. */
export const closingSize = (t, ms, from, R) => Math.max(8, from + (R - from) * (t / ms));

/** Must this point stay empty? Outside the window, or on Lara's face ({ x, y, rx, ry }). */
export const keepClear = (win, face) => (x, y) => x < win.x + 8 || y < win.y + 8 || x > win.x + win.w - 8 || y > win.y + win.h - 8
  || (!!face && ((x - face.x) / face.rx) ** 2 + ((y - face.y) / face.ry) ** 2 < 1);
