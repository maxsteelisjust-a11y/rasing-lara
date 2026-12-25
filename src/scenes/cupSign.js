// The sign of the Card Cup on the circus stage (`cupSign` of the place in data/zones.js): three big cards swinging from the string lights while a battle of the Card Cup is waiting for Lara
// (systems/cardCup.js). Tap them: she trots over and it opens (ui/cardCup.js).
import { bus } from '../core/bus.js';
import { cardCup } from '../systems/cardCup.js';
import { atStage } from '../ui/cardCup.js';

const CARD = 'cards/card_back';
const DEPTH = 60;            // on the back wall, behind everybody
const CHECK_MS = 3000;
const FAN = [-17, 0, 17];    // degrees

export const cupSignImages = (def) => (def.cupSign ? [CARD] : []);

export class CupSign {
  constructor(room) {
    this.room = room;
    this.at = room.room.cupSign;
    this.objs = [];
    if (!this.at) return;
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    room.events.once('shutdown', bus.on('cardcup:changed', () => this.sync()));
    this.sync();
  }

  sync() {
    const up = cardCup.waiting();
    if (up === this.objs.length > 0) return;
    this.objs.forEach((o) => o.destroy());
    this.objs = up ? this.hang() : [];
  }

  hang() {
    const { room } = this, { x, y, w } = this.at;
    const glow = room.add.image(x, y + w * 0.7, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(DEPTH - 1).setScale(w / 30).setAlpha(0.35);
    room.tweens.add({ targets: glow, alpha: 0.75, duration: 1200, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const cards = FAN.map((angle) => { const c = room.add.image(0, 0, CARD).setOrigin(0.5, -0.12).setAngle(-angle); return c.setScale(w / c.width); });
    const fan = room.add.container(x, y, cards).setDepth(DEPTH);
    room.tweens.add({ targets: fan, angle: { from: -3, to: 3 }, duration: 1700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    const zone = room.add.zone(x, y + w * 0.85, w * 2.2, w * 2).setDepth(DEPTH).setInteractive().setData('tap', () => this.go());
    return [glow, fan, zone];
  }

  go() {
    const b = this.room.brain, [x, y] = this.at.sniff;
    navigator.vibrate?.(10);
    if (b.sleeping) { atStage(); return; }
    b.goDo('cups', [{ walk: { x, y } }, { pose: 'happy', ms: 500, call: atStage }, { pose: 'look', ms: 2500 }]);
  }
}
