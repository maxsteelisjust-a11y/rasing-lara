// Room furniture: builds each slot's piece from data (rooms.js slots + furniture.js + decor picks), sizes
// it next to Lara, flattens carpets and mats to the floor's perspective, adds a soft contact shadow, takes the
// room's light, swaps pieces live (Decorate screen), shows a piece's states (lamp lit, fridge open) and runs
// tap actions with a little bounce + sparkle. Standing pieces are touchable (hold = Decorate, see roomInput).
import { ensure } from '../core/assets.js';
import { bus } from '../core/bus.js';
import { decor } from '../systems/decor.js';
import { FURNITURE, SLOT_TYPES } from '../data/furniture.js';
import { seasons } from '../systems/seasons.js';
import { POSES, SIZE, LOOK } from '../data/lara.js';

export const FLOOR_DEPTH = 100;   // standing things are drawn at FLOOR_DEPTH + their y (Lara too)
const CARPET_DEPTH = 5;
const PROP_SHADOW = 0.24;         // strength of the safety-net shadow under each piece
const isFlat = (def) => !!SLOT_TYPES[def.slot]?.flat;   // carpets and mats lie on the floor

/** Pictures the room needs for the pieces currently chosen. */
export function propImages(roomId, def) {
  return [...Object.keys(def.slots || {}).flatMap((s) => pieceImages(FURNITURE[decor.chosen(roomId, s)])), ...(def.scenery || []).map((d) => d.img)];
}

/** Every picture one piece can show (its own, its states, its empty look). */
export function pieceImages(def) {
  return def ? [def.img, ...Object.values(def.states || {}), def.empty].filter(Boolean) : [];
}

/** Carpet drawn top-down → squeezed to the floor: rows further away get narrower (true perspective). */
function flatten(scene, key, taper) {
  const flat = `${key}#flat${taper}`;
  if (scene.textures.exists(flat)) return flat;
  try {
    const src = scene.textures.get(key).getSourceImage();
    const w = src.width, h = src.height;
    const cv = document.createElement('canvas');
    cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d');
    for (let j = 0; j < h; j++) {
      const t = (j + 0.5) / h;                       // 0 = far edge .. 1 = near edge
      const inv = taper + t * (1 - taper);           // on-screen row width (∝ 1 / distance)
      const v = taper > 0.999 ? t : (1 / taper - 1 / inv) / (1 / taper - 1);
      const rw = w * inv;
      ctx.drawImage(src, 0, Math.min(h - 1, Math.floor(v * h)), w, 1, (w - rw) / 2, j, rw, 1.5);
    }
    scene.textures.addCanvas(flat, cv);
    return flat;
  } catch { return key; }
}

export class RoomProps {
  constructor(room) {
    this.room = room;
    this.items = {};      // slotId -> { id, img, shadow, w, h, slot }
    this.tintColor = 0xffffff;
    for (const slotId of Object.keys(room.room.slots || {})) this.build(slotId);
    this.scenery = (room.room.scenery || []).map((d) => this.buildScenery(d)).filter(Boolean);
    this.makeRoom();
    const off = bus.on('decor:changed', ({ room: r, slot, id }) => { if (r === room.place) this.swap(slot, id); });
    room.events.once('shutdown', off);
  }

  /** Lara's standing height (at her normal size) at this spot. */
  laraHeightAt(y) { return POSES.idle.h * SIZE.base * this.room.scaleAt(y); }

