// Need bubble (DESIGN §12): while one of Lara's needs is low, a small round thought bubble with that need's icon
// floats by her head (the most urgent one). It steps aside while she talks and hides while she sleeps. Tapping it
// opens the needs card in the top bar with what helps.
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { needs } from '../systems/needs.js';
import { NEEDS } from '../data/needs.js';

const R = 26;            // bubble radius (room px, at Lara's full size)

export class NeedBubble {
  constructor(room) {
    this.room = room;
    this.key = null;
    const g = room.add.graphics();
    g.fillStyle(0xfff7fb, 0.96).lineStyle(3, 0xf2a9c8, 1)
      .fillCircle(0, 0, R).strokeCircle(0, 0, R)
      .fillCircle(-R * 0.85, R * 0.95, 7).strokeCircle(-R * 0.85, R * 0.95, 7)
      .fillCircle(-R * 1.3, R * 1.5, 4).strokeCircle(-R * 1.3, R * 1.5, 4);
    this.icon = room.add.text(0, 1, '', { fontSize: '28px', fontFamily: 'system-ui, sans-serif' }).setOrigin(0.5);
    this.c = room.add.container(0, 0, [g, this.icon]).setDepth(2950).setVisible(false).setSize(R * 2.4, R * 2.4);
    this.c.setInteractive();
    this.c.setData('tap', () => { if (this.key) { bus.emit('needs:show', this.key); this.pop(); } });
  }

  pop() { this.room.tweens.add({ targets: this.icon, scale: 1.3, duration: 110, yoyo: true }); }

  /** Every frame: which need (if any) and where her head is. */
  update(time) {
    const L = this.room.lara;
    const key = state.lara.activity === 'sleeping' ? null : needs.lowest();
    if (key !== this.key) {
      this.key = key;
      this.c.setVisible(!!key);
      if (key) {
        this.icon.setText(NEEDS[key].icon);
        this.c.setAlpha(0);
        this.room.tweens.add({ targets: this.c, alpha: 1, duration: 260 });
      }
    }
    if (!key) return;
    const s = Math.max(0.6, Math.abs(L.scaleX) * 1.25);
    const talking = !!L.bubble;
    const head = L.headPoint();
    const side = talking ? 1.15 : 0.62;     // move further out while her speech bubble is up
    this.c.setData('s', s).setScale(s);
    this.c.setPosition(head.x + L.dw * Math.abs(L.scaleX) * side * 0.5 + R * s, head.y - R * s * 0.6 + Math.sin(time / 420) * 4);
  }
}
