// Lara on the minigame stage (bath, brushing, training, cooking): centre stage for steps done on her, watching from the corner for the others; where her
// paw, tail or face are right now (SPOTS in data/lara.js), how she answers every hit, and what she does while Daddy plays: she leans towards his hand,
// sniffs, trembles, comes running, hops the hurdle. All of it is looks only.
import { POSES, SPOTS, FACES } from '../data/lara.js';
import { popText } from './feedback.js';

const CORNER = 0.42;       // her size while she watches from the corner
const REACT_MS = 800;      // how long her happy face stays
const HEARTS = { perfect: 6, great: 4, good: 3 };
const LEAN = { corner: 6, centre: 1.6, ms: 150 };   // degrees she leans towards his hand at most (little when foam or a line lies on her), and how fast
const SIGN_MS = 2400;      // between two little signs (♪) over her head
const FAR = { x: 0.13, y: 0.4, k: 0.42 }, NEAR = { x: 0.47, y: 0.77, k: 1.5 };   // coming when called: from here to there (shares of the area), k = size against the corner's

export class StageLara {
  constructor(scene, spec) {
    Object.assign(this, { scene, spec, base: POSES[spec.pose] || POSES.idle, stepPose: null, corner: false, look: null, tremble: 0, clock: 0, signAt: 0 });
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

  /** Steps done on Lara have her centre stage (or where step.stand says, [x, y] of the area like the stage's `at`); for the others she watches from the corner. step.pose = her pose during the step. */
  place(step) {
    const a = this.scene.area, on = step.on === 'lara' || step.onLara;
    this.look = null; this.tremble = 0; this.feeling = null;
    this.img.setDepth(2).setAlpha(1).setFlipX(!!this.spec.flip);
    this.corner = !on;
    this.h = this.spec.h * a.s * (on ? 1 : CORNER);
    const stand = step.stand ? { x: a.x + (step.stand[0] - 0.5) * a.s, y: a.y + (step.stand[1] - 0.5) * a.s } : this.home;
    this.x = on ? stand.x : a.x - a.s * 0.4;
    this.y = on ? stand.y : a.y + a.s / 2 + 6;
    this.stepPose = POSES[step.pose] || null;
    const pose = this.stepPose || this.base;
    if (!on) this.x = Math.max(this.x, a.x - a.s / 2 + this.box().w / 2);     // long poses stay inside the window too
    this.calm();
    const tall = this.img.displayHeight;
    this.img.setTexture(pose.img);
    this.img.setScale(tall / this.img.height);                                    // the pictures are not all the same size: she must not swell on the way
    this.going = true;
    this.scene.tweens.add({ targets: this.img, x: this.x, y: this.y, scale: this.scaleFor(pose), duration: 340, ease: 'Sine.easeInOut', onComplete: () => { this.going = false; } });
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

  /** Her whole head, hair to chin, as an ellipse on screen (the chin line of data/laraChin.js; her ears hang beside it): no ring comes near it. */
  head() {
    const b = this.box(), { chin, hat } = b.pose;
    if (!chin) { const f = this.face(); return { ...f, rx: f.rx * 1.6, ry: f.ry * 1.9 }; }
    const xs = chin.map((p) => p[0] / 100), low = Math.max(...chin.map((p) => p[1])) / 100, u = (Math.min(...xs) + Math.max(...xs)) / 2;
    return { x: b.x + (b.flip ? 1 - u : u) * b.w, y: b.y + hat[1] * b.h, rx: ((Math.max(...xs) - Math.min(...xs)) / 2) * 1.05 * b.w, ry: (low - hat[1]) * 1.05 * b.h };
  }

  /** The bridge of her nose, and how big a thing may sit on it. */
  nose() { const f = this.face(); return { x: f.x, y: f.y + f.ry * 0.25, r: this.h * 0.055 }; }

  /** Stop whatever she is doing; on her way to her place she is there at once. */
  calm() {
    this.back?.remove();
    this.scene.tweens.killTweensOf(this.img);
    if (this.going) { this.going = false; this.img.setPosition(this.x, this.y).setScale(this.scaleFor(this.now)); }
    this.img.setAngle(0);
  }

  // ---- while Daddy plays ------------------------------------------------------------------
  /** She follows his hand (or the spoon): { x, y }, null = straight again. */
  watch(at) { this.look = at ? { x: at.x, y: at.y } : null; if (at) this.sign('♪'); }

  /** Her pose while something goes on (sniffing at the steam); null = the step's own pose again. */
  feel(name) {
    if (this.feeling === name) return;
    this.feeling = name;
    if (this.going) this.calm();
    if (this.back?.getRemaining() > 0) return;
    this.pose(this.now);
    this.img.x = this.corner ? Math.max(this.x, this.scene.area.x - this.scene.area.s / 2 + this.img.displayWidth / 2) : this.x;     // long poses stay inside the window
  }
  get now() { return POSES[this.feeling] || this.stepPose || this.base; }

  /** A little sign over her head, not more often than now and then. */
  sign(str) { if (this.clock - this.signAt > SIGN_MS) this.emote(str); }
  emote(str) {
    this.signAt = this.clock;
    const f = this.face(), sc = this.scene, t = popText(sc, f.x + f.rx * 1.1, f.y - f.ry * 2.6, str, this.corner ? 30 : 38, '#ffd1e6').setDepth(14).setScale(0.4);
    sc.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: t, y: t.y - 34, angle: 14, alpha: 0, delay: 380, duration: 520, onComplete: () => t.destroy() });
  }

