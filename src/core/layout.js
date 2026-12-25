// Room layout geometry (no Phaser): where every tappable thing of a place sits, in room units, so tools/check_content.mjs can test the
// safe-zone rules of docs/ROOM_LAYOUT.md. It repeats the sizing the scenes use (roomProps, roomExits, digSpots, visitors); when one of those
// changes its numbers, change them here too. Each box is { x0, y0, x1, y1 } with y growing downward.
import { ROOMS } from '../data/rooms.js';
import { FURNITURE, SLOT_TYPES } from '../data/furniture.js';
import { VISITORS } from '../data/visitors.js';
import { DAYS, STANDS, personOf } from '../data/residents.js';
import { QUEST_ITEMS } from '../data/questItems.js';
import { POSES, SIZE } from '../data/lara.js';
import { ODIN, SPOTS } from '../data/odin.js';
import { WORLD, ZOOM, FOLLOW } from '../data/camera.js';
import { exitAt } from './exitArea.js';
import { EXITS, VISITORS as FIT, SAFE, NOTE } from '../data/roomFit.js';

const DIG = { size: 0.62, flat: 0.72, originY: 0.7 };   // scenes/digSpots.js
const DOOR_PAD = EXITS.area.door;
const FIND = { tap: 76, tall: 1, nose: 56 };               // scenes/questItems.js (tall = used when the picture's size is unknown; nose = how high the 👃 stands over a print, scenes/scentTrail.js)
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

