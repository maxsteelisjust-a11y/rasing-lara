// Minigame engine (docs/MINIGAMES.md): a scene laid over the room that runs a minigame from data/minigames.js (or a
// recipe's steps) one step at a time: tip card with a ghost hand, "Ready? Go!", the step's mechanic, praise + combo
// for every hit, Skip and Retry buttons, then the results banner with 1–3 stars. There is no game over.
// A `quick: true` game (one touch at the bakery) has a shorter tip card and no results banner: whoever started it says how it went.
// A `walkOff: true` game (a circus act) ends at once when Daddy taps Skip, with no result. A stage may have a picture behind it and a friend on it (stageGuest.js).
// startMinigame(idOrDef, { level, rewards(stars, score) → lines to show, onDone({ stars, score, tier }), guest + lines (the friend on the stage and what they say) }).
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { queue, ensure } from '../core/assets.js';
import { MINIGAMES } from '../data/minigames.js';
import { POSES } from '../data/lara.js';
import { Feedback, FEEDBACK_IMAGES, text } from './feedback.js';
import { windows, scoreOf, mean, starsFor, tierFor } from './rating.js';
import { makeMinigameTextures, ghostHand } from './stage.js';
import { StageGuest, stagePicture } from './stageGuest.js';
import { MECHANICS } from './mechanics/index.js';

const TIP_MS = 3500, QUICK_TIP_MS = 1900;
let game = null;
export function initMinigames(g) { game = g; }
export const minigameOpen = () => !!game?.scene.isActive('Minigame');

/** Start a minigame. Returns false if one is already running. */
export function startMinigame(def, opts = {}) {
  if (typeof def === 'string') def = MINIGAMES[def];
  if (!def || !game || minigameOpen()) return false;
  game.scene.start('Minigame', { def, opts });
  return true;
}

/** Every picture a minigame uses (its steps, props and stage). */
function imagesOf(def, guest) {
  const out = [...(def.images || []), ...(def.stage?.picture ? [def.stage.picture] : []), ...StageGuest.images(guest)];
  for (const s of def.steps) {
    out.push(...(MECHANICS[s.mechanic]?.images || []));
    out.push(...(s.odd || []));
    for (const k of ['img', 'icon', 'on', 'tool']) if (typeof s[k] === 'string' && s[k].includes('/')) out.push(s[k]);
    if (s.steam) out.push('fx/steam');
  }
  return out;
}

/** A step's numbers at this level: grow = { field: change per level above 1 } (count rounds: 0.5 = one more every 2 levels). */
function grown(step, level) {
  if (!step.grow) return step;
  const s = { ...step };
  for (const [k, d] of Object.entries(step.grow)) s[k] = k === 'count' ? Math.round((s[k] ?? 3) + d * (level - 1)) : s[k] + d * (level - 1);
  return s;
}

const DOT = { done: { perfect: 0xf6c75a, great: 0xd9789f, good: 0xb79be8, almost: 0xc9b8d8 }, todo: 0xeadcf2, now: 0xffffff };

export class MinigameScene extends Phaser.Scene {
  constructor() { super('Minigame'); }

  init({ def, opts }) {
    this.def = def;
    this.opts = opts || {};
    this.level = this.opts.level || def.level || 1;
  }

  preload() { queue(this, [...FEEDBACK_IMAGES, ...imagesOf(this.def, this.opts.guest)]); }

