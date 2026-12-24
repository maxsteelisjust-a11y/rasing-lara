// A friend's visit in the room (data/visits.js, rules systems/visits.js). scenes/visitors.js puts the friend there and handles a tap on them (the talk); this file plays the rest: Lara runs up to
// them, they say their lines in bubbles, their one thing to tap (steps in the data), a picture on a painted piece meanwhile (open fridge, Vox on the TV), a tour, stepping aside for the potty,
// the goodbye. It never holds the room: Daddy can do anything meanwhile, and Lara only joins in while nothing else needs her.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { state } from '../core/state.js';
import { visits } from '../systems/visits.js';
import { visitNow, castNow } from '../systems/atHome.js';
import { friends } from '../systems/friends.js';
import { notices } from '../systems/notices.js';
import { WAYS_IN, VISIT_TEXT } from '../data/visits.js';
import { LOW } from '../data/needs.js';
import { drawBubble, BUBBLE } from '../actors/speechBubble.js';
import { splitMood, panelOpen } from '../ui/dialogue.js';
import { heartScenes } from '../ui/visitorTalk.js';
import { FLOOR_DEPTH } from './roomProps.js';

const TICK_MS = 700;
const IDLE_MS = [13000, 21000];       // between two things they say by themselves
const JOIN_CHANCE = 0.45;             // how often Lara comes to sit with them again after one
const LINE_MS = [1500, 52];           // a bubble stays this long, plus this per letter
const CUE_MS = 5200;                  // the thing to tap twinkles this often until Daddy has tapped it
const TOP_PX = 74;                    // CSS px at the top a bubble stays below (the bar)
const OWNER = 'visit';                // Lara's plans made here
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const between = ([a, b]) => a + Math.random() * (b - a);

/** Is Lara in the middle of something that is not hers to drop (a meal, a bath, a game, her bed, a talk)? Her own cosy spots and visits do not count. */
export const taken = (brain) => brain.sleeping || !!brain.hopping || !!brain.following
  || (!!brain.planOwner && brain.planOwner !== OWNER && !String(brain.planOwner).startsWith('cosy:') && brain.busyWith(brain.planOwner));

