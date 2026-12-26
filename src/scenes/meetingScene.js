// Meeting scenes in a room (data/meetings.js, systems/meetings.js): a "!" marks a meeting that is due in this zone (tap
// it to start; an `auto` one starts by itself), a tapped TV can start one too. The scene plays its steps:
// people appear and change pictures, the dialogue panel, Lara poses and trots, two tiny minigames (scenes/sceneGames.js)
// and the acting bits of scenes/sceneProps.js. A clear layer keeps taps off the room meanwhile.
// Afterwards the visitor is unlocked (systems/meetings.js). A quest's `found` scene plays the same way and ends in the hand-in; so do the 8 and 10 heart scenes, movie night, the picnic and the circus's own story.
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { allSteps } from '../core/sceneSteps.js';
import { meetings } from '../systems/meetings.js';
import { friends } from '../systems/friends.js';
import { MEETINGS, ACTORS, QUEST_SCENES } from '../data/meetings.js';
import { VISITORS, FRIENDSHIP } from '../data/visitors.js';
import { personOf } from '../data/residents.js';
import { STORY_TEXT } from '../data/circusStory.js';
import { circusStory } from '../systems/circusStory.js';
import { JOB_TEXT } from '../data/presentJob.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { standScale, besideGap } from './figures.js';
import { openPanel, closePanel, panelOpen, say } from '../ui/dialogue.js';
import { handIn, heartScenes, partyScenes } from '../ui/visitorTalk.js';
import { addNote } from '../ui/notes.js';
import { puppetShows } from '../systems/puppetShows.js';
import { PUPPET_SHOWS } from '../data/puppetShows.js';
import { bigScenes } from '../systems/bigScenes.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { crossover } from '../systems/crossover.js';
import { CROSS } from '../data/crossScenes.js';
import { whereabouts } from '../systems/whereabouts.js';
import { groupEvents } from '../systems/groupEvents.js';
import { GROUP_EVENTS, EVENT_TEXT } from '../data/groupEvents.js';
import { LAMP_POST } from './sceneProps.js';
import { playStep } from './sceneStep.js';
import { QUEST_ITEMS } from '../data/questItems.js';
import { questBeats } from '../systems/questBeats.js';
import { SPOT } from '../data/questTwists.js';
import { jobMarks } from './presentJobScenes.js';
import { toast, news } from '../ui/toast.js';

