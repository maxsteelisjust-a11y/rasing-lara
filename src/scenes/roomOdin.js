// Odin's life in a room of the house (rules: systems/odin.js, numbers: data/odin.js, picture: actors/Odin.js): he comes and goes by himself or trots in after Lara, does one thing at a time (odinActs.js, odinJokes.js,
// odinCare.js) with quiet stretches between, and makes way: never in front of Lara, off her bed and her sofa when she wants them, out of the bathroom when she needs the potty, out of the picture while a scene plays.
// Daddy's finger: anything else under it comes first, then him. A tap = what he needs, a bite while he begs, else a scratch.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { state } from '../core/state.js';
import { clock } from '../core/clock.js';
import { overlap } from '../core/layout.js';
import { herBox, hides } from '../core/cover.js';
import { pick, between, weighted } from '../core/random.js';
import { HOUSE } from '../data/rooms.js';
import { ODIN, LIFE, NIGHT, GAMES, CHANCES, SPOTS, BEG, CARE, FOOD } from '../data/odin.js';
import { ODIN_SEEN } from '../data/odinLines.js';
import { odin } from '../systems/odin.js';
import { OdinSpots } from '../systems/odinSpots.js';
import { decor } from '../systems/decor.js';
import { needs } from '../systems/needs.js';
import { potty } from '../systems/potty.js';
import { visitNow } from '../systems/atHome.js';
import { friends } from '../systems/friends.js';
import { panelOpen } from '../ui/dialogue.js';
import { toast } from '../ui/toast.js';
import { Odin, ODIN_IMAGES } from '../actors/Odin.js';
import { Turn, STOP } from './odinTurn.js';
import { ACTS } from './odinActs.js';
import { PLAY } from './odinJokes.js';
import { LOOKED_AFTER } from './odinCare.js';
import { OdinDish } from './odinDish.js';
import { thingsAbout } from './strolls.js';
import { taken } from './roomVisit.js';

const TICK_MS = 250, ASIDE_MS = 700, PLAYED_MS = 900;      // how often he looks about; he makes way at most this often; how long she is off again before a game is over
const AFTER_TOUCH = 5000;                  // Daddy is busy with Lara: so long nothing that takes her away from it
const time = odin.time = { now: 0, joke: 90000, play: 60000, calm: 0, move: 0 };   // his own clock, ms: it runs only while Daddy is in the house, and goes on from room to room

/** The pictures the house needs for him. */
export const odinImages = (place) => (HOUSE.includes(place) && odin.on ? ODIN_IMAGES : []);   // switched off: nothing of his is loaded, his bowl too comes only with him

