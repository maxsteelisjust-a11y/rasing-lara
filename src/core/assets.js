// Loads images from the manifest by name, so scenes only load what they use.
import manifest from '../../assets/manifest.js';

/** Queue images for a Phaser scene. keys like 'rooms/bedroom_day' or 'lara/*'. */
export function queue(scene, keys) {
  for (const key of keys) {
    const [group, name] = key.split('/');
    const names = name === '*' ? Object.keys(manifest[group]) : [name];
    for (const n of names) {
      const id = `${group}/${n}`;
      if (scene.textures.exists(id)) continue;
      const a = manifest[group]?.[n];
      if (!a) { console.warn('Missing asset', id); continue; }
      if (a.frames) scene.load.spritesheet(id, a.file, { frameWidth: a.frameW, frameHeight: a.h });
      else scene.load.image(id, a.file);
    }
  }
}

export function info(id) {
  const [g, n] = id.split('/');
  return manifest[g]?.[n];
}