const CHECK_MS = 3000;
const AUTO_MS = 1300;       // an `auto` meeting starts once she has walked in
const SHOW = 'puppets', STORY = 'circus_story';       // the marks and the running names of a puppet story and of the circus's own story
const HOLD = { meeting: true };
const PAUSE = 40000;        // a friend's moment that is owed comes no sooner than this after the last scene
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class MeetingScenes {
  constructor(room) {
    this.room = room;
    this.marks = {};          // meeting id → "!" text
    this.actors = {};
    this.running = null;
    this.dugAt = null;          // the crack she has just dug up, until its find card is gone
    this.calmFrom = 0;
    this.autoSet = new Set();   // `auto` meetings already timed to start in this room
    this.timer = room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => { this.sync(); this.arrived(); } });
    const offs = [
      bus.on('prop:tv', () => { const id = meetings.forProp('tv', room.place); if (id) this.run(id); else room.cosy.daddy('tv'); }),
      bus.on('finds:done', () => { const p = this.dugAt; this.dugAt = null; if (p) this.playBeat(p); }),
    ];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); this.layer?.remove(); closePanel(); if (this.running) whereabouts.comeOver(null); });
    room.time.delayedCall(AUTO_MS, () => this.arrived());
    this.sync();
  }

  /** Something has the screen already: a talk, a sheet, a card, a lesson. */
  taken() { return panelOpen() || !!document.querySelector('.sheet, .reveal, .bigmoment, .duel, .digtap, .cupshow, body.minigame'); }

  /** A quest asked her to come here: its scene plays once she has walked in, or as soon as she is awake and nothing else is on the screen. */
  arrived() {
    if (this.room.leaving || this.taken()) return;
    const who = friends.visiting(this.room.place);
    if (who) this.playQuest(who); else if (!this.dugAt && !this.running && !this.room.digs?.busy && questBeats.owed(this.room.place)) this.playBeat(SPOT); else this.playCross();
  }

  /** "!" over each meeting due in this zone, a mask over the Stage while Pierrot has a new puppet story, a get-together's own picture, the Present Job. */
  sync() {
    if (this.running) return;
    const sc = this.room, want = this.wanted();
    for (const id of Object.keys(this.marks)) if (!want[id]) { this.marks[id].destroy(); delete this.marks[id]; }
    for (const [id, m] of Object.entries(want)) {
      if (m.auto && !this.autoSet.has(id)) {
        this.autoSet.add(id);
        sc.time.delayedCall(AUTO_MS, () => {
          if (sc.leaving || sc.brain.sleeping) return;
          if (this.taken()) this.autoSet.delete(id); else this.wanted()[id]?.go();   // busy just now: try again in a moment
        });
      }
      this.mark(id, m.at, m.go, m.icon);
    }
  }

  /** What is waiting in this place now: { id: { at, go, icon ("!" when it has none), auto } }. */
  wanted() {
    const { place } = this.room, story = circusStory.due(place), tale = story && { at: story.at, go: () => this.playStory(), auto: story.auto };
    if (tale?.auto) return { [STORY]: tale };                    // the first scene of the circus comes before anything else there
    const big = bigScenes.here(place).filter((id) => BIG_SCENES[id].mark), out = {};
    for (const id of big) out[id] = { at: BIG_SCENES[id].mark, go: () => this.playBig(id), icon: '💗' };
    for (const id of groupEvents.here(place)) out[id] = { at: GROUP_EVENTS[id].mark, go: () => this.playParty(id), icon: GROUP_EVENTS[id].icon };
    if (!big.length && puppetShows.due(place)) out[SHOW] = { at: PUPPET_SHOWS.mark.at, go: () => this.playShow(), icon: PUPPET_SHOWS.mark.icon };
    for (const id of meetings.dueHere(place)) out[id] = { at: MEETINGS[id].at, go: () => this.run(id), auto: MEETINGS[id].auto };
    if (tale && !meetings.dueHere(place).length) out[STORY] = tale;   // first she gets to know whoever stands there
    return Object.assign(out, jobMarks(this));
  }

  /** A bobbing mark at a spot: tap it and Lara trots over, then `go`. */
  mark(id, [x, y], go, icon = '!') {
    if (this.marks[id]) return;
    const sc = this.room, look = icon === '!' ? { fontSize: '40px', stroke: '#d9789f' } : { fontSize: '66px', stroke: '#fff3f8' };   // a picture needs more room than a "!"
    const t = sc.add.text(x, y - 40, icon, { fontFamily: 'Trebuchet MS', fontStyle: 'bold', color: '#ffffff', strokeThickness: 9, padding: { x: 4, y: 6 }, ...look })
      .setOrigin(0.5, 1).setDepth(20000).setInteractive({ useHandCursor: true }).setData('tap', () => this.walkTo([x, y], go, id));
    t.input.hitArea.setTo(-30, -20, t.width + 60, t.height + 50);
    sc.tweens.add({ targets: t, y: t.y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.marks[id] = t;
  }

  walkTo([x, y], go, id = go) {
    const sc = this.room;
    if (this.running || sc.touch.asleep()) return;
    sc.brain.goDo(id, [{ walk: sc.clampToFloor({ x, y: y + 70 }) }, { pose: 'tilt', ms: 400, call: go }]);
  }

  imagesOf(m) {
    const keys = [], steps = allSteps(m.steps);   // also of the ways Daddy may choose, and of what comes of a tap
    for (const s of steps) {   // a person's standing picture (it gives the scale) and the ones this scene shows
      const who = s.actor || s.sprite?.actor, v = personOf(who);
      if (v) keys.push(v.sprites.idle, this.spriteKey(who, s.actor ? s.sprite : s.sprite.name), v.portrait);
      if (s.chase) keys.push(this.spriteKey(s.chase, 'trot'));
    }
    for (const s of steps) if (s.actor && ACTORS[s.actor]) keys.push(...Object.values(ACTORS[s.actor].sprites));
    for (const s of steps) { const pic = s.toss || s.lay || s.don || s.img || s.held || s.give || s.poster; if (pic) keys.push(pic); }
    for (const s of steps) { for (const w of s.with || []) if (w.img) keys.push(w.img); if (s.mounds) keys.push(ACTORS.heap.sprites.idle); }
    for (const s of steps) { if (s.fx) keys.push(`fx/${s.fx}`); if (s.item || s.carry) keys.push(QUEST_ITEMS[s.item || s.carry].img); if (s.papers) keys.push(QUEST_ITEMS.flyer.img); if (s.post) keys.push(LAMP_POST); if (s.puppets) keys.push(...s.puppets); }
    return keys;
  }

  async run(id) {
    if (this.running || !meetings.waiting().includes(id)) return;
    const m = MEETINGS[id];
    this.marks[id]?.destroy(); delete this.marks[id];
    if (meetings.isAgain(id)) toast(m.again.title, 2200);
    const known = friends.of(m.who).met;
    await this.stage(id, m, async () => {
      const r = meetings.finish(id);
      const names = [m.who, m.also].filter(Boolean).map((who) => VISITORS[who].name).join(' and ');
      if (!r.again) news(`💗 ${known ? `Lara and ${names}` : `Lara met ${names}! First heart`}${r.coins ? ` · +${r.coins} 🪙` : ''}`, 2800);
      if (m.result?.job) news(JOB_TEXT.start, 3800);
      const q = m.result?.quest && friends.quest(m.who);
      if (q) news(`📜 New quest: ${q.title}. ${q.hint}`, 3800);
    });
  }

  /** Everything a quest asks for is there (found, visited, or learned: then the talk starts it): its little scene, then the hand-in on the spot. */
  async playQuest(who) {
    const q = friends.quest(who), scene = q && QUEST_SCENES[q.found];
    if (this.running || !scene || friends.questState(who) !== 'ready' || this.room.brain.sleeping) return;
    await this.stage(q.found, scene, async () => {
      this.openFor(who);
      await handIn(who, () => this.clearLayer());   // a card reveal needs the screen to itself
    });
  }

  /** Whoever has a word with her before she digs (Gojo's three mounds). True = now she may dig. */
  async beforeDig(crack) {
    const b = questBeats.before(this.room.place);
    if (!b) return true;
    if (this.running) return false;
    let ready = false;
    crack.setVisible(false);
    await this.stage(b.key, { who: b.who, steps: b.steps([crack.x, crack.y]), over: b.cast }, () => { ready = true; });
    if (crack.active) crack.setVisible(true);
    return ready;
  }

  /** The moment a friend has at a find, at the crack p; never right after another scene: then it waits its turn. */
  async playBeat(p) {
    const b = questBeats.owed(this.room.place), { brain, time } = this.room;
    if (!b || this.running || brain.sleeping || time.now < this.calmFrom || this.taken()) return;
    await this.stage(b.key, { who: b.who, steps: b.steps(p), over: b.cast }, () => questBeats.seen(b.who));
  }

  /** ▶ Again (the friend's page): a finished quest's scene once more, for fun. */
  async playAgain(quest) {
    const s = questBeats.whole(quest);
    if (this.running || this.room.brain.sleeping) return;
    await this.stage(`again ${quest}`, { who: s.who, steps: s.steps, over: s.cast }, () => {});
  }

  /** A friend's 8 or 10 heart scene (data/bigScenes.js): a tap on them, or on the 💗 where they wait. */
  async playBig(id) {
    const s = BIG_SCENES[id];
    if (this.running || this.room.brain.sleeping || bigScenes.due(s.who) !== id) return;
    this.marks[id]?.destroy(); delete this.marks[id];
    await this.stage(id, s, () => {
      const coins = bigScenes.finish(id);
      addNote('💗', s.note);
      news(`💗 ${s.title} · +${coins} 🪙`, 2800);
    });
  }

  /** The friends among themselves (data/crossScenes.js): begins by itself once Lara has been standing about for a while, nobody is busy and nothing else in this place waits for her. */
  async playCross() {
    const sc = this.room, id = !this.running && crossover.due(sc.place), { brain, visitors, residents, time } = sc;
    const calm = id && !brain.sleeping && !brain.following && !(brain.planOwner && brain.busyWith(brain.planOwner)) && !residents?.playing && !Object.keys(this.wanted()).length
      && !Object.values(visitors.list).some((it) => it.busy || it.mark) && !document.querySelector('.cupshow, .shift, .journal, .ask-card');
    if (!calm) { this.calmAt = null; return; }
    this.calmAt ??= time.now;
    if (time.now - this.calmAt < CROSS.calm) return;
    const steps = crossover.steps(id);
    await this.stage(id, { steps, over: crossover.cast(id) }, () => addNote(...crossover.finish(id)));
  }

  /** Pierrot's puppet story of the day (data/puppetShows.js), then his last word, a little friendship and any heart scene it reached. */
  async playShow() {
    const show = puppetShows.due(this.room.place), who = PUPPET_SHOWS.who, T = PUPPET_SHOWS.text;
    if (this.running || !show || this.room.brain.sleeping) return;
    this.marks[SHOW]?.destroy(); delete this.marks[SHOW];
    await this.room.residents.host('puppetBefore');
    if (this.running || !this.room.sys.isActive()) return;
    toast(T.starts(show.icon, show.title), 2200);
    await this.stage(SHOW, { who, steps: show.steps, stay: ['jester'], first: () => this.room.residents.watch() }, async () => {
      this.room.residents.hush(true);   // the Jester goes to write his notes: the last word is for Lara alone
      const list = friends.addPoints(who, puppetShows.finish());
      addNote(show.icon, T.note(show.title));
      this.clearLayer();   // a card reveal needs the screen to itself
      await heartScenes(who, list, friends.voice(who, [show.last])[0], 'happy');
    });
    await this.room.residents.host('puppetAfter');
  }

  /** The circus's own story: the part that is due here (data/circusStory.js), then what comes with it. */
  async playStory() {
    const part = circusStory.due(this.room.place);
    if (this.running || !part || this.room.brain.sleeping) return;
    this.marks[STORY]?.destroy(); delete this.marks[STORY];
    this.picked = null;
    await this.stage(STORY, { who: part.who, steps: circusStory.steps(part) }, async () => {
      const r = circusStory.finish(this.picked);
      if (part.done) news(part.done, 3800);
      if (!r) return;
      addNote(...r.note);
      if (r.first) news(STORY_TEXT.ticketGot, 3600);
      if (r.coins) news(STORY_TEXT.done(r.title, r.coins), 3200);
      this.clearLayer();   // a card reveal needs the screen to itself
      if (r.scenes.length || r.finds.length) await heartScenes('pierrot', r.scenes, null, 'happy', r.finds);
    });
  }

  /** Movie night or the picnic (data/groupEvents.js): everybody Lara knows is there, so nobody is alone with her. Then friendship for all of them, with any heart scenes and presents it brought. */
  async playParty(id) {
    if (this.running || this.room.brain.sleeping || !groupEvents.here(this.room.place).includes(id)) return;
    const e = GROUP_EVENTS[id], cast = groupEvents.cast();
    this.marks[id]?.destroy(); delete this.marks[id];
    friends.party = true;
    try {
      await this.stage(id, { steps: groupEvents.steps(id, cast) }, async () => {
        const r = groupEvents.finish(id, cast);
        addNote(e.icon, r.first ? e.note.first : e.note.again);
        news(EVENT_TEXT.done(e.name, r.coins), 2800);
        this.clearLayer();   // a reveal needs the screen to itself
        await partyScenes(r.scenes);
      });
    } finally { friends.party = false; }
  }

  clearLayer() { this.layer?.remove(); this.layer = null; }

  /** A moment to look; a tap skips it. */
  rest(t) {
    const { layer } = this;
    if (!layer) return wait(t);
    return new Promise((r) => { const done = () => { clearTimeout(end); layer.removeEventListener('pointerdown', done); r(); }, end = setTimeout(done, t); layer.addEventListener('pointerdown', done); });
  }

  /** The dialogue panel for a visitor, placed so it does not hide them. */
  openFor(who) {
    const v = personOf(who), a = this.actors[who], hearts = VISITORS[who] ? { hearts: friends.hearts(who), max: FRIENDSHIP.max } : { max: 0 };   // the two of the circus have none to count
    openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, ...hearts, feet: a ? this.room.screenPoint(a).y : 0 });
  }

  /** Their lines in the open panel. */
  speak(who, lines, mood) { return say(VISITORS[who] ? friends.voice(who, lines) : lines, mood); }

  /** Play a scene's steps with the room held still, then `after`. scene.stay = who of the circus stays to watch, scene.over = who is here for it, whatever their day says. scene.first = what comes before the first step, already with the room held still. Leaving the room in the middle drops it (it stays due). */
  async stage(key, scene, after) {
    const sc = this.room, here = sc.still();
    this.running = key;
    Object.values(this.marks).forEach((t) => t.setVisible(false));
    this.layer = document.createElement('div');
    this.layer.className = 'cutscene';
    document.getElementById('app').appendChild(this.layer);
    sc.brain.setPlan([{ pose: 'idle', ms: 1e9 }], HOLD);
    try {
      await ensure(this.imagesOf(scene));
      if (!here()) return;
      await scene.first?.();
      if (!here()) return;
      const first = scene.steps.find((s) => !s.lay);   // she sets off with them when the scene begins with her walk
      await Promise.all([sc.visitors?.toPlaces(scene.steps), sc.residents?.toPlaces(scene.steps), first.walk && this.walk({ x: first.walk[0], y: first.walk[1] }, first.run)]);
      sc.visitors?.hush(true);
      sc.residents?.hush(true, scene.stay);
      if (scene.over) whereabouts.comeOver(scene.over, sc.place);
      for (const step of scene.steps) { if (!here()) return; await this.step(step, scene); }
      await after();
    } finally {
      this.clearLayer();
      closePanel();
      sc.cam.setFocus(null);
      for (const s of scene.steps) if (s.prop) this.propState(s.prop, null);
      const cast = Object.entries(this.actors);
      this.actors = {};
      if (sc.brain.busyWith(HOLD)) sc.brain.setPlan([{ pose: 'happy', ms: 700 }, { pose: 'idle', ms: 2000 }]);
      this.running = null;
      this.calmFrom = sc.time.now + PAUSE;
      whereabouts.comeOver(null);
      Object.values(this.marks).forEach((t) => t.setVisible(true));
      sc.visitors?.hush(false);
      sc.residents?.hush(false);
      sc.visitors?.sync();
      for (const [name, a] of cast) {
        if (here() && (sc.visitors?.takeOver(name, a) || sc.residents?.takeOver(name, a))) a.destroy();
        else sc.tweens.add({ targets: a, alpha: 0, delay: 900, duration: 600, onComplete: () => a.destroy() });
      }
      this.sync();
    }
  }

  /** A piece of furniture, or one painted into the room (the lounge TV). */
  propState(id, name) { const { painted, props } = this.room; (painted.has(id) ? painted : props).setState(id, name); }

  spriteKey(actor, name) { const sp = (personOf(actor) || ACTORS[actor])?.sprites; return sp?.[name] || sp?.idle; }

  /** Visitors keep the standing scale for every picture (seated ones stay shorter); extras like the goose scale by their first picture. */
  scaleOf(actor, size, y) {
    if (personOf(actor)) return standScale(this.room, actor, size, y);
    return (size * this.room.props.laraHeightAt(y)) / this.room.textures.get(Object.values(ACTORS[actor].sprites)[0]).getSourceImage().height;
  }
  sizeOf(actor, s) { return s.size ?? (personOf(actor) || ACTORS[actor])?.size ?? 1; }

  step(s, scene) { return playStep(this, s, scene); }

  /** What Lara does until the next step. */
  plan(list) { this.room.brain.setPlan(list, HOLD); }

  /** Lara turns to an actor. */
  lookAt(name) { const a = this.actors[name], L = this.room.lara; if (a) L.face(a.x - L.x); }

  /** A free spot next to her, on the side with more room. */
  besideLara(actor, size) {
    const L = this.room.lara, gap = besideGap(this.room, actor, size, L.y), p = this.room.clampToFloor({ x: L.x + (L.x > 360 ? -gap : gap), y: L.y });
    L.face(p.x - L.x);
    return [p.x, p.y];
  }

  /** Lara trots to p; resolves when she is there (or after a while, whatever happens). */
  walk(p, run = false) {
    const sc = this.room, to = sc.clampToFloor(p);
    sc.brain.setPlan([{ walk: to, run }, { pose: 'idle', ms: 1e9 }], HOLD);
    return new Promise((done) => {
      const t0 = Date.now();
      const tick = () => {
        if (!sc.sys.isActive() || Math.hypot(sc.lara.x - to.x, sc.lara.y - to.y) < 14 || Date.now() - t0 > 7000) { done(); return; }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  destroy() { this.timer?.remove(); }
}
