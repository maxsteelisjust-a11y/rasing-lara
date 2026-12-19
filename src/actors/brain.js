// Lara's brain: picks what she does on her own (data/behaviours.js), walks, naps, sleeps in her den
// at bedtime, wakes in the morning, speaks up when a need is low and reacts to Daddy's touch.
import { state } from '../core/state.js';
import { clock, DAY } from '../core/clock.js';
import { needs } from '../systems/needs.js';
import { BEHAVIOURS, REACTIONS, SLEEP } from '../data/behaviours.js';
import { SPEECH } from '../data/speech.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = ([a, b]) => a + Math.random() * (b - a);
const gameNow = () => state.clock.day * DAY + state.clock.minutes;
const WALK_SPEED = 120; // px per second at the front of the room

export class Brain {
  constructor(scene, lara, room) {
    this.scene = scene;
    this.lara = lara;
    this.room = room;
    this.plan = [];       // steps still to do: { pose, ms, walk, fx, say, call }
    this.timer = 600;     // ms left on the current step
    this.walking = false;
    this.sleeping = false;
    this.wokenAt = -Infinity;
    this.talkCd = 6000;
    this.last = null;
    if (state.lara.activity === 'sleeping') this.sleepNow(true);
  }

  update(dt) {
    this.talkCd -= dt;
    const L = this.lara;
    state.lara.x = Math.round(L.x); state.lara.y = Math.round(L.y); state.lara.facing = L.facing;
    if (this.walking) return;
    if (this.sleeping) return this.sleepTick(dt);
    this.timer -= dt;
    if (this.timer > 0) return;
    const step = this.plan.shift();
    if (step) this.run(step);
    else if (this.shouldSleep()) this.goToBed();
    else this.choose();
  }

  // ---- planning -------------------------------------------------------------------------
  run(s) {
    this.timer = s.ms ?? 0;
    if (s.walk) { this.walkTo(s.walk); return; }
    if (s.pose) this.lara.setPose(s.pose);
    if (s.fx) this.room.fx(s.fx, this.lara);
    if (s.say) this.say(s.say);
    s.call?.();
  }

  setPlan(steps) {
    this.stopWalk();
    this.plan = steps.filter(Boolean);
    this.timer = 0;
  }

  choose() {
    const n = state.lara.needs, mood = needs.mood(), night = clock.sky().night > 0.5;
    const ok = BEHAVIOURS.filter((b) => {
      if (b.night !== undefined && b.night !== night) return false;
      return Object.entries(b.when || {}).every(([k, [lo, hi]]) => { const v = k === 'mood' ? mood : n[k]; return v >= lo && v <= hi; });
    });
    const w = (b) => (b === this.last ? b.weight * 0.3 : b.weight);
    let r = Math.random() * ok.reduce((t, b) => t + w(b), 0);
    const b = ok.find((x) => (r -= w(x)) <= 0) || ok[0];
    this.last = b;
    const low = needs.lowest();
    const say = b.say && this.talkCd <= 0 ? SPEECH.low[b.say]
      : low && this.talkCd <= 0 ? SPEECH.low[low]
      : b.talk && Math.random() < 0.35 ? SPEECH[b.talk] : null;
    this.setPlan([
      b.walk && { walk: this.room.randomPoint() },
      { pose: b.pose, ms: between(b.secs) * 1000, fx: b.fx, say },
    ]);
  }

  say(lines) {
    if (!lines?.length) return;
    this.lara.say(pick(lines));
    this.talkCd = 18000;
  }

  // ---- walking --------------------------------------------------------------------------
  walkTo({ x, y }) {
    const L = this.lara;
    const dist = Phaser.Math.Distance.Between(L.x, L.y, x, y);
    if (dist < 8) return;
    L.face(x >= L.x ? 1 : -1);
    L.setPose('walk');
    L.trot(true);
    this.walking = true;
    this.walkTween = this.scene.tweens.add({
      targets: L, x, y, duration: (dist / WALK_SPEED) * 1000, ease: 'Sine.easeInOut',
      onComplete: () => { L.trot(false); this.walking = false; this.walkTween = null; },
    });
  }

  stopWalk() {
    if (!this.walkTween) return;
    this.walkTween.remove();
    this.walkTween = null;
    this.walking = false;
    this.lara.trot(false);
  }

