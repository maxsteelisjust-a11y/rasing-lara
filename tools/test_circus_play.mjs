// The Jester and the Ticket Master in the browser, by taps: `node tools/test_circus_play.mjs [w]`, about three minutes (its six runs, two at once; one alone: `… 360 talk`). Run after touching scenes/residents.js, figures.js, sceneCircus.js, meetingScene.js,
// ui/residentTalk.js, ringmaster.js or ticketCard.js. The rules on paper: tools/test_circus_story.mjs.
// 1. The whole story in a save that knows nobody but Pierrot, both ways, the game closed and opened again after every part and once in the middle of one. 2. Every little moment plays to its end, a sulking Pierrot is
// happy again after one tap, an act has the Jester's first and last word, a puppet story his notes. 3. A talk with each of them, the punch, a full card, the Journal's page. SHOTS=folder keeps pictures.
import assert from 'node:assert/strict';
import { openGame, finishedSave, closeGames } from './game_page.mjs';
import { STORY } from '../src/data/circusStory.js';
import { MOMENTS } from '../src/data/circusMoments.js';

const width = +(process.argv[2] || 360), height = width === 360 ? 820 : 880;
let pics = 0;
const shot = (g, name) => (process.env.SHOTS ? g.page.screenshot({ path: `${process.env.SHOTS}/circus_${width}_${String(pics++).padStart(2, '0')}_${name}.png` }) : null);
const go = async (g, place) => { await g.ev(async (p) => { (await import('/src/core/scenes.js')).scenes.go(p); }, place); await g.settled(place); };
const until = (g, what, fn, arg = null, ms = 30000) => g.page.waitForFunction(fn, arg, { timeout: ms, polling: 60 }).catch(async () => { await shot(g, 'stuck'); assert.fail(`${width}: never ${what}`); });
const reopen = async (g) => { await g.ev(() => window.__lara.saveGame()); await g.page.reload(); await g.settled(null); };
/** The clock; the friends' own little scenes (data/crossScenes.js) have had their turn that day. */
const at = (g, day, minutes) => g.ev(([d, m]) => { const s = window.__lara.state; s.cross.day = d; Object.assign(s.clock, { day: d, minutes: m }); }, [day, minutes]);
const line = (g) => g.ev(() => document.querySelector('.dialogue:not(.out) .bubble p')?.textContent || '');

/** Tap the mark of a scene where it is right now (the camera follows Lara); a finger that misses tries again. */
async function tapMark(g, id) {
  await until(g, `the mark of ${id}`, (x) => window.__lara.scenes.room().meetings.marks[x], id);
  for (let i = 0; i < 5; i++) {
    const p = await g.ev((x) => { const m = window.__lara.scenes.room().meetings.marks[x]; return m && [m.x, m.y - m.height / 2]; }, id);
    if (p) await g.tapRoom(...p);
    if (await g.page.waitForFunction((x) => window.__lara.scenes.room().meetings.running === x, id, { timeout: 6000, polling: 60 }).catch(() => null)) return;
  }
  await shot(g, 'stuck'); assert.fail(`${width}: ${id} never starts`);
}

/** A finger on something that is there right now (no waiting for it to stand still: on a busy computer that takes longer than the tap). */
const poke = async (g, sel) => { const p = await g.ev((q) => { const e = document.querySelector(q), r = e?.getBoundingClientRect(); return r?.width ? [r.x + r.width / 2, r.y + r.height / 2] : null; }, sel); if (p) await g.page.mouse.click(...p); };

/** Tap on whatever a scene asks for until it is over (or until stop says so). */
async function tapThrough(g, { choice = 'found', stop = null } = {}) {
  for (const t0 = Date.now(); Date.now() - t0 < 240000;) {
    const s = await g.ev(() => { const q = (x) => !!document.querySelector(x); return { on: window.__lara.scenes.room()?.meetings.running, pick: q('.dialogue:not(.out) .choices button'), talk: q('.dialogue:not(.out)'), paw: q('.pawmark:not(.found)'), show: q('.reveal'), bark: q('.cuetip') }; });
    if (stop && await stop()) return;
    if (s.show) { await g.page.locator('.reveal').click({ timeout: 1500, position: { x: 20, y: 60 } }).catch(() => {}); await g.sleep(150); continue; }
    if (!s.on && !s.talk) return;
    if (s.pick) await g.page.locator(`.dialogue:not(.out) .choices [data-id="${choice}"]`).click({ timeout: 1500 }).catch(() => {});
    else if (s.talk) await poke(g, '.dialogue:not(.out) .bubble');
    else if (s.paw) await poke(g, '.pawmark:not(.found)');
    else if (s.bark) await g.page.mouse.click(180, 330);
    await g.sleep(90);
  }
  assert.fail(`${width}: the scene does not end`);
}

