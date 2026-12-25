// Dig spots in a zone (data/zones.js `digs` = places a crack can appear; systems/dig.js decides which one shows and
// when): a crack in the lawn, its edges faded into the grass and lit like the ground, that twinkles now and then. Tap it:
// Lara trots over and sniffs; with Dig 1 (data/loot.js DIG_SPOTS.gate) she digs while Daddy taps (scenes/digAction.js),
// then what came up is shown by ui/cardReveal.js.
import { bus } from '../core/bus.js';
import { dig } from '../systems/dig.js';
import { skills } from '../systems/skills.js';
import { DIG_SPOTS } from '../data/loot.js';
import { toast } from '../ui/toast.js';
import { digHere } from './digAction.js';

export const DIG_IMAGES = ['items/dig_crack', 'items/soil_mound', 'fx/dig_sparkle'];
const SIZE = 0.62;          // crack width next to Lara's height at that spot
const FLAT = 0.72;          // squashed a little so it lies on the ground
const ALPHA = 0.88;
const TWINKLE_MS = 2600;    // a sparkle this often
const REACH = 34;           // she stands this far beside the crack to dig
const SOFT = 'dig_crack#soft';

/** The crack picture with its edges faded out (an oval fade), made once. */
function softCrack(sc) {
  if (sc.textures.exists(SOFT)) return SOFT;
  const src = sc.textures.get('items/dig_crack').getSourceImage(), w = src.width, h = src.height;
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  const g = cv.getContext('2d');
  g.drawImage(src, 0, 0);
  g.globalCompositeOperation = 'destination-in';
  g.setTransform(1, 0, 0, h / w, 0, 0);
  const cy = (h * 0.64) / (h / w), fade = g.createRadialGradient(w / 2, cy, 0, w / 2, cy, w * 0.5);
  fade.addColorStop(0, 'rgba(0,0,0,1)'); fade.addColorStop(0.5, 'rgba(0,0,0,0.9)'); fade.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = fade;
  g.fillRect(0, 0, w, h / (h / w));
  sc.textures.addCanvas(SOFT, cv);
  return SOFT;
}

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
    if (this.busy) return;
    const i = dig.spot(this.room.place, this.spots);
    if (i === this.index && this.crack) return;
    this.crack?.destroy();
    this.crack = null;
    this.index = i;
    if (i < 0 || !this.room.textures.exists('items/dig_crack')) return;
    const [x, y] = this.spots[i], sc = this.room;
    this.crack = sc.add.image(x, y, softCrack(sc)).setOrigin(0.5, 0.7).setDepth(5);
    const k = (SIZE * sc.props.laraHeightAt(y)) / this.crack.width;
    this.crack.setScale(k, k * FLAT).setTint(sc.props.tintColor ?? 0xffffff);
    this.crack.setInteractive({ pixelPerfect: true, alphaTolerance: 30 }).setData('tap', () => this.tap());
    sc.tweens.add({ targets: this.crack, alpha: { from: 0, to: ALPHA }, duration: 600 });
  }

  twinkle() {
    this.sync();
    if (!this.crack) return;
    this.crack.setTint(this.room.props.tintColor ?? 0xffffff);   // follows the day / night light
    if (!this.busy) this.room.fx('dig_sparkle', { x: this.crack.x, y: this.crack.y - this.crack.displayHeight * 0.5 }, 0.8);
  }

  tap() {
    const sc = this.room, b = sc.brain;
    if (this.busy || !this.crack) return;
    if (sc.touch.asleep()) return;
    const side = sc.lara.x < this.crack.x ? -1 : 1;
    const at = sc.clampToFloor({ x: this.crack.x + side * REACH, y: this.crack.y + 4 });
    const ok = skills.meets(DIG_SPOTS.gate);
    b.goDo(this.crack, [{ walk: at }, { pose: 'sniff', ms: 900, call: () => { sc.lara.face(this.crack.x - sc.lara.x); } },
      { pose: ok ? 'happy' : 'tilt', ms: 400, call: () => (ok ? this.start() : toast(`${skills.needText(DIG_SPOTS.gate)} · train Dig in the training ring`, 2600, { go: { train: DIG_SPOTS.gate.skill } })) }]);
  }

  async start() {
    if (this.busy || !this.crack) return;
    this.busy = true;
    const { room, crack } = this, here = room.still(), ready = await room.meetings.beforeDig(crack);   // somebody may have a word first (data/questTwists.js)
    if (!here()) return;
    if (!ready) { this.busy = false; return; }
    digHere(room, crack, (stars, mound) => {
      const finds = dig.dig(room.place, this.spots, stars);
      room.meetings.dugAt = [crack.x, crack.y];
      this.dug(mound);
      bus.emit('finds:show', finds);
    }, () => { this.busy = false; });
  }

  /** The crack is gone; the soil heap she dug stays a moment, then fades away. */
  dug(mound) {
    const c = this.crack, sc = this.room;
    this.busy = false;
    this.crack = null;
    this.index = -1;
    sc.tweens.add({ targets: c, alpha: 0, duration: 500, onComplete: () => c.destroy() });
    if (mound?.active) sc.tweens.add({ targets: mound, alpha: 0, delay: 3000, duration: 1200, onComplete: () => mound.destroy() });
  }

  destroy() { this.timer?.remove(); }
}
