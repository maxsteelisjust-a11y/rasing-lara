// Where a ring goes and how big it is, pure (tools/test_minigames.mjs proves the rules): it goes round the thing and never over it, is always whole, starts
// no wider than the window and Lara's head allow, and the closing ring has exactly the target's size at the perfect moment. How long it takes: PACE in data/minigames.js.
import { PACE } from '../data/minigames.js';

export const RING = {
  width: 12, gold: 18,     // line of both rings, and in the good window
  room: 22,                // gap between the thing and the middle of the line
  start: 2.1,              // the closing ring starts this many times the target's size, or smaller near the window's edge and near her head …
  least: 1.45,             // … but a step whose rings had less room than this needs another place (the test says so)
  inset: 14,               // both rings stay this far inside the window and away from her head (their line and its edge are part of that)
};

/** A step's times: ms = how long a ring closes, gap = the pause before the next one. */
export const ringTimes = (step) => ({ ms: Math.max(PACE.ringLeast, (step.ms ?? 1500) * PACE.ring), gap: (step.gap ?? 550) * PACE.ring });

/** Size of the target ring round a thing of this radius. */
export const ringAround = (radius) => radius + RING.room;

/** How far from the middle the window's nearest edge is. win = { x, y, w, h }. */
export const edgeRoom = (c, win) => Math.min(c.x - win.x, win.x + win.w - c.x, c.y - win.y, win.y + win.h - c.y) - RING.inset;

/** How far it is to her head ({ x, y, rx, ry }, an ellipse), below 0 on it. */
export function headRoom(c, head) {
  if (!head) return Infinity;
  const inside = ((c.x - head.x) / head.rx) ** 2 + ((c.y - head.y) / head.ry) ** 2 < 1;
  let near = Infinity;
  for (let i = 0; i < 180; i++) { const a = (i / 90) * Math.PI; near = Math.min(near, Math.hypot(head.x + Math.cos(a) * head.rx - c.x, head.y + Math.sin(a) * head.ry - c.y)); }
  return (inside ? -near : near) - RING.inset;
}

/** The closing ring's size when it appears. */
export const startSize = (c, R, win, head) => Math.min(R * RING.start, edgeRoom(c, win), headRoom(c, head));

/** The closing ring's size t ms after it appeared: exactly R at t = ms, then it slips inside. */
export const closingSize = (t, ms, from, R) => Math.max(8, from + (R - from) * (t / ms));