export class RoomVisit {
  constructor(room) {
    this.room = room;
    this.on = null;          // the visit shown here: visitNow()
    this.thing = null;       // the picture to tap
    this.fronts = [];        // parts of a painted look in front of the friend
    this.playing = false;    // steps are running
    this.hushed = false;
    this.turn = 0;           // how often the thing was tapped
    this.lastIdle = null;
    this.timer = room.time.addEvent({ delay: TICK_MS, loop: true, callback: () => this.tick() });
    const offs = [
      bus.on('visit:started', () => { room.visitors.sync(); this.tick(); }),
      bus.on('visit:over', () => { this.clear(); room.visitors.sync(); }),
      bus.on('potty:start', () => this.stepAside()),
      bus.on('sheet:closed', () => room.time.delayedCall(30, () => this.showStates(true))),   // the fridge sheet shuts the door: Gojo is still in there
    ];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); this.dead = true; });
    this.tick();
  }

  get active() { return !this.dead && this.room.sys.isActive() && !this.room.leaving; }
  /** The friend's place in scenes/visitors.js, once they stand there. */
  who(id) { return this.room.visitors.list[id]; }
  get host() { return this.who(this.on?.version.cast[0].who); }
  get talking() { return panelOpen() || castNow().some((c) => this.who(c.who)?.busy); }

  tick() {
    const { room } = this, now = visitNow();
    if (!this.active || this.hushed || this.playing) return;
    if (!now || now.room !== room.place) { if (now && visits.over()) visits.end('time'); return; }   // it ended while Daddy was in another room of the house
    if (!this.on) this.open(now);
    if (this.talking || !this.host || document.body.classList.contains('minigame')) return;
    if (visits.over()) { this.goodbye(); return; }
    this.showStates(true);
    if (state.lara.needs.bladder < LOW && this.stepAside()) return;
    if (taken(room.brain)) return;
    if (!this.on.now.met) { this.hello(); return; }
    if (room.time.now > this.idleAt) this.idle();
  }

  // ---- what is there while they are ---------------------------------------------------------------
  open(now) {
    this.on = now;
    this.idleAt = 0;
    this.showStates(true);
    const t = now.version.thing;
    if (t.img) this.putThing(t);
    visits.fresh = false;
    this.cue = this.room.time.addEvent({ delay: CUE_MS, loop: true, callback: () => { if (!this.turn && !this.hushed && !this.playing && this.on.now.met) this.room.fx('magic_twinkle', this.thingAt(), 0.7); } });
  }

  /** Their look on a painted piece; put back whenever something else (a sheet, one of Lara's TV shows) changed it. */
  showStates(on) {
    const list = Object.entries(this.on?.version.state || {});
    if (this.hushed && on) return;
    for (const [id, name] of list) if (!on || !(id === 'tv' && this.room.cosy.watching)) this.room.painted.setState(id, on ? name : null);
    if (!on) { this.fronts.forEach((off) => off()); this.fronts = []; }
    else if (!this.fronts.length) this.fronts = Object.entries(this.on?.version.before || {}).map(([id, share]) => this.room.painted.over(id, this.on.version.state[id], share, FLOOR_DEPTH + this.on.version.cast[0].at[1] + 1));
  }

  putThing(t) {
    const { room } = this;
    ensure(room, [t.img, ...t.taps.flat().map((s) => s.thing?.img).filter(Boolean)]).then(() => {
      if (!this.active || !this.on || this.thing) return;
      const o = room.add.image(0, 0, t.img).setOrigin(0.5, 1).setAlpha(0).setInteractive({ useHandCursor: true }).setData('tap', () => this.tap());
      const shadow = room.add.image(0, 0, 'contact-shadow').setAlpha(0);
      this.thing = { o, shadow, x: t.at[0], y: t.at[1], up: t.hover || 0, size: t.size, bob: 0 };
      this.dress(t.img);
      room.tweens.add({ targets: o, alpha: this.hushed ? 0 : 1, duration: 500 });
      room.tweens.add({ targets: shadow, alpha: this.hushed ? 0 : 0.3, duration: 500 });
      if (t.hover) this.bobbing = room.tweens.add({ targets: this.thing, bob: 8, duration: 1300, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onUpdate: () => this.lay() });
    });
  }

  /** The thing's picture, with a tap area that suits a thumb. */
  dress(img) {
    const { o } = this.thing;
    o.setTexture(img);
    this.lay();
    const pad = Math.max(0, (76 / o.scale - Math.min(o.width, o.height)) / 2);
    o.input.hitArea.setTo(-pad, -pad, o.width + pad * 2, o.height + pad * 2);
  }

  /** Where the thing is drawn: on the floor at (x, y), `up` above it. */
  lay() {
    const { o, shadow, x, y, up, size, bob } = this.thing, tall = size * this.room.props.laraHeightAt(y);
    o.setScale(tall / o.height).setPosition(x, y - up - bob).setDepth(FLOOR_DEPTH + y).setTint(this.room.props.tintColor ?? 0xffffff);
    shadow.setPosition(x, y - 2).setDepth(FLOOR_DEPTH + y - 1).setDisplaySize(o.displayWidth * 0.85, o.displayWidth * 0.2);
  }

  /** The middle of the thing (or of the painted piece that is it). */
  thingAt() {
    if (this.thing) return { x: this.thing.x, y: this.thing.y - this.thing.up - this.thing.o.displayHeight / 2 };
    const [x0, y0, x1, y1] = this.room.painted.defs[this.on.version.thing.painted]?.box || [0, 0, 720, 1600];
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2 };
  }

  /** Everything of the visit goes; the room is as it was. */
  clear() {
    this.showStates(false);
    this.bubble?.destroy(); this.bubble = null;
    this.cue?.remove(); this.bobbing?.stop();
    if (this.thing) { const { o, shadow } = this.thing; o.disableInteractive(); this.room.tweens.add({ targets: [o, shadow], alpha: 0, duration: 400, onComplete: () => { o.destroy(); shadow.destroy(); } }); }
    this.on = this.thing = null;
  }

  /** A scene plays in this room: they and their thing step out of the picture until it is over. */
  hush(on) {
    if (on) this.showStates(false);
    this.hushed = on;
    this.bubble?.destroy(); this.bubble = null;
    if (!this.thing) return;
    const { o, shadow } = this.thing;
    o.input.enabled = !on;
    this.room.tweens.add({ targets: o, alpha: on ? 0 : 1, duration: 400 });
    this.room.tweens.add({ targets: shadow, alpha: on ? 0 : 0.3, duration: 400 });
  }

  // ---- the course of it -------------------------------------------------------------------------
  /** Run some steps one after another; nothing else of the visit happens meanwhile. */
  async play(steps) {
    this.playing = true;
    try { for (const s of steps) { if (!this.active || !this.on || this.hushed) return; await this.step(s); } } finally { this.playing = false; }
  }

  /** Lara notices them: she runs up, they say hello, and it counts (friendship and fun, once). */
  async hello() {
    const { room } = this, { version, now } = this.on;
    room.exits.letGo();
    room.lara.say(VISIT_TEXT.came, 1300);
    await this.play([{ lara: 'happy', go: 'friend', fx: 'happy_bounce', ms: 500 }, ...(now.way ? [{ say: version.cast[0].who, line: version.way.idle[0] }] : version.hello)]);
    if (!this.active || !this.on || this.on.now !== state.visits.now) return;
    this.rest();
    this.join();
    const reached = visits.meet().filter(([, list]) => list.length);
    for (const [id, list] of reached) await heartScenes(id, list);
  }

  rest() { this.idleAt = this.room.time.now + between(IDLE_MS); }

  /** Lara sits down with them for a while. */
  join() {
    const { room } = this, { brain } = room;
    if (taken(brain) || !this.host) return;
    const p = room.visitors.besidePoint(this.on.version.cast[0].who), x = this.host.img.x;
    brain.setPlan([{ walk: p }, { call: () => room.lara.face(x - room.lara.x) }, ...this.on.version.join.map((s) => ({ ...s }))], OWNER);
  }

  /** They say something by themselves: a line of the visit, the next stop of a tour, or something they noticed about Lara. */
  async idle() {
    const { version, now } = this.on, first = version.cast[0].who, way = now.way && version.way;
    this.rest();
    const seen = notices.line(first);
    if (seen) await this.play([{ say: first, line: seen, heard: true }]);
    else if (version.tour && !way) {
      const stop = version.tour[this.stop = ((this.stop ?? -1) + 1) % version.tour.length];
      this.playing = true;
      this.host.busy = true;
      try { await this.room.visitors.glide(first, stop.at); } finally { this.playing = false; if (this.active && this.host) this.host.busy = false; }
      if (!this.active || !this.on) return;
      this.room.visitors.fit(first); this.room.visitors.mark(first);
      await this.play([{ say: first, line: stop.line, pose: stop.sprite }]);
    } else {
      const all = (way ? way.idle : version.idle).filter((l) => state.friends[l.who || first]?.met), line = pick(all.filter((l) => l !== this.lastIdle));
      this.lastIdle = line;
      await this.play([{ say: line.who || first, line: line.who ? line.line : line }]);
    }
    if (this.on && this.active && !this.talking && Math.random() < JOIN_CHANCE) this.join();
  }

  /** Is this painted piece theirs now? Then the tap is the visit's. */
  takes(id) {
    if (this.hushed || !this.on || this.on.version.thing.painted !== id) return false;
    this.tap();
    return true;
  }

  /** Daddy tapped the thing. */
  async tap() {
    if (this.playing || this.talking || !this.on?.now.met || this.room.brain.sleeping) return;
    const { taps } = this.on.version.thing;
    navigator.vibrate?.(12);
    await this.play(taps[this.turn++ % taps.length]);
    if (this.on) this.rest();
  }

  /** Lara needs the potty: off the lid at once, complaining. */
  stepAside() {
    if (!this.on || !visits.makeWay()) return false;
    const { version } = this.on, { who } = version.cast[0], it = this.who(who);
    if (it) { clearTimeout(it.back); this.room.visitors.settle(who); }
    this.speak(who, version.way.line);
    this.rest();
    return true;
  }

  /** The hour is over: a goodbye, and off through the door. Nobody makes a fuss while she sleeps. */
  async goodbye() {
    const { room } = this, { version } = this.on, cast = castNow().map((c) => c.who).filter((id) => this.who(id));
    if (!room.brain.sleeping) await this.play([...version.bye, { lara: 'paw', line: 'Bye bye!', ms: 700 }]);
    if (!this.active || !this.on) return;
    this.playing = true;
    try {
      for (const id of cast) this.who(id).busy = true;
      this.showStates(false);
      await Promise.all(cast.map((id) => this.off(id)));
    } finally { this.playing = false; }
    if (this.active && visitNow()) visits.end('time');
  }

  async off(id) {
    const { visitors, place } = this.room, it = this.who(id);
    if (it.up) await visitors.glide(id, castNow().find((c) => c.who === id).up, true);
    await visitors.glide(id, WAYS_IN[place]);
  }

  // ---- one step ---------------------------------------------------------------------------------
  async step(s) {
    const { room } = this;
    if (s.thing) this.move(s.thing);
    if (s.fx && !s.lara) room.fx(s.fx, this.thingAt(), 1.2);
    if (s.say) await this.line(s);
    else if (s.lara) await this.lara(s);
    else await wait(s.ms ?? 450);
  }

  async line({ say: id, line, pose, heard }) {
    if (id !== 'tv' && !state.friends[id]?.met) return;
    const text = id === 'tv' ? line : heard ? line : friends.voice(id, [line])[0], ms = LINE_MS[0] + text.length * LINE_MS[1];
    if (pose) this.room.visitors.pose(id, pose, ms);
    this.speak(id, text, ms);
    await wait(ms);
  }

  /** What Lara does; skipped when something else needs her by now. */
  async lara({ lara: pose, go, line, fx, ms = line ? 1700 : 1000 }) {
    const { room } = this, { brain } = room;
    if (taken(brain)) return;
    const at = go && this.near(go), to = go === 'friend' ? this.host?.img.x : this.thingAt().x;
    let there = !at;
    brain.setPlan([at && { walk: at, run: true }, { pose, ms, fx, say: line ? [line] : null, call: () => { there = true; if (to !== undefined && (go || pose === 'howl')) room.lara.face(to - room.lara.x); if (pose === 'pounce' || pose === 'celebrate') room.lara.hop(26); } }, { pose: 'idle', ms: 1600 }], OWNER);
    for (let t = 0; !there && t < 4000 && this.active && brain.busyWith(OWNER); t += 100) await wait(100);
    await wait(Math.min(ms, 1700));
  }

  /** A free spot beside the thing, on her side of it, or beside the friend. */
  near(go) {
    const { room } = this, L = room.lara;
    if (go === 'friend') return this.host && room.visitors.besidePoint(this.on.version.cast[0].who);
    const { x } = this.thingAt(), y = this.thing?.y ?? room.lara.y, gap = room.props.laraHeightAt(y) * 0.52 + (this.thing?.o.displayWidth || 0) / 2;
    const spots = [L.x < x ? -1 : 1, L.x < x ? 1 : -1].map((side) => room.visitors.inside({ x: x + side * gap, y: y + 8 }));
    return room.visitors.cover(spots[1]) < room.visitors.cover(spots[0]) ? spots[1] : spots[0];
  }

  /** The thing changes: another picture, another spot, higher or lower, a hop. */
  move({ img, to, up, hop = 0 }) {
    const { thing: th, room } = this;
    if (!th) return;
    if (img) this.dress(img);
    const from = { x: th.x, y: th.y, up: th.up }, goal = { x: to?.[0] ?? th.x, y: to?.[1] ?? th.y, up: up ?? th.up }, t = { k: 0 };
    room.tweens.add({ targets: t, k: 1, duration: to ? 620 : 420, ease: 'Sine.easeInOut', onUpdate: () => {
      if (this.thing !== th) return;
      th.x = from.x + (goal.x - from.x) * t.k; th.y = from.y + (goal.y - from.y) * t.k;
      th.up = from.up + (goal.up - from.up) * t.k + Math.abs(Math.sin(t.k * Math.PI * (to ? 2 : 1))) * hop;
      th.o.setAngle(to ? (goal.x - from.x) * t.k * 3 % 360 * (hop < 20 ? 1 : 0) : 0);
      this.lay();
    }, onComplete: () => { if (this.thing === th) { th.up = goal.up; th.o.setAngle(0); this.lay(); } } });
  }

  // ---- bubbles ------------------------------------------------------------------------------------
  /** Where a speaker's head is. */
  head(id) {
    if (id === 'tv') { const p = this.thingAt(); return { x: p.x, y: p.y - 60 }; }
    const { img } = this.who(id), a = (img.angle * Math.PI) / 180;
    return { x: img.x + Math.sin(a) * img.displayHeight, y: img.y - Math.cos(a) * img.displayHeight };
  }

  /** A bubble over somebody's head, kept on the screen and below the top bar. */
  speak(id, text, ms = LINE_MS[0] + text.length * LINE_MS[1]) {
    const { room } = this, cam = room.cameras.main, view = cam.worldView;
    if (id !== 'tv' && !this.who(id)) return;
    this.bubble?.destroy();
    const h0 = this.head(id), probe = drawBubble(room, splitMood(text)[1], BUBBLE.friend, 280), { w, h } = probe;
    probe.parts.forEach((o) => o.destroy());
    const x = Phaser.Math.Clamp(h0.x, view.left + w / 2 + 10, view.right - w / 2 - 10), top = view.top + (TOP_PX * room.cam.k()) / cam.zoom;
    const y = Math.max(h0.y - h / 2 - 20, top + h / 2), { parts } = drawBubble(room, splitMood(text)[1], BUBBLE.friend, 280, Phaser.Math.Clamp(h0.x - x, -w / 2 + 30, w / 2 - 30));
    const b = this.bubble = room.add.container(x, y, parts).setDepth(20001).setScale(0.5);
    const off = [x - h0.x, y - h0.y], follow = () => { if (this.who(id)?.img.active) { const p = this.head(id), v = cam.worldView; b.setPosition(Phaser.Math.Clamp(p.x + off[0], v.left + w / 2 + 10, v.right - w / 2 - 10), p.y + off[1]); } };   // they may be walking
    if (id !== 'tv') { room.events.on('update', follow); b.once('destroy', () => room.events.off('update', follow)); }
    room.tweens.add({ targets: b, scale: 1, duration: 240, ease: 'Back.easeOut' });
    room.time.delayedCall(ms - 150, () => { if (this.bubble !== b) return; this.bubble = null; room.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }
}
