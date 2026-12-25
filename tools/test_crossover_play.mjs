// The little scenes between the friends in the browser, by taps: `node tools/test_crossover_play.mjs [w] [scene …]`, about four minutes (two games side by side). Run after touching data/crossScenes.js, meetingScene.js or whereabouts.js.
// The rules on paper: tools/test_crossover.mjs. Each one: a friend's "!" holds it back, then it begins by itself, whoever is in it is nowhere else (Map and door notes agree), the game closed in the middle means it is all
// still to come, and at the end there is a page in the diary and not one coin, heart or card more. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { CROSS_SCENES } from '../src/data/crossScenes.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880, only = process.argv.slice(3);
const HOURS = { eyes_on_you: 15.5, eyes_shut: 15.5, two_directors: 13.2, perfect_prank: 9.6, one_bow: 10, the_meanest: 20.6 }, PLAN = { the_meanest: 13 };   // day 15 has plan c, 13 plan a (data/timetables.js)
const go = async (g, place) => { await g.ev(async (p) => { (await import('/src/core/scenes.js')).scenes.go(p); }, place); await g.settled(place); };
const until = (g, what, fn, arg = null, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 60 }).catch(async () => { if (process.env.SHOTS) await g.page.screenshot({ path: `${process.env.SHOTS}/stuck_${width}.png` }); assert.fail(`${width}: never ${what}`); });
/** What must not move: everything in the save but the clock, Lara, her needs, the diary and the scenes' own page. */
const treasure = (g) => g.ev(() => { const { daddy, friends, cards, bag, unlocked, skills, meetings, stories } = window.__lara.state; return JSON.stringify([daddy.coins, Object.entries(friends).map(([k, f]) => [k, f.points, f.quest, f.questOn]), cards.owned, bag, unlocked, skills, meetings, stories.seen]); });

/** A finger on something that is there right now (no waiting for it to stand still: on a busy computer that takes longer than the tap). */
const poke = async (g, sel) => { const p = await g.ev((q) => { const e = document.querySelector(q), r = e?.getBoundingClientRect(); return r?.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; }, sel); if (p) await g.page.mouse.click(...p); };

/** Tap on whatever the scene asks for until it is over, or for so many bubbles. */
async function tapThrough(g, id, { bubbles = Infinity } = {}) {
  let last = '', n = 0, k = 0;
  for (const t0 = Date.now(); Date.now() - t0 < 200000;) {
    const s = await g.ev(() => { const q = (x) => !!document.querySelector(x); return { on: window.__lara.scenes.room()?.meetings.running, say: document.querySelector('.dialogue:not(.out) .bubble p')?.textContent, paw: q('.pawmark:not(.found)'), bark: q('.cutscene .cuetip') }; });
    if (!s.on) return n;
    if (process.env.SHOTS && (s.paw || s.bark || (s.say && s.say !== last && n % 4 === 1))) { await g.sleep(500); await g.page.screenshot({ path: `${process.env.SHOTS}/${id}_${width}_${String(k++).padStart(2, '0')}.png` }); }
    if (s.say && s.say !== last) { last = s.say; n++; }
    if (n >= bubbles) return n;
    if (s.say) await poke(g, '.dialogue:not(.out) .bubble');
    else if (s.paw) await poke(g, '.pawmark:not(.found)');
    else if (s.bark) await g.page.mouse.click(180, 330);
    await g.sleep(90);
  }
  assert.fail(`${width}, ${id}: the scene does not end`);
}

