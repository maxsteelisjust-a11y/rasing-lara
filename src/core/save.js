// Saving/loading to localStorage: versioned migrations, backup copy, autosave and offline catch-up.
import { state, freshState, replaceState, isMap, SAVE_VERSION } from './state.js';
import { clock } from './clock.js';
import { bus } from './bus.js';
import { needs } from '../systems/needs.js';
import { ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { RECIPES } from '../data/recipes.js';
import { TOYS } from '../data/toys.js';
import { ECONOMY } from '../data/economy.js';
import { ZOOM } from '../data/camera.js';
import { SKILLS } from '../data/skills.js';
import { CUPS, skillCap } from '../data/cups.js';
import { CIRCUS_ID, CIRCUS_CUPS } from '../data/circusCups.js';
import { CARDS } from '../data/cards.js';
import { MATS, POWERS } from '../data/duels.js';
import { FOES, STEPS } from '../data/duelFoes.js';
import { FINDS } from '../data/loot.js';
import { VISITORS } from '../data/visitors.js';
import { MEETINGS } from '../data/meetings.js';
import { PIECES, STARS, CAP } from '../data/bakery.js';
import { FOLK } from '../data/townsfolk.js';
import { DREAMS, MEMORY_KEEP } from '../data/bedtime.js';

// "Everything owned while testing" in the old steps below never means the town's later goods (`stock`).
const owned = (table) => Object.keys(table).filter((id) => !table[id].stock);
const KEY = 'raisingLara.save';
const BACKUP = 'raisingLara.backup';
const AUTOSAVE_MS = 10000;
const MAX_AWAY = 24 * 60; // catch-up never simulates more than one game day
const FRIEND_DEFAULTS = { points: 0, met: false, from: 0, quest: 0, questOn: false, questDigs: 0, count: 0, talkDay: 0, giftDay: 0, playDay: 0 };

// One function per version bump: MIGRATIONS[1] turns a v1 save into v2, etc.
const MIGRATIONS = {
  1: (d) => {
    const old = d.lara?.accessories || {};
    d.settings = { speed: d.clock?.speed || 10 };
    if (d.clock) delete d.clock.speed;
    if (d.lara) { delete d.lara.accessories; d.lara.wear = { fur: null, neck: old.neck || 'collar12', charm: null, head: old.head || null }; }
    d.version = 2;
    return d;
  },
  // v3: the bedroom was rebuilt on the empty shell with furniture slots, so her old spot may be off the floor.
  2: (d) => {
    if (d.lara) { d.lara.x = 360; d.lara.y = 640; }
    d.version = 3;
    return d;
  },
  // v4: plushies (all owned while testing).
  3: (d) => {
    d.bag = d.bag || {};
    d.bag.toys = [...new Set([...(d.bag.toys || []), ...owned(TOYS)])];
    d.version = 4;
    return d;
  },
  // v5: more beds + the plush shelf (all owned while testing).
  4: (d) => {
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 5;
    return d;
  },
  // v6: bedroom lamps + wall art (all owned while testing).
  5: (d) => {
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 6;
    return d;
  },
  // v7: kitchen (fridge stock, best cooking stars, morning coins).
  6: (d) => {
    d.fridge = d.fridge || { ...ECONOMY.starterFridge };
    d.cooked = d.cooked || {};
    d.daddy = { ...(d.daddy || {}), giftDay: d.clock?.day || 1 };
    d.version = 7;
    return d;
  },
  // v8: bowls empty and refill (both start full); fresh water in the fridge.
  7: (d) => {
    d.bowls = { food_bowl: 0, water_bowl: 0 };
    d.fridge = { ...(d.fridge || {}), water: (d.fridge?.water || 0) + 1 };
    d.version = 8;
    return d;
  },
  // v9: the plush display moved from the bedroom to the lounge (collection area) with a card binder spot.
  8: (d) => {
    const home = d.home || {};
    if (home.bedroom?.plush_shelf) { (home.lounge ||= {}).plush_shelf = home.bedroom.plush_shelf; delete home.bedroom.plush_shelf; }
    d.home = home;
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []), ...owned(FURNITURE)])];
    d.version = 9;
    return d;
  },
  // v10: Zoom is a slider (share of the room's width on screen) instead of Close / Normal / Wide.
  9: (d) => {
    const steps = { close: 0.56, normal: 0.7, wide: 0.86 };
    d.settings = { ...(d.settings || {}), zoom: steps[d.settings?.zoom] ?? (Number(d.settings?.zoom) || ZOOM.default) };
    d.version = 10;
    return d;
  },
  // v11: lounge + bathroom shells (Session D): the lounge gets sofa + TV slots and a pink-lilac plush bookcase, the
  // placeholder card binder becomes the real moon binder. Everything stays owned while testing.
  10: (d) => {
    const lounge = d.home?.lounge;
    if (lounge?.card_binder === 'binder_rose') lounge.card_binder = 'binder_moon';
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []).filter((id) => FURNITURE[id]), ...owned(FURNITURE)])];
    d.version = 11;
    return d;
  },
  // v12: skills (Park Stage E2): every skill starts not learned; the park training kit is owned like all furniture.
  11: (d) => {
    d.skills = Object.fromEntries(Object.keys(SKILLS).map((id) => [id, { level: 0, xp: 0 }]));
    d.bag = d.bag || {};
    d.bag.furniture = [...new Set([...(d.bag.furniture || []).filter((id) => FURNITURE[id]), ...owned(FURNITURE)])];
    d.version = 12;
    return d;
  },
  // v13: cards + dig spots (Park Stage E3): no cards yet (the first dig gives the Starter Deck), an empty finds bag. The Dig
  // skill is added by sanitize like any new skill.
  12: (d) => {
    d.cards = { owned: {}, seen: [], pity: 0, starter: false };
    d.digs = {};
    d.bag = { ...(d.bag || {}), finds: d.bag?.finds || {} };
    d.version = 13;
    return d;
  },
  // v14: Lara's favourite toy can be picked (toy sheet in the house); none picked = the most loved one, as before.
  13: (d) => {
    if (d.lara) d.lara.favToy = null;
    d.version = 14;
    return d;
  },
  // v15: visitors (Park Stage E4): no friends met yet; digs are counted for quests.
  14: (d) => {
    d.friends = {};
    d.stats = { ...(d.stats || {}), digs: d.stats?.digs || 0 };
    d.version = 15;
    return d;
  },
  // v16: meeting events (Park Stage E4b). Visitors now visit only once met. A Gojo met before this (he used to just be in
  // the park) counts as met at the meadow gate, so nothing is lost.
  15: (d) => {
    const done = [];
    if (d.friends?.gojo?.met) { done.push('gojo'); d.friends.gojo.from = 0; }
    d.meetings = { done };
    d.version = 16;
    return d;
  },
  // v17: dog-show cups (Park Stage E5): no cups tried yet, every skill is capped at its tier top until its Cup is won.
  16: (d) => {
    d.cups = {};
    d.version = 17;
    return d;
  },
  // v18: the animal cards became characters: owned copies and "already looked at" move to the new card. A visitor gift
  // that was already claimed stays claimed, so Daddy keeps the swapped card.
  17: (d) => {
    const to = { meadow_bunny: 'tari', fluttery_butterfly: 'niffty', little_hedgehog: 'gangle', pond_duckling: 'luigi',
      garden_mouse: 'megumi', cheeky_fox: 'meggy', wise_owl: 'toge', starlight_stag: 'alastor' };
    const owned = d.cards?.owned || {};
    for (const [old, id] of Object.entries(to)) {
      if (!(old in owned)) continue;
      owned[id] = (owned[id] || 0) + owned[old];
      delete owned[old];
    }
    if (Array.isArray(d.cards?.seen)) d.cards.seen = d.cards.seen.map((id) => to[id] || id);
    d.version = 18;
    return d;
  },
  // v19: a visitor gift claimed before the swap gave the old animal's character, not the visitor's new gift card. Hand
  // out the new one once (only if it is not owned yet); everything else is kept.
  18: (d) => {
    const gifts = { gojo: { 2: 'panda', 6: 'alastor' }, mahito: { 2: 'toge' }, vox: { 2: 'husk' }, smg4: { 2: 'meggy' }, pierrot: { 2: 'caine' } };
    for (const [who, byHeart] of Object.entries(gifts)) {
      const claimed = d.friends?.[who]?.scenes;
      if (!Array.isArray(claimed)) continue;
      for (const [hearts, id] of Object.entries(byHeart)) {
        if (claimed.includes(+hearts) && d.cards?.owned && !(d.cards.owned[id] > 0)) d.cards.owned[id] = 1;
      }
    }
    d.version = 19;
    return d;
  },
  // v20: the card duel table mat can be picked; everyone starts on the pillow quilt.
  19: (d) => {
    d.settings = { ...(d.settings || {}), duelMat: 'quilt' };
    d.version = 20;
    return d;
  },
  // v21: card battles in the real game: three auto decks, no battles yet, Gojo's lesson waiting.
  20: (d) => {
    d.duels = { lesson: false, foes: {} };
    d.version = 21;
    return d;
  },
  // v22: Friend Packs: none opened yet.
  21: (d) => {
    d.cards = { ...(d.cards || {}), packs: { day: 0, today: 0, opened: 0 } };
    d.version = 22;
    return d;
  },
  // v23: bedtime with the lamp and dreams: lights on, nothing remembered yet.
  22: (d) => {
    if (d.lara) d.lara.lightsOut = false;
    d.memories = [];
    d.version = 23;
    return d;
  },
  // v24: the town. Pierrot's first meeting moved there: a save that already knows him keeps everything (hearts, cards, the circus)
  // and sees the town scene once, as the goose coming back.
  23: (d) => {
    const done = d.meetings?.done || [];
    const known = !!d.friends?.pierrot?.met || done.includes('pierrot');
    d.meetings = { done: known && !done.includes('pierrot') ? [...done, 'pierrot'] : done, again: known ? ['pierrot'] : [] };
    d.version = 24;
    return d;
  },
  // v25: the bakery job. Only new fields (freshState fills them in): nobody has worked yet, so the morning coins stay as they were.
  24: (d) => { d.version = 25; return d; },
  // v26: the town's shops. Only new fields: she keeps everything she already owns.
  25: (d) => { d.version = 26; return d; },
  // v27: the Visitor size test slider. Only a new setting (null = default).
  26: (d) => { d.version = 27; return d; },
  // v28: Town T4: new quests count in each friend's `count`, learned recipes in bag.recipes. Only new fields; everything owned stays.
  27: (d) => { d.version = 28; return d; },
};