  create() {
    const W = this.scale.width, H = this.scale.height;
    document.body.classList.add('minigame');
    bus.emit('minigame:open', this.def);
    this.room = scenes.room();
    if (this.room?.input) this.room.input.enabled = false;
    makeMinigameTextures(this);

    const s = Math.min(640, W - 60, H - 470);
    this.area = { x: W / 2, y: Math.max(s / 2 + 250, H * 0.48), s };
    const a = this.area, top = a.y - s / 2;
    this.add.rectangle(W / 2, H / 2, W, H, 0xfbe4ef, 0.8);
    this.add.graphics().fillStyle(this.def.stage?.bg ?? 0xfff7fb, 0.97).fillRoundedRect(a.x - s / 2 - 16, top - 16, s + 32, s + 32, 40)
      .lineStyle(6, 0xe6c8ff, 1).strokeRoundedRect(a.x - s / 2 - 16, top - 16, s + 32, s + 32, 40);
    if (this.def.stage?.picture) stagePicture(this, a, this.def.stage);
    this.title = text(this, W / 2, top - 150, this.def.title, 44);
    this.tipText = text(this, W / 2, top - 62, '', 27, { wordWrap: { width: W - 80 }, strokeThickness: 0 });
    this.dots = this.def.steps.map((_, i) => this.add.circle(W / 2 + (i - (this.def.steps.length - 1) / 2) * 34, top - 106, 11, DOT.todo)
      .setStrokeStyle(3, 0xd9b8e8));
    this.bar = this.add.graphics().setDepth(5);
    this.makeLara();
    this.guest = this.opts.guest ? new StageGuest(this, this.opts.guest, this.def.stage.guest, this.opts.lines) : null;
    this.makeButtons(a.y + s / 2 + 78);
    this.fb = new Feedback(this);
    this.api = this.makeApi();

    this.input.on('pointerdown', (p, over) => this.down(p, over));
    this.input.on('pointermove', (p) => { if (p.isDown && this.mech) { this.touch = { x: p.x, y: p.y }; this.fb.trail(p); this.mech.move?.(p); } });
    this.input.on('pointerup', (p) => { if (this.mech) this.touch = { x: p.x, y: p.y }; this.mech?.up?.(p); });
    this.events.once('shutdown', () => this.cleanup());
    this.results = [];
    this.index = -1;
    this.cameras.main.fadeIn(220, 251, 228, 239);
    this.next();
  }

  /** Lara standing on the stage (bath, brushing, practice); she hops on good hits. */
  makeLara() {
    const L = this.def.stage?.lara;
    if (!L) return;
    const a = this.area, p = POSES[L.pose] || POSES.idle;
    this.laraPose = p;
    this.lara = this.add.image(a.x + (L.at[0] - 0.5) * a.s, a.y + (L.at[1] - 0.5) * a.s, p.img).setOrigin(0.5, 1).setDepth(2).setFlipX(!!L.flip);
    this.laraH = L.h * a.s;
    this.lara.setScale(this.laraH / this.lara.height);
    this.laraY = this.lara.y;
    this.laraSpot = { x: this.lara.x, y: this.lara.y, s: this.lara.scaleX };
    this.kept = [];
  }

  /** Steps done on Lara (rub on her, brushing) have her centre stage; other steps she watches from the corner.
   *  A step's `pose` shows her in that pose for the step (she shakes in the bath's last step). */
  placeLara(step) {
    if (!this.lara) return;
    const a = this.area, on = step.on === 'lara' || step.onLara, k = on ? 1 : 0.42;
    const x = on ? this.laraSpot.x : a.x - a.s * 0.4, y = on ? this.laraSpot.y : a.y + a.s / 2 + 6;
    this.laraY = y;
    this.corner = !on;
    this.laraH = this.def.stage.lara.h * a.s * k;
    this.stepPose = POSES[step.pose] || null;
    const pose = this.stepPose || this.laraPose;
    this.lara.setTexture(pose.img);
    this.tweens.killTweensOf(this.lara);
    this.tweens.add({ targets: this.lara, x, y, scale: (this.laraH * pose.h) / this.laraPose.h / this.lara.height, duration: 380, ease: 'Sine.easeInOut' });
  }

  /** Show another pose on the stage Lara, sized like the pose table says. */
  setLaraPose(pose) {
    this.lara.setTexture(pose.img);
    this.lara.setScale((this.laraH * pose.h) / this.laraPose.h / this.lara.height);
  }

  makeButtons(y) {
    const W = this.scale.width;
    const make = (x, key, fn) => {
      const b = this.add.image(x, y, key).setDepth(20).setInteractive();
      b.setScale(150 / b.width);
      b.on('pointerup', () => { if (this.mech) fn(); });
      return b;
    };
    this.buttons = [make(W / 2 - 110, 'ui/mg_btn_retry', () => this.retry()), make(W / 2 + 110, 'ui/mg_btn_skip', () => this.skip())];
    this.buttons.forEach((b) => b.setVisible(false));
  }

