// Room lamp (slot `lamp`): lights by itself at dusk and goes off in the morning; tapping it switches it, and
// Daddy's choice holds until the next dusk or dawn. A lit lamp shows its lit picture plus a soft warm glow.
import { bus } from '../core/bus.js';
import { toast } from '../ui/toast.js';

const DUSK = 0.5;        // night amount (clock.sky) at which lamps light by themselves
const GLOW_ALPHA = 0.32;
const LIT = 0xfff3e6;     // a lit lamp shines in its own warm light, the night does not darken it

export class RoomLamp {
  constructor(room) {
    this.room = room;
    this.forced = null;  // Daddy's switch: true / false, null = follow the clock
    this.dark = null;
    this.glow = room.add.image(0, 0, 'glow-big').setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    const offs = [
      bus.on('prop:lamp', () => this.toggle()),
      bus.on('prop:swapped', (slot) => { if (slot === 'lamp') this.apply(); }),
    ];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  get item() { return this.room.props.items.lamp; }
  get lit() { return this.forced ?? !!this.dark; }

  toggle() {
    this.forced = !this.lit;
    this.apply();
    toast(this.lit ? 'Lamp on 💡' : 'Lamp off 🌙', 1200);
  }

  /** Every frame with the clock's night amount. */
  update(night) {
    const dark = night > DUSK;
    if (dark === this.dark) return;
    this.dark = dark;
    this.forced = null;
    this.apply();
  }

  apply() {
    const it = this.item;
    if (!it) { this.glow.setVisible(false); return; }
    this.room.props.setState('lamp', this.lit ? 'on' : null);
    this.room.props.setLit('lamp', this.lit ? LIT : null);
    const [gx, gy] = it.def.glow || [0.5, 0.3];
    this.glow.setPosition(it.slot.x + (gx - 0.5) * it.w, it.slot.y - (1 - gy) * it.h)
      .setScale((it.w * 2.2) / 128).setDepth(it.img.depth + 0.5).setAlpha(GLOW_ALPHA).setVisible(this.lit);
  }
}
