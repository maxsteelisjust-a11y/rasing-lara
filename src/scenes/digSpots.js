// Dig spots in a zone (data/zones.js `digs` = places a crack can appear; systems/dig.js decides which one shows and
// when): a sparkle crack on the lawn that twinkles now and then. Tap it: Lara trots over and sniffs; with Dig 1
// (data/loot.js DIG_SPOTS.gate) the dig minigame starts and what comes up is shown by ui/cardReveal.js.
import { bus } from '../core/bus.js';
import { dig } from '../systems/dig.js';
import { skills } from '../systems/skills.js';
import { startMinigame } from '../minigames/engine.js';
import { DIG_SPOTS } from '../data/loot.js';
import { toast } from '../ui/toast.js';

export const DIG_IMAGES = ['items/dig_crack', 'items/soil_mound', 'fx/dig_sparkle'];
const SIZE = 0.62;          // crack width next to Lara's height at that spot
const TWINKLE_MS = 2600;    // a sparkle this often
const REACH = 30;           // she stands this far beside the crack to dig

export class DigSpots {
  constructor(room) {
    this.room = room;
    this.spots = room.room.digs || [];
    this.crack = null;
    this.busy = false;
    if (!this.spots.length) return;
    this.timer = room.time.addEvent({ delay: TWINKLE_MS, loop: true, callback: () => this.twinkle() });
    this.sync();
  }

  /** Show the crack that is due (or none). */
  sync() {
    const i = dig.spot(this.room.place, this.spots);
    if (i === this.index && this.crack) return;
    this.crack?.destroy();
    this.crack = null;
    this.index = i;
    if (i < 0 || !this.room.textures.exists('items/dig_crack')) return;
    const [x, y] = this.spots[i], sc = this.room;
    this.crack = sc.add.image(x, y, 'items/dig_crack').setOrigin(0.5, 0.75).setDepth(5);
    this.crack.setScale((SIZE * sc.props.laraHeightAt(y)) / this.crack.width);
    this.crack.setInteractive({ pixelPerfect: true, alphaTolerance: 40 }).setData('tap', () => this.tap());
    sc.tweens.add({ targets: this.crack, alpha: { from: 0, to: 1 }, duration: 600 });
  }

  twinkle() {
    this.sync();
    if (this.crack && !this.busy) this.room.fx('dig_sparkle', { x: this.crack.x, y: this.crack.y - this.crack.displayHeight * 0.4 }, 0.9);
  }

  tap() {
    const sc = this.room, b = sc.brain;
    if (this.busy || !this.crack) return;
    if (b.sleeping) { toast('Shh… Lara is sleeping 💤', 2000); return; }
    const at = sc.clampToFloor({ x: this.crack.x + (sc.lara.x < this.crack.x ? -REACH : REACH), y: this.crack.y + 6 });
    const ok = skills.meets(DIG_SPOTS.gate);
    b.setPlan([{ walk: at }, { pose: 'sniff', ms: 900, call: () => sc.lara.face(this.crack.x - sc.lara.x) },
      { pose: ok ? 'happy' : 'tilt', ms: 500, call: () => (ok ? this.start() : toast(`${skills.needText(DIG_SPOTS.gate)} · train Dig on the mat`, 2600)) },
      { pose: 'idle', ms: 2500 }]);
  }

  start() {
    if (this.busy || !this.crack) return;
    this.busy = true;
    let done = false;
    const finish = (stars) => {
      if (done) return;
      done = true;
      const finds = dig.dig(this.room.place, this.spots, stars);
      this.dug();
      bus.emit('dig:found', finds);
    };
    const started = startMinigame('dig_spot', { level: Math.max(1, skills.level('dig')), rewards: () => ['✨ Let’s see what Lara found…'], onDone: ({ stars }) => finish(stars) });
    if (!started) { this.busy = false; return; }
    const off = bus.on('minigame:closed', (outcome) => { off(); if (!outcome) finish(1); });
  }

  /** The crack turns into a little soil heap that fades away. */
  dug() {
    const c = this.crack, sc = this.room;
    this.busy = false;
    this.crack = null;
    this.index = -1;
    if (!c?.active) return;
    c.disableInteractive().setTexture(sc.textures.exists('items/soil_mound') ? 'items/soil_mound' : c.texture.key);
    c.setScale((SIZE * sc.props.laraHeightAt(c.y)) / c.width);
    sc.tweens.add({ targets: c, alpha: 0, delay: 2500, duration: 900, onComplete: () => c.destroy() });
  }

  destroy() { this.timer?.remove(); }
}

