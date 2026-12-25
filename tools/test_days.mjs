// The first weeks (night plan part 9), plain Node, a few seconds: `node tools/test_days.mjs`. A keen and a calm paper player (tools/play_days.mjs) play three weeks each a few times: something new nearly
// every day, never too much on one day, the Journal always says something true, the money adds up; plus the small rules behind it. Run it after touching days, quests, prices, rewards or What next?.
import assert from 'node:assert/strict';
import { playGame, PLAYERS } from './play_days.mjs';
const load = (p) => import(`../src/${p}`);
const { state, freshState, replaceState } = await load('core/state.js');
const { MIGRATIONS } = await load('core/saveSteps.js');
const { toDaylight } = await load('core/save.js');
const { ECONOMY } = await load('data/economy.js');
const { NEXT, IDEAS } = await load('data/nextSteps.js');
const { OPENINGS } = await load('data/openings.js');
const { FURNITURE } = await load('data/furniture.js');
const { CUPS } = await load('data/cups.js');
const { CIRCUS_CUPS } = await load('data/circusCups.js');
const { TRAIN } = await load('data/skills.js');
const { NEEDS } = await load('data/needs.js');
const { friends } = await load('systems/friends.js');
const { groupEvents } = await load('systems/groupEvents.js');
const { bowShop } = await load('systems/bowShop.js');
const { nextSteps } = await load('systems/nextSteps.js');
const { todayIdeas } = await load('systems/todayIdeas.js');
const { openings } = await load('systems/openings.js');
const { cards } = await load('systems/cards.js');

