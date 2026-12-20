// What tapping room furniture says when no sheet of its own handles it (roomProps emits prop:<tap> from
// rooms.js). Toy basket = toys.js, bowls = bowls.js, fridge / stove / table = kitchen.js. The card binder waits
// for the card game (DESIGN §8).
import { bus } from '../core/bus.js';
import { FURNITURE } from '../data/furniture.js';
import { toast } from './toast.js';

export function initPropTaps() {
  bus.on('prop:bed', ({ id }) => toast(`${FURNITURE[id].name} · Lara curls up here at bedtime 💤`, 2400));
  bus.on('prop:cards', () => toast('Lara\'s card binder · cards to collect are coming soon 🃏', 2600));
}
