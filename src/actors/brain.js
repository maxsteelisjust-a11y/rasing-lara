// Lara's brain: picks what she does on her own (data/behaviours.js), walks and runs, follows Daddy's
// taps and finger, naps, sleeps in her den at bedtime (or when Daddy puts the lights out), wakes in the morning, speaks up when a
// need is low and answers a tap or cuddle. What Daddy does most with her lately tints her own ideas (systems/habits.js). Stroking is actors/petting.js, tricks actors/tricks.js. After a Daddy command her own ideas come back after a few seconds.
import { state } from '../core/state.js';
import { clock, DAY } from '../core/clock.js';
import { needs } from '../systems/needs.js';
import { LOW } from '../data/needs.js';
import { BEHAVIOURS, REACTIONS, SLEEP, STEER } from '../data/behaviours.js';
import { SPEECH } from '../data/speech.js';
import { CUDDLE } from '../data/ring.js';
import { habits } from '../systems/habits.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = ([a, b]) => a + Math.random() * (b - a);
const gameNow = () => state.clock.day * DAY + state.clock.minutes;
const told = {};   // need → { asked, n }: she has said it; the next time in other words
const dist = (a, b) => Math.hypot(b.x - a.x, b.y - a.y);

export class Brain {
  constructor(scene, lara, room) {
    this.scene = scene;
    this.lara = lara;
    this.room = room;
    this.plan = [];       // steps still to do: { pose, ms, walk, run, fx, say, call }
    this.timer = 600;     // ms left on the current step
    this.goal = null;     // where she is walking to right now { x, y, run }
    this.following = null; // Daddy's finger while he holds the floor
    this.hopping = null;   // a hop from stone to stone under way (nothing steers her until she lands)
    this.sleeping = false;
    this.wokenAt = -Infinity;
    this.talkCd = 6000;
    this.last = null;
    if (state.lara.activity === 'sleeping') this.sleepNow(true);
  }

  get walking() { return !!this.goal; }

  update(dt) {
    this.talkCd -= dt;
    const L = this.lara;
    state.lara.x = Math.round(L.x); state.lara.y = Math.round(L.y); state.lara.facing = L.facing;
    if (this.hopping) return this.hopTick(dt);
    if (this.following) return this.followTick(dt);
    if (this.goal) return this.moveTick(dt);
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
    if (s.say) this.say(s.say);
    if (s.walk) { this.walkTo(s.walk, s.run); return; }
    if (s.pose) this.lara.setPose(s.pose);
    if (s.fx) this.room.fx(s.fx, this.lara);
    s.call?.();
  }

  /** Replace what she is doing. owner = who made the plan (a game can tell when it was interrupted). */
  setPlan(steps, owner = null) {
    this.stopWalk();
    this.plan = steps.filter(Boolean);
    this.planOwner = owner;
    this.timer = 0;
  }

  /** She goes and does what a finger asked for. An impatient finger on the same thing again, while the best of it is still to come, does not make her begin anew. */
  goDo(thing, steps, owner = null) {
    if (this.onWay(thing)) return;
    this.setPlan(steps, owner);
    this.going = { thing, plan: this.plan };
  }
  onWay(thing = this.going?.thing) { return !!this.going && this.going.thing === thing && this.going.plan === this.plan && this.plan.some((s) => s.call); }

  /** True while the plan made by `owner` is still running. */
  busyWith(owner) { return this.planOwner === owner && (this.plan.length > 0 || this.goal || this.timer > 0); }

  choose() {
    this.room.exits.letGo();   // her own idea: nothing Daddy pointed at earlier may take her out of the room
    const n = state.lara.needs, mood = needs.mood(), night = clock.sky().night > 0.5;
    for (const k in told) if (state.lara.needs[k] > LOW + 5) told[k].asked = false;   // he has looked after it
    const ok = BEHAVIOURS.filter((b) => {
      if (b.night !== undefined && b.night !== night) return false;
      if (b.act && !this.room.canAct?.(b.act)) return false;
      if (b.fav && !this.room.room.favourites?.length) return false;
      return Object.entries(b.when || {}).every(([k, [lo, hi]]) => { const v = k === 'mood' ? mood : n[k]; return v >= lo && v <= hi; });
    });
    const w = (b) => (b.weight + Object.entries(b.habit || {}).reduce((t, [kind, n]) => t + n * habits.pull(kind), 0)) * (b === this.last ? 0.3 : 1);
    const likely = ok.filter((b) => w(b) > 0);
    let r = Math.random() * likely.reduce((t, b) => t + w(b), 0);
    const b = likely.find((x) => (r -= w(x)) <= 0) || likely[0];
    this.last = b;
    if (b.act) { this.room.act(b.act); return; }
    if (b.fav) {   // a favourite spot of this room (rug, window, sunbeam, flowers): walk there and rest, doing its poses in turn
      const spots = this.room.room.favourites.filter((f) => f !== this.lastFav && !this.room.props.items[f.unless]);
      const free = spots.filter((f) => !(this.room.visitors?.cover(f) > 0));   // rather not resting in front of a visitor
      const f = this.lastFav = pick(free.length ? free : spots);
      this.setPlan([{ walk: { x: f.x, y: f.y } }, ...f.poses.map((pose) => ({ pose, ms: between(b.secs) * 1000, fx: pose === 'sniff' ? 'sniff_puff' : undefined }))]);
      return;
    }
    const low = needs.lowest();
    const wish = this.talkCd <= 0 ? this.wish(b.say || low) : null;
    const say = wish || (b.talk && Math.random() < 0.35 ? SPEECH[b.talk] : null);
    this.setPlan([
      b.walk && { walk: this.room.randomPoint() },
      { pose: b.pose, ms: between(b.secs) * 1000, fx: b.fx, say },
    ]);
  }

