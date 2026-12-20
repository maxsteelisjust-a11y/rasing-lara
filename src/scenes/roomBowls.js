// Bowls in the room: each bowl shows full or empty (systems/bowls.js) and sparkles when it refills. Lara walks
// over to eat or drink when Daddy taps a full bowl (ui/bowls.js) or when she is hungry or thirsty by herself
// (behaviours act 'food_bowl' / 'water_bowl'). Her eat pose has a bowl drawn in, so she lines it up with the
// real bowl (POSES.eat.bowl), which hides while she eats; at the water bowl her mouth goes over it (POSES.lap.mouth).
import { bus } from '../core/bus.js';
import { bowls } from '../systems/bowls.js';
import { decor } from '../systems/decor.js';
import { POSES } from '../data/lara.js';
import { SLOT_TYPES } from '../data/furniture.js';

const EAT_MS = 3200;

export class RoomBowls {
  constructor(room) {
    this.room = room;
    this.wait = 0;
    this.hidden = null;     // the bowl hidden while she eats from "her" bowl
    this.sync();
    const offs = [
      bus.on('bowl:changed', (type) => this.sync(type, true)),
      bus.on('bowl:go', (slot) => this.go(slot)),
      bus.on('prop:swapped', () => this.sync()),
    ];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  /** Slots in this room that hold a bowl. */
  slots() { return Object.keys(this.room.room.slots || {}).filter((s) => SLOT_TYPES[this.typeOf(s)]?.fills); }
  typeOf(slot) { return decor.type(this.room.place, slot); }

  /** Show each bowl full or empty; a bowl that just refilled bounces and sparkles. */
  sync(only = null, refilled = false) {
    const { props } = this.room;
    for (const s of this.slots()) {
      const type = this.typeOf(s);
      if (only && type !== only) continue;
      const full = bowls.full(type);
      props.setState(s, full ? null : 'empty');
      const it = props.items[s];
      if (refilled && full && it) { props.bounce(it, 1.15); this.room.fx('magic_twinkle', props.topOf(it), 0.8); }
    }
  }

  update(dt) {
    if (this.hidden && !this.room.brain.busyWith('bowl')) this.unhide();
    this.wait -= dt;
    if (this.wait > 0) return;
    this.wait = 1000;
    bowls.tick();
  }

  /** Her own idea: a full bowl of this kind that would still do her good. */
  canGo(type) { return !this.room.brain.busyWith('bowl') && bowls.full(type) && bowls.helps(type) && !!this.slotOf(type); }
  goTo(type) { const s = this.slotOf(type); if (s) this.go(s); }
  slotOf(type) { return this.slots().find((s) => this.typeOf(s) === type) || null; }

  /** Lara walks to a bowl and eats or drinks from it. */
  go(slot) {
    const { room } = this, { brain, lara: L } = room, it = room.props.items[slot];
    if (!it || room.leaving) return;
    const type = this.typeOf(slot), drink = bowls.need(type) === 'thirst', pose = drink ? 'lap' : 'eat';
    const p = POSES[pose], y = it.slot.y + (drink ? -4 : 2);
    const tex = room.textures.get(p.img).getSourceImage();
    const w = p.h * L.sizeMul * (tex.width / tex.height) * room.scaleAt(y);
    const face = drink && it.slot.x - w * 0.5 < room.room.floor.left ? -1 : 1;
    const x = drink ? it.slot.x - face * (p.mouth[0] - 0.5) * w : it.slot.x - (p.bowl[0] - 0.5) * w;
    if (brain.sleeping) brain.wake(true);
    brain.setPlan([
      { walk: { x, y } },
      { pose, ms: EAT_MS, call: () => {
        L.setPosition(x, y);
        L.face(face);
        if (!drink) { it.img.setAlpha(0); this.hidden = it; }
        bowls.use(type);
        const at = { x: it.slot.x, y: it.slot.y - it.h * 0.6 };
        for (let t = 0; t < EAT_MS - 600; t += 1000) room.time.delayedCall(t, () => room.fx(drink ? 'water_splash' : 'food_crumbs', at, 0.7));
      } },
      { pose: 'happy', ms: 1400, call: () => { this.unhide(); L.hop(24); bus.emit('bowl:done', type); } },
    ], 'bowl');
  }

  unhide() {
    if (!this.hidden) return;
    this.hidden.img.setAlpha(1);
    this.hidden = null;
  }
}