async function run(ids) {
  const g = await openGame({ width, height, date: '2027-05-01' });
  await finishedSave(g, { day: 15, minutes: 600 });
  for (const [n, id] of ids.entries()) {
    const s = CROSS_SCENES[id], cast = [...s.here, ...s.over], page = () => g.ev((t) => window.__lara.state.notes.some((x) => x.text === t), s.note[1]);
    const set = () => g.ev(async ([x, all, day, minutes, who]) => {
      const { state } = window.__lara, { bigScenes } = await import('/src/systems/bigScenes.js'), { BIG_SCENES } = await import('/src/data/bigScenes.js'), { VISITORS } = await import('/src/data/visitors.js');
      Object.assign(state.clock, { day, minutes });
      state.stories = { day: 0, seen: Object.keys(BIG_SCENES) }; state.cross = { day: 0, seen: all.filter((y) => y !== x), heard: {} };
      state.burrow = { n: 1, day }; Object.assign(state.circus.story, { n: 4, part: 0, day: 1 }); state.circus.moment.day = day; state.puppets.day = day; state.visits.day = day; state.settings.hints = false;
      Object.assign(state.chapter, { day, key: null, done: 'talk:none' });     // the day's own main thing is over: it would go first
      for (const y of ['movie', 'picnic']) state.events[y] = { day, count: 1, told: true };
      for (const [y, f] of Object.entries(state.friends)) { f.quest = VISITORS[y].quests.length; f.questOn = false; f.count = 0; }
      state.friends[who].quest = 0;   // one of them has a "!" for her
      return bigScenes.next(who);
    }, [id, Object.keys(CROSS_SCENES), PLAN[id] || 15, HOURS[id] * 60, s.here[0]]);
    await go(g, 'bedroom'); await set(); await go(g, s.place);
    if (!n) { await g.sleep(9000); assert.equal(await g.ev(() => window.__lara.scenes.room().meetings.running), null, `${id}: a “!” comes first`); }
    await g.ev(async (who) => { const { VISITORS } = await import('/src/data/visitors.js'), f = window.__lara.state.friends[who]; f.quest = VISITORS[who].quests.length; }, s.here[0]);
    const begins = () => until(g, `${id} begins by itself`, (x) => window.__lara.scenes.room().meetings.running === x, id);
    await begins();
    if (!n) {   // closed in the middle
      await tapThrough(g, id, { bubbles: 3 });
      await g.ev(() => window.__lara.saveGame()); await g.page.reload(); await g.settled(null);
      assert.equal(await g.ev((x) => window.__lara.state.cross.seen.includes(x), id), false, `${id}: closed in the middle, still to come`); assert.equal(await page(), false);
      await g.ev(([day, m]) => Object.assign(window.__lara.state.clock, { day, minutes: m }), [PLAN[id] || 15, HOURS[id] * 60]); await go(g, 'bedroom'); await go(g, s.place); await begins();
    }
    if (n === 1) {   // she leaves in the middle: whoever came over goes on with their own day, and it is still to come
      await tapThrough(g, id, { bubbles: 2 }); await go(g, 'bedroom'); await g.sleep(1500);
      const away = await g.ev(async (who) => { const { whereabouts } = await import('/src/systems/whereabouts.js'), at = () => who.map((x) => whereabouts.at(x)?.zone || null), now = at(); whereabouts.comeOver(null); return [now, at()]; }, cast);
      assert.deepEqual(away[0], away[1], `${id}: left in the middle, nobody stays behind`); assert.equal(await g.ev((x) => window.__lara.state.cross.seen.includes(x), id), false);
      await g.ev(([day, m]) => Object.assign(window.__lara.state.clock, { day, minutes: m }), [PLAN[id] || 15, HOURS[id] * 60]); await go(g, s.place); await begins();
    }
    const had = await treasure(g);
    await until(g, `${id}: somebody talks`, () => document.querySelector('.dialogue:not(.out)'));
    const where = await g.ev(async ([who, place]) => {
      const { whereabouts } = await import('/src/systems/whereabouts.js'), { ROOMS } = await import('/src/data/rooms.js'), r = window.__lara.scenes.room();
      return { zones: who.map((x) => whereabouts.at(x)?.zone), twice: who.filter((x) => Object.keys(ROOMS).filter((p) => whereabouts.in(x, p)).length !== 1), solid: Object.entries(r.visitors.list).filter(([x, it]) => r.meetings.actors[x] && it.img.alpha > 0.2 && !r.tweens.isTweening(it.img)).map(([x]) => x), place };
    }, [cast, s.place]);
    assert.deepEqual([where.zones, where.twice, where.solid], [cast.map(() => s.place), [], []], `${id}: everybody is here and only here`);
    const bubbles = await tapThrough(g, id);
    assert.equal(await page(), true, `${id}: a page in the diary`);
    assert.deepEqual(await g.ev((x) => [window.__lara.state.cross.seen.includes(x), window.__lara.state.cross.day === window.__lara.state.clock.day], id), [true, true]);
    assert.equal(await treasure(g), had, `${id}: nothing but the page`);
    await g.sleep(1500);
    const left = await g.ev(async () => { const { whereabouts } = await import('/src/systems/whereabouts.js'), r = window.__lara.scenes.room(); r.visitors.sync(); return { list: Object.keys(r.visitors.list).sort(), who: whereabouts.who(r.place).sort(), actors: Object.keys(r.meetings.actors), mood: r.brain.sleeping }; });
    assert.deepEqual([left.list, left.actors], [left.who, []], `${id}: afterwards whoever belongs here is here`);
    if (process.env.SHOTS) await g.page.screenshot({ path: `${process.env.SHOTS}/${id}_${width}_zz.png` });
    console.log(`ok ${id}: ${bubbles} bubbles`);
  }
  assert.deepEqual(g.errors, []);
}
const ids = Object.keys(CROSS_SCENES).filter((id) => !only.length || only.includes(id)), half = Math.ceil(ids.length / 2);
await Promise.all([ids.slice(0, half), ids.slice(half)].filter((l) => l.length).map(run));
await closeGames();
console.log('The friends among themselves: every scene begins by itself, plays to its end and leaves nothing but a page in the diary.');
process.exit(0);
