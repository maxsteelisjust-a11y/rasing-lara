// The Jester and the Ticket Master in the circus (data/residents.js, rules: systems/residents.js): they stand, sit and walk where they are at this hour, do their little jobs and say something now and then. Tap one:
// Lara trots over and they talk (ui/residentTalk.js). When she walks in, one of today's little moments may play (data/circusMoments.js); after some time with one of them Pierrot may be jealous until Daddy
// taps him. host() = the Jester's first and last word of a show. Nobody is held up by any of it: a talk, a scene or a sheet ends it at once. Their posters hang here too.
import { bus } from '../core/bus.js';
import { ensure, info } from '../core/assets.js';
import { herBox, hides, seenBox } from '../core/cover.js';
import { pick } from '../core/random.js';
import { RESIDENTS, STANDS, GUESTS, DOORS, FRONT_ROW, LIFE, personOf } from '../data/residents.js';
import { MOMENTS, JEALOUS, SOOTHED, TEASING, WORK } from '../data/circusMoments.js';
import { POSTERS } from '../data/circusStory.js';
import { VIEW } from '../data/roomFit.js';
import { residents } from '../systems/residents.js';
import { circusStory } from '../systems/circusStory.js';
import { whereabouts } from '../systems/whereabouts.js';
import { panelOpen, splitMood } from '../ui/dialogue.js';
import { BUBBLE } from '../actors/speechBubble.js';
import { Figures } from './figures.js';
import { FriendBubble, headOf, lineMs } from './friendBubble.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { taken } from './roomVisit.js';

const TICK_MS = 500, HER = 'moment', CLOWN = 'pierrot';
const ON_THE_WALL = 58;      // depth of a poster on the back wall
const FACES = { annoyed: 'annoyed', laugh: 'laugh', surprised: 'surprised' };   // moods with a picture of their own, for the whole figure
const between = ([a, b]) => a + Math.random() * (b - a);
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const isCircus = (place) => !!GUESTS[place];

/** The pictures a place needs: both of them, and the posters that hang there. */
export const residentImages = (place) => (isCircus(place) ? [...Object.values(RESIDENTS).flatMap((v) => Object.values(v.sprites)), ...POSTERS.filter((p) => p.zone === place).map((p) => p.img)] : []);

