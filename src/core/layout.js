// Room layout geometry (no Phaser): where every tappable thing of a place sits, in room units, so tools/check_content.mjs can test the
// safe-zone rules of docs/ROOM_LAYOUT.md. It repeats the sizing the scenes use (roomProps, roomExits, digSpots, visitors); when one of those
// changes its numbers, change them here too. Each box is { x0, y0, x1, y1 } with y growing downward.
import { ROOMS } from '../data/rooms.js';
import { FURNITURE, SLOT_TYPES } from '../data/furniture.js';
import { VISITORS } from '../data/visitors.js';
import { standOf } from '../systems/stands.js';
import { QUEST_ITEMS } from '../data/questItems.js';
import { POSES, SIZE } from '../data/lara.js';
import { WORLD, ZOOM, FOLLOW } from '../data/camera.js';
import { EXITS, VISITORS as FIT, SAFE } from '../data/roomFit.js';

const DIG = { size: 0.62, flat: 0.72, originY: 0.7 };   // scenes/digSpots.js
const DOOR_PAD = 36;                                    // scenes/roomExits.js
const FIND = { tap: 76, tall: 1 };                         // scenes/questItems.js (tall = used when the picture's size is unknown)
const GAME_W = 720;                                     // the canvas is always 720 wide; its height follows the phone's shape

/** Lara's standing height at depth y in this room. */
export function laraH(room, y) {
  const d = room.depth, t = Math.min(1, Math.max(0, (y - d.top) / (d.bottom - d.top)));
  return POSES.idle.h * SIZE.base * (d.topScale + (d.bottomScale - d.topScale) * t);
}

/** The camera for a place on a phone (CSS px), as scenes/roomCamera.js sets it: half = half the visible room width / height in room units. */
export function viewOf(room, cssW, cssH) {
  const H = GAME_W * cssH / cssW, view = Math.min(ZOOM.max, Math.max(ZOOM.min, ZOOM.default + (room.wider || 0)));
  const zoom = Math.max(GAME_W / (WORLD.w * view), GAME_W / WORLD.w, H / WORLD.h);
  return { zoom, halfW: GAME_W / 2 / zoom, halfH: H / 2 / zoom, H, unitPx: cssW / (GAME_W / zoom), cssW, cssH };
}

/** Camera height when Lara stands at y (the follow rule): she sits a little below the screen's middle, the picture always covers the screen. */
export function camY(v, y) {
  const want = y - v.halfH * FOLLOW.lift;
  return v.halfH >= WORLD.h / 2 ? WORLD.h / 2 : Math.min(WORLD.h - v.halfH, Math.max(v.halfH, want));
}

/** Top / bottom of the screen areas the bar and dock cover, in CSS px from the top. */
export const bars = (v) => ({ top: SAFE.topPx, bottom: v.cssH - SAFE.bottomPx });

const dims = (manifest, key) => { const [g, ...r] = String(key).split('/'); return manifest[g]?.[r.join('/')]; };
/** Box of a picture's visible pixels (manifest `ink`), drawn k times its size with its bottom edge at y1 and the share `ox` of its width above cx. */
function inkBox(m, cx, y1, k, ox = 0.5) {
  const [a, b, c, d] = m.ink || [0, 0, m.w, m.h];
  return { x0: cx + (a - m.w * ox) * k, x1: cx + (c - m.w * ox) * k, y0: y1 - (m.h - b) * k, y1: y1 - (m.h - d) * k };
}

/** A piece standing in a slot: bottom edge at the slot, as wide as its picture (and any state picture) at the scale roomProps gives it. */
export function pieceBox(manifest, room, slot, def) {
  if (SLOT_TYPES[def.slot]?.flat) return { x0: slot.x - slot.w / 2, x1: slot.x + slot.w / 2, y0: slot.y - slot.w * (slot.tilt ?? 0.4) / 2, y1: slot.y + slot.w * (slot.tilt ?? 0.4) / 2 };
  const m = dims(manifest, def.img);
  if (!m) return null;
  const k = (def.size * laraH(room, slot.y)) / m.h;
  let b = inkBox(m, slot.x, slot.y, k);
  for (const [name, key] of Object.entries(def.states || {})) {
    const s = dims(manifest, key);
    if (!s) continue;
    const sb = inkBox(s, slot.x, slot.y, k, def.origin?.[name] ?? 0.5);
    b = { x0: Math.min(b.x0, sb.x0), x1: Math.max(b.x1, sb.x1), y0: Math.min(b.y0, sb.y0), y1: b.y1 };
  }
  return b;
}

