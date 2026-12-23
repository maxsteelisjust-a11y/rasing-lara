// Decor: which piece of furniture stands in each room slot, what Daddy owns, and swapping (Decorate).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ROOMS } from '../data/rooms.js';
import { FURNITURE, SLOT_TYPES } from '../data/furniture.js';
import { isOn, liveIds } from '../core/content.js';

export const decor = {
  /** The slot's kind (a slot key, unless the room gives it a `type`). */
  type(roomId, slotId) { return ROOMS[roomId].slots[slotId].type || slotId; },

  owns(id) { return state.bag.furniture.includes(id); },

  /** A Friends' corner: may stay empty, and each piece stands in one corner at a time. */
  once(roomId, slotId) { return !!SLOT_TYPES[this.type(roomId, slotId)]?.once; },

  /** Furniture id standing in a slot: Daddy's pick, else the room default, else the first owned that fits (a Friends' corner stays empty). */
  chosen(roomId, slotId) {
    const pick = state.home[roomId]?.[slotId];
    if (isOn(FURNITURE[pick]) && this.owns(pick)) return pick;
    if (this.once(roomId, slotId)) return null;
    const def = ROOMS[roomId].slots[slotId].default;
    if (isOn(FURNITURE[def])) return def;
    return this.options(roomId, slotId).find((id) => this.owns(id)) || null;
  },

  /** Every piece that fits a slot, owned ones first (a friend's present shows once Lara has met them). */
  options(roomId, slotId) {
    const type = this.type(roomId, slotId);
    return liveIds(FURNITURE).filter((id) => FURNITURE[id].slot === type && (!FURNITURE[id].unlock.visitor || this.owns(id) || state.friends[FURNITURE[id].unlock.visitor]?.met))
      .sort((a, b) => this.owns(b) - this.owns(a));
  },

  /** The other corner a piece stands in now: [roomId, slotId], or null. */
  standing(id) {
    for (const [roomId, picks] of Object.entries(state.home)) for (const [slotId, p] of Object.entries(picks || {})) if (p === id && ROOMS[roomId]?.slots?.[slotId] && this.once(roomId, slotId)) return [roomId, slotId];
    return null;
  },

  /** Put a piece in a slot (must be owned; null = empty a Friends' corner). Emits decor:changed so the room swaps it live. */
  choose(roomId, slotId, id) {
    const once = this.once(roomId, slotId);
    if (id === null ? !once : !isOn(FURNITURE[id]) || !this.owns(id)) return false;
    const from = once && id && this.standing(id);
    if (from) { delete state.home[from[0]][from[1]]; bus.emit('decor:changed', { room: from[0], slot: from[1], id: null }); }
    if (id === null) delete state.home[roomId]?.[slotId]; else (state.home[roomId] ||= {})[slotId] = id;
    bus.emit('decor:changed', { room: roomId, slot: slotId, id });
    bus.emit('save:now');
    return true;
  },
};
