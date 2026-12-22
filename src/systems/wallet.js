// Daddy's coins: spend and earn (the HUD pops on 'coins:changed'), plus the morning coins found on each new
// game day (ECONOMY.dailyGift, less once Lara earns her own at the bakery), also when Daddy comes back after the day changed while the app was closed.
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
  wallet.earn(state.bakery.shifts ? ECONOMY.bakery.morning : ECONOMY.dailyGift, 'Morning coins for Lara\'s treats');
}

export function initWallet() {
  bus.on('clock:newDay', morningCoins);
  setTimeout(morningCoins, 2500); // after the welcome-back moment
}
