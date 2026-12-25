// Bottom dock (DESIGN §12): 5 slots with icons and tiny labels. Home is always first (closes any sheet and goes to
// the bedroom; already there, Lara trots over to Daddy), Map always last, the middle 3 follow the zone Daddy is in
// (data/zoneDocks.js). The dock fades away while Daddy holds the floor to steer Lara and comes back on release.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { HOME_ROOM } from '../data/rooms.js';
import { ZONE_OF, ZONE_DOCKS, DOCK_ENDS } from '../data/zoneDocks.js';
import { closeSheet } from './sheet.js';
import { openWardrobe } from './wardrobe.js';
import { openDecorate } from './decorate.js';
import { openToys } from './toys.js';
import { openMap } from './map.js';
import { openCare, care } from './care.js';
import { openFridge, openFoodMenu } from './kitchen.js';
import { openJournal } from './journal.js';
import { openTraining } from './training.js';
import { openCups } from './cups.js';
import { openActs } from './acts.js';
import { toast } from './toast.js';
import { potty } from '../systems/potty.js';
import { openJobs } from './bakerySheet.js';
import { openShops } from './shopSheet.js';
import { startShift } from './shift.js';
import { openReel } from './reel.js';
import { iconHtml } from './icon.js';
import { VISITORS } from '../data/visitors.js';
import { WHERE_TEXT } from '../data/timetables.js';
import { whereabouts } from '../systems/whereabouts.js';

// What each dock `act` opens.
const ACTS = {
  home: goHome,
  map: openMap,
  care: openCare,
  toys: openToys,
  decorate: () => openDecorate(),
  wardrobe: openWardrobe,
  collection: () => openJournal('collection'),
  market: () => openFridge('market'),
  pantry: () => openFridge('stock'),
  recipes: openFoodMenu,
  bath: () => care('bath'),
  potty: () => potty.go(),
  brush: () => care('brush'),
  train: openTraining,
  cups: () => openCups(),
  circusCups: () => openCups('circus'),
  acts: openActs,
  cards: () => openJournal('cards'),
  visitors: () => openJournal('friends'),
  jobs: openJobs,
  shops: openShops,
  shift: () => startShift(),
  friendGame,
  reel: openReel,
};

/** A friend's own place: straight to their game, when they are home. */
function friendGame() {
  const who = Object.keys(VISITORS).find((id) => VISITORS[id].den?.zone === state.place), room = scenes.room();
  if (room?.visitors.list[who]) room.visitors.tap(who, true);
  else if (whereabouts.about(who)) toast(WHERE_TEXT.playOut(VISITORS[who].name, whereabouts.gone(who), whereabouts.time(whereabouts.next(who, state.place)?.from ?? 0)), 2600);
}

function goHome() {
  closeSheet();
  if (!scenes.go(HOME_ROOM)) bus.emit('home:here');
}

const slots = () => [{ ...DOCK_ENDS.home, act: 'home' }, ...(ZONE_DOCKS[ZONE_OF[state.place]] || ZONE_DOCKS.home), { ...DOCK_ENDS.map, act: 'map' }];

function render() {
  const dock = document.getElementById('dock');
  const list = slots();
  dock.innerHTML = list.map((s, i) =>
    `<button data-i="${i}" data-act="${s.act || ''}" class="${s.soon ? 'soon' : ''}${i === 0 && state.place === HOME_ROOM ? ' here' : ''}"><span>${iconHtml(s)}</span><small>${s.label}</small></button>`).join('');
  dock.list = list;
}

export function initDock() {
  const dock = document.getElementById('dock');
  render();
  dock.addEventListener('click', (e) => {
    const btn = e.target.closest('button'); if (!btn) return;
    btn.classList.remove('pop'); void btn.offsetWidth; btn.classList.add('pop');
    const s = dock.list[+btn.dataset.i];
    if (s.act) ACTS[s.act]?.(); else toast(s.soon, 2400);
  });
  bus.on('place:changed', render);
  bus.on('steer', (on) => dock.classList.toggle('faded', on));
}
