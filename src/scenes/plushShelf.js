// Plush display (lounge, the collection area): Lara's plushies sit on the pads of the shelf piece (slot `plush_shelf`, furniture.js
// `pads`). Each plush (data/toys.js, `plush: true`, `spot` = its pad) is a quest reward: its pad stays empty
// until Daddy owns it. She plays with them like any toy (toyPlay.js); a plush that is out playing leaves its
// pad empty until it hops back. Tapping the shelf or a plush opens the toy sheet.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { TOYS } from '../data/toys.js';
import { liveIds } from '../core/content.js';

export const plushIds = () => liveIds(TOYS).filter((id) => TOYS[id].plush).sort((a, b) => TOYS[a].spot - TOYS[b].spot);

export class PlushShelf {
  constructor(room) {
    this.room = room;
    this.items = {};   // plush id -> sprite
    const ids = plushIds();
    if (!this.shelf) return;
    ensure(room, ids.map((id) => TOYS[id].img)).then(() => { if (room.sys.isActive()) ids.forEach((id) => this.build(id)); });
  }

  get shelf() { return this.room.props.items.plush_shelf; }
  owned(id) { return state.bag.toys.includes(id); }

  /** Where a plush's pad is in the room (the shelf is placed by its bottom middle). */
  pad(id) {
    const s = this.shelf, p = s?.def.pads?.[TOYS[id].spot];
    return p ? { x: s.slot.x + (p[0] - 0.5) * s.w, y: s.slot.y - (1 - p[1]) * s.h } : null;
  }

  build(id) {
    const { room } = this, t = TOYS[id], at = this.pad(id);
    if (!at) return;
    const sp = room.add.image(at.x, at.y + 4, t.img).setOrigin(0.5, 0.95).setDepth(this.shelf.img.depth + 1 + t.spot * 0.01);
    sp.setScale((t.size * room.props.laraHeightAt(this.shelf.slot.y)) / Math.max(sp.width, sp.height)).setVisible(this.owned(id));
    sp.setInteractive({ pixelPerfect: true, alphaTolerance: 60 });
    sp.setData('tap', () => { room.tweens.add({ targets: sp, y: sp.y - 8, duration: 110, yoyo: true }); bus.emit('prop:toys'); });
    this.items[id] = sp;
  }

  /** Where a plush sits and where Lara stands to pick it up (in front of the shelf). */
  spotOf(id) {
    const sp = this.items[id], s = this.shelf;
    if (!sp || !s || !this.owned(id)) return null;
    return { x: sp.x, y: s.slot.y, w: sp.displayWidth, h: sp.displayHeight, topY: sp.y - sp.displayHeight * 0.5,
      stand: { x: sp.x, y: s.slot.y + 18 } };
  }

  hide(id) { this.items[id]?.setVisible(false); }
  show(id) { if (this.owned(id)) this.items[id]?.setVisible(true); }

  tint(color) { for (const sp of Object.values(this.items)) sp.setTint(color); }
}
