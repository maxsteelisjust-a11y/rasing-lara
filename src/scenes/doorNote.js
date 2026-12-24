// The note that hangs at a friend's place while everybody who lives there is out (`note` in data/zones.js; the words: systems/whereabouts.js): where they went, when they are back. A tap reads it out.
import { whereabouts } from '../systems/whereabouts.js';
import { NOTE } from '../data/roomFit.js';
import { toast } from '../ui/toast.js';
import { FLOOR_DEPTH } from './roomProps.js';

const CHECK_MS = 3000;
const FONT = { fontFamily: '"Trebuchet MS", system-ui, sans-serif', fontStyle: 'bold', align: 'center', color: '#6d3f63' };
const LOOK = { paper: 0xfffaf0, edge: 0xe7b9cf, pin: 0xe58aae, tilt: -2.5, big: 23, small: 21 };

export class DoorNote {
  constructor(room) {
    this.room = room;
    this.def = room.room.note;
    if (!this.def) return;
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    this.sync();
  }

  sync() {
    const sc = this.room, n = whereabouts.note(this.def.of || sc.place), words = n && `${n.who}. ${n.back}`;
    this.paper?.setVisible(!sc.meetings?.running);
    if (words === this.words) return;
    this.words = words;
    this.paper?.destroy();
    this.paper = n ? this.hang(n, words) : null;
  }

  hang(n, words) {
    const sc = this.room, { at: [x, y], small } = this.def, { w, h } = small ? NOTE.small : NOTE, g = sc.add.graphics();
    g.fillStyle(0x7a4a6a, 0.16).fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 10);
    g.fillStyle(LOOK.paper, 1).lineStyle(3, LOOK.edge, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 10).strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
    const t = sc.add.text(0, 0, small ? n.back : `${n.who}\n${n.back}`, { ...FONT, fontSize: `${small ? LOOK.small : LOOK.big}px`, wordWrap: { width: w - 18 }, padding: { y: 2 } }).setOrigin(0.5);
    t.setScale(Math.min(1, (h - 12) / t.height));
    const parts = [g, t];
    if (!small) parts.push(sc.add.circle(0, -h / 2 + 3, 7, LOOK.pin).setStrokeStyle(2, 0xffffff));
    const paper = sc.add.container(x, y, parts).setDepth(small ? FLOOR_DEPTH + y : FLOOR_DEPTH).setAngle(LOOK.tilt).setSize(w, h);
    paper.setInteractive({ useHandCursor: true }).setData('tap', () => toast(`📝 ${words}`, 2600));
    sc.tweens.add({ targets: paper, alpha: { from: 0, to: 1 }, duration: 400 });
    return paper;
  }
}
