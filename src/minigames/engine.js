// Minigame engine (docs/MINIGAMES.md; its look: look.js, stageWindow.js, stageLara.js): a scene laid over the room that runs a minigame from data/minigames.js (or a
// recipe's steps) one step at a time: the step's name for a moment, its mechanic, praise + combo for every hit, Skip and Retry buttons, then the results
// banner with 1–3 stars. There is no game over. A move Daddy does not know yet gets a tip card with a ghost hand first (how often: systems/help.js).
// A `quick: true` game (one touch at the bakery) has a shorter tip card and no results banner: whoever started it says how it went.
// A `flow: true` game (a lesson) starts at once and ends quickly. With opts.result it ends in the caller's own small card instead of the banner, and may start over at once.
// A `tall: true` game (a lesson's world, src/minigames/lessons/) has a tall window, small Retry and Skip buttons in the top corners and the thumb area below it; opts.seed plays the same game again.
// A game with a `set` (bath, brushing, cooking: src/minigames/care/) is tall too: its stage stays from the first step to the last and one move runs into the next. Its help is a hand and one line in the running game, only the first time.
// A `walkOff: true` game (a circus act, a friend's own game) ends at once when Daddy taps Skip, with no result. A stage may have a picture behind it and a friend on it (stageGuest.js).
// startMinigame(idOrDef, { level, rewards(stars, score) → lines to show, onDone({ stars, score, tier }), guest + lines (the friend on the stage and what they say), known: true = no tip cards,
//   result(outcome) → a promise of { level, known } to play it again, or null }). fetchMinigame(ids) = have their pictures ready before one of them is chosen.
import { bus } from '../core/bus.js';
import { scenes } from '../core/scenes.js';
import { ensure } from '../core/assets.js';
import { seeded } from '../core/random.js';
import { vary } from './vary.js';
import { MINIGAMES, PACE } from '../data/minigames.js';
import { Feedback, FEEDBACK_IMAGES, text } from './feedback.js';
import { windows, scoreOf, mean, starsFor, tierFor } from './rating.js';
import { makeMinigameTextures, ghostHand, guideHand } from './stage.js';
import { StageGuest, stagePicture } from './stageGuest.js';
import { StageLara } from './stageLara.js';
import { StageMeter } from './stageMeter.js';
import { StageSurprise } from './surprise.js';
import { StageWindow } from './stageWindow.js';
import { MECHANICS } from './mechanics/index.js';
import { worldImages } from './lessons/world.js';
import { SETS } from './care/sets.js';
import { help } from '../systems/help.js';

const TIP_MS = 3500, QUICK_TIP_MS = 1900;
const FADE_MS = 220;   // how fast one step melts into the next (the pause between them, when what was made stays on the table: PACE)
let game = null;
export function initMinigames(g) { game = g; }
let coming = false;   // its pictures are still loading
export const minigameOpen = () => coming || !!game?.scene.isActive('Minigame');

/** Start a minigame. Returns false if one is already running. */
export function startMinigame(def, opts = {}) {
  if (typeof def === 'string') def = MINIGAMES[def];
  if (!def || !game || minigameOpen()) return false;
  coming = true;
  ensure([...FEEDBACK_IMAGES, ...imagesOf(def, opts.guest)], { slot: 'game', open: minigameOpen }).then(() => { coming = false; game.scene.start('Minigame', { def, opts }); });
  return true;
}

/** The pictures of games that may be chosen next. */
export const fetchMinigame = (ids) => { if (!minigameOpen()) ensure([...FEEDBACK_IMAGES, ...ids.flatMap((id) => imagesOf(MINIGAMES[id]))], { slot: 'game' }); };

/** Every picture a minigame uses (its steps, props and stage). */
function imagesOf(def, guest) {
  const out = [...(def.images || []), ...(def.dish ? [def.dish] : []), ...StageSurprise.images(def.fun), ...[def.stage?.picture, def.stage?.back].filter(Boolean), ...(def.set ? SETS[def.set].images(def) : def.tall ? worldImages(def.stage) : []), ...StageGuest.images(guest)];
  for (const s of def.steps) {
    out.push(...(MECHANICS[s.mechanic]?.images || []));
    out.push(...(s.odd || []));
    for (const k of [s.img, s.imgDone, s.icon, s.on, s.tool, s.onto?.img, s.onto?.done, ...(s.mix?.lumps || [])]) if (typeof k === 'string' && k.includes('/')) out.push(k);
    if (s.steam || s.act === 'serve' || def.dish) out.push('fx/steam');
  }
  return out;
}

