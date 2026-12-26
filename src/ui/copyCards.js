// "Save a copy" and "Load a copy" (Settings): as a file, and as text for phones that won't keep a file. Loading asks first, and the game of now stays as the safety copy (core/save.js swapGame).
import { state } from '../core/state.js';
import { swapGame } from '../core/save.js';
import { makeCopy, readCopy, about } from '../core/copies.js';
import { inApp, toDownloads } from '../core/phoneApp.js';
import { ASK } from '../data/settings.js';
import { ask, card } from './ask.js';
import { toast } from './toast.js';

const LATER_MS = 60000;   // the phone may still be reading the file: tidy up after a minute

/** Resolves with the file's name in Downloads, or null when the phone wouldn't keep it. */
async function download({ name, text }) {
  if (inApp) return toDownloads({ name, text }).catch(() => null);
  const url = URL.createObjectURL(new Blob([text], { type: 'text/plain' })), a = Object.assign(document.createElement('a'), { href: url, download: name });
  document.body.append(a);
  a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), LATER_MS);
  return name;
}

/** Put the text on the clipboard. False = the phone doesn't allow it. */
async function toClipboard(box) {
  try { await navigator.clipboard.writeText(box.value); return true; } catch { /* the older way */ }
  box.focus(); box.select();
  try { return document.execCommand('copy'); } catch { return false; }
}

export function saveCopy() {
  const C = ASK.copy, copy = makeCopy();
  return card({
    title: C.title, text: C.text(about(state)), html: '<p class="done" hidden></p><textarea readonly hidden></textarea>',
    buttons: [{ id: 'no', label: ASK.close }, { id: 'text', label: C.words }, { id: 'file', label: C.file, hot: true }],
    async onTap(id, el) {
      if (id === 'no') return false;
      const say = el.querySelector('.done'), box = el.querySelector('textarea');
      if (id === 'file') { const name = await download(copy); say.innerHTML = name ? `${C.fileDone} <b>${name}</b>` : C.fileNot; } else {
        box.value = copy.text; box.hidden = false;
        say.textContent = await toClipboard(box) ? C.wordsDone : C.wordsBy;
      }
      say.hidden = false;
      return true;
    },
  });
}

export async function loadCopy() {
  const L = ASK.load;
  let found = null;
  const take = (text, el) => {   // true = a good copy
    const r = readCopy(text), say = el.querySelector('.done');
    if (r.error) { say.textContent = ASK.bad[r.error]; say.hidden = false; return false; }
    found = r;
    return true;
  };
  const gone = card({
    title: L.title, text: L.text, html: `<input type="file" hidden><textarea placeholder="${L.paste}" rows="3"></textarea><p class="done" hidden></p>`,
    buttons: [{ id: 'no', label: ASK.close }, { id: 'text', label: L.go }, { id: 'file', label: L.file, hot: true }],
    async onTap(id, el) {
      if (id === 'no') return false;
      if (id === 'text') return !take(el.querySelector('textarea').value, el);
      const file = await choose(el.querySelector('input'));
      return !(file && take(await file.text().catch(() => ''), el));
    },
  });
  await gone;
  if (!found || !await ask({ ...ASK.use, text: ASK.use.text(found.about, about(state)) })) return;
  if (!swapGame(found.save)) toast(ASK.full, 4000);
}

/** Let the phone's own file list open. Resolves with the file, or null. */
const choose = (input) => new Promise((done) => {
  input.value = '';
  input.onchange = () => done(input.files[0] || null);
  input.oncancel = () => done(null);
  input.click();
});