  /** What she says about a need that is low: once, sweetly; then only the picture by her head shows it, until he has looked after it. */
  wish(need) {
    if (!need) return null;
    const last = told[need], all = SPEECH.low[need];
    if (last?.asked) return null;
    const n = last ? last.n + 1 : Math.floor(Math.random() * all.length);
    return Object.assign([all[n % all.length]], { said: () => { told[need] = { asked: true, n }; } });   // counts once it is really said
  }

  say(lines) {
    if (!lines?.length) return;
    this.lara.say(pick(lines));
    lines.said?.();
    this.talkCd = 18000;
  }

  // ---- walking (a little every frame, so she can chase a moving finger) -----------------
  walkTo(p, run = false) {
    const L = this.lara;
    if (dist(L, p) < 6) return;
    this.goal = { x: p.x, y: p.y, run };
    L.face(p.x >= L.x ? 1 : -1);
    L.setPose(run ? 'run' : 'walk');
    L.trot(true, run);
  }

  moveTick(dt) {
    const L = this.lara, g = this.goal, w = this.room.via(L, g);   // w = g, or a bridge end or a corner on the way there
    const dx = w.x - L.x, dy = w.y - L.y, d = Math.hypot(dx, dy);
    const step = (g.run ? STEER.run : STEER.walk) * this.room.scaleAt(L.y) * dt / 1000;
    if (Math.abs(dx) > 3) L.face(dx);
    if (d <= step) { L.setPosition(w.x, w.y); if (w === g) this.stopWalk(); return; }
    L.setPosition(L.x + (dx / d) * step, L.y + (dy / d) * step);
  }

  stopWalk() {
    if (!this.goal) return;
    this.goal = null;
    this.lara.trot(false);
  }

  // ---- hopping over stepping stones (scenes/creek.js) ------------------------------------
  /** Hop through `points` one by one; `done` once she has landed on the last. */
  hopAcross(points, ms, done) {
    this.stopWalk();
    this.following = null;
    this.hopping = { points: [...points], ms, t: 0, from: null, done };
  }

  hopTick(dt) {
    const h = this.hopping, L = this.lara, to = h.points[0];
    if (!h.from) {
      h.from = { x: L.x, y: L.y };
      L.face(to.x >= L.x ? 1 : -1);
      L.setPose('run');
      L.hop(36);
    }
    h.t += dt;
    const k = Math.min(1, Math.max(0, (h.t / h.ms - 0.15) / 0.6));   // crouch, fly, land
    L.setPosition(h.from.x + (to.x - h.from.x) * k, h.from.y + (to.y - h.from.y) * k);
    if (h.t < h.ms) return;
    h.points.shift();
    h.from = null;
    h.t = 0;
    if (h.points.length) return;
    this.hopping = null;
    L.setPose('idle');
    h.done?.();
  }

  // ---- Daddy steering -------------------------------------------------------------------
  /** Daddy tapped the floor: trot there, wait a moment, then carry on with her own ideas. */
  command(p) {
    if (this.sleeping || this.hopping) return false;
    const far = dist(this.lara, p) > STEER.runFrom * 1.5;
    const say = this.talkCd <= 0 && Math.random() < STEER.comeChance ? SPEECH.come : null;
    this.setPlan([{ walk: p, run: far, say }, { pose: 'idle', ms: STEER.resumeMs }]);
    return true;
  }

  /** Daddy is holding the floor: follow the finger (called every frame while held). */
  followTo(p) {
    if (this.sleeping || this.hopping) return false;
    if (!this.following) { this.plan = []; this.planOwner = null; this.stopWalk(); }
    this.following = p;
    return true;
  }

  followTick(dt) {
    const L = this.lara, f = this.following, d = dist(L, f);
    if (d > STEER.near) {
      const run = d > STEER.runFrom || (this.goal?.run && d > STEER.near * 3);
      if (!this.goal || this.goal.run !== run) this.walkTo(f, run);
      else { this.goal.x = f.x; this.goal.y = f.y; }
      if (this.goal) this.moveTick(dt);
    } else if (this.goal || L.pose !== 'idle') { this.stopWalk(); L.setPose('idle'); }
  }