/** The scenes from .. to, in one game. */
async function storyRun(from, to) {
  const g = await openGame({ width, height, date: '2027-05-01' }), at0 = () => g.ev(() => ({ ...window.__lara.state.circus.story }));
  await g.ev(async () => {   // only Pierrot is a friend; the tent has just opened
    const { state } = window.__lara, { friends } = await import('/src/systems/friends.js');
    Object.assign(friends.of('pierrot'), { met: true, from: 0, points: 44, scenes: [2, 4], quest: 1 });
    Object.assign(state, { place: 'bedroom' });   // not in the park, where Gojo strolls over after her first lesson
    state.meetings.done = ['pierrot']; state.skills.manners.level = 1; Object.assign(state.stats, { digs: 3 }); state.told = ['town', 'bakery', 'bow_shop', 'cups', 'acts', 'curio', 'puppets'];
  });
  let day = 6 + from, n = 0;
  if (from) await g.ev((k) => Object.assign(window.__lara.state.circus.story, { n: k, day: 6 + k }), from);
  for (const [i, sc] of STORY.entries()) for (const [k, p] of sc.parts.entries()) {
    if (i < from || i >= to) continue;
    if (!k) day++;
    await at(g, day, i === 3 ? 18 * 60 : 13 * 60);
    if (sc.needs.quest) await g.ev(() => { window.__lara.state.friends.pierrot.quest = 4; });
    await reopen(g);
    await go(g, p.place);
    if (sc.id === 'staff' && k === 1) {   // two friends she has not met stand at the gate: their own "!" comes first
      await until(g, 'the mark of Pomni and Jax', () => window.__lara.scenes.room().meetings.marks.pomni_jax); assert.equal(await g.ev(() => !!window.__lara.scenes.room().meetings.marks.circus_story), false);
      await tapMark(g, 'pomni_jax'); await tapThrough(g);
    }
    if (p.auto) await until(g, `${sc.id} starts by itself`, () => window.__lara.scenes.room().meetings.running === 'circus_story');
    else { await until(g, `the mark of ${sc.id} ${k + 1}`, () => window.__lara.scenes.room().meetings.marks.circus_story); await shot(g, `${sc.id}${k}_mark`); await tapMark(g, 'circus_story'); }
    if (sc.id === 'headline') {   // closed in the middle: it is all still to come
      await tapThrough(g, { stop: () => g.ev(() => /Pierrot/.test(document.querySelector('.dialogue:not(.out) .bubble p')?.textContent)) });
      await reopen(g); assert.deepEqual([(await at0()).n, (await at0()).part], [i, k], 'closed in the middle of a scene: it waits');
      await go(g, p.place); await tapMark(g, 'circus_story');
    }
    await tapThrough(g, { choice: width === 360 ? 'found' : 'told' });
    n++;
    await until(g, `${sc.id} ${k + 1} is written down`, ([a, b]) => { const s = window.__lara.state.circus.story; return s.n === a && s.part === b; }, k + 1 < sc.parts.length ? [i, k + 1] : [i + 1, 0]);
    if (k + 1 === sc.parts.length) assert.ok(await g.ev((t) => window.__lara.state.notes.some((x) => x.text === t), sc.note[1]), `${sc.id}: in the diary`);
  }
  await tapThrough(g);
  if (to < STORY.length) return [g.errors, `${n} parts of the story`];
  assert.equal(await g.ev(async () => (await import('/src/systems/cards.js')).cards.owns('ticket_master')), true, 'the card');
  await go(g, 'circus_gate'); await g.sleep(500); await shot(g, 'poster');
  assert.equal(await g.ev(() => window.__lara.scenes.room().residents.posters.length), 1, 'the poster stands at the gate');
  return [g.errors, `${n} parts of the story`];
}

