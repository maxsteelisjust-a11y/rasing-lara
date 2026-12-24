// Saving/loading to localStorage: versioned migrations, backup copy, autosave and offline catch-up.
import { sanitize, isObj } from './saveClean.js';
import { state, freshState, replaceState, isMap, SAVE_VERSION } from './state.js';
import { clock, DAY } from './clock.js';
import { AWAY } from '../data/sky.js';
import { bus } from './bus.js';
import { needs } from '../systems/needs.js';
import { FURNITURE } from '../data/furniture.js';
import { TOYS } from '../data/toys.js';
import { ECONOMY } from '../data/economy.js';
import { ZOOM } from '../data/camera.js';
import { SKILLS } from '../data/skills.js';

// "Everything owned while testing" in the old steps below never means the town's later goods (`stock`), a friend's present or the Present Job's tree.
const owned = (table) => Object.keys(table).filter((id) => !table[id].stock && !table[id].unlock?.visitor && !table[id].unlock?.job);
const KEY = 'raisingLara.save';
const BACKUP = 'raisingLara.backup';
const AUTOSAVE_MS = 10000;
const MAX_AWAY = DAY; // catch-up never simulates more than one game day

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
  // v29: the Circus Acts. Only a new, empty record.
  28: (d) => { d.version = 29; return d; },
  // v30: the Noodle Bar. Only a new, empty work sheet; the bakery's stars (which open it) stay as they are.
  29: (d) => { d.version = 30; return d; },
  // v31: Pierrot's puppet stories. Only a new, empty count.
  30: (d) => { d.version = 31; return d; },
  // v32: the circus tent waits for day 4. A save that already had it (Pierrot at 2 hearts, or Pomni met) keeps it.
  31: (d) => {
    if ((d.friends?.pierrot?.points || 0) >= 20 || d.friends?.pomni?.met) d.unlocked = { ...d.unlocked, rooms: [...new Set([...(d.unlocked?.rooms || ['bedroom']), 'circus_gate'])] };
    d.version = 32;
    return d;
  },
  // v33: Willow Bridge and Lantern Lane. Only a new flag (the skill gate hint); an open circus stays open, since both open with the Tent Gate.
  32: (d) => { d.version = 33; return d; },
  // v34: the 8 and 10 heart scenes (state.stories). Nobody has seen one, so a save that already has the hearts gets them one by one.
  33: (d) => { d.version = 34; return d; },
  // v35: SMG4's Blooper reel (state.reel) and the friends' places, which open by themselves from the quests already done.
  34: (d) => { d.version = 35; return d; },
  // v36: the friends' presents (state.presents; hearts reached before get theirs once the game is up, systems/presents.js catchUp) and the get-togethers (state.events).
  35: (d) => { d.version = 36; return d; },
  // v37: Christmas is on: the Present Job (state.job), nothing of it owned yet. The Grinch's quest gives Max's chewed sock now, not a plush without a picture.
  36: (d) => {
    const sock = (id) => (id === 'plush_grinch' ? 'chewed_sock' : id);
    if (Array.isArray(d.bag?.toys)) d.bag.toys = [...new Set(d.bag.toys.map(sock))];
    if (d.lara) {
      d.lara.favToy = sock(d.lara.favToy);
      if (d.lara.toyLove?.plush_grinch) { d.lara.toyLove.chewed_sock = d.lara.toyLove.plush_grinch; delete d.lara.toyLove.plush_grinch; }
    }
    d.version = 37;
    return d;
  },
  // v38: the lounge repaint: sofa, TV and card binder are part of the room now, so they are no longer pieces in the bag. Everything else stays where it was put; the cosy spots (state.cosy) start empty.
  37: (d) => {
    const painted = ['sofa_lilac', 'tv_rose', 'binder_moon'];
    if (Array.isArray(d.bag?.furniture)) d.bag.furniture = d.bag.furniture.filter((id) => !painted.includes(id));
    for (const slot of ['sofa', 'tv', 'card_binder']) delete d.home?.lounge?.[slot];
    d.version = 38;
    return d;
  },
  // v39: the kitchen repaint: fridge, stove, table and a cushion are part of the room now, so the loose pieces and stools leave the bag. The rose stool came from the Bow Shop: its 40 coins come back.
  38: (d) => {
    const gone = ['fridge_rose', 'stove_cream', 'kitchen_table', 'stool_sage', 'stool_rose'];
    if (Array.isArray(d.bag?.furniture)) {
      if (d.bag.furniture.includes('stool_rose') && Number.isFinite(d.daddy?.coins)) d.daddy.coins += 40;
      d.bag.furniture = d.bag.furniture.filter((id) => !gone.includes(id));
    }
    for (const slot of ['fridge', 'stove', 'table', 'stool']) delete d.home?.kitchen?.[slot];
    d.version = 39;
    return d;
  },
  // v39 -> v40: the tub and the toilet are part of the bathroom's picture now, so they leave the bag and the picks.
  39: (d) => {
    if (Array.isArray(d.bag?.furniture)) d.bag.furniture = d.bag.furniture.filter((id) => id !== 'tub_rose' && id !== 'toilet_rose');
    for (const slot of ['tub', 'toilet']) delete d.home?.bathroom?.[slot];
    d.version = 40;
    return d;
  },
  // v40 -> v41: the cream bow rug lies in the bathroom now and belongs to everyone; whoever owned it since the Bow Shop opened (v26) gets its 60 coins back.
  40: (d, from) => {
    if (Array.isArray(d.bag?.furniture)) {
      if (!d.bag.furniture.includes('carpet_cream')) d.bag.furniture.push('carpet_cream');
      else if (from >= 26 && Number.isFinite(d.daddy?.coins)) d.daddy.coins += 60;
    }
    d.version = 41;
    return d;
  },
  // v42: the kitchen's cookie jar (state.cookie). Only a new field; the new cosy spots start without habits.
  41: (d) => { d.version = 42; return d; },
  // v42 -> v43: friends come to the house and notice things: both start empty (core/state.js fills them in).
  42: (d) => { d.version = 43; return d; },
  // v43 -> v44: the bedroom has no wall art any more. Bought pieces give their coins back (the bakery picture 160; the rose cloud 70, sold since the Bow Shop opened in v26).
  43: (d, from) => {
    const paid = { bakery_wall_art: 160, bedroom_art_roses: from >= 26 ? 70 : 0 }, gone = ['bedroom_art_moon', 'bedroom_art_paw', ...Object.keys(paid)];
    if (Array.isArray(d.bag?.furniture)) {
      for (const [id, coins] of Object.entries(paid)) if (d.bag.furniture.includes(id) && Number.isFinite(d.daddy?.coins)) d.daddy.coins += coins;
      d.bag.furniture = d.bag.furniture.filter((id) => !gone.includes(id));
    }
    delete d.home?.bedroom?.wall_art;
    d.version = 44;
    return d;
  },
};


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
  const from = d.version;
  while (d.version < SAVE_VERSION && MIGRATIONS[d.version]) d = MIGRATIONS[d.version](d, from);
  replaceState(merge(freshState(), d));
  state.version = SAVE_VERSION;
  sanitize();
  needs.checkLow(true); // remember needs that were already low, so the bell doesn't repeat itself
  return catchUp((Date.now() - (d.lastSaved || Date.now())) / 60000);
}