  /** Finger lifted: walk to where it was, then wait a moment. */
  endFollow() {
    const f = this.following;
    this.following = null;
    if (!f) return;
    this.setPlan([{ walk: f }, { pose: 'idle', ms: STEER.resumeMs }]);
  }

  // ---- sleep ----------------------------------------------------------------------------
  shouldSleep() {
    if (state.lara.needs.energy < SLEEP.napBelow) return true;
    return clock.isBedtime() && gameNow() - this.wokenAt > SLEEP.wokenAwake;
  }

  /** Off to the den. `say` = lines she says on the way (Daddy asked her to nap), else her own tired lines;
   *  `daddy` = Daddy's good night first (he tucks her in with the lamp). */
  goToBed(say = null, daddy = null) {
    this.nap = !clock.isBedtime();
    this.napEnds = this.nap && say ? gameNow() + SLEEP.minNap : 0;   // asked to nap: sleeps at least this long
    const den = this.room.denPoint();
    this.setPlan([
      daddy && { pose: 'idle', ms: 1300, call: () => this.lara.say(pick(daddy), 1500, true) },
      { say: say || (this.nap ? SPEECH.low.energy : SPEECH.bedtime), pose: 'yawn', ms: 1600 },
      den?.front && { walk: den.front },
      den && { walk: den },
      { pose: 'settle', ms: 1300 },
      { call: () => this.sleepNow() },
    ], 'bed');
  }

  sleepNow(instant = false) {
    this.stopWalk();
    this.following = null;
    this.plan = [];
    this.planOwner = null;
    this.sleeping = true;
    state.lara.activity = 'sleeping';
    if (instant) { const den = this.room.denPoint(); if (den) this.lara.setPosition(den.x, den.y); }
    if (instant && state.lara.lightsOut) { this.nap = !clock.isBedtime(); this.napEnds = gameNow() + SLEEP.minNap; }   // still tucked in
    this.lara.setPose('sleep');
    this.zTimer = 800;
  }

  sleepTick(dt) {
    this.zTimer -= dt;
    if (this.zTimer <= 0) {
      this.zTimer = 2600;
      if (!this.room.dreams?.showing) this.room.fx('sleep_zs', this.lara, 0.8);
    }
    const goal = this.nap ? SLEEP.napUntil : SLEEP.morningMin;
    if (!clock.isBedtime() && state.lara.needs.energy >= goal && gameNow() >= (this.napEnds || 0)) this.wake(false);
  }

  wake(byDaddy) {
    this.sleeping = false;
    state.lara.activity = 'awake';
    state.lara.lightsOut = false;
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

  /** After the app was hidden or closed: match what the save says she is doing now. */
  sync() {
    if (state.lara.activity === 'sleeping' && !this.sleeping) { this.nap = false; this.sleepNow(true); }
    else if (state.lara.activity === 'awake' && this.sleeping) this.wake(false);
  }

  /** Daddy opened the tap ring: she stops and tilts her head ("yes, Daddy?") while he picks. */
  listen(ms) { if (!this.sleeping && !this.busyWith('bed')) this.setPlan([{ pose: 'tilt', ms }, { pose: 'happy', ms: 600 }]); }

  /** A cuddle from the tap ring: a long happy pet with hearts (half the love while she sleeps, and she stays asleep). */
  cuddle() {
    state.stats.pets++;
    for (const [k, v] of Object.entries(CUDDLE.gain)) needs.add(k, this.sleeping ? v / 2 : v);
    navigator.vibrate?.(15);
    this.lara.squish();
    if (this.sleeping || this.busyWith('bed')) { this.room.fx(CUDDLE.fx, this.lara); return; }
    this.setPlan([{ pose: CUDDLE.pose, ms: CUDDLE.ms, fx: CUDDLE.fx, say: CUDDLE.say }, { pose: 'happy', ms: 900 }]);
  }

  greet() { if (!this.sleeping) { this.lara.say(pick(SPEECH.welcome)); this.talkCd = 12000; } }

  /** Stand still at the front (e.g. while the dress-up sheet is open). */
  hold(on) {
    this.held = on;
    if (this.sleeping) return;
    if (on) this.setPlan([{ walk: this.room.homePoint() }, { pose: 'idle', ms: 1e9 }]);
    else { this.plan = []; this.planOwner = null; this.timer = 600; }
  }

  /** Little happy hop to show off a new accessory. */
  showOff() {
    if (this.sleeping) return;
    this.setPlan([{ pose: 'happy', ms: 1100, call: () => this.lara.hop(30) }, { pose: 'idle', ms: this.held ? 1e9 : 2500 }]);
  }
}
