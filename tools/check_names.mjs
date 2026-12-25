// A name that is used but never imported: plain Node, called by tools/check_content.mjs. The game has no build step, so such a slip only shows when that line runs (once no bakery shift could start).
// Looks at every name some file in src/ exports: `name.` or `name(` in a file that neither imports nor makes it. Careful rather than clever: a name that also stands there in any other way counts as made.
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name.endsWith('.js') ? [path.join(dir, e.name)] : []));
/** Without comments and words in quotes (a text may say anything), whichever comes first; what stands in `${…}` stays. */
const code = (s) => s.replace(/'(?:[^'\\\n]|\\.)*'|"(?:[^"\\\n]|\\.)*"|\/\*[\s\S]*?\*\/|(?<![:\\/])\/\/.*$/gm, (m) => (m[0] === '/' ? '' : "''"));

export function missingNames(src) {
  const files = walk(src).map((f) => ({ f, s: code(readFileSync(f, 'utf8')) })), names = new Set();
  for (const { s } of files) for (const m of s.matchAll(/^export (?:async )?(?:const|let|function\*?|class) (\w+)/gm)) names.add(m[1]);
  const out = [];
  for (const { f, s } of files) for (const n of names) {
    if (!s.includes(n)) continue;
    const uses = [...s.matchAll(new RegExp(`(?<![.\\w$-])${n}(?![\\w$-])`, 'g'))], bare = uses.filter((m) => /^\s*(\.\w|\()/.test(s.slice(m.index + n.length)));
    if (/^[A-Z][A-Z\d_]+$/.test(n)) {   // a table or number in capitals: used in any way, made only by an import or a `NAME =`
      if (uses.length && !new RegExp(`import[^;]*?[{,\\s]${n}\\s*[,}\\s]|\\bas ${n}\\b|\\b${n}\\s*(?:=[^=>]|:)|\\{[^}]*\\b${n}\\b[^}]*\\}\\s*=[^=>]`).test(s)) out.push(`${path.relative(path.dirname(src), f)} uses ${n} but never imports it`);
      continue;
    }
    if (bare.length !== uses.length || !uses.length) continue;                                     // it is imported, declared or a parameter somewhere
    if (new RegExp(`(?:function\\*?|class) ${n}\\b|^\\s*(?:async |get |static |\\*)*${n}\\([^\\n]*\\{`, 'm').test(s)) continue;   // made here
    out.push(`${path.relative(path.dirname(src), f)} uses ${n} but never imports it`);
  }
  return out;
}
