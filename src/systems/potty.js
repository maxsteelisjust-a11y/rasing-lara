// Potty trips (DESIGN §4.4, numbers in ECONOMY.potty, lines in data/speech.js). Tap the toilet, the Potty dock button or the Care sheet item:
// Daddy and Lara go to the bathroom and the room plays the trip (scenes/roomPotty.js, 'potty:start'). A trip refills the need and gives a little love, fun
// and coins; Daddy's taps while she sits there fill the bar. If the need hits 0 (never during a trip) she has an oops (the need resets, hygiene / love / fun dip, Daddy tidies up, no shaming).
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';
import { ECONOMY } from '../data/economy.js';
import { toast } from '../ui/toast.js';

const P = ECONOMY.potty;
let oopsAt = 0;   // game-clock guard so one oops never fires twice

export const potty = {
  trip: false,   // on her way or on the seat: no accident now

  /** Start a trip: to the bathroom first. She says "not yet" if she does not need to go. */
  go() {
    if (state.lara.needs.bladder > P.notNeeded) { bus.emit('potty:notYet'); return false; }
    if (state.lara.activity === 'sleeping') toast('Shh… Lara wakes up for a potty trip 💤', 1800);
    scenes.goThen('bathroom', () => bus.emit('potty:start'));
    return true;
  },

  /** The bar is full: refill and reward. Returns the coins given. */
  done() {
    needs.add('bladder', 100 - state.lara.needs.bladder);
    for (const [k, v] of Object.entries(P.gain)) needs.add(k, v);
    wallet.earn(P.coins);   // the room says it (scenes/roomPotty.js)
    bus.emit('save:now');
    return P.coins;
  },

  /** Hit 0: an accident. Everyone is kind about it. */
  oops() {
    needs.add('bladder', P.oops.reset - state.lara.needs.bladder);
    for (const [k, v] of Object.entries(P.oops.gain)) needs.add(k, v);
    bus.emit('potty:oops');
    bus.emit('save:now');
  },
};

export function initPotty() {
  bus.on('prop:potty', () => potty.go());
  // Only while she is awake and not in a minigame; asleep or away the need just stays at 0 until she is up.
  bus.on('needs:changed', (n) => {
    if (n.bladder > 0 || potty.trip || state.lara.activity !== 'awake' || document.body.classList.contains('minigame')) return;
    const now = state.clock.day * 1440 + state.clock.minutes;
    if (now - oopsAt < 60) return;
    oopsAt = now;
    potty.oops();
  });
}
