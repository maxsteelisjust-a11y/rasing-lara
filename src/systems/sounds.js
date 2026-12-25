// What is heard when: listens to everything that happens in the game and plays the sound that data/sounds.js gives it, never too often, never two of Lara's own (or of Odin's) at a time, and hushed while she
// sleeps; and the background music, which follows the light. core/sound.js is the player, the sliders are settings (core/settings.js).
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { clock } from '../core/clock.js';
import { settings } from '../core/settings.js';
import { sound } from '../core/sound.js';
import { ROOMS } from '../data/rooms.js';
import { SOUNDS, WHEN, CHIME, ASLEEP, MUSIC } from '../data/sounds.js';

const TAP_MS = 45;         // a tap waits this long: if a screen opens on it, that is the sound
const MUSIC_MS = 1000;     // the music looks this often whether the light has changed
const now = () => performance.now();
const between = (v) => (Array.isArray(v) ? v[0] + Math.random() * (v[1] - v[0]) : v);
const asleep = () => state.lara.activity === 'sleeping';

const free = {};           // sound → when it may be heard again
const lastTake = {};       // sound → the version heard last
let odinUntil = -Infinity, laraUntil = -Infinity, laraAt = -Infinity, chimeAt = -Infinity, uiAt = -Infinity;
/** As if it had been quiet for a long time (the tests). */
export function forget() { for (const k of Object.keys(free)) delete free[k]; odinUntil = laraUntil = laraAt = chimeAt = uiAt = -Infinity; }

/** One of its versions, never the same one twice in a row. */
export function takeOf(name) {
  const { takes } = SOUNDS[name];
  if (!takes) return name;
  const left = takes.filter((t) => t !== lastTake[name]);
  return lastTake[name] = left[Math.floor(Math.random() * left.length)];
}

const LARA_MS = 1100;      // about as long as one of her sounds
/** Play a sound if its turn has come. rest = how long Lara must have been quiet, vol = softer (x). */
export function play(name, { rest = 0, vol = 1 } = {}) {
  const s = SOUNDS[name], t = now();
  if (!sound.can('effects') || t < (free[name] ?? -Infinity)) return false;
  let wait = 0;
  if (s.by === 'lara') {
    if (asleep() !== (name === 'sleep') || t < laraUntil || t - laraAt < rest) return false;
  } else if (s.by === 'odin') {
    if (t < odinUntil) return false;
  } else if (s.by === 'chime') {
    wait = Math.max(0, chimeAt + CHIME.gap - t);
    if (wait > CHIME.wait) return false;
  }
  if (!sound.play(takeOf(name), s.vol * vol * (asleep() && name !== 'sleep' ? ASLEEP.effects : 1), wait)) return false;
  free[name] = t + between(s.every);
  if (s.by === 'lara') { laraAt = t; laraUntil = t + LARA_MS; }
  if (s.by === 'odin') odinUntil = t + s.len;
  if (s.by === 'chime') chimeAt = t + wait;
  if (s.ui) uiAt = t;
  return true;
}

/** Something happened: does this line of the table answer it? */
const fits = (row, e, what) => (!row.is || (Array.isArray(row.is) ? row.is.includes(what) : row.is === what)) && (!row.if || row.if(e)) && !(row.room && document.body.classList.contains('minigame'));

function answer(row) {
  if (row.play === 'tap') { const t = now(); setTimeout(() => { if (uiAt < t) play('tap', row); }, TAP_MS); return; }
  if (Math.random() >= (row.chance ?? 1)) return;
  if (row.after) setTimeout(() => play(row.play, row), row.after); else play(row.play, row);
}

const news = {};            // what happened → its lines of the table
/** Something happened: every line that fits it answers. e = a word ('sniff'), or an object about it. */
export function hear(on, e) {
  const what = e && typeof e === 'object' ? e.name : e;
  for (const row of news[on]) if (fits(row, e, what)) answer(row);
}

// ---- the music -----------------------------------------------------------------------------------------
const music = { tune: null, name: null, soft: false, from: 0, busy: false };

/** The tune for the light Daddy sees. */
export function tuneNow() {
  const night = ROOMS[state.place]?.sky?.night ?? clock.sky().night;
  return night >= MUSIC.dark || state.lara.lightsOut ? MUSIC.night : MUSIC.day;
}
const musicVol = () => MUSIC.vol * (asleep() ? ASLEEP.music : 1);

async function musicTick() {
  if (music.busy) return;
  const want = sound.levelOf('music') > 0 ? tuneNow() : null;
  if (music.tune && music.name !== want) {       // the old one goes first: two tunes never play through each other
    const secs = want ? MUSIC.out : MUSIC.off;
    music.tune.end(secs);
    music.from = now() + (want ? secs + MUSIC.breath : secs) * 1000;
    music.tune = null;
  }
  if (!sound.can('music') || !want) return;
  if (!music.tune) {
    if (now() < music.from) return;
    music.busy = true;
    music.soft = asleep();
    music.tune = await sound.tune(want, musicVol(), MUSIC.up);
    music.name = want;
    music.busy = false;
    if (!music.tune && sound.can('music')) music.from = now() + 20000;  // it would not load: not again and again
  } else if (music.soft !== asleep()) { music.soft = asleep(); music.tune.level(musicVol(), MUSIC.out); }
}

// ---- the start -----------------------------------------------------------------------------------------
/** The two sliders, as the settings are now. */
function levels() {
  const v = (key) => (settings.get(`${key}On`) ? settings.get(key) : 0), before = sound.levelOf('music');
  sound.level('effects', v('sfx'));
  sound.level('music', v('music'));
  if (!before !== !v('music')) musicTick();
  fetchAll();
}

/** All short sounds once they may be heard, a small one at a time; the tunes come when they are needed. */
let fetched = false;
function fetchAll() {
  if (fetched || !sound.can('effects')) return;
  fetched = true;
  sound.preload(['tap', 'open', ...Object.entries(SOUNDS).flatMap(([name, s]) => s.takes || [name])]);
}

export function initSounds() {
  for (const row of WHEN) (news[row.on] ||= []).push(row);
  const { click, screen } = news;
  for (const on of Object.keys(news)) if (on !== 'click' && on !== 'screen') bus.on(on, (e) => hear(on, e));
  document.addEventListener('click', (e) => { const row = click.find((r) => e.target.closest?.(r.is)); if (row) answer(row); }, true);
  new MutationObserver((list) => {
    for (const m of list) for (const el of m.addedNodes) for (const row of screen) if (el.matches?.(row.is)) answer(row);
  }).observe(document.getElementById('app'), { childList: true });
  bus.on('sound:levels', levels);
  sound.init(() => { fetchAll(); musicTick(); });
  levels();
  setInterval(musicTick, MUSIC_MS);
}