  build(slotId) {
    const { room } = this;
    const slot = room.room.slots[slotId];
    if (slot.season && !seasons.active(slot.season)) return;   // e.g. the Christmas tree
    const id = decor.chosen(room.place, slotId);
    const def = FURNITURE[id];
    if (!def || !room.textures.exists(def.img)) return;
    const it = { id, slot, def };
    if (isFlat(def)) {
      it.img = room.add.image(slot.x, slot.y, flatten(room, def.img, slot.taper ?? 1)).setDepth(CARPET_DEPTH);
      it.img.setDisplaySize(slot.w, slot.w * (slot.tilt ?? 0.4));
    } else {
      it.img = room.add.image(slot.x, slot.y, def.img).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + slot.y);
      it.img.setScale((def.size * this.laraHeightAt(slot.y)) / it.img.height);
      if (!def.wall) {
        const sw = it.img.displayWidth * (def.shadow ?? 0.85);
        it.shadow = room.add.image(slot.x, slot.y - 2, 'contact-shadow').setDisplaySize(sw, sw * 0.2)
          .setTint(LOOK.shadow.color).setAlpha(PROP_SHADOW).setDepth(FLOOR_DEPTH + slot.y - 1);
      }
    }
    it.w = it.img.displayWidth; it.h = it.img.displayHeight;
    it.base = [it.img.scaleX, it.img.scaleY];
    // Standing pieces answer touch: tap = their action (if any), press and hold = their Decorate tab (roomInput).
    if (slot.tap || !isFlat(def)) {
      it.img.setInteractive({ pixelPerfect: true, alphaTolerance: 60 });
      it.img.setData('slot', slotId);
      if (slot.tap) it.img.setData('tap', () => this.tap(slotId));
    }
    it.img.setTint(this.tintColor);
    this.items[slotId] = it;
  }

  /** Decor that only dresses the room (data/rooms.js `scenery`): { img, x, y, size, flip, unless } stands at x, y (middle of its bottom edge), `size` times
   *  Lara's height there. Not tappable, not in Decorate, takes the room light, and wandering keeps off it. */
  buildScenery(d) {
    const { room } = this;
    if (!room.textures.exists(d.img)) return null;
    const img = room.add.image(d.x, d.y, d.img).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + d.y).setTint(this.tintColor);
    img.setScale((d.size * this.laraHeightAt(d.y)) / img.height);
    if (d.flip) img.setFlipX(true);
    const sw = img.displayWidth * 0.8;
    const shadow = room.add.image(d.x, d.y - 2, 'contact-shadow').setDisplaySize(sw, sw * 0.2).setTint(LOOK.shadow.color).setAlpha(PROP_SHADOW).setDepth(FLOOR_DEPTH + d.y - 1);
    return { img, shadow, unless: d.unless, x: d.x, y: d.y, w: img.displayWidth, h: img.displayHeight };
  }

  /** A dressing piece steps aside while something stands in its corner (`unless`). */
  makeRoom() { for (const d of this.scenery) for (const o of [d.img, d.shadow]) o.setVisible(!this.items[d.unless]); }

  /** Swap a slot's piece (Decorate; null = the slot is empty now): load the picture, replace, then a pop + sparkle. */
  swap(slotId, id) {
    const def = FURNITURE[id];
    ensure(this.room, pieceImages(def)).then(() => {
      if (!this.room.scene.isActive()) return;
      const old = this.items[slotId];
      old?.img.destroy(); old?.shadow?.destroy();
      delete this.items[slotId];
      this.build(slotId);
      this.makeRoom();
      const it = this.items[slotId];
      if (!it) return;
      this.bounce(it, 1.12);
      this.room.fx('magic_twinkle', this.topOf(it), 1.1);
      bus.emit('prop:swapped', slotId);
    });
  }

  /** Show one of a piece's states ('on', 'open', 'empty'…; null = its normal picture). Size stays the same. */
  setState(slotId, name) {
    const it = this.items[slotId];
    if (!it || it.state === (name || null)) return;
    const key = name === 'empty' ? it.def.empty : it.def.states?.[name];
    const tex = name && key && this.room.textures.exists(key) ? key : it.def.img;
    it.state = tex === it.def.img ? null : name;
    it.img.setTexture(tex).setOrigin(it.def.origin?.[it.state] ?? 0.5, 1);
    this.room.tweens.killTweensOf(it.img);
    it.img.setScale(...it.base);   // state pictures are cut at the same scale as the normal one; touch follows the new picture by itself
  }

  topOf(it) { return isFlat(it.def) ? { x: it.slot.x, y: it.slot.y } : { x: it.slot.x, y: it.slot.y - it.h * 0.75 }; }

  bounce(it, amount = 1.06) {
    const img = it.img, [sx, sy] = it.base;
    this.room.tweens.killTweensOf(img);
    img.setScale(sx, sy);
    this.room.tweens.add({ targets: img, scaleX: sx * (2 - amount), scaleY: sy * amount, duration: 120, yoyo: true, ease: 'Quad.easeOut',
      onComplete: () => img.setScale(sx, sy) });
  }

  /** Tapped a piece with a `tap` action (see rooms.js). */
  tap(slotId) {
    const it = this.items[slotId];
    if (!it) return;
    this.bounce(it);
    this.room.fx('magic_twinkle', this.topOf(it), 0.8);
    navigator.vibrate?.(10);
    bus.emit(`prop:${it.slot.tap}`, { slot: slotId, id: it.id, at: { x: it.slot.x, y: it.slot.y } });
  }

  /** Day/night light on every piece (the same as the walls get); a lit lamp keeps its own light. */
  tint(color) {
    if (color === this.tintColor) return;
    this.tintColor = color;
    for (const it of Object.values(this.items)) it.img.setTint(it.lit ?? color);
    for (const d of this.scenery || []) d.img.setTint(color);
  }

  /** A piece that gives light (a lit lamp) is not darkened by the night: color = its own light, null = room light. */
  setLit(slotId, color) {
    const it = this.items[slotId];
    if (!it) return;
    it.lit = color ?? undefined;
    it.img.setTint(it.lit ?? this.tintColor);
  }

  /** Where Lara curls up: on the bed piece's cushion. front = the floor before it, so she climbs in from there and never walks through its side. */
  denPoint() {
    const it = Object.values(this.items).find((i) => i.def.slot === 'bed');
    if (!it) return null;
    const [sx, sy] = it.def.sleep || [0, 0.1];
    return { x: it.slot.x + sx * it.w, y: it.slot.y - sy * it.h, depth: it.img.depth + 1, front: { x: it.slot.x + sx * it.w, y: it.slot.y + 16 } };
  }

  /** Where a piece stands (for walking up to it). */
  spot(type) {
    const it = Object.values(this.items).find((i) => i.def.slot === type);
    return it ? { x: it.slot.x, y: it.slot.y, w: it.w, h: it.h, id: it.id } : null;
  }

  /** True if a point is inside a standing piece's footprint (so wandering doesn't end inside the bed). */
  blocks({ x, y }) {
    const piece = (cx, cy, w, h) => Math.abs(x - cx) < w * 0.5 && y < cy + 12 && y > cy - Math.max(30, h * 0.35);
    return Object.values(this.items).some((it) => !isFlat(it.def) && piece(it.slot.x, it.slot.y, it.w, it.h))
      || (this.scenery || []).some((d) => d.img.visible && piece(d.x, d.y, d.w, d.h));
  }
}
