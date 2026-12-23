// The pieces that are part of a room's picture (data/rooms.js `painted`): a tap area over each (a cosy spot of Lara's, scenes/cosySpots.js, or a `tap` action like any furniture), the TV's
// screen (a colour with a picture on it, or one of its `states`: Vox), her cups on the shelf and her closest friends in the frames. Nothing here can be moved in Decorate.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { cosy } from '../systems/cosy.js';
import { HOME_SPOTS } from '../data/homeSpots.js';
import { VISITORS } from '../data/visitors.js';

const TAP_DEPTH = 1, WALL_DEPTH = 2.9;   // under carpets, furniture and Lara, so whatever stands in front is tapped first
const headOf = (id) => `${VISITORS[id].head}_happy`;

/** Pictures the painted pieces of a room need now. */
export function paintedImages(def) {
  const p = def.painted || {};
  return [...Object.values(p).flatMap((d) => Object.values(d.states || {})), ...(p.trophies ? cosy.trophies().map((t) => t.img) : []), ...(p.photos ? cosy.closest().map(headOf) : [])];
}

export class RoomPainted {
  constructor(room) {
    this.room = room;
    this.defs = room.room.painted || {};
    this.things = [];      // cups and photos: day pictures, so they take the room's light
    this.photos = [];
    this.tintColor = 0xffffff;
    for (const [id, d] of Object.entries(this.defs)) {
      const [x0, y0, x1, y1] = d.box;
      room.add.zone((x0 + x1) / 2, (y0 + y1) / 2, x1 - x0, y1 - y0).setDepth(TAP_DEPTH).setInteractive().setData('tap', () => this.tap(id));
    }
    if (this.defs.tv) this.buildScreen(this.defs.tv);
    if (this.defs.trophies) this.fillShelf(this.defs.trophies);
    if (this.defs.photos) {
      this.hang();
      room.events.once('shutdown', bus.on('friend:heart', () => ensure(room, paintedImages(room.room)).then(() => room.sys.isActive() && this.hang())));
    }
  }

  has(id) { return !!this.defs[id]; }

  tap(id) {
    const { room } = this, d = this.defs[id], [x0, y0, x1, y1] = d.box;
    room.fx('magic_twinkle', { x: (x0 + x1) / 2, y: (y0 + y1) / 2 }, 0.8);
    navigator.vibrate?.(10);
    if (d.tap) bus.emit(`prop:${d.tap}`, { slot: id }); else if (HOME_SPOTS[id]) room.cosy.daddy(id);
  }

  // ---- the TV ------------------------------------------------------------------------------
  buildScreen({ screen: [x, y, w], states }) {
    const sc = this.room, key = Object.values(states)[0];   // every state picture has the shape of the glass
    this.glass = sc.add.image(x, y, key).setDepth(WALL_DEPTH).setVisible(false);
    this.glass.setScale(w / this.glass.width);
    this.onAir = sc.add.text(x, y + 2, '', { fontFamily: 'system-ui, sans-serif', fontSize: '34px', padding: { x: 2, y: 6 } }).setOrigin(0.5).setDepth(WALL_DEPTH + 0.02).setVisible(false);
    this.shine = sc.add.image(x, y + 20, 'glow-big').setBlendMode(Phaser.BlendModes.ADD).setDepth(WALL_DEPTH + 0.01).setScale(1.9, 1.5).setVisible(false);
  }

  /** One of the TV's own screen pictures (`states`), or null = off. */
  setState(id, name) {
    if (id !== 'tv') return;
    const key = this.defs.tv.states[name];
    this.onAir.setVisible(false);
    this.glass.setVisible(!!key).clearTint();
    if (key) this.glass.setTexture(key);
    this.shine.setVisible(!!key).setTint(0x7fb6ff).setAlpha(0.3);
  }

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
  /** Dog-show trophies on the upper board, circus ones on the lower. */
  fillShelf({ boards }) {
    const won = cosy.trophies();
    boards.forEach(([x0, x1, y, h], i) => won.filter((t) => t.circus === (i === 1)).forEach((t, n, row) => {
      const img = this.room.add.image(x0 + ((n + 0.5) * (x1 - x0)) / Math.max(row.length, 3), y, t.img).setOrigin(0.5, 0.98).setDepth(WALL_DEPTH);
      this.things.push(img.setScale(h / img.height).setTint(this.tintColor));
    }));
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