/** Time passes while the game is closed: the clock moves on, needs drain gently, she sleeps at night. After a long time Daddy comes back to daylight (data/sky.js AWAY). */
export function catchUp(realMinutes) {
  if (!(realMinutes > 1)) return { awayMin: 0 };
  const startDay = state.clock.day, before = { ...state.lara.needs };
  let gone = 0;
  for (let real = realMinutes; real > 0 && gone < MAX_AWAY; real--) gone += Math.min(1, real) * state.settings.speed * clock.pace((state.clock.minutes + gone) % DAY);
  gone = Math.min(gone, MAX_AWAY);
  if (gone >= AWAY.long) gone = toDaylight(state.clock.minutes, gone);
  for (let left = gone; left > 0; left -= 10) {
    const step = Math.min(10, left);
    needs.tick(step, { activity: clock.isBedtime() ? 'awaySleep' : 'away', quiet: true });
    clock.add(step, { quiet: true });
  }
  if (gone >= AWAY.long) needs.atLeast(AWAY.floor, before);
  state.lara.activity = clock.isBedtime() ? 'sleeping' : 'awake';
  return { awayMin: realMinutes, newDays: state.clock.day - startDay };
}

/** How long to let pass instead of `gone`, so that it is light when Daddy comes back. */
export function toDaylight(from, gone) {
  const at = (from + gone) % DAY;
  if (at >= AWAY.morning && at <= AWAY.dayEnds) return gone;
  if (at > AWAY.dayEnds && at < AWAY.late) return Math.max(0, gone - (at - AWAY.dayEnds));   // the day waited for him: nothing of its evening is missed
  const next = gone + ((AWAY.morning - at + DAY) % DAY);
  return next <= MAX_AWAY ? next : next - DAY;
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
    if (!away.awayMin) return;
    bus.emit('needs:changed', state.lara.needs);
    if (away.newDays) bus.emit('clock:newDay', state.clock.day);   // morning coins, places that open today…
    bus.emit('game:resumed', away);
  });
  window.addEventListener('pagehide', saveGame);
}
