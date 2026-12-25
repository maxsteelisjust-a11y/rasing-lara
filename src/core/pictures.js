// Which pictures stay: the game lets go of those nobody needs any more, so it stays light however long Daddy plays (the owner's Blackview Wave 10: 120 MB at most). What stays: Lara herself and what every place
// uses, the place she is in, the one before it (coming back is quick), what was asked for in these two, the places next door while there is room for them, and everything that is on screen or in a scene right now.
// core/assets.js tells what is asked for, core/scenes.js where she is. Whatever went comes back through ensure() like any other picture. Check: node tools/test_memory.mjs
import manifest from '../../assets/manifest.js';

const NEXT_DOOR_MB = 100;    // pictures of the places next door are fetched ahead only while all of it stays below this: minigames, scenes and guests need the rest
const TIDY_MS = 1200, AGAIN_MS = 45000;   // after she has arrived; and now and then, for whoever stays in one place for long
const MB = 1024 * 1024;

let game = null, imagesOf = null, place = null, before = null, going = null, visit = 0, timer = null;
const always = new Set();    // loaded at the start: Lara and what every place uses
const asked = new Map();     // picture → the visit it was last asked for
const ahead = new Set();     // pictures of the places next door
const slots = new Map();     // 'game' → { ids, at: the visit, open: still going on? } of the last minigame: the next one takes their place

/** Ids for keys like 'rooms/bedroom_day' or 'lara/*' (empty keys are skipped, unknown ones reported). */
export function idsOf(keys) {
  const out = new Set();
  for (const key of keys) {
    if (!key) continue;
    const [group, name] = key.split('/');
    for (const n of name === '*' ? Object.keys(manifest[group] || {}) : [name]) {
      if (manifest[group]?.[n]) out.add(`${group}/${n}`); else console.warn('Missing asset', `${group}/${n}`);
    }
  }
  return [...out];
}

const entry = (id) => { const [g, n] = id.split('/'); return manifest[g]?.[n]; };
const weight = (id) => { const a = entry(id); return a?.w ? a.w * a.h * 4 : 0; };
/** The manifest picture a texture is made of ('furniture/rug#flat0.84' → 'furniture/rug'); null = made by the game itself, never touched. */
const partOf = (key) => { const id = /[a-z]+\/\w+/.exec(key)?.[0]; return id && entry(id) ? id : null; };

/** Every picture that hangs in a scene at this moment, seen or not. */
function inUse() {
  const out = new Set();
  const note = (o) => {
    if (!o) return;
    for (const t of [o.texture, o.displayTexture]) if (t?.key) out.add(t.key);
    if (Array.isArray(o.list)) o.list.forEach(note);
    if (o.mask?.bitmapMask) note(o.mask.bitmapMask);
  };
  for (const s of game.scene.scenes) s.sys.displayList?.list.forEach(note);
  return out;
}

/** The pictures that stay although they may not be on screen. */
function needed() {
  const out = new Set([...always, ...(going ? [] : ahead)]), since = going ? visit : visit - 1;
  for (const p of [place, going || before]) if (p) for (const id of idsOf(imagesOf(p))) out.add(id);
  for (const [id, n] of asked) if (n >= since) out.add(id); else asked.delete(id);
  for (const [name, s] of slots) if (s.at >= since || s.open?.()) for (const id of s.ids) out.add(id); else slots.delete(name);
  return out;
}

export const pictures = {
  /** images(place) = every picture a place needs. */
  init(g, images) { game = g; imagesOf = images; },

  /** Loaded at the start: these never go. */
  keep(ids) { for (const id of ids) always.add(id); },

  /** Somebody needs these now (assets.js ensure). slot = they take the place of the last ones asked for under this name, and stay while open() says so, wherever she goes meanwhile; next = only fetched ahead; there = for the place she is going to. */
  ask(ids, { slot = null, open = null, next = false, there = false } = {}) {
    if (slot) slots.set(slot, { ids, at: visit, open });
    else if (!next) for (const id of ids) asked.set(id, there ? visit + 1 : visit);
  },

  /** She is on her way: the place before this one makes room for the next one. null = she stays after all. */
  leaving(to) { going = to; if (to) this.sweep(); },
  /** She goes to a place (core/scenes.js, before its room starts). */
  enter(to) { going = null; if (to === place) return; before = place; place = to; visit++; ahead.clear(); },
  /** She is there, the old room is gone. */
  arrived() { this.tidy(TIDY_MS); },

  /** Those of these pictures (a place next door) there is room for: all or nothing. */
  roomFor(keys) {
    const ids = idsOf(keys), all = needed(), have = game.textures.list;
    for (const id of ids) all.add(id);
    let sum = 0;
    for (const id of all) if (!have[id]) sum += weight(id);
    for (const [key, t] of Object.entries(have)) if (!partOf(key) || all.has(partOf(key))) for (const s of t.source) sum += s.width * s.height * 4;
    if (sum > NEXT_DOOR_MB * MB) return false;
    for (const id of ids) ahead.add(id);
    return true;
  },

  /** Let go of the rest, in a moment. */
  tidy(ms = 0) {
    clearTimeout(timer);
    timer = setTimeout(() => { if (!this.busy()) this.sweep(); this.tidy(AGAIN_MS); }, ms);
  },
  busy: () => false,      // core/scenes.js: one place is changing into another

  sweep() {
    const stay = needed(), used = inUse(), gone = [];
    for (const key of Object.keys(game.textures.list)) {
      const id = partOf(key);
      if (id && !stay.has(id) && !used.has(key) && !entry(id).frames) gone.push(key);   // film strips stay: their films know the pictures
    }
    for (const key of gone) game.textures.remove(key);
    return gone;
  },

  /** For the test: what all pictures take, in MB. */
  mb() { return Object.values(game.textures.list).reduce((n, t) => n + t.source.reduce((m, s) => m + s.width * s.height * 4, 0), 0) / MB; },
};
