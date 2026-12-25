// Dream bubbles: while Lara sleeps a soft thought cloud appears by her head now and then, showing something from today
// (systems/memories.js, pictures and words in data/bedtime.js).
import { ensure } from '../core/assets.js';
import { memories } from '../systems/memories.js';
import { DREAM, NO_MEMORY, dreamOf } from '../data/bedtime.js';

const W = 224, H = 150;                       // the cloud with its outline (room px)
const PUFFS = [[-62, -14, 44], [-22, -40, 50], [32, -40, 46], [66, -8, 40], [38, 30, 46], [-14, 38, 48], [-60, 24, 40], [0, 0, 66]];

export class DreamBubble {
  constructor(room) {
    this.room = room;
    this.c = null;
    this.wait = DREAM.firstMs;
    this.turn = 0;
    this.pending = false;
  }

  get showing() { return !!this.c; }

  update(dt) {
    if (!this.room.brain.sleeping) { this.clear(); this.wait = DREAM.firstMs; return; }
    this.wait -= dt;
    if (this.wait > 0 || this.pending) return;
    if (this.c) { this.fade(); this.wait = DREAM.gapMs; return; }
    this.wait = DREAM.showMs;
    this.show(this.next());
  }

  next() {
    const list = memories.today().map(dreamOf).filter(Boolean);
    const from = list.length ? list : NO_MEMORY;
    return from[this.turn++ % from.length];
  }

  show(dream) {
    const { room } = this;
    this.pending = true;
    const here = room.still();
    ensure(dream.img ? [dream.img] : [], { slot: 'dream' }).then(() => {
      this.pending = false;
      if (!here() || !room.brain.sleeping) return;
      this.build(dream);
    });
  }

  build({ icon, img, text }) {
    const { room } = this, L = room.lara, head = L.headPoint(), view = room.cameras.main.worldView;
    const x = Phaser.Math.Clamp(head.x + 120, view.x + W / 2 + 10, view.right - W / 2 - 10);
    const y = Phaser.Math.Clamp(head.y - 130, view.y + view.height * 0.14 + H / 2, view.bottom - H);
    const g = room.add.graphics();
    // Little bubbles from her head up to the cloud, then the cloud: outline puffs first, fill on top.
    const dx = head.x - x, dy = head.y - y;
    for (const [t, r] of [[0.62, 14], [0.82, 9]]) g.fillStyle(0xfff7fb, 0.96).lineStyle(3, 0xc9b3f0, 1).fillCircle(dx * t, dy * t, r).strokeCircle(dx * t, dy * t, r);
    g.fillStyle(0xc9b3f0, 1);
    for (const [px, py, r] of PUFFS) g.fillCircle(px, py, r + 4);
    g.fillStyle(0xfff7fb, 1);
    for (const [px, py, r] of PUFFS) g.fillCircle(px, py, r);
    let pic;
    if (img && room.textures.exists(img)) {
      pic = room.add.image(0, -14, img);
      pic.setScale(Math.min(96 / pic.width, 76 / pic.height));
    } else pic = room.add.text(0, -14, icon, { fontSize: '56px', fontFamily: 'system-ui, sans-serif' }).setOrigin(0.5);
    const words = room.add.text(0, 40, text, { fontFamily: '"Trebuchet MS", system-ui, sans-serif', fontSize: '21px', fontStyle: 'italic bold', color: '#6a4f9c' }).setOrigin(0.5);
    this.c = room.add.container(x, y, [g, pic, words]).setDepth(2960).setAlpha(0).setScale(0.6);
    room.tweens.add({ targets: this.c, alpha: 1, scale: 1, duration: 420, ease: 'Back.easeOut' });
    room.tweens.add({ targets: this.c, y: y - 10, duration: DREAM.showMs, ease: 'Sine.easeInOut' });
  }

  fade() {
    const c = this.c;
    this.c = null;
    this.room.tweens.add({ targets: c, alpha: 0, scale: 0.8, duration: 320, onComplete: () => c.destroy() });
  }

  clear() {
    if (!this.c) return;
    this.room.tweens.killTweensOf(this.c);
    this.fade();
  }
}
