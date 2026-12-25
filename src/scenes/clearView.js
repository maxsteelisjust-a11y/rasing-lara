// Lara is always to be seen (numbers: VIEW in data/roomFit.js, geometry: core/cover.js). Friends in the park and in town keep out of her way by themselves (scenes/strolls.js); whoever still gets
// in front of her, in passing, in a scene, on a visit or at their own place, is see-through for as long as they hide her. Looks only: nobody moves here and a tap still finds them.
import { info } from '../core/assets.js';
import { seenBox, herBox, hides } from '../core/cover.js';
import { VIEW } from '../data/roomFit.js';

export class ClearView {
  constructor(room) {
    this.room = room;
    this.glass = new Map();   // picture → how see-through it is now (0 = solid, 1 = as glassy as it gets)
    const back = () => this.restore();
    room.events.on('preupdate', back);
    room.events.once('shutdown', () => { room.events.off('preupdate', back); this.glass.clear(); });
  }

  /** Everybody who can stand in front of her: friends, the people of a scene, folk in town, a customer, Odin. */
  people() {
    const { visitors, residents, meetings, strollers, shop, odin } = this.room;
    return [...[visitors, residents].flatMap((f) => Object.values(f.list)).map((it) => it.img), ...Object.values(meetings.actors).filter((a) => a.getData('kind')), ...strollers.list.map((s) => s.img), shop.who?.img, odin?.fig?.glass].filter((o) => o?.active);
  }

  her() { const L = this.room.lara; return herBox(L, L.dh * L.scaleY); }

  /** How much of her this picture hides just now (0..1). */
  hiding(img) {
    if (!img.visible || img.alpha < 0.05 || img.depth <= this.room.lara.depth) return 0;
    return hides(seenBox(info(img.texture.key), img.x, img.y, img.displayWidth, img.displayHeight, img.flipX), this.her());
  }

  /** Every frame, after everything has moved: the pictures get their see-through look for this one drawing. Other code fades them too (they come, they go), so its own number is put back right after. */
  update(dt) {
    const step = dt / VIEW.ms;
    for (const img of this.people()) {
      const was = this.glass.get(img)?.k || 0, k = Math.min(1, Math.max(0, was + (this.hiding(img) > VIEW.see[was ? 0 : 1] ? step : -step)));
      if (!k) { this.glass.delete(img); continue; }
      const solid = img.alpha;
      img.setAlpha(solid * (1 - k * (1 - VIEW.glass)));
      this.glass.set(img, { k, solid, shown: img.alpha });
    }
  }

  restore() {
    for (const [img, g] of this.glass) {
      if (!img.active) this.glass.delete(img);
      else if (img.alpha === g.shown) img.setAlpha(g.solid);
    }
  }
}