  update(dt) {
    this.clock += dt;
    if (this.scene.tweens.isTweening(this.img)) return;
    const a = this.scene.area, most = this.corner ? LEAN.corner : LEAN.centre, want = this.look ? Math.max(-1, Math.min(1, (this.look.x - this.x) / (a.s * 0.5))) * most : 0;
    this.lean = (this.lean || 0) + (want - (this.lean || 0)) * Math.min(1, dt / LEAN.ms);
    this.img.setAngle(this.lean + (this.tremble ? Math.sin(this.clock / 22) * this.tremble : 0));
  }

  /** Coming when called: p = 0 far away … 1 right here. */
  come(p) {
    const a = this.scene.area, mix = (k) => FAR[k] + (NEAR[k] - FAR[k]) * p;
    this.calm();
    this.x = a.x + (mix('x') - 0.5) * a.s; this.y = a.y + (mix('y') - 0.5) * a.s; this.h = this.spec.h * a.s * CORNER * mix('k');
    this.pose(this.now);
    this.img.setPosition(this.x, this.y - Math.abs(Math.sin(this.clock / 70)) * 14 * p);
  }

  /** Carried along a line over the hurdle: her tummy is at the point. */
  ride(at) { this.calm(); this.x = at.x; this.y = at.y + this.h * 0.42; this.img.setDepth(4).setPosition(this.x, this.y); this.pose(this.now); }

  /** Over the hurdle at `over` to the other side of the window; the next leap goes back. */
  leap(over, ms = 430) {
    const a = this.scene.area, from = { x: this.x, y: this.y }, right = from.x < a.x, to = a.x + (right ? 0.38 : -0.38) * a.s, o = { t: 0 };
    this.calm();
    this.pose(POSES.pounce);
    this.img.setFlipX(!right).setDepth(6);
    this.x = to;
    this.scene.tweens.add({ targets: o, t: 1, duration: ms, onUpdate: () => this.img.active && this.img.setPosition(from.x + (to - from.x) * o.t, from.y - Math.sin(o.t * Math.PI) * (from.y - over.y + this.h * 0.35)),
      onComplete: () => { if (this.img.active && this.x === to) { this.pose(this.now); this.img.setPosition(this.x, this.y); } } });
  }

  // ---- in the pause between two steps ------------------------------------------------------
  /** A pose for a moment; hop = how high she jumps with it. */
  act(name, ms, hop = 0) {
    this.calm();
    this.pose(POSES[name]);
    this.img.setPosition(this.x, this.y);
    if (hop) this.scene.tweens.add({ targets: this.img, y: this.y - hop, duration: 110, yoyo: true, ease: 'Quad.easeOut' });
    this.back = this.scene.time.delayedCall(ms, () => this.pose(this.now));
  }

  /** Over to a spot with her mouth on it, a moment there, and back. */
  visit(name, spot, ms, stay) {
    const p = POSES[name], sc = this.scene, k = 1.5, t = sc.textures.get(p.img).getSourceImage(), h = (this.h * k * p.h) / this.base.h, w = (h * t.width) / t.height, home = { x: this.x, y: this.y, scale: this.scaleFor(this.now) };
    this.calm();
    this.pose(p);
    this.img.setDepth(12);
    sc.tweens.chain({ targets: this.img, tweens: [
      { x: spot.x - (p.mouth[0] - 0.5) * w, y: spot.y + (1 - p.mouth[1]) * h, scale: h / t.height, duration: ms, ease: 'Quad.easeOut' },
      { angle: 5, duration: stay / 6, yoyo: true, repeat: 2 },
      { ...home, duration: ms, ease: 'Quad.easeIn', onComplete: () => { this.img.setDepth(2); this.pose(this.now); } },
    ] });
  }

  /** Once across the window and back, as fast as she can. */
  zoom(ms) {
    const a = this.scene.area, x = this.x, far = x < a.x ? a.x + a.s * 0.3 : a.x - a.s * 0.3, away = far > x;
    this.calm();
    this.pose(POSES.run);
    this.img.setFlipX(!away);
    this.scene.tweens.chain({ targets: this.img, tweens: [{ x: far, duration: ms * 0.42, ease: 'Sine.easeInOut', onComplete: () => this.img.setFlipX(away) }, { x, duration: ms * 0.42, ease: 'Sine.easeInOut', onComplete: () => { this.img.setFlipX(!!this.spec.flip); this.pose(this.now); } }] });
  }

  /** He touched the window and nothing was to be judged: a small bounce, and she looks at him. */
  nudge() {
    if (this.going || this.back?.getRemaining() > 0 || this.scene.tweens.isTweening(this.img)) return;
    const s = this.img.scaleY;
    this.scene.tweens.add({ targets: this.img, scaleY: s * 0.965, duration: 70, yoyo: true, ease: 'Quad.easeOut', onComplete: () => this.img.setScale(this.scaleFor(this.now)) });
    this.sign('♪');
  }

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
    this.back = sc.time.delayedCall(ms, () => this.pose(this.now));
  }
}