/** Where a minigame plays: a square with its buttons under it; a tall game (a lesson) takes most of the phone and leaves room for the thumb below; with a `set` the finger plays in the picture itself, so it takes even more. */
const squareArea = (W, H) => { const s = Math.min(640, W - 60, H - 470); return { x: W / 2, y: Math.max(s / 2 + 250, H * 0.48), s }; };
const tallArea = (W, H, below = 434) => { const top = 166, h = Math.max(560, H - top - below); return { x: W / 2, y: top + h / 2, s: W - 72, h: h - 32 }; };

/** A step's numbers at this level: grow = { field: change per level above 1 } (count rounds: 0.5 = one more every 2 levels). */
function grown(step, level) {
  if (!step.grow) return step;
  const s = { ...step };
  for (const [k, d] of Object.entries(step.grow)) s[k] = k === 'count' ? Math.round((s[k] ?? 3) + d * (level - 1)) : s[k] + d * (level - 1);
  return s;
}

const SET_BELOW = 120;   // px under the window of a game with a set

const DOT = { done: { perfect: 0xf6c75a, great: 0xd9789f, good: 0xb79be8, almost: 0xc9b8d8 }, todo: 0xeadcf2, now: 0xffffff };

export class MinigameScene extends Phaser.Scene {
  constructor() { super('Minigame'); }

  init({ def, opts }) {
    this.opts = opts || {};
    this.def = vary(def, seeded(this.opts.seed ?? Math.random() * 2 ** 32));
    this.level = this.opts.level || def.level || 1;
    this.outcome = null;   // the scene is reused: a game closed early must not end with the last game's stars
  }

  create() {
    const W = this.scale.width, H = this.scale.height;
    document.body.classList.add('minigame');
    bus.emit('minigame:open', this.def);
    this.room = scenes.room();
    if (this.room?.input) this.room.input.enabled = false;
    makeMinigameTextures(this);

    this.area = this.def.tall ? tallArea(W, H, this.def.set ? SET_BELOW : undefined) : squareArea(W, H);
    const a = this.area, { s } = a, top = a.y - (a.h || s) / 2;
    this.add.rectangle(W / 2, H / 2, W, H, 0xfbe4ef, 0.8);
    this.window = new StageWindow(this, a, this.def.stage);
    if (this.def.stage?.picture && !this.def.tall) stagePicture(this, a, this.def.stage);
    this.title = text(this, W / 2, top - (this.def.tall ? 92 : 150), this.def.title, 44);
    this.tipText = text(this, W / 2, top - (this.def.tall ? 38 : 62), '', 27, { wordWrap: { width: W - 80 }, strokeThickness: 0 });
    this.dots = this.def.steps.map((_, i) => this.add.circle(W / 2 + (i - (this.def.steps.length - 1) / 2) * 34, top - 106, 11, DOT.todo)
      .setStrokeStyle(3, 0xd9b8e8).setVisible(!this.def.tall));
    this.her = this.def.stage?.lara ? new StageLara(this, this.def.stage.lara) : null;
    this.kept = [];
    this.guest = this.opts.guest ? new StageGuest(this, this.opts.guest, this.def.stage.guest, this.opts.lines) : null;
    this.meter = this.def.stage?.meter ? new StageMeter(this, this.def.stage.meter) : null;
    if (this.def.tall) this.makeButtons([54, W - 54], top - 86, 88); else this.makeButtons([W / 2 - 110, W / 2 + 110], a.y + s / 2 + 106, 150);
    this.fb = new Feedback(this);
    this.input.on('pointerdown', (p, over) => this.down(p, over));
    this.input.on('pointermove', (p) => { if (p.isDown && this.mech) { this.touch = { x: p.x, y: p.y }; this.fb.trail(p); this.mech.move?.(p); } });
    this.input.on('pointerup', (p) => { if (this.mech) this.touch = { x: p.x, y: p.y }; this.mech?.up?.(p); });
    this.events.once('shutdown', () => this.cleanup());
    this.cameras.main.fadeIn(220, 251, 228, 239);
    this.begin();
  }

