// Room exits (data/rooms.js `exits`): a soft sign at each way out, doorways Daddy can tap, and the edge slide:
// when Lara is near a floor edge while Daddy points at the edge strip (tap or hold there, or past the floor), or
// reaches a tapped doorway, the next room slides in (core/scenes.js). The strip is generous (ZONE) for rooms that
// are open; places that are not open yet keep the strict edge and say so instead (a secret place shows no sign at all).
import { scenes } from '../core/scenes.js';
import { ensure } from '../core/assets.js';
import { pictures } from '../core/pictures.js';
import { bus } from '../core/bus.js';
import { ROOMS } from '../data/rooms.js';
import { toast } from '../ui/toast.js';
import { places } from '../systems/places.js';
import { EXITS, SAFE } from '../data/roomFit.js';
import { FONT } from '../minigames/feedback.js';

const SIDES = { left: -1, right: 1 };   // any other exit (`down`, a tent door…) is tap only: a sign or doorway, no edge push
const sideOf = (name) => SIDES[name] || 0;
const nameOf = (side) => (side < 0 ? 'left' : side > 0 ? 'right' : 'down');
const EDGE = 8;           // how close to the floor edge counts as "at the edge" (places that are not open yet)
const ZONE = 80;          // open rooms: pointing this far in from the floor edge (and being that near it) is a way out
const DOOR_PAD = 36;      // doorways can be tapped this far outside the painted door
const GLOW = [130, 250];  // a doorway's soft glow is never bigger than this, so a big painted door stays visible
const STEP_IN = 110;      // how far she walks into a room after coming in
const HURRY_MS = 900;     // a tapped way out never takes longer than this: she is still trotting there when the next place comes

const PILL = { h: 34, r: 17, line: 2, fine: 3 };   // fine: drawn this much bigger, so it stays sharp when the camera is close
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
  const t = sc.add.text(0, 0, label, { fontFamily: FONT, fontSize: '19px', fontStyle: 'bold', color: '#7a3b66' }).setOrigin(0.5), { r, h, line, fine } = PILL, side = (r + line) * fine;
  const bg = sc.add.nineslice(0, 0, 'sign-pill', undefined, side * 2 + 2, undefined, side, side).setScale(1 / fine);
  const fit = (words = label) => { t.setText(words); bg.setSize((t.width + 24 + line * 2) * fine, (h + line * 2) * fine); };
  fit();
  return { t, bg, fit };
}

