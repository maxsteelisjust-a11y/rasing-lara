// A copy of the game that Daddy keeps himself, as a file or as text: making one, and reading one back with care (is it whole, is it ours, can this version play it). Loading it: core/save.js swapGame.
import { state, SAVE_VERSION } from './state.js';
import { isObj } from './saveClean.js';
import { playable } from './save.js';

const MARK = 'raising-lara-copy';
const two = (n) => String(n).padStart(2, '0');

/** What a save is about, for the questions: { day, coins, when }. */
export function about(save) {
  const t = new Date(save.lastSaved || Date.now());
  return { day: Math.floor(save.clock?.day) || 1, coins: Math.floor(save.daddy?.coins) || 0, when: t.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' }) };
}

/** { name, text } of a copy of the game as it is now. */
export function makeCopy() {
  const t = new Date(), save = { ...state, lastSaved: t.getTime() };
  return { name: `RaisingLara-day${state.clock.day}-${t.getFullYear()}-${two(t.getMonth() + 1)}-${two(t.getDate())}.txt`, text: JSON.stringify({ [MARK]: 1, save }) };
}

/** Read a copy: { save, about }, or { error: 'empty' | 'broken' | 'newer' }. */
export function readCopy(text) {
  const from = String(text ?? '').indexOf('{'), to = String(text ?? '').lastIndexOf('}');   // a note or a mail may have put words around it
  if (!String(text ?? '').trim()) return { error: 'empty' };
  let d;
  try { d = JSON.parse(text.slice(from, to + 1)); } catch { return { error: 'broken' }; }
  const save = isObj(d) && d[MARK] ? d.save : d;
  if (!isObj(save) || !isObj(save.lara) || !isObj(save.clock) || !Number.isFinite(save.version)) return { error: 'broken' };
  if (save.version > SAVE_VERSION) return { error: 'newer' };
  return playable(save) ? { save, about: about(save) } : { error: 'broken' };
}