/** The moments of one place. */
async function momentRun(place) {
  const g = await openGame({ width, height, date: '2027-05-01' });
  await finishedSave(g, { day: 21, minutes: 12 * 60 + 20 });
  await g.ev(async (n) => { const s = window.__lara.state; Object.assign(s.circus.story, { n, day: 20 }); s.circus.moment.day = 21; s.stories.day = 21; s.puppets.day = 21; for (const f of Object.values(s.friends)) f.scenes = [2, 4, 6, 8, 10]; }, STORY.length);
  let played = 0;
  await at(g, 21, place === 'circus_stage' ? 14 * 60 + 40 : 16 * 60 + 40);
  await go(g, place); await g.sleep(3000);
  for (const [id, m] of Object.entries(MOMENTS).filter(([, x]) => x.place === place)) {
    if ((m.needs || []).length && !await g.ev((w) => w.every((x) => window.__lara.scenes.room().visitors.list[x]), m.needs)) continue;
    const ok = await g.ev(async ([steps, cast]) => { const r = window.__lara.scenes.room().residents; r.wordAt = r.signAt = r.restAt = Infinity; r.pawed = true; while (r.playing) await new Promise((d) => setTimeout(d, 100)); for (const who of cast) if (!await r.bring(who)) return `no ${who}`; const all = await r.play(steps); r.sendBack(); return all; }, [m.steps, m.cast]);
    assert.equal(ok, true, `${id} plays to its end`);
    if (['bows', 'tickets'].includes(id)) await shot(g, id);
    played++;
  }
  return [g.errors, `${played} moments at ${place}`];
}

async function lifeRun() {
  const g = await openGame({ width, height, date: '2027-05-01' });
  await finishedSave(g, { day: 22, minutes: 12 * 60 + 20 });
  await g.ev(() => { const s = window.__lara.state; s.stories.day = 22; s.cross.day = 22; s.puppets.day = 22; for (const f of Object.values(s.friends)) f.scenes = [2, 4, 6, 8, 10]; });
  // Pierrot minds, one tap and it is over
  await at(g, 22, 12 * 60 + 20); await go(g, 'circus_stage'); await g.sleep(1200);
  await g.ev(async (d) => { window.__lara.state.circus.story.n = 1; window.__lara.state.circus.moment.day = d; window.__lara.state.circus.story.day = d; const real = Math.random; let n = 0; Math.random = () => (n++ ? real() : 0.01); const r = window.__lara.scenes.room().residents; await r.after('jester'); Math.random = real; }, 22);
  await until(g, 'he sulks', () => window.__lara.scenes.room().residents.sulking); await shot(g, 'jealous');
  const p = await g.ev(() => { const { img } = window.__lara.scenes.room().visitors.list.pierrot; return [img.x, img.y - img.displayHeight * 0.4]; });
  await g.tapRoom(...p); await until(g, 'he is happy again', () => !window.__lara.scenes.room().residents.sulking); assert.equal(await line(g), '', 'no talk for that tap');
  // a puppet story: the Jester opens it, watches it, and has notes
  await g.ev(() => { window.__lara.state.puppets.day = 0; window.__lara.scenes.room().meetings.sync(); });
  await until(g, 'a puppet story waits', () => window.__lara.scenes.room().meetings.marks.puppets);
  const words = await g.ev(() => { window.said = []; const b = window.__lara.scenes.room().residents.bubble, say = b.say; b.say = function (h, t, ...more) { window.said.push(t); return say.call(this, h, t, ...more); }; window.__lara.scenes.room().meetings.playShow(); return window.said.length; });
  assert.equal(words, 1, 'his word before it');
  await until(g, 'the show begins', () => window.__lara.scenes.room().meetings.running === 'puppets'); await g.sleep(2500); await shot(g, 'watching');
  assert.ok(await g.ev(() => window.__lara.scenes.room().residents.list.jester?.img.alpha > 0.9), 'he stays to watch');
  await tapThrough(g);
  await until(g, 'his notes', () => window.said.length > 1);
  return [g.errors, 'jealous Pierrot, a puppet story'];
}

