// Loads images from the manifest by name, so the game only loads what it uses. After the start every picture comes in through one small scene of its own (LoaderScene) that always runs:
// leaving a room can never drop a picture that is still on its way. A picture that fails is tried again twice.
import manifest from '../../assets/manifest.js';

const TRIES = 3, AGAIN_MS = 500;
let loader = null;
const coming = new Map();   // pictures on their way: id → { promise, done, tries }

/** Ids for keys like 'rooms/bedroom_day' or 'lara/*' (empty keys are skipped, unknown ones reported). */
function idsOf(keys) {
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

function add(scene, id) {
  const a = info(id);
  if (a.frames) scene.load.spritesheet(id, a.file, { frameWidth: a.frameW, frameHeight: a.h });
  else scene.load.image(id, a.file);
}

/** Queue images in a scene's preload (the start screen). */
export function queue(scene, keys) { for (const id of idsOf(keys)) if (!scene.textures.exists(id)) add(scene, id); }

/** Always running, draws nothing: its loader brings every picture after the start. */
export class LoaderScene extends Phaser.Scene {
  constructor() { super({ key: 'Loads', active: true }); }

  create() {
    loader = this;
    const arrived = (id, ok) => { const c = coming.get(id); if (c) { coming.delete(id); c.done(ok); } };
    this.textures.on('addtexture', (id) => arrived(id, true));
    this.load.on('loaderror', (file) => {
      const c = coming.get(file.key);
      if (!c) return;
      c.tries += 1;
      if (c.tries >= TRIES) arrived(file.key, false); else setTimeout(() => fetchNow([file.key]), AGAIN_MS * c.tries);
    });
  }
}

function fetchNow(ids) {
  for (const id of ids) if (!loader.textures.exists(id)) add(loader, id);
  if (!loader.load.isLoading()) loader.load.start();
}

/** Load images that are not here yet. Resolves when all have arrived, with the ids that could not be loaded. */
export async function ensure(keys) {
  const want = idsOf(keys).filter((id) => !loader.textures.exists(id)), fresh = want.filter((id) => !coming.has(id));
  for (const id of fresh) { const c = { tries: 0 }; c.promise = new Promise((done) => { c.done = done; }); coming.set(id, c); }
  if (fresh.length) fetchNow(fresh);
  const ok = await Promise.all(want.map((id) => coming.get(id)?.promise ?? true));
  return want.filter((_, i) => !ok[i]);
}

/** Manifest entry for 'group/name'. */
export function info(id) {
  const [g, n] = id.split('/');
  return manifest[g]?.[n];
}

/** Image URL for DOM use (wardrobe thumbnails, portrait). */
export function url(id) { return info(id)?.file || ''; }