  /** From the first step, also when it is played again right away. */
  begin() {
    this.luck = seeded(this.opts.seed ?? Math.random() * 2 ** 32);
    this.surprise?.destroy();
    this.api = this.makeApi();
    this.set?.destroy();
    this.set = this.def.set ? new SETS[this.def.set](this.api) : null;
    if (this.set) Object.assign(this.api, { set: this.set, her: this.her = this.set.pet });
    this.surprise = new StageSurprise(this, this.def.fun, this.def.steps, this.opts.surprise);
    this.outcome = null;
    this.results = [];
    this.tasted = false;
    this.index = -1;
    this.taught = new Set();   // moves whose card was shown in this game: their line stays under the title
    this.dots.forEach((d) => d.setFillStyle(DOT.todo));
    this.next();
  }

  makeButtons([retry, skip], y, size) {
    const make = (x, key, fn) => {
      const b = this.add.image(x, y, key).setDepth(20).setInteractive();
      b.setScale(size / b.width);
      b.on('pointerup', () => { if (!this.mech) return; bus.emit('tap'); fn(); });
      return b;
    };
    this.buttons = [make(retry, 'ui/mg_btn_retry', () => this.retry()), make(skip, 'ui/mg_btn_skip', () => this.skip())];
    this.buttons.forEach((b) => b.setVisible(false));
  }