/** The box of a visitor's picture with their feet at a spot, at the biggest Visitor size setting (`sprite` = another of their pictures). */
export function visitorBox(manifest, room, vid, [x, y], sprite = 'idle') {
  const v = VISITORS[vid], idle = dims(manifest, v.sprites.idle), m = dims(manifest, v.sprites[sprite]);
  return idle && m ? inkBox(m, x, y, (v.size * (v.fixedSize ? 1 : FIT.size.max) * FIT.scale * laraH(room, y)) / idle.h) : null;
}

/** Everything tappable (and every standing piece, since a piece in front blocks taps behind it) of a place.
 *  pick = { slotId: furnitureId } to try other Decorate options. Returns [{ kind, id, box, tap }]: kind = prop | flat | painted | exit | door | dig | find | visitor | shop. */
export function placeItems(manifest, placeId, pick = {}, envelope = false) {
  const room = ROOMS[placeId], out = [];
  for (const [sid, slot] of Object.entries(room.slots || {})) {
    const def = FURNITURE[pick[sid] || slot.default];
    let b = def && pieceBox(manifest, room, slot, def);
    if (b && envelope) {   // the biggest any Decorate option of this slot can be (used to PLAN a layout that fits them all)
      for (const o of Object.values(FURNITURE)) if (o.slot === (slot.type || sid) && o !== def) {
        const ob = pieceBox(manifest, room, slot, o);
        if (ob) b = { x0: Math.min(b.x0, ob.x0), x1: Math.max(b.x1, ob.x1), y0: Math.min(b.y0, ob.y0), y1: Math.max(b.y1, ob.y1) };
      }
    }
    if (b) out.push({ kind: SLOT_TYPES[def.slot]?.flat ? 'flat' : 'prop', id: `${sid}:${pick[sid] || slot.default}`, box: b, tap: !!slot.tap, wall: !!def.wall });
  }
  for (const [id, p] of Object.entries(room.painted || {})) { const [x0, y0, x1, y1] = p.box; out.push({ kind: 'painted', id, box: { x0, y0, x1, y1 }, tap: true, over: p.over }); }
  const f = room.floor;
  for (const [name, ex] of Object.entries(room.exits || {})) {
    const side = name === 'left' ? -1 : name === 'right' ? 1 : 0;
    const label = side < 0 ? `‹ ${ex.label}` : side > 0 ? `${ex.label} ›` : ex.label;
    const w = label.length * SAFE.signChar + 24, tw = Math.max(w, EXITS.tap[0]);
    const at = ex.sign ? { x: ex.sign[0], y: ex.sign[1] } : ex.door ? { x: ex.door.x, y: ex.door.y + ex.door.h * 0.18 } : { x: side < 0 ? f.left + 34 : f.right - 34, y: f.top + (f.bottom - f.top) * 0.42 };
    out.push({ kind: 'exit', id: name, side, at, w, box: { x0: at.x - tw / 2, x1: at.x + tw / 2, y0: at.y - EXITS.tap[1] / 2 - SAFE.bob, y1: at.y + EXITS.tap[1] / 2 }, tap: true, label,
      shown: { x0: at.x - (w + (side ? 56 : 0)) / 2, x1: at.x + (w + (side ? 56 : 0)) / 2, y0: at.y - 17 - SAFE.bob, y1: at.y + 17 } });
    if (ex.door) { const d = ex.door; out.push({ kind: 'door', id: name, box: { x0: d.x - d.w / 2 - DOOR_PAD, x1: d.x + d.w / 2 + DOOR_PAD, y0: d.y - d.h / 2 - DOOR_PAD / 2, y1: d.y + d.h / 2 + DOOR_PAD / 2 }, tap: true }); }
  }
  for (const [id, s] of Object.entries(room.shops || {})) out.push({ kind: 'shop', id, box: { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }, tap: true });
  if (room.lantern) { const l = room.lantern; out.push({ kind: 'shop', id: 'noodle lantern', box: { x0: l.x - l.w / 2, x1: l.x + l.w / 2, y0: l.y - l.h / 2, y1: l.y + l.h / 2 }, tap: true }); }
  if (room.creek?.stones) {   // stepping stones and their sign: one thing to tap (scenes/creek.js)
    const { tap: t, sign } = room.creek.stones, w = SAFE.signChar * 9 + 24;
    out.push({ kind: 'shop', id: 'stepping stones', tap: true, box: { x0: Math.min(t.x - t.w / 2, sign[0] - w / 2), x1: Math.max(t.x + t.w / 2, sign[0] + w / 2), y0: t.y - t.h / 2, y1: Math.max(t.y + t.h / 2, sign[1] + 17) } });
  }
  const crack = dims(manifest, 'items/dig_crack');
  (room.digs || []).forEach(([x, y], i) => {
    const w = DIG.size * laraH(room, y), h = w * (crack ? crack.h / crack.w : 0.5) * DIG.flat;
    out.push({ kind: 'dig', id: `dig${i}@${x},${y}`, box: { x0: x - w / 2, x1: x + w / 2, y0: y - h * DIG.originY, y1: y + h * (1 - DIG.originY) }, tap: true, at: [x, y] });
  });
  for (const [item, spots] of Object.entries(room.finds || {})) spots.forEach(([x, y], i) => {
    const m = dims(manifest, QUEST_ITEMS[item].img), size = QUEST_ITEMS[item].size * laraH(room, y), w = Math.max(size, FIND.tap), h = Math.max(size * (m ? m.h / m.w : FIND.tall), FIND.tap);
    out.push({ kind: 'find', id: `${item}${i}@${x},${y}`, box: { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 }, tap: true, at: [x, y] });
  });
  for (const vid of Object.keys(VISITORS)) {
    const stand = standOf(vid, placeId);
    if (!stand) continue;
    const box = visitorBox(manifest, room, vid, stand.spot);
    if (box) out.push({ kind: 'visitor', id: vid, box, tap: true, hours: stand.hours });
  }
  for (const [i, d] of (room.scenery || []).entries()) {   // dressing only, not tappable: signs and cracks must not sit on it
    const m = dims(manifest, d.img);
    if (m) out.push({ kind: 'scenery', id: `${i}:${d.img.split('/')[1]}`, box: inkBox(m, d.x, d.y, (d.size * laraH(room, d.y)) / m.h), tap: false });
  }
  return out;
}

