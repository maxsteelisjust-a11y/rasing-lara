// Plush corner: a row of soft pads along the back of the room (rooms.js `plushSpots`) where Lara's plushies
// sit. Each plush (data/toys.js, `plush: true`, `spot`) is a quest reward: its pad stays empty and faint until
// Daddy owns it. She plays with them like any toy (toyPlay.js); a plush that is out playing leaves its pad
// empty until it hops back. Tapping the corner opens the toy sheet.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { TOYS } from '../data/toys.js';
import { LOOK } from '../data/lara.js';
import { FLOOR_DEPTH } from './roomProps.js';

const PAD = 'furniture/cushion';
const PAD_W = 62;   // pad width in room pixels

export const plushIds = () => Object.keys(TOYS).filter((id) => TOYS[id].plush).sort((a, b) => TOYS[a].spot - TOYS[b].spot);

export class PlushShelf {
  constructor(room) {
    this.room = room;
    this.items = {};   // plush id -> { pad, plush, x, y }
    const spots = room.room.plushSpots || [];
    const ids = plushIds().filter((id) => TOYS[id].spot < spots.length);
    if (!ids.length) return;
    ensure(room, [PAD, ...ids.map((id) => TOYS[id].img)]).then(() => { if (room.sys.isActive()) ids.forEach((id) => this.build(id, spots[TOYS[id].spot])); });
  }

  owned(id) { return state.bag.toys.includes(id); }

  build(id, { x, y }) {
    const { room } = this, t = TOYS[id], own = this.owned(id);
    const pad = room.add.image(x, y + 3, PAD).setOrigin(0.5, 0.78).setDepth(FLOOR_DEPTH + y - 2);
    pad.setScale(PAD_W / pad.width).setAlpha(own ? 1 : 0.4);
    const sh = room.add.image(x, y, 'contact-shadow').setTint(LOOK.shadow.color).setAlpha(own ? 0.3 : 0).setDepth(FLOOR_DEPTH + y - 1);
    const plush = room.add.image(x, y - 6, t.img).setOrigin(0.5, 0.95).setDepth(FLOOR_DEPTH + y).setVisible(own);
    plush.setScale((t.size * room.props.laraHeightAt(y)) / Math.max(plush.width, plush.height));
    sh.setDisplaySize(plush.displayWidth * 0.9, plush.displayWidth * 0.2);
    plush.setInteractive({ pixelPerfect: true, alphaTolerance: 60 });
    plush.setData('tap', () => { room.tweens.add({ targets: plush, y: plush.y - 8, duration: 110, yoyo: true }); bus.emit('prop:toys'); });
    this.items[id] = { pad, sh, plush, x, y };
  }

  /** Where a plush sits (for Lara to walk up to it and pick it up). */
  spotOf(id) {
    const it = this.items[id];
    return it && this.owned(id) ? { x: it.x, y: it.y, w: it.plush.displayWidth, h: it.plush.displayHeight, topY: it.y - it.plush.displayHeight * 0.5 } : null;
  }

  hide(id) { const it = this.items[id]; if (it) { it.plush.setVisible(false); it.sh.setAlpha(0); } }
  show(id) { const it = this.items[id]; if (it && this.owned(id)) { it.plush.setVisible(true); it.sh.setAlpha(0.3); } }

  tint(color) { for (const it of Object.values(this.items)) { it.pad.setTint(color); it.plush.setTint(color); } }
}
