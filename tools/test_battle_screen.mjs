// Card battles on the real screen, in headless Chrome: a robot (play_bot.mjs) plays the Friend's rules step of every friend with taps, Hint after Hint, takes the card it wins, and the
// battle must end, be counted once and leave no error. `node tools/test_battle_screen.mjs` (all friends, about a minute) or with names: `… jax smg4`. SHOT=folder keeps a picture of each table.
import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { robot } from './play_bot.mjs';
import { FOES } from '../src/data/duelFoes.js';

const [one, ...rest] = process.argv.slice(2);
if (!one || rest.length || !FOES[one]) {                                        // several friends: each in a process (and a Chrome) of its own, four at a time
  const todo = one ? [one, ...rest] : Object.keys(FOES), run = promisify(execFile);
  let failed = 0;
  await Promise.all([1, 2, 3, 4].map(async () => { while (todo.length) { const id = todo.shift(); await run(process.execPath, [new URL(import.meta.url).pathname, id], { env: process.env }).then((r) => console.log(r.stdout.trim()), (e) => { failed++; console.log(`✗ ${id}: ${(e.stdout + e.stderr).slice(0, 900)}`); }); } }));
  console.log(failed ? `${failed} failed` : 'Every battle was played to its end.');
  process.exit(failed ? 1 : 0);
}

const g = await openGame({ width: 360, height: 820 });
await finishedSave(g);
await g.ev(async (id) => {
  const { state } = await import('/src/core/state.js'), { bus } = await import('/src/core/bus.js');
  state.duels.lesson = true;
  state.duels.foes[id] = { best: 3, wins: 3, losses: 0, winDay: 0, loseDay: 0 };
  const later = window.setTimeout;
  window.setTimeout = (fn, ms = 0, ...a) => later(fn, ms / 4, ...a);          // the same battle, shown four times as fast
  window.__seen = new Set();
  const { Duel } = await import('/src/systems/duel.js'), say = Duel.prototype.say;
  Duel.prototype.say = function (type, data) { if (!this.quiet) { window.__seen.add(type + (data?.rule ? ':rule' : '')); window.__duel = this; } return say.call(this, type, data); };
  bus.emit('battle:open', { id, back: null });
}, one);
const bot = robot(g, { patience: 100000 });
await g.sleep(500);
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