  // ---- sleep ----------------------------------------------------------------------------
  shouldSleep() {
    if (state.lara.needs.energy < SLEEP.napBelow) return true;
    return clock.isBedtime() && gameNow() - this.wokenAt > SLEEP.wokenAwake;
  }

  goToBed() {
    this.nap = !clock.isBedtime();
    const den = this.room.denPoint();
    this.setPlan([
      { say: this.nap ? SPEECH.low.energy : SPEECH.bedtime, pose: 'yawn', ms: 1600 },
      den && { walk: den },
      { pose: 'settle', ms: 1300 },
      { call: () => this.sleepNow() },
    ]);
  }

  sleepNow(instant = false) {
    this.stopWalk();
    this.plan = [];
    this.sleeping = true;
    state.lara.activity = 'sleeping';
    if (instant) { const den = this.room.denPoint(); if (den) this.lara.setPosition(den.x, den.y); }
    this.lara.setPose('sleep');
    this.zTimer = 800;
  }

  sleepTick(dt) {
    this.zTimer -= dt;
    if (this.zTimer <= 0) {
      this.zTimer = 2600;
      this.room.fx(Math.random() < 0.2 ? 'dream_bubbles' : 'sleep_zs', this.lara, 0.8);
    }
    const goal = this.nap ? SLEEP.napUntil : SLEEP.morningMin;
    if (!clock.isBedtime() && state.lara.needs.energy >= goal) this.wake(false);
  }

  wake(byDaddy) {
    this.sleeping = false;
    state.lara.activity = 'awake';
    if (byDaddy && clock.isBedtime()) this.wokenAt = gameNow();
    const home = this.room.homePoint();
    this.setPlan([
      { pose: 'wake', ms: 1300, fx: REACTIONS.wake.fx, say: byDaddy && clock.isBedtime() ? SPEECH.wokenUp : SPEECH.wake },
      { pose: 'stretch', ms: 1500 },
      { walk: home },
      { pose: 'shake', ms: 900 },
    ]);
  }

  // ---- Daddy's touch --------------------------------------------------------------------
  onTap() {
    state.stats.taps++;
    if (this.sleeping) return this.wake(true);
    const r = REACTIONS.tap;
    this.setPlan([
      { pose: r.pose, ms: 950, fx: r.fx, say: Math.random() < 0.5 ? SPEECH.tap : null, call: () => {
        this.lara.hop();
        for (const [k, v] of Object.entries(r.gain)) needs.add(k, v);
        navigator.vibrate?.(12);
      } },
      { pose: 'happy', ms: 900 },
    ]);
  }

  /** Called for every bit of finger travel while stroking her. */
  onStroke(x, y) {
    state.stats.pets++;
    const r = REACTIONS.stroke;
    this.room.fx(r.fx, { x, y: y - 20 }, 0.9);
    needs.add(r.need, this.sleeping ? r.amount / 2 : r.amount);
    navigator.vibrate?.(8);
    this.lara.squish();
    if (this.sleeping) return; // cuddles don't wake her
    this.stopWalk();
    if (this.lara.pose !== r.pose) this.lara.setPose(r.pose);
    this.plan = [{ pose: 'happy', ms: 700, say: Math.random() < 0.12 ? SPEECH.pet : null }];
    this.timer = 650;
  }

  /** After the app was hidden or closed: match what the save says she is doing now. */
  sync() {
    if (state.lara.activity === 'sleeping' && !this.sleeping) { this.nap = false; this.sleepNow(true); }
    else if (state.lara.activity === 'awake' && this.sleeping) this.wake(false);
  }

  greet() { if (!this.sleeping) { this.lara.say(pick(SPEECH.welcome)); this.talkCd = 12000; } }

  /** Stand still at the front (e.g. while the dress-up sheet is open). */
  hold(on) {
    this.held = on;
    if (this.sleeping) return;
    if (on) this.setPlan([{ walk: this.room.homePoint() }, { pose: 'idle', ms: 1e9 }]);
    else { this.plan = []; this.timer = 600; }
  }

  /** Little happy hop to show off a new accessory. */
  showOff() {
    if (this.sleeping) return;
    this.setPlan([{ pose: 'happy', ms: 1100, call: () => this.lara.hop(30) }, { pose: 'idle', ms: this.held ? 1e9 : 2500 }]);
  }
}