/** Every Decorate option of every slot: [{ slotId, pieceId }] (off pieces too, so they are safe the day they are switched on). */
export function decorateOptions(placeId) {
  const room = ROOMS[placeId], out = [];
  for (const [sid, slot] of Object.entries(room.slots || {})) {
    const type = slot.type || sid;
    for (const [fid, f] of Object.entries(FURNITURE)) if (f.slot === type) out.push({ slotId: sid, pieceId: fid });
  }
  return out;
}

export const overlap = (a, b, gap = 0) => a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;

/** How high a low sign can ride: it stays above the dock while the camera looks further up (scenes/roomExits.js), on every test phone. */
const rideTop = (room) => Math.min(...SAFE.phones.map(([cw, ch]) => { const v = viewOf(room, cw, ch), cy = camY(v, room.floor.top); return cy + (v.H / 2 - SAFE.bottomPx * (v.H / ch)) / v.zoom - 21; }));

/** An exit sign's possible places: a side sign is pinned inside the visible edge and every sign stays above the dock, so it moves with the camera; its box is swept over every camera position. */
function signSweep(it, v, room) {
  const y0 = Math.min(it.box.y0, rideTop(room) - EXITS.tap[1] / 2 - SAFE.bob);
  if (!it.side) return { ...it.box, y0 };
  const sw = it.w + 56, tw = Math.max(it.w, EXITS.tap[0]), lo = v.halfW, hi = WORLD.w - v.halfW;
  const at = (camX) => Math.min(camX + v.halfW - SAFE.inset - sw / 2, Math.max(camX - v.halfW + SAFE.inset + sw / 2, it.at.x));
  const xs = [at(lo), at(hi)];
  return { x0: Math.min(...xs) - tw / 2, x1: Math.max(...xs) + tw / 2, y0, y1: it.box.y1 };
}

