// Who is at Lara's house right now, and where they stand there (data/visits.js, saved in state.visits.now by systems/visits.js). Somebody at the house is nowhere else: the park
// (systems/stands.js) and the town (systems/guests.js) ask here first. Nothing but data and state, so everything may import it.
import { state } from '../core/state.js';
import { VISITS } from '../data/visits.js';

/** The visit going on: { who, def: data/visits.js, version, room, now: the saved part }, or null. */
export function visitNow() {
  const now = state.visits.now, def = now && VISITS[now.who];
  return def ? { who: now.who, def, version: def.versions[now.v] || def.versions[0], room: def.room, now } : null;
}

/** Everyone who came: the friends of the cast Lara knows. */
export function castNow() { return visitNow()?.version.cast.filter((c) => state.friends[c.who]?.met) || []; }
export const atHome = (id) => castNow().some((c) => c.who === id);

/** Where a friend at the house stands, like a stand in the park: { zone, spot, hours, visit, sprite, flip, lean, beside }; null when they are not here. */
export function homeStand(id) {
  const c = castNow().find((x) => x.who === id);
  if (!c) return null;
  const { room, version, now } = visitNow(), way = now.way && version.way;   // moved aside for the potty
  return { zone: room, hours: [0, 1440], visit: true, ...(way ? { spot: way.at, sprite: way.sprite } : { spot: c.at, sprite: c.sprite, flip: !!c.flip, lean: c.lean || 0, beside: c.up || null }) };
}
