// Room exits (data/rooms.js `exits`): a soft sign at each way out, and three ways to leave: tap its sign or door, tap anywhere near it, or walk her there with a finger that rests at it (where that is:
// core/exitArea.js). Then she trots there and the next room comes (core/scenes.js). Only what Daddy points at counts: strolling, playing or passing by never takes her out.
// A place that is not open yet says so instead, and only at its sign, its door or the very edge (a secret place shows no sign at all).
import { scenes } from '../core/scenes.js';
import { ensure } from '../core/assets.js';
import { pictures } from '../core/pictures.js';
import { bus } from '../core/bus.js';
import { ROOMS } from '../data/rooms.js';
import { toast } from '../ui/toast.js';
import { places } from '../systems/places.js';
import { keyOf } from '../systems/wayTo.js';
import { EXITS, SAFE } from '../data/roomFit.js';
import { exitAt } from '../core/exitArea.js';
import { FONT } from '../minigames/feedback.js';

const SIDES = { left: -1, right: 1 };   // any other exit (`down`, a tent door…) has no edge of its own to slide over
const sideOf = (name) => SIDES[name] || 0;
const nameOf = (side) => (side < 0 ? 'left' : side > 0 ? 'right' : 'down');
const AT = 12;            // this close to a spot is there
const GLOW = [130, 250];  // a doorway's soft glow is never bigger than this, so a big painted door stays visible
const STEP_IN = 110;      // how far she walks into a room after coming in
const HURRY_MS = 900;     // a tapped way out never takes longer than this: she is still trotting there when the next place comes

const PILL = { h: 40, r: 20, line: 2, fine: 3 }, LETTERS = 23;   // fine: drawn this much bigger, so it stays sharp when the camera is close
/** One rounded label picture for all signs: only its middle stretches (a sign drawn anew every frame costs a slow phone a lot). */
function pillPicture(sc) {
  if (sc.textures.exists('sign-pill')) return;
  const { h, r, line, fine } = PILL, w = (r + line) * 2 + 2, tex = sc.textures.createCanvas('sign-pill', w * fine, (h + line * 2) * fine), ctx = tex.getContext();
  ctx.scale(fine, fine);
  ctx.beginPath();
  ctx.roundRect(line, line, w - line * 2, h, r);
  ctx.fillStyle = 'rgba(255,247,251,0.88)'; ctx.fill();
  ctx.lineWidth = line; ctx.strokeStyle = '#e8b8d2'; ctx.stroke();
  tex.refresh();
}

/** The little rounded label of a sign, centred on 0,0 (also the stepping stones' sign, scenes/creek.js). `fit` resizes it for new words. */
export function signPill(sc, label) {
  pillPicture(sc);
  const t = sc.add.text(0, 0, label, { fontFamily: FONT, fontSize: `${LETTERS}px`, fontStyle: 'bold', color: '#7a3b66' }).setOrigin(0.5), { r, h, line, fine } = PILL, side = (r + line) * fine;
  const bg = sc.add.nineslice(0, 0, 'sign-pill', undefined, side * 2 + 2, undefined, side, side).setScale(1 / fine);
  const fit = (words = label) => { t.setText(words); bg.setSize((t.width + 24 + line * 2) * fine, (h + line * 2) * fine); };
  fit();
  return { t, bg, fit };
}

