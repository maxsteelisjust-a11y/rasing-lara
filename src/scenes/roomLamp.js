// Room lamp (slot `lamp`): lights by itself at dusk and goes off in the morning, and is dark while the lights are out for bedtime
// (tapping it = scenes/roomBedtime.js). A lit lamp shows its lit picture plus a soft warm glow; a dark one keeps a faint glow at
// bedtime so Daddy can find it.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { LIGHTS_OUT } from '../data/bedtime.js';

const DUSK = 0.5;        // night amount (clock.sky) at which lamps light by themselves
const GLOW_ALPHA = 0.32;
const LIT = 0xfff3e6;     // a lit lamp shines in its own warm light, the night does not darken it

export class RoomLamp {
  constructor(room) {
    this.room = room;
    this.state = null;   // 'lit' | 'bedtime' | 'off'
    this.glow = room.add.image(0, 0, 'glow-big').setBlendMode(Phaser.BlendModes.ADD).setVisible(false);
    const off = bus.on('prop:swapped', (slot) => { if (slot === 'lamp') this.apply(); });
    room.events.once('shutdown', off);
  }

  get item() { return this.room.props.items.lamp; }

  /** Every frame with the clock's own night amount. */
  update(night) {
    const next = state.lara.lightsOut ? 'bedtime' : night > DUSK ? 'lit' : 'off';
    if (next === this.state) return;
    this.state = next;
    this.apply();
  }

  apply() {
    const it = this.item;
    if (!it) { this.glow.setVisible(false); return; }
    const lit = this.state === 'lit';
    this.room.props.setState('lamp', lit ? 'on' : null);
    this.room.props.setLit('lamp', lit ? LIT : null);
    const [gx, gy] = it.def.glow || [0.5, 0.3];
    this.glow.setPosition(it.slot.x + (gx - 0.5) * it.w, it.slot.y - (1 - gy) * it.h)
      .setScale((it.w * 2.2) / 128).setDepth(it.img.depth + 0.5)
      .setAlpha(lit ? GLOW_ALPHA : LIGHTS_OUT.lampGlow).setVisible(this.state !== 'off');
  }
}
