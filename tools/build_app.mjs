// Puts the game into app/www for the Android app: one script, one stylesheet, and the pictures and sounds the manifest names, as files. Nothing in the game changes.
// Run it with the tools of the app folder: `cd app && npm ci`, then `node tools/build_app.mjs` (docs/ANDROID_APP.md).
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..'), out = resolve(root, 'app/www');
const { build } = createRequire(resolve(root, 'app/package.json'))('esbuild');

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
const common = { absWorkingDir: root, bundle: true, minify: true, target: 'chrome110', charset: 'utf8', legalComments: 'none' };
await build({ ...common, entryPoints: ['src/main.js'], format: 'iife', outfile: resolve(out, 'game.js') });
await build({ ...common, entryPoints: ['src/ui/style.css'], outfile: resolve(out, 'game.css') });

// The app itself measures the camera hole (MainActivity.java): not every web view knows it.
const css = readFileSync(resolve(out, 'game.css'), 'utf8'), edge = /env\(safe-area-inset-(top|bottom)\)/g;
if (!edge.test(css)) throw new Error('No safe-area-inset in the styles any more: look at tools/build_app.mjs');
writeFileSync(resolve(out, 'game.css'), css.replace(edge, 'var(--hole-$1,0px)'));

const keep = (file) => cpSync(resolve(root, file), resolve(out, file));
const { default: manifest } = await import('../assets/manifest.js');
const files = Object.values(manifest).flatMap((group) => Object.values(group).map((a) => a.file));
for (const file of [...files, 'lib/phaser.min.js']) keep(file);

let html = readFileSync(resolve(root, 'index.html'), 'utf8');
const swap = (from, to) => { if (!html.includes(from)) throw new Error(`index.html changed, look at tools/build_app.mjs: ${from}`); html = html.replace(from, to); };
swap('<link rel="manifest" href="manifest.webmanifest">\n', '');
swap('href="src/ui/style.css"', 'href="game.css"');
swap('<script type="module" src="src/main.js"></script>', '<script src="game.js"></script>');
writeFileSync(resolve(out, 'index.html'), html);
console.log(`app/www: ${files.length} pictures and sounds`);
