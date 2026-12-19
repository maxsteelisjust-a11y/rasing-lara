// What tapping room furniture says for now (roomProps emits prop:<tap> from rooms.js). The toy basket's
// sheet lives in toys.js; bowls and the bed fill in with the care loop.
import { bus } from '../core/bus.js';
import { FURNITURE } from '../data/furniture.js';
import { toast } from './toast.js';

export function initPropTaps() {
  bus.on('prop:bowl', ({ id }) => toast(`${FURNITURE[id].name} · filling bowls arrives in the Care update 🍖`, 2600));
  bus.on('prop:bed', ({ id }) => toast(`${FURNITURE[id].name} · Lara curls up here at bedtime 💤`, 2400));
}
