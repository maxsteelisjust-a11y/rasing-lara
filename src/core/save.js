// Saving/loading to localStorage with versioned migrations and offline catch-up.
import { state, freshState, replaceState, SAVE_VERSION } from './state.js';
import { needs } from '../systems/needs.js';

const KEY = 'raisingLara.save';
const BACKUP = 'raisingLara.backup';

// Add one function per version bump: MIGRATIONS[1] turns a v1 save into v2, etc.
const MIGRATIONS = {};

function storage() { try { return window.localStorage; } catch { return null; } }

export function loadGame() {
  const ls = storage();
  let raw = ls && ls.getItem(KEY);
  let data = null;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  if (!data) { try { data = JSON.parse(ls?.getItem(BACKUP) || 'null'); } catch { data = null; } }
  if (!data) return;
  while (data.version < SAVE_VERSION && MIGRATIONS[data.version]) data = MIGRATIONS[data.version](data);
  const base = freshState();
  replaceState({ ...base, ...data, lara: { ...base.lara, ...data.lara, needs: { ...base.lara.needs, ...data.lara?.needs } } });

  // Catch up while the app was closed: time passes, needs drain at a gentler rate.
  const awayMin = Math.min((Date.now() - (data.lastSaved || Date.now())) / 60000, 60 * 24);
  if (awayMin > 1) needs.tick(awayMin * state.clock.speed * 0.3, { quiet: true });
}

export function saveGame() {
  const ls = storage();
  if (!ls) return;
  state.lastSaved = Date.now();
  const prev = ls.getItem(KEY);
  if (prev) ls.setItem(BACKUP, prev);
  ls.setItem(KEY, JSON.stringify(state));
}

export function startAutosave() {
  setInterval(saveGame, 10000);
  document.addEventListener('visibilitychange', () => { if (document.hidden) saveGame(); });
  window.addEventListener('pagehide', saveGame);
}