const isObj = (v) => v && typeof v === 'object' && !Array.isArray(v);

/** Fill a loaded save with any fields a newer version added; keeps the saved values. */
function merge(base, data) {
  if (!isObj(data)) return base;
  const out = { ...base };
  for (const k of Object.keys(base)) {
    if (!(k in data)) continue;
    // Free-form maps (asMap in state.js, or any empty object) are kept as saved.
    const map = isMap(base[k]) || (isObj(base[k]) && !Object.keys(base[k]).length);
    out[k] = isObj(base[k]) && isObj(data[k]) && !map ? merge(base[k], data[k]) : data[k];
  }
  return out;
}

function sanitize() {
  const n = state.lara.needs;
  for (const k of Object.keys(n)) if (!Number.isFinite(n[k])) n[k] = 60;
  for (const [slot, id] of Object.entries(state.lara.wear)) if (id && !ACCESSORIES[id]) state.lara.wear[slot] = null;
  state.bag.accessories = state.bag.accessories.filter((id) => ACCESSORIES[id]);
  state.bag.furniture = state.bag.furniture.filter((id) => FURNITURE[id]);
  state.bag.toys = state.bag.toys.filter((id) => TOYS[id]);
  state.bag.recipes = Array.isArray(state.bag.recipes) ? state.bag.recipes.filter((id) => RECIPES[id]) : [];
  if (state.bakery.stars >= CAP.stars && !state.bag.accessories.includes(CAP.id)) state.bag.accessories.push(CAP.id);   // earned before the cap existed
  const shop = state.shop;
  shop.shelf = Array.isArray(shop.shelf) ? shop.shelf : [];
  shop.seen = Array.isArray(shop.seen) ? shop.seen : [];
  shop.curio = shop.curio === true || Object.keys(state.bag.finds).some((id) => FINDS[id] && state.bag.finds[id] > 0);
  if (!isObj(state.lara.toyLove)) state.lara.toyLove = {};
  if (state.lara.favToy && !TOYS[state.lara.favToy]) state.lara.favToy = null;
  for (const [id, f] of Object.entries(state.friends)) {
    if (!VISITORS[id] || !isObj(f)) { delete state.friends[id]; continue; }
    for (const [k, v] of Object.entries(FRIEND_DEFAULTS)) if (typeof f[k] !== typeof v) f[k] = v;
    if (!Number.isFinite(f.points) || f.points < 0) f.points = 0;
    if (!Number.isFinite(f.quest) || f.quest < 0) f.quest = 0;
    if (!Array.isArray(f.scenes)) f.scenes = [];
    f.questFound = Array.isArray(f.questFound) ? [...new Set(f.questFound.filter(Number.isInteger))] : [];
    if (!isObj(f.given)) f.given = {};
  }
  if (!Number.isFinite(state.stats.digs)) state.stats.digs = 0;
  state.meetings.done = [...new Set((Array.isArray(state.meetings.done) ? state.meetings.done : []).filter((id) => MEETINGS[id]))];
  state.meetings.again = (Array.isArray(state.meetings.again) ? state.meetings.again : []).filter((id) => MEETINGS[id]?.again && state.meetings.done.includes(id));
  for (const [id, v] of Object.entries(state.lara.toyLove)) if (!TOYS[id] || !Number.isFinite(v)) delete state.lara.toyLove[id];
  state.lara.lightsOut = state.lara.lightsOut === true;
  state.memories = (Array.isArray(state.memories) ? state.memories : []).filter((m) => isObj(m) && DREAMS[m.id] && Number.isFinite(m.day)).slice(0, MEMORY_KEEP);
  if (!isObj(state.home)) state.home = {};
  for (const picks of Object.values(state.home)) for (const [slot, id] of Object.entries(picks || {})) if (!FURNITURE[id]) delete picks[slot];
  if (!Number.isFinite(state.clock.minutes)) state.clock.minutes = 480;
  if (!Number.isFinite(state.settings.zoom)) state.settings.zoom = ZOOM.default;
  if (!Object.hasOwn(MATS, state.settings.duelMat)) state.settings.duelMat = 'quilt';
  if (!isObj(state.cups)) state.cups = {};
  for (const [id, rec] of Object.entries(state.cups)) {
    if ((!SKILLS[id] && id !== CIRCUS_ID) || !isObj(rec)) { delete state.cups[id]; continue; }   // a skill's dog-show cups, or the circus ladder
    for (const [cup, r] of Object.entries(rec)) {
      if (!(id === CIRCUS_ID ? CIRCUS_CUPS : CUPS)[cup] || !isObj(r)) { delete rec[cup]; continue; }
      r.best = Number.isFinite(r.best) ? Math.min(3, Math.max(0, Math.floor(r.best))) : 0;
      r.runs = Number.isFinite(r.runs) ? Math.max(0, Math.floor(r.runs)) : 0;
      r.prize = r.prize === true;
    }
  }
  for (const [id, s] of Object.entries(state.skills)) {
    if (!SKILLS[id] || !isObj(s)) { delete state.skills[id]; continue; }
    s.level = Number.isFinite(s.level) ? Math.min(skillCap(state.cups[id]), Math.max(0, Math.floor(s.level))) : 0;
    s.xp = Number.isFinite(s.xp) && s.xp > 0 ? s.xp : 0;
  }
  for (const id of Object.keys(SKILLS)) state.skills[id] ||= { level: 0, xp: 0 };
  const c = state.cards;
  for (const [id, n] of Object.entries(c.owned)) if (!CARDS[id] || !(n > 0)) delete c.owned[id];
  c.seen = (Array.isArray(c.seen) ? c.seen : []).filter((id) => CARDS[id]);
  if (!Number.isFinite(c.pity)) c.pity = 0;
  const decks = Array.isArray(c.decks) ? c.decks : [];                     // which cards may be in a deck is checked when it is used (systems/decks.js)
  c.decks = freshState().cards.decks.map((d, i) => (isObj(decks[i]) && Array.isArray(decks[i].cards) ? { auto: decks[i].auto !== false, cards: decks[i].cards.filter((id) => CARDS[id]) } : d));
  if (!c.decks[c.deck]) c.deck = 0;
  if (!isObj(c.packs)) c.packs = {};
  for (const k of ['day', 'today', 'opened']) c.packs[k] = Number.isFinite(c.packs[k]) ? Math.max(0, Math.floor(c.packs[k])) : 0;
  if (!Object.hasOwn(POWERS, c.hero)) c.hero = 'cuddle';
  state.duels.lesson = state.duels.lesson === true;
  if (!isObj(state.duels.foes)) state.duels.foes = {};
  for (const [id, f] of Object.entries(state.duels.foes)) {
    if (!FOES[id] || !isObj(f)) { delete state.duels.foes[id]; continue; }
    for (const k of ['best', 'wins', 'losses', 'winDay', 'loseDay']) f[k] = Number.isFinite(f[k]) ? Math.max(0, Math.floor(f[k])) : 0;
    f.best = Math.min(f.best, STEPS.length);
  }
  const b = state.bakery;
  for (const k of ['shifts', 'points', 'stars', 'day', 'today']) b[k] = Number.isFinite(b[k]) ? Math.max(0, Math.floor(b[k])) : 0;
  b.stars = Math.min(b.stars, STARS.length);
  b.last = (Array.isArray(b.last) ? b.last : []).filter((id) => FOLK[id]);
  if (!isObj(b.served)) b.served = {};
  for (const [id, day] of Object.entries(b.served)) if (!VISITORS[id] || !Number.isFinite(day)) delete b.served[id];
  if (!PIECES[b.special.id]) b.special = { day: 0, id: null, berry: false };
  if (!Number.isFinite(b.sign.day)) b.sign.day = 0;
  for (const [id, n] of Object.entries(state.bag.finds)) if (!FINDS[id] || !(n > 0)) delete state.bag.finds[id];
}