export class RoomExits {
  constructor(room) {
    this.room = room;
    this.rest = null;       // Daddy's finger at a way out while she follows it: { name, since when, where }
    this.pending = null;    // the way out she is walking to
    this.quietUntil = 0;
    this.signs = [];
    for (const [name, ex] of Object.entries(room.room.exits || {})) this.build(name, ex);
    this.cameAt = room.time.now;
    this.refresh();
    const offs = ['friend:heart', 'meeting:done', 'clock:newDay'].map((e) => bus.on(e, () => this.refresh()));
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  /** An exit by name ('left', 'down', 'stage'…) or by side (-1 / 1 / 0). */
  exit(key) { return this.room.room.exits?.[typeof key === 'string' ? key : nameOf(key)]; }

  /** Ways into secret places stay hidden until they are open (the circus tent appears once Pierrot is a friend, the bakery door after his scene in town). */
  refresh() {
    if (this.hushed) return;
    for (const { name, objs } of this.signs) {
      const show = !places.hidden(this.exit(name).to);
      objs.forEach((o) => { o.setVisible(show); if (o.input) o.input.enabled = show; });
    }
  }

  /** No signs over the shop while a shift runs. */
  hush(on) {
    this.hushed = on;
    if (on) for (const { objs } of this.signs) objs.forEach((o) => o.setVisible(false)); else this.refresh();
  }

  /** The way out a point in the room means, or null (`most`: core/exitArea.js). What is not open yet counts only past the very edge. */
  at(p, most) {
    if (this.hushed || this.room.leaving) return null;
    const { floor } = this.room.room, past = (name) => (sideOf(name) < 0 ? p.x < floor.left : sideOf(name) > 0 && p.x > floor.right);
    return exitAt(this.room.room, p, (name, ex) => !places.hidden(ex.to) && (this.isOpen(ex) || past(name)), most);
  }

  isOpen(ex) { return !!ROOMS[ex?.to] && places.open(ex.to); }

  /** The point she walks to for an exit: the spot in front of it, or the floor edge at this height (hers, if none is given). */
  spotFor(name, y = this.room.lara?.y ?? this.room.room.home.y) {
    const ex = this.exit(name), f = this.room.room.floor;
    if (ex?.spot) return { x: ex.spot[0], y: ex.spot[1] };
    return { x: sideOf(name) < 0 ? f.left : f.right, y: Phaser.Math.Clamp(y, f.top, f.bottom) };
  }

  build(name, ex) {
    const sc = this.room, f = sc.room.floor, side = sideOf(name);
    const label = side < 0 ? `‹ ${ex.label}` : side > 0 ? `${ex.label} ›` : ex.label;
    const at = ex.sign ? { x: ex.sign[0], y: ex.sign[1] } : ex.door ? { x: ex.door.x, y: ex.door.y + ex.door.h * 0.18 } : { x: side < 0 ? f.left + 34 : f.right - 34, y: f.top + (f.bottom - f.top) * 0.42 };
    const { t, bg } = signPill(sc, label);
    // A soft pulsing glow behind the label, and for edge exits a chevron that drifts toward the way out.
    const glow = sc.add.image(0, 0, 'glow-big').setTint(0xffd6ec).setBlendMode(Phaser.BlendModes.ADD).setScale((t.width + 60) / 128, 0.45).setAlpha(0.45);
    sc.tweens.add({ targets: glow, scaleX: glow.scaleX * EXITS.pulse[1], scaleY: glow.scaleY * EXITS.pulse[1], alpha: 0.85, duration: 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const parts = [glow, bg, t];
    if (side) {
      const arrow = sc.add.text(side * (t.width / 2 + 34), 0, side < 0 ? '‹‹' : '››', { fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#ffffff', stroke: '#d9789f', strokeThickness: 6 }).setOrigin(0.5);
      sc.tweens.add({ targets: arrow, x: arrow.x + side * 9, alpha: { from: 1, to: 0.35 }, duration: 800, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      parts.push(arrow);
    }
    const sign = sc.add.container(at.x, at.y, parts).setDepth(2600).setAlpha(0.9).setSize(t.width + 24, PILL.h);
    sign.setData('glow', glow);
    const go = () => this.walkOut(name);
    sign.setSize(Math.max(t.width + 24, EXITS.tap[0]), EXITS.tap[1]).setInteractive().setData('tap', go).setData('exit', true);
    const objs = [sign];
    if (ex.door) {
      const d = ex.door;
      const spark = sc.add.image(d.x, d.y + d.h * 0.25, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(49).setScale(Math.min(d.w, GLOW[0]) / 90, Math.min(d.h, GLOW[1]) / 90).setAlpha(0.35);
      sc.tweens.add({ targets: spark, alpha: 0.75, scaleX: spark.scaleX * 1.15, scaleY: spark.scaleY * 1.15, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objs.push(spark);
      objs.push(sc.add.zone(d.x, d.y, d.w + EXITS.area.door * 2, d.h + EXITS.area.door).setDepth(50).setInteractive().setData('tap', go).setData('exit', true));
    }
    this.signs.push({ name, objs, sign, side, at, w: t.width + 24 + (side ? 56 : 0) });
  }

  /** Daddy tapped the floor: true when he meant a way out. */
  tap(p) {
    this.letGo();
    const name = this.room.time.now - this.cameAt > EXITS.quiet && this.at(p);
    if (name) this.walkOut(name, p.y);
    return !!name;
  }

  /** Daddy tapped a sign or doorway, or near one: she trots there and through. */
  walkOut(name, y) {
    const b = this.room.brain, open = this.isOpen(this.exit(name));
    if (b.sleeping) { this.room.touch.hush(); return; }
    if (b.hopping || (this.pending?.name === name && open)) return;   // on her way already
    const p = this.spotFor(name, y);
    b.command(p);
    this.room.tapMark(p);
    this.pending = { name, p, open, t: this.room.time.now };
  }

  /** The finger she follows (every frame): it has to rest at a way out for a moment while she is there too. */
  point(raw) {
    const now = this.room.time.now, [ms, still] = EXITS.hold, name = this.at(raw), r = this.rest;
    this.pending = null;
    if (!name) { this.rest = null; return; }
    if (r?.name !== name || Math.hypot(raw.x - r.x, raw.y - r.y) > still) { this.rest = { name, t: now, x: raw.x, y: raw.y }; return; }
    if (now - r.t > ms && now > this.quietUntil && this.there(name)) this.through(name);
  }

  /** Is she at this way out? (One that is not open yet lets her only up to the very edge.) */
  there(name) {
    const { lara, room } = this.room, ex = this.exit(name);
    return this.isOpen(ex) ? exitAt(room, lara, (n) => n === name) === name : Math.abs(lara.x - this.spotFor(name).x) < AT;
  }

  /** The finger lets go: right at a way out she goes on through it. */
  release(raw) {
    this.rest = null;
    const name = this.at(raw, EXITS.sure);
    if (name) this.walkOut(name, raw.y);
  }

  /** Forget where Daddy pointed: from now on she only walks about inside. */
  letGo() { this.rest = null; this.pending = null; }

  /** Where she appears when she comes in from `enter.side`, and the spot she walks to. */
  entry(enter) {
    const r = this.room.room, f = r.floor, side = enter.side, ex = this.exit(side);
    const e = r.entries?.[enter.from];
    if (e) return { start: { x: e.start[0], y: e.start[1] }, to: { x: e.to[0], y: e.to[1] }, door: e.door !== false };
    const from = ROOMS[enter.from]?.floor;
    const share = from ? Phaser.Math.Clamp((enter.y - from.top) / (from.bottom - from.top), 0, 1) : 0.6;
    if (ex?.spot) {
      const s = { x: ex.spot[0], y: ex.spot[1] };
      return { start: s, to: { x: s.x - side * STEP_IN, y: Math.min(f.bottom, s.y + 40) }, door: true };
    }
    const y = f.top + share * (f.bottom - f.top);
    return { start: { x: side < 0 ? f.left - 150 : f.right + 150, y }, to: { x: side < 0 ? f.left + STEP_IN : f.right - STEP_IN, y } };
  }

  /** Every frame: signs bob a little, edge labels stay inside the visible edge and low ones above the dock (never cut off, also while Lara is far away), glow brighter when Lara is near, step aside for her speech bubble and for whoever plays a scene behind one. */
  decorate() {
    const sc = this.room, L = sc.lara, cam = sc.cam, half = cam.half(), bob = SAFE.bob * (0.5 - 0.5 * Math.cos(sc.time.now / 445));
    const lowest = cam.cy + cam.halfH() - (SAFE.bottomPx * cam.k()) / cam.zoom - PILL.h / 2 - 4;
    const cast = [...Object.values(sc.meetings?.actors || {}), ...Object.values(sc.visitors?.list || {}).map((v) => v.img)].filter((a) => a?.active && a.displayHeight);
    for (const s of this.signs) {
      const sign = s.sign;
      if (!sign.visible) continue;
      sign.y = Math.min(s.at.y, lowest) - bob;
      if (s.side) sign.x = Phaser.Math.Clamp(s.at.x, cam.x - half + EXITS.inset + s.w / 2, cam.x + half - EXITS.inset - s.w / 2);
      const p = this.spotFor(s.name), near = Math.hypot(L.x - p.x, (L.y - p.y) * 1.6) < EXITS.near;
      sign.getData('glow').setTint(near ? 0xfff2a0 : 0xffd6ec);
      const head = L.bubble && L.headPoint();
      const body = L.y - 40 * sc.scaleAt(L.y), over = Math.abs(L.x - sign.x) < EXITS.overLara[0] && Math.abs(body - sign.y) < EXITS.overLara[1];
      const behind = cast.some((a) => Math.abs(a.x - sign.x) < a.displayWidth * 0.35 + s.w / 2 && sign.y < a.y && sign.y > a.y - a.displayHeight - 14);
      const hide = over || behind || (head && Math.hypot(head.x - sign.x, head.y - sign.y) < EXITS.hideNearBubble);
      sign.alpha += ((hide ? 0.18 : near ? 1 : 0.9) - sign.alpha) * 0.2;
    }
  }

  update() {
    const sc = this.room, L = sc.lara, b = sc.brain;
    if (sc.cam) this.decorate();
    if (sc.leaving || b.sleeping || sc.time.now < this.quietUntil) return;
    if (this.pending) {
      const { p, name, open, t } = this.pending, ms = sc.time.now - t, g = b.goal;
      if (Math.hypot(L.x - p.x, L.y - p.y) < AT || (open && ms > HURRY_MS)) { this.through(name); return; }
      if (!open && ms > HURRY_MS && !(g && g.x === p.x && g.y === p.y)) this.pending = null;   // something else came up on the way to a door that is shut anyway
    }
  }

  /** Go through an exit; at a side edge the next room slides in from there. */
  through(name) {
    const ex = this.exit(name), side = sideOf(name);
    this.letGo();
    if (!ex) return;
    if (this.isOpen(ex)) { scenes.go(ex.to, side); return; }
    this.quietUntil = this.room.time.now + 2500;
    toast(places.lockText(ex.to), 2800, { go: keyOf(ex.to) });
    this.room.brain.setPlan([{ pose: 'tilt', ms: 1200 }, { walk: { x: this.room.lara.x - side * 70, y: this.room.lara.y } }, { pose: 'idle', ms: 2500 }]);
  }

  /** Load the rooms next door one by one, so walking through is instant (as many as there is room for: core/pictures.js). */
  async prefetch(imagesOf) {
    const doors = Object.values(this.room.room.exits || {}).map((e) => e.to).filter((to) => ROOMS[to] && places.open(to));
    const here = this.room.still();
    for (const ids of doors.map(imagesOf).filter((list) => pictures.roomFor(list))) {
      if (this.room.leaving || !here()) return;
      await ensure(ids, { next: true });
    }
  }
}
