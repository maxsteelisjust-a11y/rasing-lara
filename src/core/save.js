// Saving/loading to localStorage: old saves brought up to date (core/saveSteps.js), backup copy, autosave and offline catch-up.
import { sanitize, isObj } from './saveClean.js';
import { state, freshState, replaceState, isMap, SAVE_VERSION } from './state.js';
import { clock, DAY } from './clock.js';
import { AWAY } from '../data/sky.js';
import { bus } from './bus.js';
import { needs } from '../systems/needs.js';
import { MIGRATIONS } from './saveSteps.js';

const KEY = 'raisingLara.save';
const BACKUP = 'raisingLara.backup';
const SAFETY = 'raisingLara.safety';   // the game that was played before a copy was loaded or a new one begun
const AUTOSAVE_MS = 10000;
const MAX_AWAY = DAY; // catch-up never simulates more than one game day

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

/** Bring a save up to date, repair it and play on with it. */
function take(d) {
  d.version ||= 1;
  const from = d.version;
  while (d.version < SAVE_VERSION && MIGRATIONS[d.version]) d = MIGRATIONS[d.version](d, from);
  replaceState(merge(freshState(), d));
  state.welcomed = d.welcomed !== false;   // the love letter is for a new game only
  state.version = SAVE_VERSION;
  sanitize();
}

/** Can the game play on with this save? Tried out on the spot; the running game stays as it is. */
export function playable(d) {
  const now = { ...state };
  try { take(structuredClone(d)); return isObj(state.lara.needs) && Number.isFinite(state.clock.day); }
  catch (e) { console.warn('Not a good save', e); return false; }
  finally { replaceState(now); }
}

/** Load the save (or keep a fresh game). Returns what happened while Daddy was away. */
export function loadGame() {
  const d = read(KEY) || read(BACKUP);
  if (!d || d.welcomed === false) return { fresh: true, awayMin: 0 };
  take(d);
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
  if (at > AWAY.dayEnds && at < AWAY.late && from < AWAY.played) return Math.max(0, gone - (at - AWAY.dayEnds));   // the day waited for him: nothing of its evening is missed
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

/** Another game takes this one's place (null = a new one) and the page starts again. The game of now is kept as the safety copy; without room for that nothing happens and it says false. */
export function swapGame(next) {
  const ls = storage();
  if (!ls) return false;
  try {
    const now = JSON.stringify({ ...state, lastSaved: Date.now() });
    ls.removeItem(BACKUP);   // makes room; the game of now stands under KEY until its copy is safe
    ls.setItem(SAFETY, now);
    if (next) ls.setItem(KEY, JSON.stringify({ ...next, welcomed: true, lastSaved: Date.now() })); else ls.removeItem(KEY);   // no time went by for her: she is just as she was in the copy
  } catch (e) { console.warn('No room for a safety copy', e); saveGame(); return false; }
  resetting = true;
  location.reload();
  return true;
}
export const safetyCopy = () => read(SAFETY);

export function startAutosave() {
  setInterval(saveGame, AUTOSAVE_MS);
  bus.on('save:now', saveGame);
  let hiddenAt = 0;
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { hiddenAt = Date.now(); saveGame(); return; }
    // The game freezes while the tab is hidden, so catch up on the missed time.
    if (!state.welcomed) return;   // the love letter is still open: her time has not begun
    const away = catchUp((Date.now() - hiddenAt) / 60000);
    if (!away.awayMin) return;
    bus.emit('needs:changed', state.lara.needs);
    if (away.newDays) bus.emit('clock:newDay', state.clock.day);   // morning coins, places that open today…
    bus.emit('game:resumed', away);
  });
  window.addEventListener('pagehide', saveGame);
}
