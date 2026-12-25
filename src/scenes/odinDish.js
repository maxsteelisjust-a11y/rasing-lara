// Odin's own bowl in the kitchen (data/odin.js SPOTS.kitchen.dish): empty or full, a tap fills it once a game day (systems/odin.js). It stands well away from Lara's; when he carries it about it is gone from its place.
import { FLOOR_DEPTH } from './roomProps.js';
import { ODIN, SPOTS } from '../data/odin.js';
import { odin } from '../systems/odin.js';
import { scaleFor } from '../systems/odinSpots.js';

export class OdinDish {
  constructor(room, tap) {
    const [x, y] = this.at = SPOTS.kitchen.dish;
    this.room = room;
    this.o = room.add.image(x, y, 'odin/dish_empty').setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y).setInteractive({ useHandCursor: true }).setData('tap', tap).setVisible(odin.on);
    this.o.setScale(scaleFor(room.props.laraHeightAt(y)) * ODIN.dish);
    const pad = Math.max(0, (76 / this.o.scale - this.o.height) / 2);
    this.o.input.hitArea.setTo(-4, -pad, this.o.width + 8, this.o.height + pad * 2);
    this.o.input.customHitArea = true;      // the full picture must not take the finger's room away
    this.full = false;
  }
  show(on) { this.o.setVisible(on); this.o.input.enabled = on; }
  fill(full) { this.full = full; this.o.setTexture(`odin/dish_${full ? 'full' : 'empty'}`); if (full) this.room.tweens.add({ targets: this.o, scaleY: this.o.scaleY * 1.12, duration: 110, yoyo: true }); }
  sync() { this.o.setTint(this.room.props.tintColor ?? 0xffffff); }
}
