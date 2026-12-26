// The pieces that are part of a room's picture (data/rooms.js `painted`): a tap area over each (a cosy spot of Lara's, scenes/cosySpots.js, or a `tap` action like any furniture), the TV's
// screen (a colour with a picture on it, or one of its `states`: Vox), her cups on the shelf, her keepsakes on the other one and her closest friends in the frames, the fridge's open door and the lit oven (`looks`), and a cut-out of a piece
// that stands out on the floor (`front`: the kitchen table), so Lara can walk behind it. Outside a big piece may be laid over the picture (`pieces`: the training ring, Mahito's front door). Nothing here can be moved in Decorate.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { state } from '../core/state.js';
import { cosy } from '../systems/cosy.js';
import { KEEPSAKES } from '../data/scents.js';
import { scents } from '../systems/scents.js';
import { HOME_SPOTS } from '../data/homeSpots.js';
import { VISITORS } from '../data/visitors.js';
import { FLOOR_DEPTH } from './roomProps.js';

const TAP_DEPTH = 1, PIECE_DEPTH = 2.85, WALL_DEPTH = 2.9;   // under carpets, furniture and Lara, so whatever stands in front is tapped first
const partsOf = (d) => (d.glows ? [d.img] : [`${d.img}_day`, `${d.img}_night`]);   // a look or a front: like the room, a day and a night picture
const headOf = (id) => `${VISITORS[id].head}_happy`;

/** Pictures the painted pieces of a room need now. */
export function paintedImages(def) {
  const p = def.painted || {};
  return [...Object.values(p).flatMap((d) => Object.values(d.states || {})), ...Object.values(p).flatMap((d) => [...Object.values(d.looks || {}), d.front, ...(d.pieces || [])].filter(Boolean).flatMap(partsOf)), ...Object.values(p).flatMap((d) => d.brings || []), ...(p.trophies ? cosy.trophies().map((t) => t.img) : []), ...(p.keepsakes ? state.scents.found.map((id) => KEEPSAKES[id].img) : []), ...(p.photos ? cosy.closest().map(headOf) : [])];
}