/** The box of a visitor's picture with their feet at a spot, at the biggest Visitor size setting unless another is given (`sprite` = another of their pictures). */
export function visitorBox(manifest, room, vid, [x, y], sprite = 'idle', size = FIT.size.max) {
  const v = personOf(vid), idle = dims(manifest, v.sprites.idle), m = dims(manifest, v.sprites[sprite]);
  return idle && m ? inkBox(m, x, y, (v.size * (v.fixedSize ? 1 : Math.min(size, v.most ?? size)) * FIT.scale * laraH(room, y)) / idle.h) : null;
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
    if (b) out.push({ kind: SLOT_TYPES[def.slot]?.flat ? 'flat' : 'prop', id: `${sid}:${pick[sid] || slot.default}`, box: b, tap: !!slot.tap });
  }
  for (const [id, p] of Object.entries(room.painted || {})) { const [x0, y0, x1, y1] = p.box; out.push({ kind: 'painted', id, box: { x0, y0, x1, y1 }, tap: true, over: p.over, back: p.back }); }
  const bowl = placeId in SPOTS && SPOTS[placeId].dish, bm = bowl && dims(manifest, 'odin/dish_full');
  if (bm) { const k = (ODIN.size * laraH(room, bowl[1])) / dims(manifest, 'odin/sit').h, w = (bm.w * k) / 2 + 3, h = Math.max(bm.h * k, 38 + (bm.h * k) / 2); out.push({ kind: 'prop', id: 'odin’s bowl', box: { x0: bowl[0] - w, x1: bowl[0] + w, y0: bowl[1] - h, y1: bowl[1] }, tap: true }); }
  const f = room.floor;
  for (const [name, ex] of Object.entries(room.exits || {})) {
    const side = name === 'left' ? -1 : name === 'right' ? 1 : 0;
    const label = side < 0 ? `‹ ${ex.label}` : side > 0 ? `${ex.label} ›` : ex.label;
    const w = label.length * SAFE.signChar + 24, tw = Math.max(w, EXITS.tap[0]);
    const at = ex.sign ? { x: ex.sign[0], y: ex.sign[1] } : ex.door ? { x: ex.door.x, y: ex.door.y + ex.door.h * 0.18 } : { x: side < 0 ? f.left + 34 : f.right - 34, y: f.top + (f.bottom - f.top) * 0.42 };
    out.push({ kind: 'exit', id: name, side, at, w, box: { x0: at.x - tw / 2, x1: at.x + tw / 2, y0: at.y - EXITS.tap[1] / 2 - SAFE.bob, y1: at.y + EXITS.tap[1] / 2 }, tap: true, label,
      shown: { x0: at.x - (w + (side ? 56 : 0)) / 2, x1: at.x + (w + (side ? 56 : 0)) / 2, y0: at.y - SAFE.signHalf - SAFE.bob, y1: at.y + SAFE.signHalf } });
    if (ex.door) { const d = ex.door; out.push({ kind: 'door', id: name, box: { x0: d.x - d.w / 2 - DOOR_PAD, x1: d.x + d.w / 2 + DOOR_PAD, y0: d.y - d.h / 2 - DOOR_PAD / 2, y1: d.y + d.h / 2 + DOOR_PAD / 2 }, tap: true }); }
  }
  for (const [id, s] of Object.entries(room.shops || {})) out.push({ kind: 'shop', id, box: { x0: s.x - s.w / 2, x1: s.x + s.w / 2, y0: s.y - s.h / 2, y1: s.y + s.h / 2 }, tap: true });
  if (room.lantern) { const l = room.lantern; out.push({ kind: 'shop', id: 'noodle lantern', box: { x0: l.x - l.w / 2, x1: l.x + l.w / 2, y0: l.y - l.h / 2, y1: l.y + l.h / 2 }, tap: true }); }
  if (room.creek?.stones) {   // stepping stones and their sign: one thing to tap (scenes/creek.js)
    const { tap: t, sign } = room.creek.stones, w = SAFE.signChar * 9 + 24;
    out.push({ kind: 'shop', id: 'stepping stones', tap: true, box: { x0: Math.min(t.x - t.w / 2, sign[0] - w / 2), x1: Math.max(t.x + t.w / 2, sign[0] + w / 2), y0: t.y - t.h / 2, y1: Math.max(t.y + t.h / 2, sign[1] + SAFE.signHalf) } });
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
  for (const [vid, { den }] of Object.entries(VISITORS)) {   // whoever lives here and has a fixed spot (the others walk about: `standing` below)
    const box = den?.zone === placeId && den.spot && visitorBox(manifest, room, vid, den.spot);
    if (box) out.push({ kind: 'visitor', id: vid, box, tap: true, home: true });
  }
  if (room.note) {
    const { at: [x, y], small } = room.note, { w, h } = small ? NOTE.small : NOTE;
    out.push({ kind: 'note', id: 'on the door', box: { x0: x - w / 2, x1: x + w / 2, y0: y - h / 2, y1: y + h / 2 }, tap: true });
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

/** The camera's sideways places that count: centred, and where it starts (on Lara at home). */
const camerasX = (room, v) => [...new Set([WORLD.w / 2, Math.min(WORLD.w - v.halfW, Math.max(v.halfW, room.home.x))])];

/** Rule 1: does it run off the side of the screen? Side signs slide in from the edge, a doorway only needs its middle on screen, scenery may run off. Returns the camera and what it shows, or null. */
function cutOff(it, room, v) {
  if (it.kind === 'door' || it.kind === 'scenery' || (it.kind === 'exit' && it.side)) return null;
  const b = it.kind === 'exit' ? it.shown : it.box;
  for (const camX of camerasX(room, v)) {
    const left = camX - v.halfW + SAFE.inset, right = camX + v.halfW - SAFE.inset;
    if (b.x0 < left || b.x1 > right) return { b, camX, left, right };
  }
  return null;
}

/** Rule 2: is it under the top bar or the dock when Lara stands beside it, on either test phone? Returns [{ bar, cw, ch, ly }]. */
function underBars(it, room) {
  const out = [], f = room.floor, spot = it.kind === 'exit' && room.exits[it.id].spot, b = it.kind === 'exit' ? it.shown : it.box;
  if (!it.tap) return out;
  for (const [cw, ch] of SAFE.phones) {
    const v = viewOf(room, cw, ch), { top, bottom } = bars(v), ys = [it.box.y1, spot ? spot[1] : it.box.y1].map((y) => Math.min(f.bottom, Math.max(f.top, y)));
    for (const ly of new Set(ys)) {
      const cy = camY(v, ly), toPx = (y) => ((y - cy) * v.zoom + v.H / 2) * (ch / v.H);
      if (toPx(b.y0) < top) out.push({ bar: 'top bar', cw, ch, ly });
      else if (toPx(b.y1) > bottom) out.push({ bar: 'dock', cw, ch, ly });
    }
  }
  return out;
}

/** The safe-zone rules for one place (and optionally other Decorate picks): returns plain sentences, empty = fine. */
export function layoutProblems(manifest, placeId, pick = {}, envelope = false) {
  const room = ROOMS[placeId], bad = [], items = placeItems(manifest, placeId, pick, envelope), tag = (it) => `${it.kind} ${it.id}`;
  const v0 = viewOf(room, ...SAFE.phones[0]), n = Math.round;
  for (const it of items) {
    const cut = cutOff(it, room, v0);
    if (cut) bad.push(`${placeId}: ${tag(it)} is cut off at the screen edge (x ${n(cut.b.x0)}..${n(cut.b.x1)}, camera at ${n(cut.camX)} shows ${n(cut.left)}..${n(cut.right)})`);
    for (const u of underBars(it, room)) bad.push(`${placeId}: ${tag(it)} sits under the ${u.bar} on ${u.cw}x${u.ch} when Lara stands at y ${n(u.ly)}`);
  }
  // 3. no two tappable things overlap, tap areas included
  for (const c of clashes(items, v0, room)) bad.push(`${placeId}: ${tag(c.a)} overlaps ${tag(c.b)}`);
  return bad;
}

/** For a place where friends walk about (`stroll` in data/zones.js): what stands still there, how big each friend is at a spot (boxOf), and
 *  alone(vid, [x, y]) = may this friend stand there: on screen, clear of the bars and of every piece, sign and door. size = the Visitor size setting. The rest: systems/strollPlan.js. */
export function standing(manifest, placeId, pick = {}, size = FIT.size.max) {
  const room = ROOMS[placeId], v0 = viewOf(room, ...SAFE.phones[0]), boxOf = (vid, spot) => visitorBox(manifest, room, vid, spot, VISITORS[vid].out || 'idle', size);
  const still = placeItems(manifest, placeId, pick).filter((it) => !['dig', 'find', 'visitor'].includes(it.kind)).map((it) => ({ it, b: it.kind === 'exit' ? signSweep(it, v0, room) : it.box }));
  const alone = (vid, spot) => {
    const it = { kind: 'visitor', id: vid, box: boxOf(vid, spot), tap: true }, half = (it.box.x1 - it.box.x0) * 0.3;
    if (still.some(({ it: s, b }) => s.back && spot[0] + half > b.x0 && spot[0] - half < b.x1 && spot[1] > b.y0 && spot[1] < b.y1 + 10)) return false;
    return !cutOff(it, room, v0) && !underBars(it, room).length && !still.some((s) => clash({ it, b: it.box }, s));
  };
  return { room, still, boxOf, alone };
}

/** Is a small thing or animal of this box out of the way in a place: on the screen, clear of the bars, of everything to tap, of whoever has a fixed place there, and of the ground a big piece stands on?
 *  clearFloor(...)(box). What is flat on the floor (carpets, the bathroom rug) does not count. Cracks and lost things come and go: the scenes look at the ones that are there. */
export function clearFloor(manifest, placeId, pick = {}) {
  const room = ROOMS[placeId], v0 = viewOf(room, ...SAFE.phones[0]);
  const things = placeItems(manifest, placeId, pick).filter((it) => (it.tap || it.kind === 'prop') && !['dig', 'find', 'flat'].includes(it.kind) && !room.painted?.[it.id]?.anywhere).map((it) => (it.kind === 'exit' ? signSweep(it, v0, room) : it.box));
  for (const [id, days] of Object.entries(DAYS)) for (const key of new Set(Object.values(days).flat().map(([, k]) => k))) if (STANDS[key].zone === placeId) for (const spot of STANDS[key].spots) things.push(visitorBox(manifest, room, id, spot, STANDS[key].sprite));
  return (box, sink = 0) => {
    const it = { kind: 'find', id: 'small', box, tap: true };
    return !(room.blocks || []).some(([x0, y0, x1, y1]) => overlap(box, { x0, y0, x1, y1 }, -sink)) && !things.some((b) => overlap(box, b, SAFE.gap)) && !cutOff(it, room, v0) && !underBars(it, room).length;
  };
}

/** Where a paw print of a scent may lie in a place (systems/trailPlan.js): lying(...)([x, y]) (scenes/scentTrail.js). Never in a way out: a tap there means the way out. */
export function lying(manifest, placeId, pick = {}) {
  const clear = clearFloor(manifest, placeId, pick), r = FIND.tap / 2, way = (x, y) => exitAt(ROOMS[placeId], { x, y }, undefined, 0.75);
  return ([x, y]) => !way(x, y) && !way(x, y - FIND.nose) && clear({ x0: x - r, x1: x + r, y0: y - r, y1: y + r }, r / 2);
}

/** The two who run the circus, wherever they stand (data/residents.js): on the screen, and not over a sign, a door, a thing to tap or a friend's own place (a tenth of them may touch it, as they are
 *  drawn, not framed; friends at their normal size, as these two never grow with the setting). */
export function residentClashes(manifest) {
  const bad = [], share = (a, b) => (Math.max(0, Math.min(a.x1, b.x1) - Math.max(a.x0, b.x0)) * Math.max(0, Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0))) / ((a.x1 - a.x0) * (a.y1 - a.y0));
  for (const [id, days] of Object.entries(DAYS)) for (const key of new Set(Object.values(days).flat().map(([, k]) => k))) for (const spot of STANDS[key].spots) {
    const { zone, sprite } = STANDS[key], room = ROOMS[zone], box = visitorBox(manifest, room, id, spot, sprite), it = { kind: 'visitor', id, box, tap: true };
    if (cutOff(it, room, viewOf(room, ...SAFE.phones[0]))) bad.push(`${zone}: ${id} is cut off at the screen edge at ${spot}`);
    const others = placeItems(manifest, zone).filter((x) => x.tap && x.kind !== 'scenery').map((o) => (o.kind === 'visitor' ? { ...o, box: visitorBox(manifest, room, o.id, VISITORS[o.id].den.spot, 'idle', FIT.size.base) } : o));
    for (const o of others) if (share(box, o.box) > 0.1) bad.push(`${zone}: ${id} at ${spot} overlaps ${o.kind} ${o.id} (${Math.round(share(box, o.box) * 100)}%)`);
  }
  return bad;
}

/** Does a standing piece hide more than half of a painted one? (It may stand in front of a part of it: the piece in front is tapped first.) */
function covers(p, b) {
  const w = Math.min(p.x1, b.x1) - Math.max(p.x0, b.x0), h = Math.min(p.y1, b.y1) - Math.max(p.y0, b.y0);
  return w > 0 && h > 0 && w * h > 0.5 * (p.x1 - p.x0) * (p.y1 - p.y0);
}

/** Do these two ({ it, b: its box }) clash? Two tappable things; a dressing prop in front of a visitor, a lost thing, a shop or a doorway; a crack under a standing piece or a sign; a sign on a standing
 *  piece or on scenery; a visitor in front of a standing piece (hold = Decorate). A doorway, its own sign and its picture belong together; a plain carpet lies under everything. */
function clash(a, c, gap = SAFE.gap) {
  const kinds = [a.it.kind, c.it.kind], has = (k) => kinds.includes(k);
  // a dressing prop may stand behind someone, never in front: of a visitor, a lost thing, a shop window or a doorway
  const dress = a.it.kind === 'scenery' ? a : c.it.kind === 'scenery' ? c : null, other = dress === a ? c : a;
  const hides = !!dress && ['visitor', 'find', 'shop', 'door'].includes(other.it.kind) && dress.b.y1 > other.b.y1;
  if (!(hides || (a.it.tap && c.it.tap) || (has('exit') && (has('prop') || has('scenery'))) || (has('dig') && (has('prop') || has('scenery'))) || (has('visitor') && has('prop')))) return false;
  if ((a.it.kind === 'flat' && !a.it.tap) || (c.it.kind === 'flat' && !c.it.tap)) return false;
  if (a.it.id === c.it.id && ((has('door') && has('exit')) || (has('painted') && (has('door') || has('exit'))))) return false;   // a front door laid over the picture has its exit's name
  if (has('note') && (has('door') || a.it.home || c.it.home || a.it.back || c.it.back)) return false;   // it hangs on or by the door, and only while they are out
  if (a.it.over === c.it.id || c.it.over === a.it.id) return false;   // painted in front of the other on purpose (the cushion by the table), and tapped first
  if (has('visitor') && (a.it.back || c.it.back)) return false;   // a ring or a front door on the lawn: they stand in front of it (never in it: `standing`)
  if (has('painted') && has('prop') && !covers(a.it.kind === 'painted' ? a.b : c.b, a.it.kind === 'painted' ? c.b : a.b)) return false;
  return overlap(a.b, c.b, gap);
}

/** Every pair that clashes: [{ a, b, depth }]. */
export function clashes(items, v0, room, gap = SAFE.gap) {
  const boxes = items.map((it) => ({ it, b: it.kind === 'exit' ? signSweep(it, v0, room) : it.box })), out = [];
  for (let i = 0; i < boxes.length; i++) for (let j = i + 1; j < boxes.length; j++) {
    const a = boxes[i], c = boxes[j];
    if (!clash(a, c, gap)) continue;
    const dx = Math.min(a.b.x1, c.b.x1) - Math.max(a.b.x0, c.b.x0) + gap, dy = Math.min(a.b.y1, c.b.y1) - Math.max(a.b.y0, c.b.y0) + gap;
    out.push({ a: a.it, b: c.it, depth: Math.min(dx, dy) });
  }
  return out;
}