export class Residents extends Figures {
  constructor(room) {
    super(room);
    this.guests = new Set();   // whoever came over from next door for a moment
    this.sulking = null;       // Pierrot minds: { sign, timer }
    if (!isCircus(room.place)) return;
    this.bubble = new FriendBubble(room);
    this.posters = [];
    this.born = room.time.now;
    this.signAt = this.born + between(LIFE.sign) / 2;
    this.wordAt = this.born + between(LIFE.word);
    this.restAt = this.born + between(LIFE.rest);
    room.time.addEvent({ delay: TICK_MS, loop: true, callback: () => this.tick() });
    room.time.delayedCall(LIFE.moment, () => this.moment());
    const offs = [bus.on('visitors:size', () => this.resize()), bus.on('circus:story', () => { this.hang(); this.sync(); })];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); clearTimeout(this.sulking?.timer); });
    this.hang();
    this.sync();
  }

  look(id) { return personOf(id).sprites[this.guests.has(id) || !residents.in(id, this.room.place) ? 'idle' : residents.stand(id).sprite] || personOf(id).sprites.idle; }
  onFoot(id) { return personOf(id).sprites.idle; }

  // ---- who is here ----
  sync() {
    const place = this.room.place;
    if (this.hushed || !isCircus(place)) return;
    for (const id of residents.ids) {
      const now = residents.in(id, place) ? residents.stand(id) : null, it = this.list[id];
      if (now && !it) this.arrive(id, now);
      else if (it && !it.busy && !this.playing && !this.guests.has(id)) { if (!now) this.goHome(id); else if (it.key !== now.key) this.move(id, now); }
      if (this.list[id]) this.list[id].img.setTint(this.room.props.tintColor ?? 0xffffff);
    }
  }

  /** There when she comes in; later on they walk in at the door. */
  arrive(id, stand) {
    const late = this.room.time.now - this.born > 3000, at = pick(stand.spots);
    if (!this.room.textures.exists(this.look(id))) return;
    this.show(id, late ? DOORS[this.room.place] : at, () => this.tap(id)).key = stand.key;
    if (late) this.walk(id, at);
  }
  /** Another hour, another thing to do in the same place. */
  move(id, stand) { this.list[id].key = stand.key; this.walk(id, stand.spots[0]); }
  async walk(id, to, pace = LIFE.pace) { const it = this.list[id]; await this.glide(id, to, false, pace); if (this.list[id] === it && !it.way && it.img.active && !this.hushed) this.fit(id); }
  async goHome(id) {
    const it = this.list[id];
    if (!it || it.busy) return;
    it.busy = it.going = true;
    await this.walk(id, DOORS[this.room.place], LIFE.pace / 2);
    if (this.list[id] !== it || !it.going) return;   // called back on the way out
    this.leave(id);
    this.guests.delete(id);
  }

  /** After a scene: to one of the spots of this hour, or out of the door again. */
  async goBack(id) {
    const it = this.list[id], stand = !this.guests.has(id) && residents.in(id, this.room.place) && residents.stand(id);
    if (stand) { it.key = stand.key; await this.walk(id, stand.spots[0]); return; }
    it.busy = false;
    await this.goHome(id);
  }

  /** Whoever looks after somebody's figure here: this class, or the friends' one. */
  keeper(id) { return this.list[id] ? this : this.room.visitors.list[id] ? this.room.visitors : null; }
  figure(id) { return this.keeper(id)?.list[id] || null; }

  /** Somebody from next door comes over (Pierrot, or one of the two), or the one who is here goes to his place for it. */
  async bring(id) {
    const { place } = this.room, to = GUESTS[place][id];
    if (this.room.visitors.list[id]) return true;
    if (!this.list[id]) {
      await ensure(Object.values(personOf(id).sprites));
      if (!this.free()) return false;
      this.guests.add(id);
      this.show(id, DOORS[place], () => this.tap(id));
    }
    this.stay(id);
    if (to) await this.walk(id, to, LIFE.pace / 2);
    return !!this.list[id];
  }
  /** Called back on the way out. */
  stay(id) { const it = this.list[id]; if (it.going) { it.going = it.busy = false; this.halt(id); } }
  sendBack() { for (const id of [...this.guests]) if (this.sulking?.id !== id) this.goHome(id); }

  // ---- their day ----
  /** May they do or say something of their own just now? */
  free() { const sc = this.room; return sc.residents === this && sc.sys.isActive() && !this.hushed && !sc.leaving && !sc.meetings?.running && !panelOpen() && !document.body.classList.contains('minigame') && !document.querySelector('.sheet, .reveal, .duel, .cupshow'); }

  tick() {
    const sc = this.room, now = sc.time.now;
    if (!sc.sys.isActive()) return;
    this.sync();
    if (!this.free() || this.playing) return;
    if (this.stroll(now)) return;
    const boss = this.list.ticket_master, id = this.list.jester && (!boss || Math.random() < 0.5) ? 'jester' : 'ticket_master', it = this.list[id];
    if (boss && now > this.signAt && !boss.way && !boss.busy) { this.signAt = now + between(LIFE.sign); this.work(); return; }
    if (it && now > this.wordAt && !it.way && !it.busy) { this.wordAt = now + between(LIFE.word); this.word(id); return; }
    if (!this.pawed && this.list.jester && now - this.born > LIFE.paw.after) { this.pawed = true; if (Math.random() < LIFE.paw.chance) this.paw(); }
  }

  /** The Jester walks from stop to stop; he moves on at once when he stands in front of Lara. True while he does. */
  stroll(now) {
    const it = this.list.jester, spots = it && !this.guests.has('jester') && STANDS[it.key]?.spots;
    if (!spots || spots.length < 2 || it.way || it.busy) return false;
    const L = this.room.lara, her = L && herBox(L, this.heightAt(L.y)), at = this.feet('jester'), shades = ([x, y]) => y > L.y && hides(this.boxAt('jester', x, y), her) > VIEW.most;
    if (now < this.restAt && !(her && shades(at))) return false;
    this.restAt = now + between(LIFE.rest);
    const to = spots.filter(([x, y]) => Math.hypot(x - at[0], y - at[1]) > 40 && !(her && shades([x, y])));
    if (!to.length) return false;
    this.walk('jester', pick(to));
    return true;
  }
  boxAt(id, x, y) { const { img } = this.list[id], k = this.room.scaleAt(y) / this.room.scaleAt(this.feet(id)[1]); return seenBox(info(img.texture.key), x, y, img.displayWidth * k, img.displayHeight * k); }

  /** The Ticket Master does something: a picture of his, and a small sign over his head. */
  work() { const w = pick(WORK); this.wear('ticket_master', RESIDENTS.ticket_master.sprites[w.look], 2600); this.say('ticket_master', w.sign, 2400); }
  /** One of them says something, to nobody in particular. */
  word(id) { this.play(residents.line(id, id === 'jester' ? (this.list.jester.key === 'trunk' ? ['money'] : ['idle']) : ['work', 'mess']).map((say) => ({ by: id, say }))); }
  /** Lara puts a paw on him, all by herself. He lets her. */
  async paw() {
    if (taken(this.room.brain) || !await this.play([{ lara: 'paw', near: 'jester', ms: 1500 }, ...residents.line('jester', ['sweet']).map((say) => ({ by: 'jester', say, look: 'surprised' }))])) return;
    this.after('jester');
  }

  // ---- little scenes in bubbles ----
  say(id, text, ms) {
    const it = this.figure(id);
    if (!it) return;
    this.bubble.say(() => { const f = this.figure(id); return f?.img.active ? headOf(f.img) : null; }, text, ms, RESIDENTS[id]?.look || BUBBLE.friend);
  }

  /** Steps as in data/circusMoments.js, one after another; false when something came in between. */
  async play(steps) {
    if (this.playing || !this.free()) return false;
    this.playing = true;
    try {
      for (const s of steps) { if (!this.free()) return false; await this.step(s); }
      return this.free();
    } finally { this.playing = false; if (!this.room.sys.isActive() || !this.free()) this.bubble.drop(); }
  }

  async step(s) {
    const sc = this.room, it = s.by && this.figure(s.by);
    if (s.lara) { await this.sendLara(s); return; }
    if (s.bows) { await this.bows(...s.bows); return; }
    if (!it) return;
    if (s.off) {                                       // off they go, a bit too quickly, and back again later
      const [x, y] = this.keeper(s.by).feet(s.by), to = [x + (x > 360 ? 60 : -60), y + 40];
      await this.keeper(s.by).glide(s.by, to, false, 5);
      const here = sc.still(); setTimeout(() => { if (here() && this.figure(s.by) === it && !it.busy) this.keeper(s.by).glide(s.by, [x, y], false, 9); }, 4000);
      return;
    }
    const [mood, text] = splitMood(s.say || ''), ms = s.say ? lineMs(text) : s.ms;
    if (s.look || FACES[mood]) this.keeper(s.by).wear(s.by, personOf(s.by).sprites[s.look || FACES[mood]], ms + 300);
    if (s.say) this.say(s.by, s.say, ms);
    await this.pause(ms + 150);
  }
  /** Wait, but not a moment longer than they may go on. */
  async pause(ms) { for (const until = Date.now() + ms; Date.now() < until && this.free();) await wait(80); }

  /** She goes and does something with one of them, if she has nothing better to do. */
  async sendLara({ lara, near, ms }) {
    const sc = this.room, it = this.figure(near);
    if (!it || taken(sc.brain)) return;
    const p = this.keeper(near).besidePoint(near);
    sc.brain.setPlan([{ walk: p }, { pose: 'idle', ms: 60, call: () => sc.lara.face(it.img.x - sc.lara.x) }, { pose: lara, ms }], HER);
    for (const until = Date.now() + 6000; Date.now() < until && this.free() && sc.brain.busyWith(HER);) await wait(100);
  }

  /** They bow at each other, lower and lower, until one of them falls over. He gets up again. */
  async bows(a, b) {
    const sc = this.room, [A, B] = [a, b].map((id) => this.figure(id));
    if (!A || !B) return;
    const down = async (id, n) => {
      const it = this.figure(id), sprites = personOf(id).sprites;
      if (!it || !this.free()) return;
      this.keeper(id).wear(id, sprites.bow || sprites.wave, 900);
      sc.tweens.add({ targets: it.img, scaleY: it.img.scaleY * (1 - 0.07 * n), duration: 260, yoyo: true, hold: 240 });
      await this.pause(620);
    };
    for (let n = 1; n <= 4; n++) for (const id of [a, b]) await down(id, n);
    if (!B.img.active || !this.free()) return;
    sc.tweens.add({ targets: B.img, angle: 82, duration: 520, ease: 'Bounce.easeOut' });
    sc.fx('landing_poof', { x: B.img.x + 60, y: B.img.y - 20 }, 1);
    await this.pause(1500);
    if (B.img.active) sc.tweens.add({ targets: B.img, angle: 0, duration: 420, ease: 'Back.easeOut' });
    await this.pause(500);
  }

  /** Lara has walked in: today's little moment, if there is one and nothing else waits. */
  async moment() {
    const { room } = this, clown = whereabouts.in(CLOWN, 'circus_stage');
    if (!this.free() || room.brain.sleeping || circusStory.due(room.place)) return;
    const id = residents.moment(room.place, Object.keys(room.visitors.list), clown), m = id && MOMENTS[id];
    if (!m) return;
    this.playing = true;
    let all = true;
    for (const who of m.cast) all = await this.bring(who) && all;
    this.playing = false;
    if (all && this.free()) { residents.played(id); await this.play(m.steps); }
    this.sendBack();
  }

  // ---- Pierrot minds ----
  /** She has spent some time with one of the two: about one time in three he minds, if he is about (at the gate he looks out of the tent). Once the story is over he only teases. */
  async after(id) {
    const { room } = this, clown = room.visitors.list[CLOWN] || (room.place === 'circus_gate' && whereabouts.in(CLOWN, 'circus_stage'));
    if (!clown || clown.mark || clown.busy || this.sulking || !this.free() || Math.random() > LIFE.jealous) return;
    if (!await this.bring(CLOWN)) return;
    if (residents.over()) { await this.play(pick(TEASING[id])); this.sendBack(); return; }
    this.sulking = { id: CLOWN };
    const { say } = pick(JEALOUS.filter((j) => !j.with || j.with === id)), it = this.figure(CLOWN), { sprites } = personOf(CLOWN);
    this.keeper(CLOWN).wear(CLOWN, sprites.sulk, LIFE.sulk);
    this.say(CLOWN, say);
    const sign = this.sulking.sign = room.add.text(0, 0, '💢', { fontSize: '38px', padding: { x: 4, y: 8 } }).setOrigin(0.5, 1).setDepth(20000).setVisible(false);
    const follow = () => { if (it.img.active) this.overHead(sign, it.img); };
    room.events.on('update', follow);
    sign.once('destroy', () => room.events.off('update', follow));
    room.time.delayedCall(lineMs(say), () => sign.active && sign.setVisible(true));
    this.sulking.timer = setTimeout(() => this.calm(), LIFE.sulk);
  }
  /** It is over: by itself, or because Daddy tapped him. */
  calm() {
    clearTimeout(this.sulking?.timer);
    this.sulking?.sign?.destroy();
    this.sulking = null;
    const here = this.room.still();
    if (here()) setTimeout(() => here() && this.sendBack(), 3500);
  }
  /** A tap on him while he sulks: all is forgiven. True when that was it (no talk then). */
  soothe(id) {
    if (this.sulking?.id !== id) return false;
    const it = this.figure(id), { sprites } = personOf(id);
    this.calm();
    this.keeper(id).wear(id, sprites.liked, 2800);
    this.say(id, pick(SOOTHED));
    this.room.fx('affection_heart', { x: it.img.x, y: it.img.y - it.img.displayHeight * 0.8 }, 1.4);
    return true;
  }

  // ---- shows and scenes ----
  /** The Jester opens or closes a show with a word (pool: before, won, lost, puppetBefore, puppetAfter): he is on the Stage for it, whatever the hour. A tap goes on. */
  async host(pool) {
    if (!residents.known() || this.room.place !== 'circus_stage' || !this.free()) return;
    if (this.list.jester) this.stay('jester');
    const it = this.list.jester;
    if (it?.busy) return;
    if (!it) { this.guests.add('jester'); this.show('jester', GUESTS.circus_stage.jester, () => this.tap('jester')); }
    const layer = document.createElement('div');
    layer.className = 'cutscene';
    let tapped = false;
    layer.addEventListener('pointerdown', () => { tapped = true; });
    document.getElementById('app').append(layer);
    try {
      for (const line of residents.line('jester', [pool])) {
        const [mood, text] = splitMood(line), until = Date.now() + lineMs(text) * 0.8;
        this.wear('jester', RESIDENTS.jester.sprites[{ happy: 'clap', ...FACES }[mood]] || RESIDENTS.jester.sprites.idle, lineMs(text));
        this.say('jester', line, lineMs(text));
        while (Date.now() < until && !tapped) await wait(60);
        tapped = false;
      }
    } finally { layer.remove(); this.bubble.drop(); }
  }
  /** He takes the seat beside hers to watch a puppet story (he has notes). */
  async watch() {
    if (!residents.known() || !this.list.jester) return;
    this.playing = true;
    await this.walk('jester', FRONT_ROW, LIFE.pace / 2);
    this.playing = false;
    this.wear('jester', RESIDENTS.jester.sprites.sit, LIFE.show);
  }

  /** A scene plays: they step aside, but keep = whoever stays in the picture. */
  hush(on, keep = []) {
    if (!isCircus(this.room.place)) return;
    residents.out = on && !keep.length;
    if (on) { this.bubble.drop(); if (this.sulking) this.calm(); }
    this.fade(on, keep);
    this.posters.forEach((p) => p.setVisible(!on || p.getData('stands')));
    if (!on) { this.hang(); this.sync(); this.sendBack(); }
  }
  /** Whoever is in the scene walks to the first spot in it, so nobody jumps. */
  async toPlaces(steps) {
    await Promise.all(Object.keys(this.list).map((id) => { const at = steps.find((s) => s.actor === id)?.at; return at && at[1] >= this.room.room.floor.top ? this.glide(id, at) : null; }));
  }

  /** The posters that are up now. */
  hang() {
    this.posters.forEach((p) => p.destroy());
    this.posters = circusStory.posters(this.room.place).filter((p) => this.room.textures.exists(p.img)).map(({ img, at: [x, y], w, stands }) => {
      const p = this.room.add.image(x, y, img).setOrigin(0.5, 1).setDepth(stands ? FLOOR_DEPTH + y : ON_THE_WALL).setTint(this.room.props.tintColor ?? 0xffffff).setData('stands', !!stands);
      return p.setScale(w / p.width);
    });
  }

  tap(id) {
    if (this.soothe(id) || id === CLOWN) return;
    if (circusStory.due(this.room.place) && !residents.known()) { this.room.meetings.playStory(); return; }
    this.come(id, (_it, done) => bus.emit('resident:talk', { id, done: () => { done(); this.after(id); } }), () => this.sync());
  }
}
