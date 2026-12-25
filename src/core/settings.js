// The settings at work: keeps every value inside its range, switches the look (body classes, frame rate) at once, and brings back the normal ones. The page: ui/settings.js; rows, ranges and words: data/settings.js.
import { state } from './state.js';
import { bus } from './bus.js';
import { NORMAL, RANGES } from '../data/settings.js';
import { SPEEDS } from '../data/sky.js';

const STEADY = 1000 / 70;       // "Less effects": a phone that can draw 120 times a second draws 60 (a little under the exact 1000 / 60, so a 60 Hz phone never skips one)
const NEWS = { zoom: 'view:zoom', laraSize: 'lara:size', visitorSize: 'visitors:size', odin: 'odin:home', lessEffects: 'view:effects', sfx: 'sound:levels', sfxOn: 'sound:levels', music: 'sound:levels', musicOn: 'sound:levels' };   // who has to know (bus)
let game = null;

/** This value, made safe for this setting. */
function safe(key, v) {
  const range = RANGES[key];
  if (range) { if (v === null && range.own) return null; return Number.isFinite(v) ? Math.min(range.max, Math.max(range.min, v)) : NORMAL[key]; }
  if (key === 'speed') return SPEEDS.some((s) => s.value === v) ? v : NORMAL.speed;
  return typeof v === 'boolean' ? v : NORMAL[key];
}

export const settings = {
  /** The value in use (a size nobody changed: the game's own). */
  get: (key) => state.settings[key] ?? RANGES[key]?.own ?? NORMAL[key],
  set(key, value) {
    const own = RANGES[key]?.own;
    state.settings[key] = safe(key, own && Math.abs(value - own) < 0.001 ? null : value);
    this.apply(key);
  },
  /** After loading a save: a broken or unknown value becomes the nearest good one. */
  clean() { for (const key of Object.keys(NORMAL)) state.settings[key] = safe(key, state.settings[key]); },
  /** Every setting as in a new game. Nothing else in the save is touched. */
  toNormal() { for (const [key, v] of Object.entries(NORMAL)) { state.settings[key] = v; this.apply(key); } },
  /** Put one setting to work (all of them without a key). */
  apply(key = null) {
    if (!key || key === 'bigText') document.body.classList.toggle('bigtext', state.settings.bigText);
    if (!key || key === 'lessEffects') { document.body.classList.toggle('lesseffects', state.settings.lessEffects); this.pace(); }
    if (NEWS[key]) bus.emit(NEWS[key]);
  },
  pace() {
    const loop = game?.loop, calm = state.settings.lessEffects;
    if (!loop || loop.hasFpsLimit === calm) return;
    Object.assign(loop, { hasFpsLimit: calm, fpsLimit: calm ? 60 : 0, _limitRate: calm ? STEADY : 0 });
    if (loop.running) { loop.sleep(); loop.wake(true); }   // Phaser picks its way of counting frames when the loop starts
  },
  init(g) { game = g; g.events.once('ready', () => this.pace()); this.apply(); },
};