export class RoomExits {
  constructor(room) {
    this.room = room;
    this.push = 0;          // -1 / 1 while Daddy points past the left / right floor edge
    this.pending = null;    // a doorway she is walking to
    this.quietUntil = 0;
    this.signs = [];
    for (const [name, ex] of Object.entries(room.room.exits || {})) this.build(name, ex);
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

  /** How far in from the floor edge counts as the way out: a wide strip for open rooms, the bare edge otherwise. */
  reach(side) { return this.isOpen(this.exit(side)) ? ZONE : EDGE; }

  isOpen(ex) { return !!ROOMS[ex?.to] && places.open(ex.to); }

  /** The point she walks to for an exit: its doorway spot, or the floor edge at her height. */
  spotFor(key) {
    const ex = this.exit(key), side = typeof key === 'string' ? sideOf(key) : key, f = this.room.room.floor, L = this.room.lara;
    if (ex?.spot) return { x: ex.spot[0], y: ex.spot[1] };
    return { x: side < 0 ? f.left : f.right, y: Phaser.Math.Clamp(L?.y ?? this.room.room.home.y, f.top, f.bottom) };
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
    const sign = sc.add.container(at.x, at.y, parts).setDepth(2600).setAlpha(0.9).setSize(t.width + 24, 34);
    sign.setData('glow', glow);
    const go = () => this.walkOut(name);
    sign.setSize(Math.max(t.width + 24, EXITS.tap[0]), EXITS.tap[1]).setInteractive().setData('tap', go).setData('exit', true);
    const objs = [sign];
    if (ex.door) {
      const d = ex.door;
      const spark = sc.add.image(d.x, d.y + d.h * 0.25, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(49).setScale(Math.min(d.w, GLOW[0]) / 90, Math.min(d.h, GLOW[1]) / 90).setAlpha(0.35);
      sc.tweens.add({ targets: spark, alpha: 0.75, scaleX: spark.scaleX * 1.15, scaleY: spark.scaleY * 1.15, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      objs.push(spark);
      objs.push(sc.add.zone(d.x, d.y, d.w + DOOR_PAD * 2, d.h + DOOR_PAD).setDepth(50).setInteractive().setData('tap', go).setData('exit', true));
    }
    this.signs.push({ name, objs, sign, side, at, w: t.width + 24 + (side ? 56 : 0) });
  }

  /** Daddy tapped a sign or doorway: she trots there and through. */
  walkOut(name) {
    const b = this.room.brain, open = this.isOpen(this.exit(name));
    if (b.sleeping) { this.room.touch.hush(); return; }
    if (b.hopping || (this.pending?.name === name && open)) return;   // on her way already
    const p = this.spotFor(name);
    b.command(p);
    this.room.tapMark(p);
    this.pending = { name, p, open, t: this.room.time.now };
    this.push = sideOf(name);
  }

  /** Where Daddy points (tap or held finger, before it is kept on the floor). */
  aim(raw) {
    const f = this.room.room.floor;
    this.push = this.exit(-1) && raw.x < f.left + (this.reach(-1) > EDGE ? ZONE : -4) ? -1
      : this.exit(1) && raw.x > f.right - (this.reach(1) > EDGE ? ZONE : -4) ? 1 : 0;
    if (!this.push) this.pending = null;
  }

  /** Forget where Daddy pointed: from now on she only walks about inside. */
  letGo() { this.push = 0; this.pending = null; }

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
    const lowest = cam.cy + cam.halfH() - (SAFE.bottomPx * cam.k()) / cam.zoom - 21;
    const cast = Object.values(sc.meetings?.actors || {}).filter((a) => a.active && a.displayHeight);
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
      if (Math.hypot(L.x - p.x, L.y - p.y) < 12 || (open && ms > HURRY_MS)) { this.through(name); return; }
      if (!open && ms > HURRY_MS && !(g && g.x === p.x && g.y === p.y)) this.pending = null;   // something else came up on the way to a door that is shut anyway
    }
    if (!this.push) return;
    const f = sc.room.floor, edge = this.push < 0 ? f.left : f.right;
    if (Math.abs(L.x - edge) < this.reach(this.push) && this.exit(this.push)) this.through(this.push);
  }

  /** Go through an exit (by name, or by side for the edge slide). */
  through(key) {
    const ex = this.exit(key), side = typeof key === 'string' ? sideOf(key) : key;
    this.pending = null;
    this.push = 0;
    if (!ex) return;
    if (this.isOpen(ex)) { scenes.go(ex.to, side); return; }
    this.quietUntil = this.room.time.now + 2500;
    toast(places.lockText(ex.to), 2800);
    this.room.brain.setPlan([{ pose: 'tilt', ms: 1200 }, { walk: { x: this.room.lara.x - side * 70, y: this.room.lara.y } }, { pose: 'idle', ms: 2500 }]);
  }

  /** Load the rooms next door one by one, so walking through is instant (as many as there is room for: core/pictures.js). */
  async prefetch(imagesOf) {
    const doors = Object.values(this.room.room.exits || {}).map((e) => e.to).filter((to) => ROOMS[to] && places.open(to));
    for (const ids of doors.map(imagesOf).filter((list) => pictures.roomFor(list))) {
      if (this.room.leaving || !this.room.sys.isActive()) return;
      await ensure(ids, { next: true });
    }
  }
}