  /** What a mechanic may use. */
  makeApi() {
    const a = this.area;
    return {
      scene: this, area: a, level: this.level, fb: this.fb,
      get lara() { return this.scene.lara; },
      guest: this.guest,
      at: (u, v) => ({ x: a.x + (u - 0.5) * a.s, y: a.y + (v - 0.5) * a.s }),
      windows: (kind) => windows(kind, this.level),
      hit: (tier) => this.hit(tier),
      note: (str, at) => this.fb.note(str, at || { x: a.x, y: a.y - a.s * 0.3 }),
      progress: (p) => this.progress(p),
      done: (score) => this.stepDone(score),
      // Things a step leaves on the stage for the next one (foam from scrubbing that rinsing washes off).
      keep: (objs) => this.kept?.push(...objs),
      kept: () => (this.kept || []).filter((o) => o.active),
      unkeep: (share) => {
        const left = this.kept.filter((o) => o.active && !o.getData('going'));
        left.slice(0, Math.ceil(left.length * share)).forEach((o) => {
          o.setData('going', true);
          this.tweens.add({ targets: o, alpha: 0, y: o.y + 30, duration: 420, onComplete: () => o.destroy() });
        });
      },
    };
  }

  // ---- steps -----------------------------------------------------------------------------
  next() {
    this.index++;
    this.dots.forEach((d, i) => i === this.index && d.setFillStyle(DOT.now));
    if (this.index >= this.def.steps.length) { this.finish(); return; }
    this.showTip(this.def.steps[this.index]);
  }

  /** Tip card: the step's name, one line and a ghost hand showing the gesture. Tap (or wait) to start. */
  showTip(step) {
    const a = this.area;
    this.placeLara(step);
    this.tipText.setText(step.tip || '');
    const parts = [this.add.graphics().fillStyle(0xffffff, 0.9).fillRoundedRect(a.x - 250, a.y - 150, 500, 300, 36)
      .lineStyle(4, 0xe6c8ff, 1).strokeRoundedRect(a.x - 250, a.y - 150, 500, 300, 36)];
    parts.push(text(this, a.x, a.y - 95, step.title || 'Ready?', 40));
    parts.push(text(this, a.x, a.y + 110, 'Tap to start', 24, { color: '#a0789a', strokeThickness: 0 }));
    parts.push(...ghostHand(this, step.mechanic, { x: a.x, y: a.y + 15 }));
    parts.forEach((o) => o.setDepth(30));
    this.tip = { parts, timer: this.time.delayedCall(this.def.quick ? QUICK_TIP_MS : TIP_MS, () => this.closeTip()) };
  }

  closeTip() {
    if (!this.tip) return;
    this.tip.timer.remove();
    this.tip.parts.forEach((o) => { this.tweens.killTweensOf(o); o.destroy(); });
    this.tip = null;
    this.tweens.add({ targets: this.title, alpha: 0, duration: 100 });
    this.fb.readyGo(this.title.y - 6, () => this.startStep(), () => this.tweens.add({ targets: this.title, alpha: 1, duration: 200 }));
  }

  startStep() {
    const step = this.def.steps[this.index];
    this.hits = [];
    this.touch = null;
    this.combo = 0;
    this.fb.combo(0);
    this.progress(0);
    this.mech = new MECHANICS[step.mechanic](this.api, grown(step, this.level));
    this.buttons.forEach((b) => b.setVisible(true));
  }

  stopMech() {
    this.mech?.destroy();
    this.mech = null;
    this.buttons.forEach((b) => b.setVisible(false));
  }

  down(p, over) {
    if (this.tip) { this.closeTip(); return; }
    if (!this.mech || over.some((o) => this.buttons.includes(o))) return;
    this.touch = { x: p.x, y: p.y };
    this.fb.ripple(p);
    this.mech.down?.(p);
  }

  /** One judged action inside a step. Praise pops above the finger (or Lara's head), clear of what the mechanic
   *  says is still to come (its avoid() boxes); the combo number sits on the stage frame's top corner. */
  hit(tier) {
    this.hits.push(scoreOf(tier));
    this.combo = tier === 'almost' ? 0 : this.combo + 1;
    const a = this.area;
    const at = this.fb.praise(tier, this.praiseAnchor(), this.mech?.avoid?.() || []);
    this.fb.combo(this.combo, { x: a.x + a.s / 2 - 26, y: a.y - a.s / 2 - 14 });
    if (tier === 'perfect') this.fb.burst(at);
    this.react(tier);
    navigator.vibrate?.(tier === 'perfect' ? 18 : 8);
  }