  /** What a mechanic may use. */
  makeApi() {
    const a = this.area;
    return {
      scene: this, area: a, level: this.level, fb: this.fb,
      window: this.window.rect, stage: this.def.stage || {},
      luck: this.luck, surprise: this.opts.surprise,     // a lesson draws its game from this row of luck
      her: this.her,                 // Lara on the stage (stageLara.js), lara = her picture
      lara: this.her?.img,
      guest: this.guest,
      at: (u, v) => ({ x: a.x + (u - 0.5) * a.s, y: a.y + (v - 0.5) * a.s }),
      windows: (kind) => windows(kind, this.level),
      hit: (tier) => this.hit(tier),
      nibble: (at) => { bus.emit('tap'); this.fb.mark('good', at); },     // a small good thing on the way: seen and heard, not rated
      note: (str, at) => this.fb.note(str, at || { x: a.x, y: a.y - a.s * 0.3 }),
      // A try that does not count (the line has to start again): shown like a miss, nothing is rated.
      oops: (at, str) => { bus.emit('minigame:hit', 'almost'); this.fb.mark('almost', at); this.window.flash(false); this.fb.note(str, { x: a.x, y: a.y - a.s * 0.3 }); },
      progress: (p) => this.window.progress(p),
      done: (score) => this.stepDone(score),
      endMs: this.def.flow ? PACE.endFlow : PACE.end,
      // Things a step leaves on the stage for the next one (foam from scrubbing that rinsing washes off).
      keep: (objs) => this.kept.push(...objs),
      kept: () => this.kept.filter((o) => o.active),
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
    const step = this.def.steps[this.index], move = step.mechanic, fresh = !this.opts.known && help.wants(move, !!this.set) && !this.taught.has(move), card = fresh && !this.set;
    if (fresh) { this.taught.add(move); help.shown(move); }
    this.showHand = fresh && !card;
    if (card) this.clearOld();
    if (!this.set) this.her?.place(step);
    this.tipText.setText(this.taught.has(move) ? step.tip || '' : '');
    if (card) this.showTip(step);
    else this.announce((go, done) => this.fb.stepName(this.title.y - 6, step.title || this.def.title, go, done, this.def.flow));
  }

  /** Tip card: the step's name, one line and a ghost hand showing the gesture. Tap (or wait) to start. */
  showTip(step) {
    const a = this.area;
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
    if (this.index) this.startStep();
    else this.announce((go, done) => this.fb.readyGo(this.title.y - 6, go, done));
  }

  /** A few words in the title's place ("Ready? Go!", the step's name) while the step starts. */
  announce(show) {
    this.tweens.add({ targets: this.title, alpha: 0, duration: 100 });
    show(() => this.startStep(), () => this.tweens.add({ targets: this.title, alpha: 1, duration: 200 }));
  }

  startStep() {
    const step = this.def.steps[this.index];
    this.hits = [];
    this.touch = null;
    this.combo = 0;
    this.fb.combo(0);
    this.window.progress(0);
    const there = new Set(this.children.list);
    this.mech = new MECHANICS[step.mechanic](this.api, grown(step, this.level));
    this.mech.parts = this.children.list.filter((o) => !there.has(o));
    this.coming = this.old && { parts: this.mech.parts.filter((o) => o.alpha === 1), t: 0 };     // the new things come in while the old ones go
    this.comeIn(0);
    this.clearOld();
    this.surprise.begin(this.index);
    this.buttons.forEach((b) => b.setVisible(true));
    if (this.showHand) { this.showHand = false; this.guide = guideHand(this, this.mech.hint()); }
  }
  handAway() { this.guide?.destroy(); this.guide = null; }

  /** Bit by bit, by hand: the moves stop and start tweens on their own pieces. */
  comeIn(dt) {
    const c = this.coming;
    if (!c) return;
    c.t = Math.min(1, c.t + dt / FADE_MS);
    for (const o of c.parts) if (o.active) o.setAlpha(c.t);
    if (c.t >= 1) this.coming = null;
  }

  /** What the last step left on the table goes: it melts away while the next one comes in. */
  clearOld(ms = FADE_MS) {
    const old = this.old;
    if (!old) return;
    this.old = null;
    if (!ms) { old.destroy(); return; }
    const parts = [...old.parts.filter((o) => o.active), ...(old.dish ? [old.dish] : [])];
    this.tweens.add({ targets: parts, alpha: 0, duration: ms, onComplete: () => { old.destroy(); old.dish?.destroy(); } });
  }

  stopMech() {
    this.handAway();
    this.coming = null;
    this.mech?.destroy();
    this.mech = null;
    this.buttons.forEach((b) => b.setVisible(false));
  }

  down(p, over) {
    if (this.tip) { bus.emit('tap'); this.closeTip(); return; }
    if (!this.mech || over.some((o) => this.buttons.includes(o))) return;
    this.touch = { x: p.x, y: p.y };
    this.handAway();
    if (this.surprise.down(p)) return;
    this.fb.ripple(p);
    const hits = this.hits.length;
    this.mech.down?.(p);
    if (this.hits.length === hits) bus.emit('tap');   // nothing to judge yet: he hears all the same that it was noticed
  }

  /** One judged action inside a step. Praise pops above the finger (or Lara's head), clear of what the mechanic
   *  says is still to come (its avoid() boxes); the combo number sits on the stage frame's top corner. */
  hit(tier) {
    bus.emit('minigame:hit', tier);
    this.hits.push(scoreOf(tier));
    this.combo = tier === 'almost' ? 0 : this.combo + 1;
    const a = this.area;
    const at = this.fb.praise(tier, this.praiseAnchor(), this.mech?.avoid?.() || []);
    this.fb.combo(this.combo, a.h ? { x: a.x + a.s / 2 - 46, y: a.y - a.h / 2 + 46 } : { x: a.x + a.s / 2 - 26, y: a.y - a.s / 2 - 14 });
    if (tier === 'perfect') this.fb.burst(at);
    const spot = this.mech?.focus?.() || this.touch || a;
    this.fb.mark(tier, { x: spot.x, y: spot.y });
    this.window.flash(tier !== 'almost');
    this.her?.react(tier, this.mech?.holdsLara, this.mech?.reactMs);
    this.guest?.answer(tier);
    this.meter?.hit(tier);
    navigator.vibrate?.(tier === 'perfect' ? 18 : 8);
  }

  /** Where praise pops from: above Lara's head when the step is done on her, else just above the finger. */
  praiseAnchor() {
    if (this.mech?.anchor) return this.mech.anchor();
    const step = this.def.steps[this.index], L = this.her;
    if (L && (step.on === 'lara' || step.onLara)) return { x: L.x, y: L.y - L.img.displayHeight * 0.92 - 8 };
    const p = this.touch || this.area;
    return { x: p.x, y: p.y - 64 };
  }

  stepDone(score) {
    if (!this.mech) return;
    const s = score ?? mean(this.hits) ?? scoreOf('good');
    this.handAway();
    this.results.push(this.def.steps[this.index].free ? null : s);      // free: a move only for fun, nothing to rate
    this.clearOld();
    const old = this.old = this.mech, spot = old.focus?.();
    this.mech = null;
    this.buttons.forEach((b) => b.setVisible(false));
    old.rest?.();                              // the gauge and the rings go, what he made stays
    if (this.index === this.def.steps.length - 1 && this.def.dish) this.serve(old);
    this.her?.watch(null);
    const busy = this.surprise.end(this.index, spot && { x: spot.x, y: spot.y });
    this.dots[this.index].setFillStyle(DOT.done[tierFor(s)]);
    const move = this.def.steps[this.index].mechanic;
    if (help.played(move, tierFor(s) !== 'almost', !!this.set)) this.taught.delete(move);   // it went badly twice: its card comes back once
    this.time.delayedCall(busy ? PACE.between : this.def.flow ? PACE.flow : this.set ? PACE.care : PACE.between, () => this.next());
  }

  /** The finished dish, warm from the stove, in the place of what it was made of. */
  serve(old) {
    const a = this.area, d = old.dish = this.add.image(a.x, a.y - a.s * 0.04, this.def.dish).setDepth(5.8), k = (a.s * 0.5) / Math.max(d.width, d.height);
    this.tweens.add({ targets: old.parts.filter((o) => o.active), alpha: 0, duration: FADE_MS });
    this.tweens.add({ targets: d.setScale(k * 0.4), scale: k, duration: 300, ease: 'Back.easeOut' });
    this.fxAt('steam', { x: d.x, y: d.y - d.height * k * 0.3 }, 2.4, 1);
  }

  skip() {
    if (this.def.walkOff) { this.stopMech(); this.close(); return; }
    this.results.push(this.def.flow ? scoreOf('almost') : null); this.stopMech(); this.dots[this.index].setFillStyle(DOT.todo); this.next();
  }
  retry() { this.stopMech(); this.startStep(); }

  finish() {
    const scores = this.results.filter((s) => s !== null);
    const score = mean(scores) ?? scoreOf('good');
    const stars = starsFor(score), tier = tierFor(score);
    this.outcome = { stars, score, tier };
    this.tipText.setText('');
    this.fb.combo(0);
    this.window.progress(1);
    if (this.set?.taste && !this.tasted) { this.tasted = true; this.set.taste(tier, () => { if (this.sys.isActive()) this.finish(); }); return; }      // first she tries what he cooked
    this.kept.forEach((o) => o.destroy());
    if (this.def.quick) { this.close(); return; }
    bus.emit('minigame:result', stars);
    if (this.opts.result) {
      if (stars === 3) this.fb.confetti(this.area.x, this.area.y - this.area.s * 0.3);
      this.opts.result(this.outcome).then((again) => { if (!this.sys.isActive()) return; if (!again) this.close(); else { Object.assign(this.opts, again); this.level = again.level; this.begin(); } });
      return;
    }
    const lines = this.opts.rewards?.(stars, score) || [];
    this.fb.results({ stars, tier, title: this.def.title, ribbon: this.def.ribbon, lines, face: this.set?.face?.(tier), onDone: () => this.close() });
  }

  close() {
    this.cameras.main.fadeOut(200, 251, 228, 239);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.stop());
  }

