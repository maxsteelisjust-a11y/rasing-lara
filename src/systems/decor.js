// Decor: which piece of furniture stands in each room slot, what Daddy owns, and swapping (Decorate).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ROOMS } from '../data/rooms.js';
import { FURNITURE } from '../data/furniture.js';
import { isOn, liveIds } from '../core/content.js';

export const decor = {
  /** The slot's kind (a slot key, unless the room gives it a `type`). */
  type(roomId, slotId) { return ROOMS[roomId].slots[slotId].type || slotId; },

  owns(id) { return state.bag.furniture.includes(id); },

  /** Furniture id standing in a slot: Daddy's pick, else the room default, else the first owned that fits. */
  chosen(roomId, slotId) {
    const pick = state.home[roomId]?.[slotId];
    if (isOn(FURNITURE[pick]) && this.owns(pick)) return pick;
    const def = ROOMS[roomId].slots[slotId].default;
    if (isOn(FURNITURE[def])) return def;
    return this.options(roomId, slotId).find((id) => this.owns(id)) || null;
  },

  /** Every piece that fits a slot, owned ones first. */
  options(roomId, slotId) {
    const type = this.type(roomId, slotId);
    return liveIds(FURNITURE).filter((id) => FURNITURE[id].slot === type)
      .sort((a, b) => this.owns(b) - this.owns(a));
  },

  /** Put a piece in a slot (must be owned). Emits decor:changed so the room swaps it live. */
  choose(roomId, slotId, id) {
    if (!isOn(FURNITURE[id]) || !this.owns(id)) return false;
    (state.home[roomId] ||= {})[slotId] = id;
    bus.emit('decor:changed', { room: roomId, slot: slotId, id });
    bus.emit('save:now');
    return true;
  },
};
