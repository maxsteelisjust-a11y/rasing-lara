// Lara's blink: her eyelids half shut, shut, half shut, now and then twice. Two small pictures for every pose in BLINKS (data/lara.js), painted from her own fur by tools/make_blink.py and laid exactly
// over her picture; a pose without them does not blink.
import { BLINKS } from '../data/lara.js';
import { ensure } from '../core/assets.js';

const STEPS = [['half', 40], ['shut', 70], ['half', 40]];   // ms: 150 in all
const lidKey = (pose, step) => `blink/${pose}_${step}`;
export const blinkImages = () => BLINKS.flatMap((pose) => [lidKey(pose, 'half'), lidKey(pose, 'shut')]);

export class Blinker {
  constructor(lara) {
    this.lara = lara;
    this.lid = lara.scene.add.image(0, 0, '__DEFAULT').setVisible(false);
    lara.flip.addAt(this.lid, lara.flip.getIndex(lara.front) + 1);   // above her face, also where it lies over a collar once more; below what she wears on her head
    ensure(blinkImages());
    this.schedule();
  }

  /** Another picture is on the screen: whatever lid was shut belonged to the last one. */
  place() { this.lid.setVisible(false); this.run = null; }

  blink(twice) {
    const L = this.lara, time = L.scene.time, pose = L.shown, run = this.run = {};
    if (L.shown !== L.pose || !BLINKS.includes(pose) || !['half', 'shut'].every((s) => L.scene.textures.exists(lidKey(pose, s)))) return;
    const step = (i) => {
      if (this.run !== run) return;   // she has moved on
      if (i === STEPS.length) { this.lid.setVisible(false); if (twice) time.delayedCall(110, () => this.run === run && this.blink(false)); return; }
      this.lid.setTexture(lidKey(pose, STEPS[i][0])).setOrigin(L.img.originX, L.img.originY).setPosition(L.img.x, L.img.y).setScale(L.img.scaleX, L.img.scaleY).setTint(L.tintColor).setVisible(true);
      time.delayedCall(STEPS[i][1], () => step(i + 1));
    };
    step(0);
  }

  schedule() {
    const L = this.lara;
    L.scene.time.delayedCall(Phaser.Math.Between(2600, 6200), () => {
      if (!L.active) return;
      this.blink(Math.random() < 0.22);
      this.schedule();
    });
  }
}
