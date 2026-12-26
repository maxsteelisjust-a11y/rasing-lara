// The glowing paw 🐾: a soft light on the thing a Go button leads to (`at` of a way, systems/wayTo.js), until it is tapped or its time is over; then on the button in the page it opens (`pick`).
// paw.lead(way) = once, after a Go · paw.stay(way) = in the first ten minutes of a new game: until it is done (null), and on the way there while she is somewhere else.
// It only lies over the picture (HTML, never takes a tap), under every page and message, and works only while something glows. Where a thing is: scenes/guideThings.js. Styles: guide.css.
import { scenes } from '../core/scenes.js';
import { nextExit } from '../systems/wayTo.js';
import { hidden, thingBox } from '../scenes/guideThings.js';
import { GUIDE } from '../data/guide.js';
import { screenBusy } from './toast.js';

const LEAST = 84, MOST = 230, AIR = 1.25;      // the light: smallest and biggest (px), and how much bigger than the thing
const PAW = 34, EDGE = 8, TOP = 74;            // the paw's size, how far it keeps from the edges and from the top bar
const NEAR = 12;                               // a tap this far beside the thing is still on it
let el = null, goal = null, keep = null, frame = 0, where = null, lit = null;

const app = () => document.getElementById('app');
const now = () => performance.now();
const rect = (node) => { const b = node.getBoundingClientRect(), a = app().getBoundingClientRect(); return b.width ? { x0: b.left - a.left, x1: b.right - a.left, y0: b.top - a.top, y1: b.bottom - a.top } : null; };

/** The button inside an open page, a talk or the ring round Lara, or null. With several in `pick` (a tab, then a button on it) the first that is there. */
const button = (pick) => [pick || []].flat().reduce((hit, one) => hit || [...document.querySelectorAll(`:is(.sheet.open, #ring, .dialogue:not(.out)) ${one}`)].find((b) => !b.disabled && !b.classList.contains('off') && b.getClientRects().length), null) || null;

/** The thing on the screen right now, as a box in px, or null. */
function spot({ way, stay }) {
  const room = scenes.room();
  if (!room?.lara || room.leaving || scenes.moving || screenBusy()) return null;
  let { at } = way;
  if (room.place !== way.to) {
    if (!stay) return null;
    const door = nextExit(room.place, way.to);
    at = door ? `exit:${door}` : 'dock:map';
  }
  if (room.place === way.to && way.alt && hidden(room, thingBox(room, at))) at = way.alt;
  if (at?.startsWith('dock:')) { const b = document.querySelector(`#dock [data-act="${at.slice(5)}"]`); return b && rect(b); }
  const box = thingBox(room, at);
  if (!box) return null;
  const a = room.screenPoint({ x: box.x0, y: box.y0 }), b = room.screenPoint({ x: box.x1, y: box.y1 });
  return { x0: a.x, y0: a.y, x1: b.x, y1: b.y };
}

function light(node) {
  if (node === lit) return;
  lit?.classList.remove('guide-on');
  lit = node;
  if (!node) return;
  node.classList.add('guide-on');
  node.scrollIntoView({ block: 'nearest' });
}

function draw() {
  frame = 0;
  if (goal && now() > goal.till) goal = null;
  const g = goal || keep;
  if (!g) { light(null); el?.remove(); el = where = null; return; }
  frame = requestAnimationFrame(draw);
  light(button(g.way.pick));
  where = lit || g.inside ? null : spot(g);
  if (!el) { el = document.createElement('div'); el.id = 'guidePaw'; el.innerHTML = '<i></i><b>🐾</b>'; app().append(el); }
  el.classList.toggle('on', !!where);
  if (!where) return;
  const W = app().clientWidth, H = app().clientHeight, x = (where.x0 + where.x1) / 2, y = (where.y0 + where.y1) / 2, size = (v) => Math.min(MOST, Math.max(LEAST, v * AIR));
  const w = size(where.x1 - where.x0), h = size(where.y1 - where.y0), over = y - Math.min(h, where.y1 - where.y0 + PAW) / 2 - PAW / 2;
  const px = Math.min(W - EDGE - PAW, Math.max(EDGE, x - PAW / 2)), py = Math.min(H - EDGE - PAW, Math.max(TOP, over < TOP ? Math.min(y, H - PAW) : over - PAW / 2));
  const [i, b] = el.children;
  Object.assign(i.style, { width: `${w}px`, height: `${h}px`, transform: `translate(${x - w / 2}px,${y - h / 2}px)` });
  b.style.transform = `translate(${px}px,${py}px)`;
}
const run = () => { frame ||= requestAnimationFrame(draw); };

/** A tap on the thing: the light goes out, and goes on in the page it opens. */
function tapped(e) {
  if (goal && lit?.contains(e.target)) { const { pick } = goal.way; goal = Array.isArray(pick) && !lit.matches(pick.at(-1)) ? { ...goal, inside: true, till: now() + GUIDE.pickMs } : null; return; }
  if (!goal || !where || e.target.closest?.('button') && !e.target.closest('#dock')) return;
  const a = app().getBoundingClientRect(), x = e.clientX - a.left, y = e.clientY - a.top;
  if (x < where.x0 - NEAR || x > where.x1 + NEAR || y < where.y0 - NEAR || y > where.y1 + NEAR) return;
  goal = goal.way.pick ? { ...goal, inside: true, till: now() + GUIDE.pickMs } : null;
}

export const paw = {
  lead(way) { goal = way?.at || way?.pick ? { way, till: now() + GUIDE.glowMs } : null; if (goal) run(); },
  stay(way) { keep = way ? { way, stay: true } : null; if (keep) run(); },
};
export function initPaw() { document.addEventListener('pointerdown', tapped, true); }
