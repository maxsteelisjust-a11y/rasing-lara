// Bedtime with the lamp (DESIGN §4.5): in a room with a lamp, tapping it puts the lights out (the room dims, Daddy says good night
// and Lara goes to bed) and tapping it again puts them back (she wakes). state.lara.lightsOut is the switch; it goes back by itself
// when she wakes or is called away before she gets to bed. Numbers in data/bedtime.js; the lamp's picture is roomLamp.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { LIGHTS_OUT } from '../data/bedtime.js';
import { SPEECH } from '../data/speech.js';
import { help } from '../systems/help.js';
import { toast } from '../ui/toast.js';

const mix = (a, b, t) => [16, 8, 0].reduce((out, s) => out | (Math.round(((a >> s) & 255) + (((b >> s) & 255) - ((a >> s) & 255)) * t) << s), 0);

export class RoomBedtime {
  constructor(room) {
    this.room = room;
    this.hasLamp = !!room.room.slots?.lamp;
    this.dim = this.target;                       // coming back to a dark bedroom: no fade
    const off = bus.on('prop:lamp', () => this.toggle());
    room.events.once('shutdown', off);
  }

  get target() { return this.hasLamp && state.lara.lightsOut ? 1 : 0; }

  toggle() {
    const { brain, lara: L } = this.room;
    if (state.lara.lightsOut) {
      state.lara.lightsOut = false;
      if (brain.sleeping) brain.wake(true);
      else if (brain.busyWith('bed')) brain.setPlan([{ pose: 'happy', ms: 1000 }]);
      toast('Lights on ☀️', 1400);
    } else {
      state.lara.lightsOut = true;
      if (brain.sleeping) L.say(SPEECH.daddyWhisper[0], 1900, true);
      else brain.goToBed(SPEECH.tuckIn, SPEECH.daddyTuck);
      toast(`Lights out 🌙${help.first('cuddle') ? ' Hold your finger on her to cuddle' : ''}`, 2600);
    }
    bus.emit('save:now');
  }

  update(dt) {
    const { brain } = this.room;
    if (state.lara.lightsOut && !brain.sleeping && !brain.busyWith('bed')) state.lara.lightsOut = false;
    const to = this.target, step = dt / LIGHTS_OUT.fadeMs;
    this.dim = this.dim < to ? Math.min(to, this.dim + step) : Math.max(to, this.dim - step);
  }

  /** The clock's light, blended towards lights-out. */
  light({ night, tint }) {
    const d = this.dim;
    if (!d) return { night, tint, hush: 0 };
    return { night: night + (1 - night) * d, tint: mix(tint, LIGHTS_OUT.tint, d), hush: LIGHTS_OUT.hush * d };
  }
}
