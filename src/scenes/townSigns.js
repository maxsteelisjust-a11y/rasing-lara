// What the bakery shows to the town street (positions: `signs` of the town in data/zones.js): the Help wanted paper in its window until Lara takes the job, then the
// open / closed plaque on the door, her stars on the signboard (her name at five) and the dog-show cups she won in the window. Leave the paper hanging for a
// day and she goes and sniffs at it, once. The paper's words and the job sheet are ui/bakerySheet.js.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { bakery } from '../systems/bakery.js';
import { cups } from '../systems/cups.js';
import { CUPS, TROPHY } from '../data/cups.js';
import { TEXT } from '../data/bakery.js';
import { FONT } from '../minigames/feedback.js';
import { openHelpWanted } from '../ui/bakerySheet.js';
import { toast } from '../ui/toast.js';

const PAPER = 'items/help_wanted', OPEN = 'items/plaque_open', CLOSED = 'items/plaque_closed', FULL = 'items/star_full', EMPTY = 'items/star_empty';
const DEPTH = 60;            // on the wall, over the door's glow, behind everybody
const SHOW_CUPS = 3;         // as many as fit in the window
const CHECK_MS = 4000;
const SNIFF_MS = 5000;       // a breath after she comes in

const trophies = () => Object.keys(TROPHY).filter((skill) => Object.keys(CUPS).some((cup) => cups.won(skill, cup))).map((skill) => TROPHY[skill]);

export const signImages = (place) => (place === 'town' ? [PAPER, OPEN, CLOSED, FULL, EMPTY, ...trophies()] : []);

export class TownSigns {
  constructor(room) {
    this.room = room;
    this.at = room.room.signs;
    this.objs = [];
    if (!this.at) return;
    this.timer = room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    room.time.delayedCall(SNIFF_MS, () => this.sniff());
    const off = bus.on('meeting:done', () => this.sync());
    room.events.once('shutdown', off);
    this.sync();
  }

  /** Redraw when something changed (the hour, a shift, the scene with the goose). */
  sync() {
    const look = !bakery.hiring() ? 'none' : !bakery.hired() ? 'paper' : `${bakery.doorOpen()}:${bakery.stars()}`;
    if (look !== this.look) {
      this.look = look;
      this.objs.forEach((o) => o.destroy());
      this.objs = [];
      if (look === 'paper') this.paper(); else if (look !== 'none') this.shopFront();
    }
    const tint = this.room.props.tintColor ?? 0xffffff;
    this.objs.forEach((o) => o.setTint?.(tint));
  }

  add(key, x, y, w) {
    const img = this.room.add.image(x, y, key).setDepth(DEPTH);
    this.objs.push(img.setScale(w / img.width));
    return img;
  }

  paper() {
    const sc = this.room, p = this.at.paper, img = this.add(PAPER, p.x, p.y, p.w);
    state.bakery.sign.day ||= state.clock.day;
    img.setOrigin(0.5, 0.04).setY(p.y - img.displayHeight / 2).setInteractive().setData('tap', () => this.read());
    sc.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const glow = sc.add.image(p.x, p.y, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH - 1).setScale(p.w / 60).setAlpha(0.35);
    sc.tweens.add({ targets: glow, alpha: 0.75, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.objs.push(glow);
  }

  shopFront() {
    const { plaque, board, cups: c } = this.at, stars = bakery.stars(), top = stars >= 5;
    this.add(bakery.doorOpen() ? OPEN : CLOSED, plaque.x, plaque.y, plaque.w);
    if (top) this.objs.push(this.room.add.text(board.x, board.y - 13, 'Lara’s Bakery', { fontFamily: FONT, fontSize: '25px', fontStyle: 'bold', color: '#b0446f' }).setOrigin(0.5).setDepth(DEPTH));
    for (let i = 0; i < 5; i++) this.add(i < stars ? FULL : EMPTY, board.x + (i - 2) * (top ? 24 : board.gap), board.y + (top ? 17 : 0), top ? 20 : board.star);
    trophies().slice(0, SHOW_CUPS).forEach((key, i) => { if (this.room.textures.exists(key)) this.add(key, c.x + i * c.gap, c.y, c.w); });
  }

  /** Daddy tapped the paper: she trots over, he reads it out. */
  read() {
    const { sniff } = this.at.paper, b = this.room.brain;
    if (b.sleeping) { openHelpWanted(); return; }
    b.setPlan([{ walk: { x: sniff[0], y: sniff[1] } }, { pose: 'sniff', ms: 500, call: openHelpWanted }, { pose: 'look', ms: 2500 }]);
  }

  /** A day later she finds it herself. */
  sniff() {
    const s = state.bakery.sign, sc = this.room;
    if (this.look !== 'paper' || s.sniffed || state.clock.day <= s.day || sc.brain.sleeping || sc.leaving || sc.meetings.running) return;
    s.sniffed = true;
    const [x, y] = this.at.paper.sniff;
    toast(TEXT.sniff, 2800);
    sc.brain.setPlan([{ walk: { x, y } }, { pose: 'sniff', ms: 1500, fx: 'sniff_puff' }, { pose: 'tilt', ms: 1800, say: ['Smells like… bread!'] }, { pose: 'happy', ms: 900 }]);
  }
}
