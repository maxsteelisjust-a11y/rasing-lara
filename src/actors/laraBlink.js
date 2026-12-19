// Lara's blink: two soft closed-eye lids drawn over her own picture (eye spots in EYES, data/lara.js) that
// close and open quickly, with the odd double blink. Replaces the old swap to a different drawing.
import { POSES, EYES } from '../data/lara.js';

const LID = 'lara-lid';

/** One closed-eye lid picture: pale fur with a soft edge and a curved plum lash line. */
function makeLid(scene) {
  if (scene.textures.exists(LID)) return;
  const S = 64, cv = document.createElement('canvas');
  cv.width = cv.height = S;
  const c = cv.getContext('2d');
  const g = c.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
  g.addColorStop(0, 'rgba(243,222,235,1)'); g.addColorStop(0.72, 'rgba(243,222,235,1)'); g.addColorStop(1, 'rgba(243,222,235,0)');
  c.fillStyle = g; c.fillRect(0, 0, S, S);
  c.strokeStyle = '#7a4d72'; c.lineWidth = 4; c.lineCap = 'round';
  c.beginPath(); c.moveTo(13, 28); c.quadraticCurveTo(32, 46, 51, 28); c.stroke();
  c.lineWidth = 3;
  c.beginPath(); c.moveTo(13, 28); c.lineTo(8, 23); c.moveTo(51, 28); c.lineTo(56, 23); c.stroke();
  scene.textures.addCanvas(LID, cv);
}

export class Blinker {
  constructor(lara) {
    this.lara = lara;
    makeLid(lara.scene);
    this.lids = [0, 1].map(() => lara.scene.add.image(0, 0, LID).setVisible(false));
    lara.flip.addAt(this.lids[0], 2);   // above her picture + rim light, below worn accessories
    lara.flip.addAt(this.lids[1], 3);
    this.schedule();
  }

  /** Size and place the lids for the pose on screen (hidden for poses with no eye spots). */
  place() {
    const L = this.lara, e = EYES[L.shown], foot = POSES[L.shown].foot ?? 1;
    this.eyes = e || null;
    this.lids.forEach((lid, i) => {
      lid.setVisible(false);
      if (!e) return;
      lid.setPosition((e.at[i][0] - 0.5) * L.dw, (e.at[i][1] - foot) * L.dh);
      lid.setScale((e.w * L.dw) / 64);
    });
  }

  blink(double) {
    const L = this.lara;
    if (!this.eyes || L.shown !== L.pose) return;
    const full = this.lids[0].scaleX;
    this.lids.forEach((lid) => {
      lid.setTint(L.tintColor).setVisible(true).setScale(full, full * 0.12);
      L.scene.tweens.add({ targets: lid, scaleY: full, duration: 55, hold: 60, yoyo: true, ease: 'Sine.easeInOut',
        onComplete: () => lid.setVisible(false) });
    });
    if (double) L.scene.time.delayedCall(260, () => this.blink(false));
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