function storage() { try { return window.localStorage; } catch { return null; } }
function read(key) {
  try { const d = JSON.parse(storage()?.getItem(key) || 'null'); return isObj(d) && isObj(d.lara) ? d : null; }
  catch { return null; }
}

/** Load the save (or keep a fresh game). Returns what happened while Daddy was away. */
export function loadGame() {
  let d = read(KEY) || read(BACKUP);
  if (!d) return { fresh: true, awayMin: 0 };
  d.version ||= 1;
  while (d.version < SAVE_VERSION && MIGRATIONS[d.version]) d = MIGRATIONS[d.version](d);
  replaceState(merge(freshState(), d));
  state.version = SAVE_VERSION;
  sanitize();
  needs.checkLow(true); // remember needs that were already low, so the bell doesn't repeat itself
  return catchUp((Date.now() - (d.lastSaved || Date.now())) / 60000);
}

/** Time passes while the game is closed: the clock moves on, needs drain gently, she sleeps at night. */
export function catchUp(realMinutes) {
  if (!(realMinutes > 1)) return { awayMin: 0 };
  let left = Math.min(realMinutes * state.settings.speed, MAX_AWAY);
  const startDay = state.clock.day;
  while (left > 0) {
    const step = Math.min(15, left);
    needs.tick(step, { activity: clock.isBedtime() ? 'awaySleep' : 'away', quiet: true });
    clock.add(step, { quiet: true });
    left -= step;
  }
  state.lara.activity = clock.isBedtime() ? 'sleeping' : 'awake';
  if (state.lara.activity === 'awake') state.lara.lightsOut = false;
  return { awayMin: realMinutes, newDays: state.clock.day - startDay };
}

let resetting = false;
export function saveGame() {
  const ls = storage();
  if (!ls || resetting) return false;
  state.lastSaved = Date.now();
  try {
    const prev = ls.getItem(KEY);
    if (prev) ls.setItem(BACKUP, prev);
    ls.setItem(KEY, JSON.stringify(state));
    bus.emit('save:done', state.lastSaved);
    return true;
  } catch (e) {
    console.warn('Save failed', e);
    return false;
  }
}

export function resetGame() {
  resetting = true;
  const ls = storage();
  ls?.removeItem(KEY); ls?.removeItem(BACKUP);
  location.reload();
}

export function startAutosave() {
  setInterval(saveGame, AUTOSAVE_MS);
  bus.on('save:now', saveGame);
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); saveGame(); return; }
    // The game freezes while the tab is hidden, so catch up on the missed time.
    const away = catchUp((Date.now() - hiddenAt) / 60000);
    if (away.awayMin) { bus.emit('needs:changed', state.lara.needs); bus.emit('game:resumed', away); }
  });
  window.addEventListener('pagehide', saveGame);
}
