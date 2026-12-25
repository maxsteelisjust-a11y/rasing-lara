// Daddy's coins: spend and earn (the HUD pops on 'coins:changed'), plus the morning coins found on each new
// game day (ECONOMY.dailyGift, less once Lara earns her own at the bakery), also when Daddy comes back after the day changed while the app was closed.
// They only come after a day on which he did something with her (ECONOMY.busy): sleeping the days away earns nothing.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ECONOMY } from '../data/economy.js';

export const wallet = {
  coins: () => state.daddy.coins,
  can: (n) => state.daddy.coins >= n,

  spend(n) {
    if (n > state.daddy.coins) return false;
    state.daddy.coins -= n;
    bus.emit('coins:changed', { change: -n });
    return true;
  },

  earn(n, why = null) {
    if (!n) return;
    state.daddy.coins += n;
    bus.emit('coins:changed', { change: n, why });
    bus.emit('save:now');
  },
};

function morningCoins() {
  if (state.daddy.giftDay >= state.clock.day) return;
  state.daddy.giftDay = state.clock.day;
  if (state.daddy.busyDay < state.clock.day - 1) return;
  wallet.earn(state.bakery.shifts ? ECONOMY.bakery.morning : ECONOMY.dailyGift, 'Morning coins for Lara\'s treats');
}

export function initWallet() {
  for (const event of ECONOMY.busy) bus.on(event, () => { state.daddy.busyDay = state.clock.day; });
  bus.on('clock:newDay', morningCoins);
  setTimeout(morningCoins, 2500); // after the welcome-back moment
}