async function talkRun() {
  const g = await openGame({ width, height, date: '2027-05-01' });
  await finishedSave(g, { day: 21, minutes: 10 * 60 });
  await g.ev(() => { const s = window.__lara.state; Object.assign(s.circus.story, { n: 1, day: 21 }); Object.assign(s.circus.ticket, { n: 8, day: 20 }); s.circus.moment.day = 21; s.stories.day = 21; });
  await go(g, 'circus_gate'); await g.sleep(1500);   // the camera has come to rest
  const talk = async (id) => {   // the picture glides after Lara: a finger that misses tries again
    for (let i = 0; i < 5; i++) {
      const p = await g.ev((who) => { const { img } = window.__lara.scenes.room().residents.list[who]; return [img.x, img.y - img.displayHeight * 0.35]; }, id);
      await g.tapRoom(...p);
      if (await g.page.waitForFunction(() => document.querySelector('.dialogue:not(.out)'), null, { timeout: 8000, polling: 60 }).catch(() => null)) return;
    }
    await shot(g, 'stuck'); assert.fail(`${width}: ${id} never talks`);
  };
  const choices = async () => { for (let i = 0; i < 10 && !await g.ev(() => document.querySelector('.dialogue:not(.out) .choices button')); i++) { await g.page.locator('.dialogue:not(.out) .bubble').click({ timeout: 1500 }).catch(() => {}); await g.sleep(200); } };
  const pick = async (id) => { await g.page.locator(`.dialogue:not(.out) .choices [data-id="${id}"]`).click({ timeout: 10000 }); await g.sleep(250); };
  for (const n of [9, 10]) {
    await at(g, 12 + n, 10 * 60); await talk('ticket_master'); await choices(); await pick('ticket');
    await g.page.locator('.dialogue:not(.out) .bubble').click(); await until(g, 'the ticket shows', () => document.querySelector('.ticketshow')); 
    assert.equal(await g.ev(() => document.querySelectorAll('.ticketshow .holes .on').length), n); await g.sleep(700); await shot(g, `punch${n}`);
    await choices(); await pick('ticket'); assert.equal((await g.state()).circus.ticket.n, n, 'one a day'); await choices(); await pick('chat'); await choices(); await pick('bye'); await g.sleep(300);
    await g.page.locator('.dialogue:not(.out) .bubble').click({ timeout: 1500 }).catch(() => {}); await until(g, 'it is over', () => !document.querySelector('.dialogue')); await g.sleep(600);
  }
  const s = await g.state(); assert.deepEqual([s.circus.ticket.full, s.fridge.treats > 0], [1, true], 'a full card, a treat jar');
  await g.ev(async () => (await import('/src/ui/journal.js')).openJournal('friends')); await until(g, 'the ticket in the Journal', () => document.querySelector('.scrap.circus .ticket.coloured')); await g.ev(() => document.querySelector('.scrap.circus').scrollIntoView({ block: 'center' })); await g.sleep(400); await shot(g, 'journal');
  await g.ev(async () => (await import('/src/ui/sheet.js')).closeSheet());
  await at(g, 22, 12 * 60 + 15); await go(g, 'circus_stage'); await g.sleep(1800); await talk('jester'); await choices(); await pick('pet'); await shot(g, 'pet'); await choices(); await pick('chat'); await choices(); await pick('bye'); await g.sleep(300);
  await g.page.locator('.dialogue:not(.out) .bubble').click({ timeout: 1500 }).catch(() => {});
  // an act: his word, then the show; walking off leaves without a last word
  await until(g, 'it is over', () => !document.querySelector('.dialogue'));
  await at(g, 22, 19 * 60 + 30); await g.sleep(800); await g.ev(async () => (await import('/src/ui/acts.js')).openActs()); await g.page.locator('.sheet.open .act [data-act]').first().click({ timeout: 4000 });
  await until(g, 'the act begins', () => document.body.classList.contains('minigame')); await shot(g, 'act');
  return [g.errors, 'talks, ticket and an act'];
}

const RUNS = { story1: () => storyRun(0, 2), story2: () => storyRun(2, STORY.length), talk: talkRun, stage: () => momentRun('circus_stage'), gate: () => momentRun('circus_gate'), life: lifeRun }, only = process.argv[3];
const todo = Object.entries(RUNS).filter(([k]) => !only || k.startsWith(only)).map(([, f]) => f), done = [];
await Promise.all([1, 2].map(async () => { while (todo.length) await todo.shift()().then((value) => done.push({ value }), (reason) => done.push({ status: 'rejected', reason })); }));
await closeGames();
let bad = 0;
for (const r of done) { if (r.status === 'rejected') { bad++; console.log(`✗ ${r.reason.stack.split('\n    at async')[0]}`); } else if (r.value[0].length) { bad++; console.log(`✗ ${r.value[0].join('\n')}`); } else console.log(`${width}: ${r.value[1]}`); }
console.log(bad ? `${bad} problems` : 'Circus play test passed');
process.exit(bad ? 1 : 0);
