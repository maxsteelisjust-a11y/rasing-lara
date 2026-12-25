// Willow Bridge's stepping stones (data/zones.js `creek.stones`): a second way over the water behind a skill gate, which
// teaches itself: a little sign on the bank, a hint the first time Daddy comes, and a tap that hops her across once she can.
// The wooden bridge is plain floor (core/walk.js) and always open. Nothing is paid or given for hopping.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { skills } from '../systems/skills.js';
import { sideOf } from '../core/walk.js';
import { signPill } from './roomExits.js';
import { toast } from '../ui/toast.js';
import { addNote } from '../ui/notes.js';

const HOP_MS = 430;      // one stone
const HINT_MS = 2400;    // after she arrives (the place's name shows first)
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Creek {
  constructor(room) {
    this.room = room;
    this.stones = room.room.creek?.stones;
    if (!this.stones) return;
    this.build();
    const off = bus.on('skill:up', () => this.refresh());
    room.events.once('shutdown', off);
    if (!state.skillHint) room.time.delayedCall(HINT_MS, () => this.hint());
  }

  build() {
    const sc = this.room, { tap, sign, path } = this.stones, go = () => this.tap();
    this.pill = signPill(sc, '');
    this.sign = sc.add.container(sign[0], sign[1], [this.pill.bg, this.pill.t]).setDepth(2600);
    this.sign.setSize(116, 50).setInteractive().setData('tap', go);
    sc.tweens.add({ targets: this.sign, y: sign[1] - 6, duration: 1400, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    sc.add.zone(tap.x, tap.y, tap.w, tap.h).setDepth(50).setInteractive().setData('tap', go);
    // a soft twinkle on each stone, one after the other, from the near bank to the far one
    path.slice(1, -1).forEach(([x, y], i) => {
      const glow = sc.add.image(x, y, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(49).setScale(0.55, 0.22).setAlpha(0);
      sc.tweens.add({ targets: glow, alpha: 0.7, duration: 700, delay: i * 260, hold: 80, yoyo: true, repeat: -1, repeatDelay: 1300 });
    });
    this.refresh();
  }

  open() { return skills.meets(this.stones.gate); }

  refresh() { this.pill.fit(this.open() ? this.stones.text.open : this.stones.text.locked); }

  /** Once per save: what a skill gate is, and that the bridge always works. */
  hint() {
    if (state.skillHint || this.room.leaving) return;
    state.skillHint = true;
    const text = this.open() ? this.stones.text.ready : this.stones.text.hint;
    toast(text, 6000);
    addNote('🌟', text.replace(/^🌟 /, ''));
    bus.emit('save:now');
  }

  /** Daddy tapped the stones: hop over from the bank she is on, or hear what is missing. */
  tap() {
    const sc = this.room, b = sc.brain, { gate, path, text } = this.stones;
    if (sc.touch.asleep() || b.hopping) return;
    const points = path.map(([x, y]) => ({ x, y }));
    const middle = (sc.room.creek.far + sc.room.creek.near) / 2, side = sideOf(sc.room.creek, sc.lara.y);
    if (side === 'far' || (side === 'deck' && sc.lara.y < middle)) points.reverse();
    const [start, ...rest] = points;
    sc.tapMark(start);
    if (!this.open()) {
      toast(`${skills.needText(gate)} · ${text.blocked}`, 2800, { go: { train: gate.skill } });
      b.setPlan([{ walk: start }, { pose: 'tilt', ms: 1400 }, { pose: 'idle', ms: 1500 }]);
      return;
    }
    b.setPlan([{ walk: start }, { call: () => { bus.emit('creek:hop'); b.hopAcross(rest, HOP_MS, () => {
      b.setPlan([{ pose: 'happy', ms: 1400, say: text.says }, { pose: 'idle', ms: 1500 }]);
      sc.fx('magic_twinkle', { x: sc.lara.x, y: sc.lara.y - 20 }, 0.8);
    }); } }]);
    sc.lara.say(pick(text.go), 900);
  }
}