export class RoomOdin {
  constructor(room) {
    Object.assign(this, { room, fig: null, turn: null, touched: null, hushed: false, wait: 0, asideAt: 0, todo: [], said: null });
    this.home = HOUSE.includes(room.place);
    if (CARE[odin.due]?.room !== room.place) odin.due = null;
    if (!this.home) return;
    const picks = Object.fromEntries(Object.keys(room.room.slots).map((s) => [s, decor.chosen(room.place, s)]));
    this.replan = () => { this.spots = new OdinSpots(room.place, room.room.floor, Object.fromEntries(Object.keys(picks).map((s) => [s, decor.chosen(room.place, s)])), (y) => room.props.laraHeightAt(y)); };
    this.replan();
    this.dish = null;
    const offs = [
      bus.on('prop:swapped', () => { this.replan(); this.makeWay(true); }),
      bus.on('odin:home', () => this.setting()),
      bus.on('potty:start', () => { odin.due = null; if (room.place === 'bathroom' && this.fig) this.run('leave', (t) => this.leave(t, 'run')); }),
      bus.on('care:start', (id) => { if (id === 'bath') { odin.due = null; this.want('bath', (t) => ACTS.bathWatch(t)); } }),
      bus.on('care:done', ({ id }) => { if (id === 'bath') this.want('notMe', ACTS.notMe); }),
      bus.on('cook:start', () => this.wantBeg(SPOTS.kitchen.cook)),
      bus.on('lara:eat', (e) => { if (!e.drink) this.wantBeg(room.room.meal || [room.lara.x, room.lara.y]); }),
      bus.on('bowl:go', () => { if (Math.random() < BEG.bowl) this.wantBeg([room.lara.x, room.lara.y]); }),
      bus.on('trick:done', (id) => { if (Math.random() < CHANCES.copycat) this.want('copycat', (t) => PLAY.copycat(t, id), 'copycat'); }),
      bus.on('sofa:left', () => { if (Math.random() < CHANCES.sofa) this.want('sofa', PLAY.sofa, 'sofa'); }),
    ];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); this.turn?.stop(); this.fig = null; });
    if (odin.on) this.arrive();
  }

  get active() { return this.room.odin === this && this.room.sys.isActive() && !this.room.leaving; }
  get dark() { const m = state.clock.minutes; return m >= NIGHT.from || m < NIGHT.to; }
  /** The room is somebody else's now: a scene, a screen, a minigame. */
  get still() { return this.hushed || this.room.meetings.running || panelOpen() || document.body.classList.contains('minigame'); }

  /** Would Lara have time for him: nothing asked of her, nothing she needs, no guest, no finger on the screen just now? */
  laraFree() {
    const { room } = this, { brain } = room;
    return !taken(brain) && !brain.held && !this.still && !potty.trip && !room.visit.on && !needs.lowest() && !clock.isBedtime() && room.time.now - (room.touch.downAt ?? -AFTER_TOUCH) > AFTER_TOUCH
      && !(String(brain.planOwner).startsWith('cosy:') && brain.busyWith(brain.planOwner));
  }

  // ---- where he can be --------------------------------------------------------------------------------
  /** Lara's place now, and the one she is walking to. */
  hers() { const { lara: L, brain, props } = this.room; return [L, brain.goal || brain.following].filter(Boolean).map((p) => herBox(p, props.laraHeightAt(p.y))); }
  /** Where she will pass on her way there. */
  path() {
    const { lara: L, brain, props } = this.room, to = brain.goal || brain.following;
    return to ? [0.25, 0.5, 0.75].map((k) => ({ x: L.x + (to.x - L.x) * k, y: L.y + (to.y - L.y) * k })).map((p) => herBox(p, props.laraHeightAt(p.y))) : [];
  }
  /** Who and what is about today: friends, their things, lost things. */
  around() {
    const { room } = this, boxes = Object.values(room.visitors.list).map((it) => { const b = it.img.getBounds(); return { x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }; });
    if (room.visit.thing) { const b = room.visit.thing.o.getBounds(); boxes.push({ x0: b.left, x1: b.right, y0: b.top, y1: b.bottom }); }
    return boxes.concat(thingsAbout(room));
  }
  find(pose, opts = {}) {
    const [her, goal] = this.hers(), avoid = [...this.around(), ...(goal ? [goal] : []), ...(opts.path || [])];
    return this.spots.find(pose, { avoid, her, ...opts });
  }
  /** Up on a seat (hers). */
  sit({ x, y, depth }) { this.fig.halt(); this.fig.seat = { depth }; this.fig.place(x, y); this.fig.hop(18); }

  // ---- coming and going -------------------------------------------------------------------------------
  /** Daddy has just come into this room. */
  async arrive() {
    const { room } = this, from = room.enter?.from;
    if (!odin.on) return;
    await ensure(ODIN_IMAGES);
    if (!this.active || !odin.on) return;
    this.setDish();
    if (this.fig) return;
    if (odin.here(room.place)) { this.appear(); return; }
    const tails = odin.doors(room.place).includes(from) && odin.room === from && !odin.ill() && !odin.sleeps && Math.random() < ODIN.follow.chance;
    this.next = time.now + (tails ? between(ODIN.follow.after) : between(ODIN.room.away));
    this.tail = tails;
  }

  /** His bowl stands in the kitchen as long as he lives here. */
  setDish() {
    if (!SPOTS[this.room.place].dish) return;
    this.dish ||= new OdinDish(this.room, () => this.tapDish());
    this.dish.show(true);
    this.dish.sync();
  }

  /** He is here already: asleep in the evening, sitting by the door when she comes home, else just there. */
  appear() {
    const { room } = this, nap = SPOTS[room.place].nap, ill = odin.ill(), pose = ill ? 'blanket' : odin.sleeps ? 'sleep' : 'sit';
    const at = this.find(pose, odin.glad ? { near: [room.lara.x, room.lara.y], from: 130 } : { list: ill || odin.sleeps ? nap : [] });
    if (!at) { this.next = time.now + 8000; return; }
    this.make(at, pose);
    this.fig.fade(true, 260);
    this.rest();
  }

  make(at, pose = 'sit') {
    this.fig = new Odin(this.room, at, () => this.tap());
    this.fig.mud = odin.muddy();
    this.fig.show(pose);
    this.fig.body.setAlpha(0);
    this.light();
    if (!state.odin.met) { state.odin.met = true; toast('This is Odin. He lives here. He won’t explain.', 4200); }
  }
  rest() { time.move = time.now + between(ODIN.room.stay); }

  /** Which way leads there: -1 | 1. */
  side(to) { const [name] = Object.entries(this.room.room.exits).find(([, e]) => e.to === to) || ['right']; return name === 'left' ? -1 : 1; }
  /** Through the door from the next room. */
  async enter(gait = 'walk') {
    const { room } = this, from = odin.doors(room.place).includes(odin.room) ? odin.room : pick(odin.doors(room.place));
    odin.go(room.place);
    const way = room.exits.entry({ side: this.side(from), from, y: room.room.floor.top + (room.room.floor.bottom - room.room.floor.top) * (0.3 + Math.random() * 0.4) });
    this.make([way.start.x, way.start.y], 'walk1');
    this.rest();
    const inout = odin.may('inout') && !this.tail && time.now > time.joke && Math.random() < CHANCES.inout;
    this.run('enter', async (t) => {
      this.fig.fade(true, 350);
      t.with = true;
      await t.walk(t.spot('sit', { near: [way.to.x, way.to.y] }) || [way.to.x, way.to.y], gait);
      t.with = false;
      if (inout) { this.joked('inout'); await PLAY.inout(t); } else await ACTS.sit(t, [4000, 8000]);
    });
  }
  /** Out through a door. to = the room next door. */
  async leave(t, gait = 'walk', to = odin.wander(this.room.place)) {
    const { room } = this, way = room.exits.entry({ side: this.side(to), from: to, y: this.fig.y });
    t.with = true;
    await t.walk([way.start.x, way.start.y], gait);
    odin.go(to);
    const f = this.fig;
    this.fig = null;
    f.fade(false, 260).then(() => f.destroy());
    this.next = time.now + between(ODIN.room.away);
    this.tail = false;
  }
  /** Gone at once (the setting, or a picture that needs him elsewhere). */
  drop() { this.next = time.now + between(ODIN.room.away); this.turn?.stop(); this.turn = null; const f = this.fig; this.fig = null; f?.fade(false, 300).then(() => f.destroy()); }

  setting() {
    if (!odin.on) { this.dish?.show(false); this.drop(); return; }
    odin.morning();
    odin.go(this.room.place);
    this.arrive();
  }

  /** A scene plays here: he steps out of the picture until it is over. */
  hush(on) {
    if (!this.home || this.hushed === on) return;
    this.hushed = on;
    if (!this.fig) return;
    if (on) { this.turn?.stop(); this.turn = null; this.fig.carry(null); this.fig.fade(false); return; }
    const at = this.find('sit');
    if (at) { this.fig.seat = null; this.fig.place(...at).show('sit'); this.fig.fade(true); } else this.drop();
  }

  // ---- one thing at a time ------------------------------------------------------------------------------
  async run(name, act, ...args) {
    this.turn?.stop();
    if (!this.fig) return;
    const t = this.turn = new Turn(this, name);
    this.fig.carry(null);
    this.fig.rest();
    try { await act(t, ...args); } catch (e) { if (e !== STOP) throw e; }
    if (!t.over) { t.over = true; t.clean(); }
    if (this.turn === t) this.turn = null;
  }

  /** Something has happened that he has an opinion on: next, if it is still fresh. joke = its name in JOKES. */
  want(name, act, joke = null) { if (this.fig && odin.on && !odin.ill() && (!joke || odin.may(joke))) this.todo.push({ name, act, joke, until: time.now + 6000 }); }
  wantBeg(at) { this.want('beg', (t) => ACTS.beg(t, { at })); }
  joked(id) { odin.joked(id); time.joke = time.now + between(ODIN.joke); time.calm = time.now + ODIN.calm; }

  /** What next? */
  choose() {
    const { room } = this, { brain } = room;
    odin.sleeps = brain.sleeping && this.dark;
    if (odin.ill()) return this.run('ill', room.place === 'lounge' ? LOOKED_AFTER.bed : async (t) => { await this.leave(t, 'walk', odin.doors(room.place)[0]); odin.go('lounge'); });
    if (brain.sleeping) return this.run('night', ACTS.night);
    if (odin.glad) { odin.glad = false; return this.run('welcome', ACTS.welcome); }
    const wish = this.todo.find((w) => w.until > time.now);
    this.todo = [];
    if (wish) { if (wish.joke) this.joked(wish.joke); return this.run(wish.name, wish.act); }
    if (state.odin.well === state.clock.day) { state.odin.well = 0; return this.run('zoomies', ACTS.house); }
    if (odin.muddy()) return this.run('sit', ACTS.stroll, [6000, 12000]);
    if (odin.stares()) { state.odin.stared = state.clock.day; return this.run('stare', LOOKED_AFTER.stare); }
    if (odin.thanks()) { state.odin.thanked = state.clock.day; return this.run('thanks', ACTS.thanks); }
    if (time.now > time.move) return this.run('leave', (t) => this.leave(t));
    const free = this.laraFree(), toy = state.bag.toys.length > 0;
    if (time.now > time.calm && !room.visit.on && !this.dark) {
      if (time.now > time.joke) {
        const list = odin.jokes(room.place, { free, toy });
        if (free && room.place === 'bedroom' && Math.random() < CHANCES.bed) { this.joked('bed'); return this.run('bed', PLAY.bed); }
        if (list.length) { const id = pick(list); this.joked(id); return this.run(id, PLAY[id]); }
      }
      if (free && time.now > time.play) { time.play = time.now + between(ODIN.play); time.calm = time.now + ODIN.calm; const id = pick(GAMES); return this.run(id, ACTS[id]); }
    }
    if (room.visit.on && this.begs !== room.visit.on.now && time.now > time.calm && room.visit.host) {   // somebody is visiting, and they might have food
      this.begs = room.visit.on.now;
      const who = room.visit.on.version.cast[0].who, { img } = room.visit.host;
      return this.run('beg', (t) => ACTS.beg(t, { at: [img.x, img.y], who }));
    }
    const act = weighted(Object.fromEntries(LIFE.map((x) => [x.act, this.dark ? x.night : x.day]))), l = LIFE.find((x) => x.act === act);
    return this.run(l.act, ACTS[l.act], l.ms);
  }

  /** On his way past, in front of her: he runs until he is there, however slowly he had set out. */
  hurry() {
    const { fig, room } = this, { way } = fig;
    if (fig.body.depth > room.lara.depth && hides(fig.box(), this.hers()[0]) > ODIN.hides) Object.assign(way, { gait: 'run', pace: Math.max(1, way.pace) });
  }

  /** He is in the way: a few steps aside, at a run while she walks herself. The bed and the sofa are hers as soon as she wants them. */
  makeWay(now = false) {
    const { fig, turn } = this, { brain } = this.room;
    if (fig) fig.friend = turn?.with ? this.room.lara : null;
    if (turn?.with && turn.joined && !turn.care && !brain.planOwner?.odin && (turn.alone = (turn.alone || 0) + TICK_MS) > PLAYED_MS) turn.with = false;      // she has had enough of the game: from here on he looks out for her again
    if (fig?.walking) this.hurry();
    if (!fig || fig.walking || (!now && time.now - this.asideAt < ASIDE_MS)) return;
    const seat = turn?.seat, box = fig.box();
    const onHer = seat && !turn.with && fig.body.depth >= this.room.lara.depth && hides(box, this.hers()[0]) > ODIN.hides;      // she is up there with him, for the TV perhaps
    const up = onHer || (seat === 'bed' && (brain.busyWith('bed') || brain.sleeping)) || (seat === 'sofa' && brain.busyWith('cosy:sofa'));
    const inWay = !turn?.with && !seat && (this.hers().some((h) => hides(box, h) > ODIN.hides) || (turn?.first !== false && this.around().some((b) => overlap(box, b, -12))));
    if (!up && !inWay) return;
    this.asideAt = time.now;
    this.run('aside', async (t) => {
      const lie = fig.lying && !up;
      if (!lie) fig.show('stand');
      const pose = lie ? fig.pose : 'sit', where = { near: [fig.x, fig.y], from: 40 }, at = t.spot(pose, { ...where, path: this.path() }) || t.spot(pose, where);
      if (at) await t.walk(at, 'run', brain.goal ? 1 : 0.65); else await this.leave(t);
      if (this.fig) await ACTS.sit(t, [5000, 9000]);
    });
  }

  // ---- what he needs --------------------------------------------------------------------------------------
  /** The small sign over his head, while it can be done. */
  sign() {
    const { fig, turn, room } = this, id = odin.need(), hungry = room.place === 'kitchen' && odin.hungry() && !needs.lowest() && !this.room.brain.sleeping;
    const what = turn?.care ? turn.care : this.still ? null : id ? [CARE[id].sign].flat()[0] : hungry ? FOOD.sign : null;
    if (what === fig.wants && (!what || fig.badge)) return;
    if (what && fig.badge && !fig.wants) return;       // something else is up just now
    if (what || fig.wants) fig.sign(what, 0, true);
  }

  // ---- Daddy's finger ---------------------------------------------------------------------------------------
  tap() {
    const { fig, turn } = this;
    if (!fig || this.still) return;
    bus.emit('tap');
    navigator.vibrate?.(10);
    if (this.touched) { this.touched('tap'); return; }
    if (turn?.care) { turn.early = true; return; }      // a quick finger: it counts for the next bit
    if (turn?.onTap) { turn.onTap(); return; }
    const id = odin.need();
    if (id) { this.care(id); return; }
    if (this.room.place === 'kitchen' && odin.hungry()) { this.run('food', LOOKED_AFTER.food); return; }
    if (turn?.asleep && !this.again()) { fig.shake(1.6, 2, 70); return; }      // one ear moves. That is all.
    this.pet();
  }
  /** Tapped again soon after? */
  again() { const soon = time.now - (this.petAt ?? -1e9) < ODIN.pet.again; this.petAt = time.now; return soon; }
  pet(belly = null) { const again = belly ?? (this.turn?.asleep || this.again()); this.run('pet', ACTS.pet, again); }
  /** A finger moving over him: strokes while he is being looked after, else a scratch. */
  stroke() { if (this.touched) this.touched('stroke'); else if (this.turn?.care) this.turn.early = true; else if (this.fig && !this.still && this.turn?.name !== 'pet' && !this.turn?.onTap) { this.again(); this.pet(false); } }

  /** Back again in a moment. */
  soon() { this.next = time.now + 4000; this.tail = true; }

  care(id) {
    if (CARE[id].room && CARE[id].room !== this.room.place) { LOOKED_AFTER.fetch(this, id); return; }
    this.run(id, LOOKED_AFTER[id]);
  }
  /** His own bowl. */
  async tapDish() {
    if (this.still || this.room.brain.sleeping) return;
    if (!odin.hungry()) { toast(state.odin.fed === state.clock.day ? 'Odin has eaten. He says he hasn’t.' : 'Odin’s bowl. He watches it.', 2600); return; }
    if (!this.fig) { this.tail = true; await this.enter('run'); if (!this.fig) return; }
    this.run('food', LOOKED_AFTER.food);
  }

  // ---- friends -----------------------------------------------------------------------------------------------
  /** Something a visiting friend says about him: once a visit, while he is in the room. */
  line(who) {
    const v = visitNow()?.now, seen = ODIN_SEEN[who];
    if (!seen || !this.fig || this.said === v || this.turn?.with || Math.random() < 0.35) return null;
    this.said = v;
    const n = (state.odin.heard[who] = (state.odin.heard[who] ?? -1) + 1), line = friends.voice(who, [seen.lines[n % seen.lines.length]])[0];
    this.run('seen', ACTS.seen, { x: this.room.visit.host.img.x, scene: seen.scene });
    return line;
  }
  /** A friend answers him, if they are not in the middle of something. */
  sayOf(who, line) { const { visit } = this.room; if (!visit.on || visit.playing || visit.talking || !visit.who(who)) return false; visit.speak(who, line); visit.rest(); return true; }

  // ---- every frame ---------------------------------------------------------------------------------------------
  light() { this.fig?.light(this.room.backdrop.night ?? 0, this.room.props.tintColor ?? 0xffffff); }

  update(dt) {
    if (!this.home || !odin.on) return;
    time.now += dt;
    this.light();
    this.fig?.update(dt);
    if ((this.wait -= dt) > 0) return;
    this.wait = TICK_MS;
    if (this.hushed || !this.active) return;
    this.dish?.sync();
    if (!this.fig) {
      if (this.next && time.now > this.next && !this.still && !potty.trip) this.come();
      return;
    }
    if (CARE[odin.due]?.room === this.room.place && this.turn?.name !== odin.due) { this.run(odin.due, LOOKED_AFTER[odin.due]); return; }
    if (this.fig.mud !== odin.muddy()) { this.fig.mud = odin.muddy(); this.fig.show(this.fig.pose); }
    if (odin.ill() && this.fig.pose !== 'blanket' && !['ill', 'poorly', 'aside'].includes(this.turn?.name)) { this.turn?.stop(); this.turn = null; }
    this.makeWay();
    this.sign();
    if (!this.turn && !this.still) this.choose();
  }

  /** Out of the picture until now: he looks in here, or goes on to another room. */
  come() {
    this.next = time.now + between(ODIN.room.away);
    if (odin.ill()) return;
    const bedside = this.room.brain.sleeping && odin.byHerBed();
    if (this.tail || bedside || Math.random() < ODIN.room.here) this.enter(this.tail ? 'run' : 'walk');
    else odin.go(odin.wander(odin.room));
  }
}
