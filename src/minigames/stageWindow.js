// The minigame window: its painted background (stage.back) or plain colour, the lilac frame, the thick progress bar under it, and the frame's flash:
// gold for a hit, blue plus a small wobble for a miss.
import { LOOK, bar } from './look.js';

const PAD = 16;          // the window is this much wider than the play area on every side
const BAR = 24;          // progress bar height
const FRAME = 0xd9b4f2;

export class StageWindow {
  constructor(scene, a, stage = {}) {
    Object.assign(this, { scene, a });
    const w = a.s + PAD * 2, h = (a.h || a.s) + PAD * 2, x = a.x - w / 2, y = a.y - h / 2, r = w * 0.06;     // a.h = a tall one (a lesson)
    this.rect = { x, y, w, h, r };
    scene.add.graphics().fillStyle(stage.bg ?? 0xfff7fb, 1).fillRoundedRect(x, y, w, h, r);
    if (stage.back) this.picture(stage.back);
    this.frame = scene.add.graphics().setDepth(1);
    this.draw(FRAME, 8);
    this.flashG = scene.add.graphics().setDepth(13).setAlpha(0);
    this.barG = scene.add.graphics().setDepth(5);
    this.heart = scene.add.image(0, 0, 'mg-heart').setDepth(6).setVisible(false);
    this.progress(0);
  }

  /** The square picture with its corners rounded off like the frame (cut once into a canvas, so it costs nothing while playing). */
  picture(key) {
    const { x, y, w, r } = this.rect, sc = this.scene, name = `mg-round-${key}`, img = sc.textures.get(key).getSourceImage(), S = img.width;
    if (!sc.textures.exists(name)) {
      const t = sc.textures.createCanvas(name, S, S), c = t.getContext();
      c.beginPath(); c.roundRect(0, 0, S, S, (r / w) * S); c.clip();
      c.drawImage(img, 0, 0);
      t.refresh();
    }
    sc.add.image(x, y, name).setOrigin(0).setScale(w / S);
  }

  draw(colour, width, g = this.frame) {
    const { x, y, w, h, r } = this.rect;
    g.clear().lineStyle(width, colour, 1).strokeRoundedRect(x, y, w, h, r);
  }

  /** The frame lights up once: gold = hit, blue and a wobble = miss. */
  flash(hit) {
    const sc = this.scene;
    this.draw(hit ? LOOK.gold : LOOK.blue, hit ? 16 : 12, this.flashG);
    sc.tweens.killTweensOf(this.flashG);
    this.flashG.setAlpha(1);
    sc.tweens.add({ targets: this.flashG, alpha: 0, duration: hit ? 420 : 520, ease: 'Quad.easeIn' });
    if (!hit) sc.cameras.main.shake(150, 0.005);
  }

  /** The progress bar just under the window, a heart riding at its front. */
  progress(p) {
    const { x, y, w, h } = this.rect, left = x + 26, bw = w - 52, top = y + h + 10, share = Math.min(1, Math.max(0, p));
    bar(this.barG.clear(), left, top, bw, BAR, share, share >= 1 ? LOOK.gold : LOOK.pink);
    this.heart.setVisible(share > 0).setPosition(left + Math.max(BAR, bw * share) - BAR / 2, top + BAR / 2).setScale(share >= 1 ? 1.3 : 1);
  }
}