export class RoomPainted {
  constructor(room) {
    this.room = room;
    this.defs = room.room.painted || {};
    this.things = [];      // cups and photos: day pictures, so they take the room's light
    this.photos = [];
    this.looks = {};       // piece id -> { name: its pictures }
    this.parts = [];       // every look and front, [day, night]: they take the picture's own light
    this.tintColor = 0xffffff;
    for (const [id, d] of Object.entries(this.defs)) {
      const [x0, y0, x1, y1] = d.box;
      room.add.zone((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0).setDepth(TAP_DEPTH + (d.over ? 0.1 : 0)).setInteractive().setData('painted', id).setData('tap', (at) => this.tap(id, at));
      if (d.front) this.lay(d.front, FLOOR_DEPTH + d.front.y);
      for (const p of d.pieces || []) this.lay(p, p.y ? FLOOR_DEPTH + p.y : PIECE_DEPTH);
      this.looks[id] = Object.fromEntries(Object.entries(d.looks || {}).map(([name, l]) => [name, this.lay(l, WALL_DEPTH).map((o) => o.setVisible(false))]));
    }
    if (this.defs.tv) this.buildScreen(this.defs.tv);
    if (this.defs.trophies) this.fillShelf(this.defs.trophies);
    if (this.defs.keepsakes) this.keep(this.defs.keepsakes);
    if (this.defs.photos) {
      this.hang();
      room.events.once('shutdown', bus.on('friend:heart', () => { const here = room.still(); ensure(paintedImages(room.room)).then(() => here() && this.hang()); }));
    }
  }

  has(id) { return !!this.defs[id]; }

  /** `at` = the room point Daddy tapped. */
  tap(id, at) {
    const { room } = this, d = this.defs[id], [x0, y0, x1, y1] = d.box;
    if (room.visit?.takes(id)) return;   // a visiting friend is busy with it (Vox on the TV)
    room.fx('magic_twinkle', d.anywhere ? at : { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, 0.8);
    navigator.vibrate?.(10);
    if (d.tap) bus.emit(`prop:${d.tap}`, { slot: id }); else if (HOME_SPOTS[id]) room.cosy.daddy(id, d.anywhere && at);
  }

  // ---- pictures over the picture ----------------------------------------------------------------
  /** Lay a look or a front exactly over the painting: { img, at: [left, top, width] }. */
  lay(d, depth) {
    const list = partsOf(d).map((key, i) => { const o = this.room.add.image(d.at[0], d.at[1], key).setOrigin(0).setDepth(depth + i * 0.001); return o.setScale(d.at[2] / o.width); });
    if (!d.glows) this.parts.push(list);
    return list;
  }

  /** Part of a look once more, in front of whoever stands there: everything right of `share` of its width. Returns a function that takes it away. */
  over(id, name, share, depth) {
    const list = this.lay(this.defs[id].looks[name], depth), night = this.night ?? 0, tint = this.shellTint ?? 0xffffff;
    list.forEach((o, i) => { o.setCrop(o.width * share, 0, o.width, o.height).setTint(tint); if (i) o.setAlpha(night); });
    return () => { this.parts = this.parts.filter((p) => p !== list); list.forEach((o) => o.destroy()); };
  }

  /** The room's day and night pictures crossfade; the pieces laid over them do the same. */
  shell(night, light) {
    if (night === this.night && light === this.shellTint) return;
    this.night = night; this.shellTint = light;
    for (const [day, dark] of this.parts) { day.setTint(light); dark.setTint(light).setAlpha(night); }
  }

  /** Is this floor point inside a piece that stands out on the floor? */
  blocks({ x, y }) { return Object.values(this.defs).some((d) => d.front && x > d.box[0] - 30 && x < d.box[2] + 30 && y > d.box[1] && y < d.front.y + 12); }

  // ---- the TV ------------------------------------------------------------------------------
  buildScreen({ screen: [x, y, w], states }) {
    const sc = this.room, key = Object.values(states)[0];   // every state picture has the shape of the glass
    this.glass = sc.add.image(x, y, key).setDepth(WALL_DEPTH).setVisible(false);
    this.glass.setScale(w / this.glass.width);
    this.onAir = sc.add.text(x, y + 2, '', { fontFamily: 'system-ui, sans-serif', fontSize: '34px', padding: { x: 2, y: 6 } }).setOrigin(0.5).setDepth(WALL_DEPTH + 0.02).setVisible(false);
    this.shine = sc.add.image(x, y + 20, 'glow-big').setBlendMode(Phaser.BlendModes.ADD).setDepth(WALL_DEPTH + 0.01).setScale(1.9, 1.5).setVisible(false);
  }

  /** Show one of a piece's looks ('open', 'lit'), or one of the TV's own screen pictures (`states`); null = as painted / off. */
  setState(id, name) {
    if (id !== 'tv') { for (const [n, list] of Object.entries(this.looks[id] || {})) list.forEach((o) => o.setVisible(n === name)); return; }
    const key = this.defs.tv.states[name];
    this.onAir.setVisible(false);
    this.glass.setVisible(!!key).clearTint();
    if (key) this.glass.setTexture(key);
    this.shine.setVisible(!!key).setTint(0x7fb6ff).setAlpha(0.3);
  }

  /** The look that is laid over a piece now, or null. */
  shown(id) { return Object.entries(this.looks[id] || {}).find(([, list]) => list[0].visible)?.[0] || null; }
  /** A look trembles for a moment (somebody behind a curtain). */
  wobble(id, name) { for (const o of this.looks[id][name]) this.room.tweens.add({ targets: o, x: { from: o.x - 2, to: o.x + 2 }, duration: 70, yoyo: true, repeat: 3, onComplete: () => o.setX(this.defs[id].looks[name].at[0]) }); }

  /** A scene of a show: a coloured glass with a picture that wobbles a little. */
  air({ state, on, glass }) {
    this.setState('tv', state || null);
    if (state) return;
    const sc = this.room;
    this.glass.setVisible(true).setTintFill(glass);
    this.shine.setVisible(true).setTint(glass).setAlpha(0.22);
    sc.tweens.killTweensOf(this.onAir);
    this.onAir.setText(on).setVisible(true).setAngle(-4).setScale(0.6);
    this.onAir.setData('fit', Math.min(1, 84 / this.onAir.width));
    sc.tweens.add({ targets: this.onAir, scale: this.onAir.getData('fit'), duration: 200, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: this.onAir, angle: 4, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }

  off() { this.room.tweens.killTweensOf(this.onAir); this.setState('tv', null); }

  // ---- the shelf and the frames --------------------------------------------------------------
  /** Her trophies on the two boards; a full board stands closer together, the newest in front. */
  fillShelf({ boards }) {
    const won = cosy.trophies();
    boards.forEach(([x0, x1, y, h], i) => won.filter((t) => t.board === i).forEach((t, n, row) => {
      const img = this.room.add.image(x0 + ((n + 0.5) * (x1 - x0)) / Math.max(row.length, 3), y, t.img).setOrigin(0.5, 0.98).setDepth(WALL_DEPTH);
      this.things.push(img.setScale(h / img.height).setTint(this.tintColor));
    }));
  }

  /** The keepsakes her nose has found: each has its own place, four on a board, standing close together. */
  keep({ boards }) {
    const all = Object.keys(KEEPSAKES), row = Math.ceil(all.length / boards.length);
    all.forEach((id, i) => {
      if (!scents.found(id)) return;
      const [x0, x1, y, h] = boards[Math.floor(i / row)], img = this.room.add.image(x0 + (((i % row) + 0.5) * (x1 - x0)) / row, y, KEEPSAKES[id].img).setOrigin(0.5, 0.96).setDepth(WALL_DEPTH + (i % 2) * 0.001);
      this.things.push(img.setScale(h / img.height).setTint(this.tintColor));
    });
  }

  /** Her closest friends' faces, one in each frame. */
  hang() {
    this.photos.forEach((o) => { this.things.splice(this.things.indexOf(o), 1); o.destroy(); });
    this.photos = cosy.closest().filter((id) => this.room.textures.exists(headOf(id))).flatMap((id, i) => {
      const [x0, y0, x1, y1] = this.defs.photos.frames[i], w = x1 - x0, h = y1 - y0;
      const back = this.room.add.rectangle((x0 + x1) / 2, (y0 + y1) / 2, w, h, parseInt(VISITORS[id].bubble.slice(1), 16)).setDepth(WALL_DEPTH);
      const face = this.room.add.image((x0 + x1) / 2, y1 - 1, headOf(id)).setOrigin(0.5, 1).setDepth(WALL_DEPTH + 0.01);
      face.setScale(Math.min((w - 2) / face.width, (h - 3) / face.height)).setTint(this.tintColor);
      back.setData('day', back.fillColor);
      return [back, face];
    });
    this.things.push(...this.photos);
    this.light(this.photos);
  }

  light(list) {
    const t = this.tintColor, part = (c, s) => Math.round((((c >> s) & 255) * ((t >> s) & 255)) / 255) << s;
    for (const o of list) { const day = o.getData('day'); if (day === undefined) o.setTint(t); else o.setFillStyle(part(day, 16) | part(day, 8) | part(day, 0)); }
  }

  /** The hour's light, as on furniture. */
  tint(color) { if (color !== this.tintColor) { this.tintColor = color; this.light(this.things); } }
}