  /** Where praise pops from: above Lara's head when the step is done on her, else just above the finger. */
  praiseAnchor() {
    const step = this.def.steps[this.index], L = this.lara;
    if (L && (step.on === 'lara' || step.onLara)) return { x: L.x, y: this.laraY - L.displayHeight * 0.92 - 8 };
    const p = this.touch || this.area;
    return { x: p.x, y: p.y - 64 };
  }

  /** Stage Lara: happy hop for good hits, a head tilt for "almost". */
  react(tier) {
    if (!this.lara || this.mech?.holdsLara) return;
    this.setLaraPose(tier === 'almost' ? POSES.tilt : POSES.happy);
    this.tweens.killTweensOf(this.lara);
    this.lara.y = this.laraY;
    if (tier !== 'almost') this.tweens.add({ targets: this.lara, y: this.laraY - 26, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
    this.reactTimer?.remove();
    this.reactTimer = this.time.delayedCall(800, () => this.setLaraPose(this.stepPose || this.laraPose));
  }

  /** The progress gauge along the bottom of the stage. While Lara watches from the bottom-left corner it starts to the right of her picture. */
  progress(p) {
    const a = this.area, y = a.y + a.s / 2 - 8;
    const left = this.corner ? a.x - a.s * 0.4 + (this.laraH * this.lara.width) / this.lara.height / 2 + 14 : a.x - a.s / 2 + 30;
    const w = a.x + a.s / 2 - 30 - left;
    this.bar.clear().fillStyle(0xeadcf2, 1).fillRoundedRect(left, y - 7, w, 14, 7);
    if (p > 0) this.bar.fillStyle(0xd9789f, 1).fillRoundedRect(left, y - 7, Math.max(14, w * Math.min(1, p)), 14, 7);
  }

  stepDone(score) {
    if (!this.mech) return;
    const s = score ?? mean(this.hits) ?? scoreOf('good');
    this.results.push(s);
    this.stopMech();
    this.dots[this.index].setFillStyle(DOT.done[tierFor(s)]);
    this.time.delayedCall(950, () => this.next());
  }

  skip() {
    if (this.def.walkOff) { this.stopMech(); this.close(); return; }
    this.results.push(null); this.stopMech(); this.dots[this.index].setFillStyle(DOT.todo); this.next();
  }
  retry() { this.stopMech(); this.startStep(); }

  finish() {
    const scores = this.results.filter((s) => s !== null);
    const score = mean(scores) ?? scoreOf('good');
    const stars = starsFor(score), tier = tierFor(score);
    this.outcome = { stars, score, tier };
    this.tipText.setText('');
    this.fb.combo(0);
    this.progress(1);
    (this.kept || []).forEach((o) => o.destroy());
    if (this.def.quick) { this.close(); return; }
    const lines = this.opts.rewards?.(stars, score) || [];
    this.fb.results({ stars, tier, title: this.def.title, ribbon: this.def.ribbon, lines, onDone: () => this.close() });
  }

  close() {
    this.cameras.main.fadeOut(200, 251, 228, 239);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.stop());
  }

  cleanup() {
    this.stopMech();
    if (this.room?.input) this.room.input.enabled = true;
    document.body.classList.remove('minigame');
    bus.emit('minigame:closed', this.outcome);
    if (this.outcome) this.opts.onDone?.(this.outcome);
  }

  /** Play an fx sheet (assets/fx) at a point. oy = the sheet's anchor (1 = it rises from the point). */
  fxAt(name, at, scale = 2, oy = 0.5) {
    const key = `fx/${name}`;
    ensure(this, [key]).then(() => {
      if (!this.sys.isActive()) return;
      if (!this.anims.exists(`mg-${name}`)) this.anims.create({ key: `mg-${name}`, frames: this.anims.generateFrameNumbers(key), frameRate: 16, hideOnComplete: true });
      const fx = this.add.sprite(at.x, at.y, key).setOrigin(0.5, oy).setScale(scale).setDepth(40);
      fx.play(`mg-${name}`);
      fx.once('animationcomplete', () => fx.destroy());
    });
  }

  update(_t, dt) { this.mech?.update?.(dt); }
}