/** The safe-zone rules for one place (and optionally other Decorate picks): returns plain sentences, empty = fine. */
export function layoutProblems(manifest, placeId, pick = {}, envelope = false) {
  const room = ROOMS[placeId], bad = [], items = placeItems(manifest, placeId, pick, envelope), tag = (it) => `${it.kind} ${it.id}`;
  const [pw, ph] = SAFE.phones[0], v0 = viewOf(room, pw, ph);
  // 1. fully on screen with the camera centred AND with the camera where it starts (on Lara at home): side signs slide in from the edge,
  //    a doorway only needs its middle on screen, scenery may run off the edge
  const homeX = Math.min(WORLD.w - v0.halfW, Math.max(v0.halfW, room.home.x));
  for (const camX of new Set([WORLD.w / 2, homeX])) {
    const left = camX - v0.halfW + SAFE.inset, right = camX + v0.halfW - SAFE.inset;
    for (const it of items) {
      if (it.kind === 'door' || it.kind === 'scenery' || (it.kind === 'exit' && it.side)) continue;
      const b = it.kind === 'exit' ? it.shown : it.box;
      if (b.x0 < left || b.x1 > right) bad.push(`${placeId}: ${tag(it)} is cut off at the screen edge (x ${Math.round(b.x0)}..${Math.round(b.x1)}, camera at ${Math.round(camX)} shows ${Math.round(left)}..${Math.round(right)})`);
    }
  }
  // 2. clear of the top bar and the dock when Lara stands beside it, on both test phones
  for (const [cw, ch] of SAFE.phones) {
    const v = viewOf(room, cw, ch), { top, bottom } = bars(v), f = room.floor;
    for (const it of items) {
      if (!it.tap) continue;
      const spot = it.kind === 'exit' && room.exits[it.id].spot, ys = [it.box.y1, spot ? spot[1] : it.box.y1].map((y) => Math.min(f.bottom, Math.max(f.top, y)));
      for (const ly of new Set(ys)) {
        const cy = camY(v, ly), toPx = (y) => ((y - cy) * v.zoom + v.H / 2) * (ch / v.H);
        const b = it.kind === 'exit' ? it.shown : it.box;
        if (toPx(b.y0) < top) bad.push(`${placeId}: ${tag(it)} sits under the top bar on ${cw}x${ch} when Lara stands at y ${Math.round(ly)}`);
        else if (toPx(b.y1) > bottom) bad.push(`${placeId}: ${tag(it)} sits under the dock on ${cw}x${ch} when Lara stands at y ${Math.round(ly)}`);
      }
    }
  }
  // 3. no two tappable things overlap, tap areas included
  for (const c of clashes(items, v0, room)) bad.push(`${placeId}: ${tag(c.a)} overlaps ${tag(c.b)}`);
  return bad;
}

/** Does a standing piece hide more than half of a painted one? (It may stand in front of a part of it: the piece in front is tapped first.) */
function covers(p, b) {
  const w = Math.min(p.x1, b.x1) - Math.max(p.x0, b.x0), h = Math.min(p.y1, b.y1) - Math.max(p.y0, b.y0);
  return w > 0 && h > 0 && w * h > 0.5 * (p.x1 - p.x0) * (p.y1 - p.y0);
}

/** Every pair that clashes: two tappable things; a dressing prop in front of a visitor, a lost thing, a shop or a doorway; a crack under a standing piece or a sign; a sign on a standing piece or on scenery; a visitor in front of a standing piece (hold = Decorate). Visitors only
 *  clash while both are there (their hours meet); a doorway and its own sign belong together; a plain carpet lies under everything. Returns [{ a, b, depth }]. */
export function clashes(items, v0, room, gap = SAFE.gap) {
  const boxes = items.map((it) => ({ it, b: it.kind === 'exit' ? signSweep(it, v0, room) : it.box })), out = [];
  const hoursMeet = (a, b) => a.hours[0] < b.hours[1] && b.hours[0] < a.hours[1];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j], kinds = [a.it.kind, c.it.kind], has = (k) => kinds.includes(k);
    // a dressing prop may stand behind someone, never in front: of a visitor, a lost thing, a shop window or a doorway
    const dress = a.it.kind === 'scenery' ? a : c.it.kind === 'scenery' ? c : null, other = dress === a ? c : a;
    const hides = !!dress && ['visitor', 'find', 'shop', 'door'].includes(other.it.kind) && dress.b.y1 > other.b.y1;
    const pairOK = hides || (a.it.tap && c.it.tap) || (has('exit') && (has('prop') || has('scenery'))) || (has('dig') && (has('prop') || has('scenery'))) || (has('visitor') && has('prop'));
    if (!pairOK) continue;
    if (kinds[0] === 'visitor' && kinds[1] === 'visitor' && !hoursMeet(a.it, c.it)) continue;
    if ((a.it.kind === 'flat' && !a.it.tap) || (c.it.kind === 'flat' && !c.it.tap)) continue;
    if (a.it.kind === 'door' && c.it.kind === 'exit' && a.it.id === c.it.id) continue;
    if (a.it.kind === 'exit' && c.it.kind === 'door' && a.it.id === c.it.id) continue;
    if (a.it.wall && c.it.wall) continue;
    if (a.it.over === c.it.id || c.it.over === a.it.id) continue;   // painted in front of the other on purpose (the cushion by the table), and tapped first
    if (has('painted') && has('prop') && !covers(a.it.kind === 'painted' ? a.b : c.b, a.it.kind === 'painted' ? c.b : a.b)) continue;
    if (!overlap(a.b, c.b, gap)) continue;
    const dx = Math.min(a.b.x1, c.b.x1) - Math.max(a.b.x0, c.b.x0) + gap, dy = Math.min(a.b.y1, c.b.y1) - Math.max(a.b.y0, c.b.y0) + gap;
    out.push({ a: a.it, b: c.it, depth: Math.min(dx, dy) });
  }
  return out;
}
