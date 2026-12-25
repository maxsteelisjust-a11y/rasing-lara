// The noodle lantern over the lane in town (`lantern` of the town in data/zones.js): it hangs from the cherry tree all day, dark while the Noodle Bar is shut and
// glowing in its hours once Lara may work there. Tap it to go in. The Help wanted paper hangs under it until she has done her first shift there
// (words and job sheet: ui/noodleSheet.js, when it is open: systems/places.js).
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { noodleBar } from '../systems/noodleBar.js';
import { places } from '../systems/places.js';
import { keyOf } from '../systems/wayTo.js';
import { jobHours } from '../systems/jobHours.js';
import { openNoodleHelp } from '../ui/noodleSheet.js';
import { toast } from '../ui/toast.js';
import { hangPaper, PAPER } from './helpPaper.js';
import { hoursPill } from './hoursPill.js';

const LANTERN = 'scenery/noodle_lantern_sign', TO = 'noodle_bar';
const DEPTH = 63;            // over the wall and the shop fronts, behind everybody
const CHECK_MS = 2000;
const DARK = 0xc2b4d2;       // the lantern while its light is out

export const lanternImages = (def) => (def.lantern ? [LANTERN, PAPER] : []);

export class NoodleLantern {
  constructor(room) {
    this.room = room;
    this.at = room.room.lantern;
    this.papers = [];
    if (!this.at) return;
    const { x, y, w, h } = this.at, top = y - h / 2;
    this.glow = room.add.image(x, y + h * 0.14, 'glow-big').setTint(0xffd9a0).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH - 1).setScale(w / 44).setAlpha(0.45);   // behind it: the picture stays readable
    room.tweens.add({ targets: this.glow, alpha: 0.8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.img = room.add.image(x, top, LANTERN).setOrigin(0.5, 0).setDepth(DEPTH);
    this.img.setScale(h / this.img.height);
    room.tweens.add({ targets: this.img, angle: { from: -1.6, to: 1.6 }, duration: 2300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    room.add.zone(x, y, w, h).setDepth(DEPTH).setInteractive().setData('tap', () => this.enter());
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const off = bus.on('bakery:star', () => this.sync());
    room.events.once('shutdown', off);
    this.sync();
  }

  /** Light on or off, paper up or down. */
  sync() {
    const lit = places.open(TO), hiring = noodleBar.hiring() && !noodleBar.hired();
    this.glow.setVisible(lit);
    this.img.setTint(lit ? 0xffffff : DARK);
    const words = noodleBar.hiring() ? jobHours.door(TO).text : '';
    if (words !== this.words) { this.words = words; this.tag?.destroy(); this.tag = words ? hoursPill(this.room, this.at.hours, words) : null; }
    if (hiring === this.papers.length > 0) return;
    this.papers.forEach((o) => o.destroy());
    this.papers = hiring ? hangPaper(this.room, { ...this.at.paper, sniff: this.at.spot }, DEPTH, openNoodleHelp) : [];
  }

  /** Daddy tapped it: she trots there and through, or hears when it opens. */
  enter() {
    const b = this.room.brain;
    this.sync();
    if (!places.open(TO)) { toast(places.lockText(TO), 3000, { go: keyOf(TO) }); return; }
    if (b.sleeping) { scenes.go(TO); return; }
    const [x, y] = this.at.spot;
    b.goDo('lantern', [{ walk: { x, y } }, { pose: 'happy', ms: 350, call: () => { if (!this.room.leaving) scenes.go(TO); } }, { pose: 'look', ms: 2500 }]);
  }
}
