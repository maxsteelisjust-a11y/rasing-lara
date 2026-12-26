// Card battles on the real screen, in headless Chrome: a robot (play_bot.mjs) plays the Friend's rules step of every friend with taps, Hint after Hint, takes the card it wins, and the
// battle must end, be counted once and leave no error. `cup` = a whole try of the Card Cup from the sign on the stage, won or lost (Moonlit rank, with weak opponents). `node tools/test_battle_screen.mjs` (all friends, about a minute) or with names: `… jax smg4`. SHOT=folder keeps a picture of each table.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { FOES } from '../src/data/duelFoes.js';

const [one, ...rest] = process.argv.slice(2);
if (!one || rest.length || (!FOES[one] && one !== 'cup')) {                                        // several friends: each in a process (and a Chrome) of its own, four at a time
  const todo = one ? [one, ...rest] : ['cup', ...Object.keys(FOES)], run = promisify(execFile);
  let failed = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) { const id = todo.shift(); await run(process.execPath, [new URL(import.meta.url).pathname, id], { env: process.env }).then((r) => console.log(r.stdout.trim()), (e) => { failed++; console.log(`✗ ${id}: ${(e.stdout + e.stderr).slice(0, 900)}`); }); } }));
  console.log(failed ? `${failed} failed` : 'Every battle was played to its end.');
  process.exit(failed ? 1 : 0);
}

const g = await openGame({ width: 360, height: 820 });
await finishedSave(g, one === 'cup' ? { day: 14 } : {});
await g.ev(async (id) => {
  const { state } = await import('/src/core/state.js'), { bus } = await import('/src/core/bus.js');
  state.duels.lesson = true;
  if (id !== 'cup') state.duels.foes[id] = { best: 3, wins: 3, losses: 0, winDay: 0, loseDay: 0, again: [], lost: {} };
  const later = window.setTimeout;
  window.setTimeout = (fn, ms = 0, ...a) => later(fn, ms / 4, ...a);          // the same battle, shown four times as fast
  window.__seen = new Set();
  const { Duel } = await import('/src/systems/duel.js'), say = Duel.prototype.say;
  Duel.prototype.say = function (type, data) { if (!this.quiet) { window.__seen.add(type + (data?.rule ? ':rule' : '')); window.__duel = this; } return say.call(this, type, data); };
  if (id !== 'cup') return bus.emit('battle:open', { id, back: null });
  const { CARD_CUP } = await import('/src/data/cardCup.js');
  state.cardCup.won = [1, 1, 1, 0];
  CARD_CUP.ranks[3].hearts = -12;                                              // the walk through the screens is what counts here, not the odds
}, one);
const bot = robot(g, { patience: 100000, on: one === 'cup' });
setInterval(() => { if (g.errors.length) { console.log(g.errors.slice(0, 3).join('\n')); process.exit(1); } }, 500).unref();      // a broken page: no use playing on
if (one === 'cup') await cup();
await g.sleep(500);
/** From the sign to the trophy (or the end of the try). */
async function cup() {
  await bot.go('circus_gate');
  await bot.settle();
  await g.ev(async () => { const { scenes } = await import('/src/core/scenes.js'); scenes.go('circus_stage'); });
  await g.settled(null, 15000);
  const shot = async (name) => process.env.SHOT && g.page.screenshot({ path: `${process.env.SHOT}/cup_${name}.png` });
  // the sign waits while the circus has a scene of its own: that one is played, then the sign is tapped again
  const open = () => g.ev(() => !!document.querySelector('.du-panel .cup'));
  for (let i = 0; i < 60 && !await open(); i++) {
    if (i % 12 === 0) { if (!['free', 'duel'].includes(await bot.busy())) await bot.settle({ until: open }); if (await open()) break; await g.ev(async () => { const { scenes } = await import('/src/core/scenes.js'); scenes.room().cupSign.go(); }); }
    await g.sleep(200);
  }
  await g.sleep(500); await shot('rank');
  assert.ok(await bot.tap('.du-panel [data-act="go"]'), 'the first page');
  await g.sleep(500); await shot('foes');
  await bot.settle({ until: () => g.ev(() => !!document.querySelector('.cupwon') || !document.querySelector('.duel:not(.out)')) });
  await shot('trophy');
  const champion = await g.ev(() => !!document.querySelector('.cupwon'));
  await bot.settle();
  const s = await g.state();
  assert.deepEqual([s.cardCup.run, s.cardCup.day], [null, 14]);
  assert.equal(s.cardCup.won[3], champion ? 1 : 0);
  if (champion) assert.equal(s.cards.shiny.length, 1, 'the shiny Legendary was chosen');
  assert.deepEqual(g.errors, []);
  console.log(`ok cup: ${champion ? 'won' : 'the try was lost'}`);
  await closeGames();
  process.exit(0);
}
const round = () => g.ev(() => window.__duel?.sides[0].turn || 0);
if (process.env.SHOT) { await bot.settle({ until: async () => await round() >= 3 }); await g.page.screenshot({ path: `${process.env.SHOT}/${one}.png` }); }
await bot.settle({ until: () => g.ev(() => !!document.querySelector('.du-panel [data-act="done"]')) });
const after = await g.ev(() => ({ text: document.querySelector('.du-panel h2').textContent, rules: window.__duel.rules, seen: [...window.__seen] }));
await bot.settle();
const s = await g.state(), f = s.duels.foes[one], won = f.wins > 3;
assert.equal(f.wins + f.losses, 4, 'counted once');
assert.equal(f.best, won ? 4 : 3);
assert.equal(s.cards.picks.length, 0, 'the card won was taken');
const needs = { dodge: 'block', mix: 'swap:rule', loud: 'loud', steal: 'steal', takeTwo: 'back' };
const unseen = Object.entries(needs).some(([r, event]) => after.rules[r] && !after.seen.includes(event));      // a very short battle may end before two friends stand side by side
assert.deepEqual(g.errors, []);
console.log(`ok ${one}: ${after.text}${unseen ? ' (the rule did not come up this time)' : ''}`);
await closeGames();
