// Lara on the minigame stage (bath, brushing, training, cooking): centre stage for steps done on her, watching from the corner for the others; where her
// paw, tail or face are right now (SPOTS in data/lara.js), and how she answers every hit.
import { POSES, SPOTS, FACES } from '../data/lara.js';

const CORNER = 0.42;       // her size while she watches from the corner
const REACT_MS = 800;      // how long her happy face stays
const HEARTS = { perfect: 6, great: 4, good: 3 };

export class StageLara {
  constructor(scene, spec) {
    Object.assign(this, { scene, spec, base: POSES[spec.pose] || POSES.idle, stepPose: null, corner: false });
    const a = scene.area;
    this.home = { x: a.x + (spec.at[0] - 0.5) * a.s, y: a.y + (spec.at[1] - 0.5) * a.s };
    this.x = this.home.x; this.y = this.home.y; this.h = spec.h * a.s;
    this.img = scene.add.image(this.x, this.y, this.base.img).setOrigin(0.5, 1).setDepth(2).setFlipX(!!spec.flip);
    this.pose(this.base);
    this.hearts = scene.add.particles(0, 0, 'mg-heart', {
      speedX: { min: -110, max: 110 }, speedY: { min: -230, max: -120 }, gravityY: 170, lifespan: 850, scale: { start: 1.1, end: 0.4 }, alpha: { start: 1, end: 0 }, emitting: false,
    }).setDepth(14);
  }

  scaleFor(pose, img = this.img) { return (this.h * pose.h) / this.base.h / img.height; }
  pose(pose) { this.img.setTexture(pose.img); this.img.setScale(this.scaleFor(pose)); }

  /** Steps done on Lara have her centre stage; for the others she watches from the corner. step.pose = her pose during the step. */
  place(step) {
    const a = this.scene.area, on = step.on === 'lara' || step.onLara;
    this.corner = !on;
    this.h = this.spec.h * a.s * (on ? 1 : CORNER);
    this.x = on ? this.home.x : a.x - a.s * 0.4;
    this.y = on ? this.home.y : a.y + a.s / 2 + 6;
    this.stepPose = POSES[step.pose] || null;
    const pose = this.stepPose || this.base;
    if (!on) this.x = Math.max(this.x, a.x - a.s / 2 + this.box().w / 2);     // long poses stay inside the window too
    this.calm();
    this.img.setTexture(pose.img);
    this.scene.tweens.add({ targets: this.img, x: this.x, y: this.y, scale: this.scaleFor(pose), duration: 340, ease: 'Sine.easeInOut' });
  }

  /** Where the picture of her step pose stands (also while she is still on her way there). */
  box() {
    const pose = this.stepPose || this.base, t = this.scene.textures.get(pose.img).getSourceImage(), h = (this.h * pose.h) / this.base.h, w = (h * t.width) / t.height;
    return { x: this.x - w / 2, y: this.y - h, w, h, pose, flip: this.img.flipX };
  }

  /** A named spot on her step pose: { x, y, r } on screen. */
  spot(name) {
    const b = this.box(), s = SPOTS[b.pose.img.split('/')[1]]?.[name];
    return s && { x: b.x + (b.flip ? 1 - s[0] : s[0]) * b.w, y: b.y + s[1] * b.h, r: s[2] * b.h };
  }

  /** Her face (eyes, nose, mouth) as an ellipse on screen: from FACES, else worked out from the brow line every pose has. */
  face() {
    const b = this.box(), [hx, hy, hw] = b.pose.hat, [u, v, rx, ry] = FACES[b.pose.img.split('/')[1]] || [hx + 0.03, hy + 0.1, hw * 0.55, 0.15];
    return { x: b.x + (b.flip ? 1 - u : u) * b.w, y: b.y + v * b.h, rx: rx * b.w, ry: ry * b.h };
  }

  calm() { this.back?.remove(); this.scene.tweens.killTweensOf(this.img); this.img.setAngle(0); }

  /** Her answer to a hit: hearts and a happy hop, or a head tilt for a miss. still = she may not change her pose (foam or a line lies on her): a happy
   *  wiggle; 'nose' = not even that. ms = how long the happy face stays. */
  react(tier, still = false, ms = REACT_MS) {
    const sc = this.scene, hit = tier !== 'almost';
    if (hit) { const f = this.face(); this.hearts.emitParticleAt(f.x, f.y - f.ry * 1.7, HEARTS[tier]); }
    if (still === 'nose') return;
    this.calm();
    if (still) {
      if (hit) sc.tweens.add({ targets: this.img, angle: { from: -2, to: 2 }, duration: 75, yoyo: true, repeat: 2, onComplete: () => this.img.setAngle(0) });
      return;
    }
    this.img.setPosition(this.x, this.y);
    this.pose(hit ? POSES.happy : POSES.tilt);
    if (hit) sc.tweens.add({ targets: this.img, y: this.y - 26, duration: Math.min(160, ms / 3), yoyo: true, ease: 'Quad.easeOut' });
    this.back = sc.time.delayedCall(ms, () => this.pose(this.stepPose || this.base));
  }
}