let bad = 0;
const test = (name, fn) => { try { fn(); console.log(`ok  ${name}`); } catch (e) { bad++; console.log(`FAIL ${name}\n     ${e.message.split('\n').slice(0, 6).join('\n     ')}`); } };
const luck = Math.random;
const seeded = (n) => { let a = n; Math.random = () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const GAMES = 4, games = {};
for (const kind of Object.keys(PLAYERS)) { games[kind] = []; for (let n = 1; n <= GAMES; n++) { seeded(n * 97); games[kind].push(playGame(kind, 35)); } }
Math.random = luck;
const each = (fn) => { for (const [kind, list] of Object.entries(games)) list.forEach((log, n) => fn(log, `${kind} game ${n + 1}`, kind)); };
const sum = (o) => Object.values(o).reduce((a, b) => a + b, 0);

test('three weeks: something new nearly every day, and never more than four new places, friends or jobs on one day', () => each((log, who) => {
  const weeks = log.filter((d) => d.day <= 21), empty = weeks.filter((d) => !d.news.some((n) => n.text)).map((d) => d.day);
  assert.ok(empty.length <= 2, `${who}: nothing new on days ${empty}`);
  for (const d of weeks) { const big = d.news.filter((n) => n.opens); assert.ok(big.length <= (d.day === 2 ? 5 : 4), `${who}: day ${d.day} opens ${big.map((n) => n.text).join(', ')}`); }
}));
// docs/STORY_DAYS.md §1 and §6. A day he only sees the last minute of (he slept, and his quarter of an hour was over) counts for nothing here.
const SCENE = /scene$|the friends:|circus story/, STORY = /^meets | done$|^keepsake|comes to the house|movie night|picnic/, BIG = /^(meet|circus|big|own|cross|place|party):/, FIVE = ['Gojo', 'Pierrot', 'Pomni', 'Jax', 'Vox'];
const gap = (days, has) => days.reduce(([now, most], d) => (has(d) ? [0, most] : [now + 1, Math.max(most, now + 1)]), [0, 0])[1];
test('every day has its main thing, for both players: never two days in a row without one up to day 35, a big one at least every third day in the first three weeks', () => each((log, who) => {
  const days = log.filter((d) => d.hours.length && d.day > 1), told = (d) => !!d.chapter || d.news.some((n) => STORY.test(n.text)), big = (d) => BIG.test(d.chapter || '') || d.news.some((n) => SCENE.test(n.text) || /^meets /.test(n.text));
  assert.ok(gap(days, told) <= 1, `${who}: nothing on days ${days.filter((d) => !told(d)).map((d) => d.day)}`);
  assert.ok(gap(days.filter((d) => d.day <= 21), big) <= 2, `${who}: nothing big on days ${days.filter((d) => d.day <= 21 && !big(d)).map((d) => d.day)}`);
}));
test('never two big scenes on one day', () => each((log, who) => { for (const d of log) { const two = d.news.filter((n) => SCENE.test(n.text)); assert.ok(two.length < 2, `${who}: day ${d.day}: ${two.map((n) => n.text).join(' and ')}`); } }));
test('the 8-heart scenes of the first five friends: the keen player has them by day 21, the calm one at least four of them, and the last by day 26', () => each((log, who, kind) => {
  const at = FIVE.map((f) => log.find((d) => d.news.some((n) => n.text === `${f}’s 8♥ scene`))?.day || 99).sort((a, b) => a - b);
  assert.ok(at[kind === 'keen' ? 4 : 3] <= 21 && at[4] <= 26, `${who}: days ${at}`);
}));
test('three long sleeps in a row on any day: nothing gets lost or stuck, everything still comes', () => {
  const opens = (l) => Object.fromEntries(l.flatMap((d) => d.news.filter((n) => n.opens).map((n) => [n.text, d.day])));
  for (const kind of Object.keys(PLAYERS)) { const later = {}; for (let on = 1; on <= 24; on++) {
    seeded(on * 31); const plain = playGame(kind, 35), who = `${kind}, asleep from day ${on}`; seeded(on * 31); const log = playGame(kind, 35, { sleepOn: on }), nights = log.filter((d) => d.asleep);
    assert.equal(nights.length, 3, who);
    for (const { day, asleep: { before: a, after: b } } of nights) {
      assert.equal(b.day, a.day + 1, who); assert.ok(b.coins >= a.coins, `${who}: coins ${a.coins} → ${b.coins}`); assert.deepEqual([b.met, b.quests, b.cards], [a.met, a.quests, a.cards], who);
      for (const [id, p] of Object.entries(a.hearts)) assert.ok(b.hearts[id] >= p, `${who}: ${id} likes her less`);
      for (const [n, v] of Object.entries(b.needs)) assert.ok(v >= Math.min(35, a.needs[n]), `${who}: ${n} ${a.needs[n]} → ${v}`);
      assert.ok(b.next.length >= 2, `${who}: What next? on day ${day}: ${b.next}`);
    }
    const a = opens(plain), b = opens(log);
    for (const [what, day] of Object.entries(a)) if (!/circus act/.test(what)) { if (day <= 20) assert.ok(b[what], `${who}: ${what} on day ${day} without it, and never with it`); if (b[what]) (later[what] ||= []).push(b[what] - day); }
    const twice = log.flatMap((d) => d.news.map((n) => n.text)).filter((t, i, l) => /opens|appears|meets/.test(t) && l.indexOf(t) !== i); assert.deepEqual(twice, [], who);
  }
  // luck alone moves some of it by a week, so all the games together: three days asleep may cost three days and a bit
  for (const [what, days] of Object.entries(later)) if (days.length > 5) { const mean = days.reduce((x, y) => x + y, 0) / days.length; assert.ok(mean <= 4.5, `${kind}: ${what} comes ${mean.toFixed(1)} days later`); }
  }
  Math.random = luck;
});
test('the Journal always knows what next, also after three weeks', () => each((log, who) => { for (const d of log) assert.ok(d.next.length >= 2, `${who}: day ${d.day} shows ${d.next}`); }));
test('its text for today changes from day to day', () => each((log, who) => { assert.ok(new Set(log.filter((d) => d.day > 5).map((d) => d.next.at(-1))).size >= 6, who); }));
test('whoever plays a little every day sees every part of the day', () => { const at = games.calm[0].slice(0, 12).flatMap((d) => d.hours).map((h) => +h.split(':')[0]); assert.ok(at.some((h) => h < 9) && at.some((h) => h >= 11 && h < 15) && at.some((h) => h >= 17), at.join()); });
test('money: a calm day earns 70 to 170 coins, a keen one 250 to 600, and there is always something to save for', () => {
  each((log, who, kind) => {
    const days = log.filter((d) => d.day >= 5 && d.day <= 21), mean = days.reduce((t, d) => t + sum(d.in), 0) / days.length, [from, to] = kind === 'keen' ? [250, 600] : [70, 170];
    assert.ok(mean >= from && mean <= to, `${who}: ${Math.round(mean)} a day`);
    assert.ok(log.filter((d) => d.day <= 21).every((d) => d.coins < 1200), `${who}: coins pile up`);
  });
  replaceState(freshState());
  const all = [...bowShop.pool().goods, ...bowShop.pool().home].map((id) => bowShop.item(id).price).reduce((a, b) => a + b);
  assert.ok(all > 5500 && all < 6500, `the Bow Shop sells for ${all}`);
});
test('a circus show pays no more for its time than a shift', () => {
  const A = ECONOMY.acts, B = ECONOMY.bakery, show = (A.coins[3] + 2 * A.levelCoins) / 80, shift = (B.customers[3] * (B.pay[3] + 3.5) + 4) / 150;
  assert.ok(show < shift * 1.3, `${show.toFixed(2)} against ${shift.toFixed(2)} a second`);
});
test('love: lessons, shifts and a bath hold most of it up without stroking', () => {
  const day = 2 * TRAIN.gain.affection + 2 * ECONOMY.bakery.gain.affection + 8, lost = 15 * NEEDS.affection.drain;
  assert.ok(day > lost * 0.6 && day < lost, `${day} of ${lost}`);
});
test('two quests a day from each friend; a running one is never held up', () => {
  replaceState(freshState()); state.clock.day = 5;
  Object.assign(friends.of('gojo'), { met: true, points: 30 });
  friends.accept('gojo'); state.skills.jump.level = 1;
  assert.equal(friends.questState('gojo'), 'ready');
  friends.complete('gojo'); assert.equal(friends.questState('gojo'), 'new', 'one more today');
  friends.accept('gojo'); friends.complete('gojo');
  assert.deepEqual([friends.questState('gojo'), friends.held('gojo')], [null, 'Something new to ask tomorrow']);
  state.clock.day = 6; assert.equal(friends.questState('gojo'), 'new');
  delete state.friends.gojo.questDay; assert.equal(friends.questState('gojo'), 'new', 'a save without the day');
});
test('movie night and the picnic: four days between two of the same, two between the two', () => {
  replaceState(freshState()); state.clock.day = 10;
  for (const id of ['gojo', 'vox', 'jax']) Object.assign(friends.of(id), { met: true, points: 45 });
  assert.ok(groupEvents.ready('movie') && groupEvents.ready('picnic'));
  groupEvents.finish('movie');
  assert.deepEqual([groupEvents.nextDay('movie'), groupEvents.nextDay('picnic')], [14, 12]);
  state.clock.day = 12; assert.ok(groupEvents.ready('picnic') && !groupEvents.ready('movie'));
});
test('something that opens is told once; an old save hears nothing about what it has long had', () => {
  replaceState(freshState());
  assert.deepEqual(openings(), []);
  state.clock.day = 2; assert.deepEqual(openings(), []);
  state.skills.manners.level = 1;
  assert.deepEqual([openings().map((o) => o.id), openings()], [['town'], []]);
  replaceState({ ...freshState(), ...MIGRATIONS[50]({ version: 50 }) }); state.version = 51;
  state.clock.day = 30; state.skills.manners.level = 3; state.meetings.done = ['pierrot']; state.bakery.shifts = 3;
  assert.deepEqual([openings(), state.told], [[], ['town', 'bakery', 'bow_shop', 'cups']]);
  state.shop.curio = true; assert.deepEqual(openings().map((o) => o.id), ['curio']);
  assert.equal(Object.keys(OPENINGS).length, 8);
});
test('a new game owns the first set of furniture; the rest is sold or won, each in one way', () => {
  replaceState(freshState());
  const prizes = [...Object.values(CUPS).flatMap((c) => Object.values(c.prize || {})), ...Object.values(CIRCUS_CUPS).map((c) => c.prize)].map((p) => p.deco).filter(Boolean);
  for (const [id, f] of Object.entries(FURNITURE)) {
    assert.equal(Object.keys(f.unlock).filter((k) => k !== 'hearts').length, 1, id);
    assert.equal(state.bag.furniture.includes(id), !!f.unlock.start, id);
    assert.equal(!!f.unlock.cup, prizes.includes(id), `${id}: a cup prize`);
  }
});
test('away in the evening: it waits for him once, then a new morning comes', () => {
  assert.equal((1080 + toDaylight(1080, 1440)) % 1440, 1050);
  assert.equal((1200 + toDaylight(1200, 1440)) % 1440, 450);
  for (let from = 0; from < 1440; from += 15) for (const gone of [240, 700, 1440]) { const t = toDaylight(from, gone); assert.ok(t >= 0 && t <= 1440, `${from} ${gone} ${t}`); }
});
test('a friend who only comes in the evening is not missed by whoever plays early: the Go button offers a nap (Gojo’s and Vox’s bakery quests)', () => {
  for (const kind of Object.keys(PLAYERS)) for (let k = 1; k <= 12; k++) { seeded(k * 31); const log = playGame(kind, 35), news = log.flatMap((d) => d.news.map((n) => n.text)); for (const t of ['The strongest dessert done', 'Gojo’s academy opens']) assert.ok(news.includes(t), `${kind} ${k}: never "${t}"`); }
  Math.random = luck;
});
test('every idea for today is short, and is only told when it is true', () => {
  replaceState(freshState()); state.clock.day = 12;
  assert.ok(todayIdeas().every((i) => ['care', 'recipe', 'train'].includes(i.id)), todayIdeas().map((i) => i.id).join());
  Object.assign(friends.of('gojo'), { met: true, points: 47 }); state.duels.lesson = true; state.cards.starter = true; state.bakery.shifts = 4; state.skills.manners.level = 3; state.stats.digs = 1; cards.add('gojo');
  assert.ok(!todayIdeas().some((i) => i.id === 'page'), 'no coins for a pack: no page to fill'); state.daddy.coins = 500;
  const ids = todayIdeas().map((i) => i.id);
  for (const id of ['heart', 'battle', 'show', 'shop', 'page', 'care']) assert.ok(ids.includes(id), id);
  { state.clock.day = 5; state.bakery.shifts = Math.max(1, state.bakery.shifts); const all = nextSteps(), sit = all.filter((n) => /\bSit\b/.test(n.text)); assert.ok(sit.length < 2, sit.map((n) => n.text).join(' | ')); }
  for (const i of todayIdeas()) assert.ok(i.text.length <= 100, `${i.text} (${i.text.length})`);
  for (const s of NEXT.steps) assert.ok(s.id === 'quests' || s.text.length <= 130, s.id);
  assert.ok(!ids.includes('ticket')); state.circus.story.n = 1; assert.ok(todayIdeas().some((i) => i.id === 'ticket')); state.circus.ticket.day = 5; assert.ok(!todayIdeas().some((i) => i.id === 'ticket'), 'punched today');
  assert.equal(IDEAS.list.length, 15); assert.equal(nextSteps().length, NEXT.show);
});
console.log(bad ? `${bad} failed` : 'all passed');
process.exit(bad ? 1 : 0);
