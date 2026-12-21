// Loads images from the manifest by name, so scenes only load what they use (also on demand later).
import manifest from '../../assets/manifest.js';

/** True while a picture is already on its way in any scene (textures are shared, each scene has its own loader). */
const loading = (scene, id) => scene.sys.game.scene.scenes.some((sc) =>
  [sc.load?.list, sc.load?.inflight].some((set) => set?.entries?.some((f) => f.key === id)));

/** Queue images in a scene's preload. keys like 'rooms/bedroom_shell_day' or 'lara/*'. Returns how many were queued. */
export function queue(scene, keys) {
  let queued = 0;
  for (const key of keys) {
    if (!key) continue;
    const [group, name] = key.split('/');
    const names = name === '*' ? Object.keys(manifest[group] || {}) : [name];
    for (const n of names) {
      const id = `${group}/${n}`;
      if (scene.textures.exists(id) || loading(scene, id)) continue;
      const a = manifest[group]?.[n];
      if (!a) { console.warn('Missing asset', id); continue; }
      if (a.frames) scene.load.spritesheet(id, a.file, { frameWidth: a.frameW, frameHeight: a.h });
      else scene.load.image(id, a.file);
      queued++;
    }
  }
  return queued;
}

/** Load images after preload (e.g. a newly worn accessory). Resolves when they are ready, also when another
 *  scene was already loading some of them. */
export function ensure(scene, keys) {
  const waiting = keys.filter((k) => k && loading(scene, k));
  const parts = waiting.map((k) => new Promise((done) => scene.textures.once(`addtexture-${k}`, done)));
  if (queue(scene, keys)) {
    parts.push(new Promise((done) => scene.load.once('complete', done)));
    if (!scene.load.isLoading()) scene.load.start();
  }
  return Promise.all(parts).then(() => {});
}

/** Manifest entry for 'group/name'. */
export function info(id) {
  const [g, n] = id.split('/');
  return manifest[g]?.[n];
}

/** Image URL for DOM use (wardrobe thumbnails, portrait). */
export function url(id) { return info(id)?.file || ''; }
