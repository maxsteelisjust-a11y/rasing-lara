// Star rewards shared by every care minigame (cooking, bath, brushing): the bonus for 1–3 stars
// (ECONOMY.starBonus), the reward lines on the results banner and paying them out. play() starts a minigame
// whose result always arrives: one that somehow closes without a result counts as 1 star (no game over).
import { bus } from '../core/bus.js';
import { needs } from './needs.js';
import { wallet } from './wallet.js';
import { startMinigame } from '../minigames/engine.js';
import { NEEDS } from '../data/needs.js';
import { ECONOMY } from '../data/economy.js';

const bonusOf = (stars) => ECONOMY.starBonus[stars] || ECONOMY.starBonus[1];

/** A routine's own gains plus the star bonus. */
export function withBonus(gain = {}, stars = 1) {
  const out = { ...gain };
  for (const [k, v] of Object.entries(bonusOf(stars).gain || {})) out[k] = (out[k] || 0) + v;
  return out;
}

const words = (gain) => Object.entries(gain).map(([k, v]) => `+${v} ${NEEDS[k]?.label || k}`).join(' · ');

/**
 * Play a care minigame. first = top reward line ('🍖 Tummy full!'), gain = needs it adds before the bonus,
 * onFinish(stars) runs once when it is over, after the gains and coins are paid. Returns false if it couldn't start.
 */
export function play(game, { first, gain = {}, onFinish }) {
  let done = false;
  const finish = (stars) => {
    if (done) return;
    done = true;
    for (const [k, v] of Object.entries(withBonus(gain, stars))) needs.add(k, v);
    wallet.earn(bonusOf(stars).coins);
    onFinish?.(stars);
    bus.emit('save:now');
  };
  const started = startMinigame(game, {
    rewards: (stars) => [first, words(withBonus(gain, stars)), bonusOf(stars).coins ? `+${bonusOf(stars).coins} 🪙` : ''].filter(Boolean),
    onDone: ({ stars }) => finish(stars),
  });
  if (started) { const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) finish(1); }); }
  return started;
}
