// The single game state object. Everything that is saved lives here (bump SAVE_VERSION on changes).
import { NEEDS } from '../data/needs.js';
import { STARTER_ACCESSORIES } from '../data/accessories.js';
import { FURNITURE } from '../data/furniture.js';
import { TOYS } from '../data/toys.js';

export const SAVE_VERSION = 5;

export function freshState() {
  return {
    version: SAVE_VERSION,
    lara: {
      name: 'Lara',
      age: 'puppy',                 // egg | puppy | young | grown | awakened
      needs: Object.fromEntries(Object.entries(NEEDS).map(([k, n]) => [k, n.start])),
      activity: 'awake',            // awake | sleeping
      x: 360, y: 640, facing: 1,    // where she was in the room
      wear: { fur: null, neck: 'collar12', charm: null, head: null },
      toyLove: {},                  // fondness each toy gained from play (her favourite = most loved)
    },
    daddy: { coins: 25, level: 1, xp: 0 },
    // furniture + toys: everything starts owned while we test (later: only unlock.start ones).
    bag: { accessories: [...STARTER_ACCESSORIES], furniture: Object.keys(FURNITURE), toys: Object.keys(TOYS) },
    home: {},                           // decor picks per room: { bedroom: { bed: 'den_rose', ... } }
    clock: { minutes: 8 * 60, day: 1 }, // game minutes since midnight
    settings: { speed: 10, fullscreen: true, zoom: 'normal', laraSize: null }, // speed = game min per real min; fullscreen on
    // first tap; zoom = data/camera.js; laraSize = test slider (null = SIZE.base in data/lara.js)
    place: 'bedroom',
    unlocked: { rooms: ['bedroom'] },
    notes: [],                          // bell notifications, newest first
    notesSeen: 0,                       // time Daddy last opened the bell
    stats: { pets: 0, taps: 0, started: Date.now() },
    lastSaved: Date.now(),
  };
}

export const state = freshState();

export function replaceState(next) {
  for (const k of Object.keys(state)) delete state[k];
  Object.assign(state, next);
}
