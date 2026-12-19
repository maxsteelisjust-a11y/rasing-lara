// Loads images from the manifest by name, so scenes only load what they use (also on demand later).
import manifest from '../../assets/manifest.js';

/** Queue images in a scene's preload. keys like 'rooms/bedroom_day' or 'lara/*'. Returns how many were queued. */
export function queue(scene, keys) {
  let queued = 0;
  for (const key of keys) {
    if (!key) continue;
    const [group, name] = key.split('/');
    const names = name === '*' ? Object.keys(manifest[group] || {}) : [name];
    for (const n of names) {
      const id = `${group}/${n}`;
      if (scene.textures.exists(id)) continue;
      const a = manifest[group]?.[n];
      if (!a) { console.warn('Missing asset', id); continue; }
      if (a.frames) scene.load.spritesheet(id, a.file, { frameWidth: a.frameW, frameHeight: a.h });
      else scene.load.image(id, a.file);
      queued++;
    }
  }
  return queued;
}

/** Load images after preload (e.g. a newly worn accessory). Resolves when they are ready. */
export function ensure(scene, keys) {
  return new Promise((resolve) => {
    if (!queue(scene, keys)) return resolve();
    scene.load.once('complete', () => resolve());
    if (!scene.load.isLoading()) scene.load.start();
  });
}

/** Manifest entry for 'group/name'. */
export function info(id) {
  const [g, n] = id.split('/');
  return manifest[g]?.[n];
}

/** Image URL for DOM use (wardrobe thumbnails, portrait). */
export function url(id) { return info(id)?.file || ''; }
