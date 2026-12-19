// Generates a single offline HTML phone build without changing the source game or asset manifest.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve, relative, isAbsolute, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const out = resolve(process.argv[2] || resolve(root, 'dist/RaisingLara.html'));
const read = (file) => readFileSync(resolve(root, file), 'utf8');
const types = {
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.woff': 'font/woff', '.woff2': 'font/woff2', '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg', '.wav': 'audio/wav',
};

const embedded = new Map();
function dataUrl(file) {
  const full = resolve(root, file);
  const local = relative(root, full);
  const type = types[extname(file).toLowerCase()];
  if (!type || local.startsWith('..') || isAbsolute(local)) {
    throw new Error('Unsupported or outside-project asset: ' + file);
  }
  if (!embedded.has(full)) {
    embedded.set(full, 'data:' + type + ';base64,' + readFileSync(full).toString('base64'));
  }
  return embedded.get(full);
}

// make_manifest.py writes a JSON object as the default export. Change only the
// build's in-memory copy: original paths, dimensions and animation metadata stay in Git.
const manifestText = read('assets/manifest.js');
const manifestMatch = manifestText.match(/export default\s+(\{[\s\S]*\})\s*;\s*$/);
if (!manifestMatch) throw new Error('Could not read the generated asset manifest.');
const manifest = JSON.parse(manifestMatch[1]);
for (const group of Object.values(manifest)) {
  for (const asset of Object.values(group)) asset.file = dataUrl(asset.file);
}

const loaders = Object.fromEntries(Object.keys(types).map((ext) => [ext, 'dataurl']));
const common = {
  absWorkingDir: root, bundle: true, write: false, target: 'chrome110',
  charset: 'utf8', legalComments: 'inline', loader: loaders,
};
const js = await build({
  ...common, entryPoints: ['src/main.js'], format: 'iife', minify: true,
  plugins: [{
    name: 'inline-manifest',
    setup(builder) {
      builder.onLoad({ filter: /[/\\]assets[/\\]manifest\.js$/ }, () => ({
        contents: 'export default ' + JSON.stringify(manifest) + ';',
        loader: 'js', resolveDir: resolve(root, 'assets'),
      }));
    },
  }],
});
const css = await build({ ...common, entryPoints: ['src/ui/style.css'], minify: true });
if (js.outputFiles.length !== 1 || css.outputFiles.length !== 1) {
  throw new Error('The offline build must produce exactly one script and one stylesheet.');
}

// Do not let a literal closing tag in a script or CSS string end the HTML element.
const script = (code) => '<script>\n' + code.replace(/<\/script/gi, '<\\/script') + '\n</script>';
const style = (code) => '<style>\n' + code.replace(/<\/style/gi, '<\\/style') + '\n</style>';
function replaceRequired(html, pattern, replacement) {
  if (!pattern.test(html)) throw new Error('Entry page changed; check the build rule for ' + pattern);
  return html.replace(pattern, () => replacement);
}
let html = read('index.html');
html = replaceRequired(html, /<link\s+rel="manifest"\s+href="manifest\.webmanifest"\s*\/?>/, '');
html = replaceRequired(html, /<link\s+rel="icon"\s+href="assets\/lara\/happy\.webp"\s*\/?>/,
  '<link rel="icon" href="' + dataUrl('assets/lara/happy.webp') + '">');
html = replaceRequired(html, /<link\s+rel="stylesheet"\s+href="src\/ui\/style\.css"\s*\/?>/,
  style(css.outputFiles[0].text));
html = replaceRequired(html, /<script\s+src="lib\/phaser\.min\.js"\s*><\/script>/,
  script(read('lib/phaser.min.js')));
html = replaceRequired(html, /<script\s+type="module"\s+src="src\/main\.js"\s*><\/script>/,
  script(js.outputFiles[0].text));

mkdirSync(dirname(out), { recursive: true });
writeFileSync(out, html, 'utf8');
console.log('Built ' + out + ': ' + (Buffer.byteLength(html) / 1048576).toFixed(1) +
  ' MiB, ' + embedded.size + ' embedded assets.');