  cleanup() {
    this.stopMech();
    this.clearOld(0);
    this.surprise.destroy();
    this.set?.destroy();
    this.set = this.her = null;
    if (this.room?.input) this.room.input.enabled = true;
    document.body.classList.remove('minigame');
    bus.emit('minigame:closed', this.outcome);
    if (this.outcome) this.opts.onDone?.(this.outcome);
  }

  /** Play an fx sheet (assets/fx) at a point. oy = the sheet's anchor (1 = it rises from the point). */
  fxAt(name, at, scale = 2, oy = 0.5) {
    const key = `fx/${name}`;
    bus.emit('fx', { name });
    ensure([key]).then(() => {
      if (!this.sys.isActive()) return;
      if (!this.anims.exists(`mg-${name}`)) this.anims.create({ key: `mg-${name}`, frames: this.anims.generateFrameNumbers(key), frameRate: 16, hideOnComplete: true });
      const fx = this.add.sprite(at.x, at.y, key).setOrigin(0.5, oy).setScale(scale).setDepth(40);
      fx.play(`mg-${name}`);
      fx.once('animationcomplete', () => fx.destroy());
    });
  }

  update(_t, dt) { this.comeIn(dt); this.mech?.update?.(dt); (this.set || this.her)?.update(dt); this.surprise?.update(dt); }
}

