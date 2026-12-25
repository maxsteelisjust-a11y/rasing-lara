// The friends in a place (systems/whereabouts.js says who): lit like the place, breathing gently, with a "!" above their head when they have a quest to give or to hand in and a 💗 when a big
// heart scene waits (a tap plays that one first). They come and go with the clock. At their own place they stand at their spot; in the park and in town they walk about (scenes/strolls.js).
// A friend who visits the house (data/visits.js, scenes/roomVisit.js) stands here too: walks in at the door, may lean or sit up on something. Tap one: Lara trots over and the talk starts (ui/visitorTalk.js). Their activity runs here too
// (Gojo's orb fetch: he throws, she runs to it and brings it back).
// How anybody stands, walks and poses: scenes/figures.js.
import { bus } from '../core/bus.js';
import { ensure, info } from '../core/assets.js';
import { liveEntries } from '../core/content.js';
import { friends } from '../systems/friends.js';
import { whereabouts } from '../systems/whereabouts.js';
import { bigScenes } from '../systems/bigScenes.js';
import { BIG_SCENES } from '../data/bigScenes.js';
import { VISITORS, MOMENTS, MOMENT_FALLBACK } from '../data/visitors.js';
import { presentJob } from '../systems/presentJob.js';
import { JOB_TEXT } from '../data/presentJob.js';
import { VIEW } from '../data/roomFit.js';
import { HOUSE } from '../data/rooms.js';
import { WAYS_IN } from '../data/visits.js';
import { visits } from '../systems/visits.js';
import { playTake } from './presentJobScenes.js';
import { Strolls } from './strolls.js';
import { Figures } from './figures.js';
import { FriendBubble, headOf } from './friendBubble.js';
import { panelOpen } from '../ui/dialogue.js';
import { seenBox, herBox, hides } from '../core/cover.js';

const CHECK_MS = 3000;       // how often arrivals / departures and the "!" are checked
const ORB_REACH = { x: [220, 320], y: [40, 160] };   // a place can have its own (data/zones.js orbReach)
const ORB = 'items/throw_orb', ORB_SIZE = 0.25;   // its picture, and its height next to Lara

const picturesOf = (v) => [...Object.values(v.sprites), v.portrait];
/** The pictures a place needs: of everybody who is there or comes soon (whoever comes later fetches theirs then). */
export const visitorImages = (place) => liveEntries(VISITORS).filter(([id]) => whereabouts.soon(id, place)).flatMap(([, v]) => picturesOf(v));

export class Visitors extends Figures {
  constructor(room) {
    super(room);
    if (!HOUSE.includes(room.place) && !room.room.stroll && !liveEntries(VISITORS).some(([, v]) => v.den?.zone === room.place)) return;   // at home somebody may come by any time
    this.strolls = room.room.stroll ? new Strolls(room, this) : null;
    room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const offs = [bus.on('quest:done', () => this.sync()), bus.on('friend:heart', () => this.sync()), bus.on('visitors:size', () => this.resize())];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  look(id) { return whereabouts.look(id); }
  onFoot(id) { const { sprites, out = 'idle' } = VISITORS[id]; return sprites.trot || (whereabouts.stand(id, this.room.place)?.visit ? sprites[out] : whereabouts.look(id)); }
  seat(id) { return whereabouts.stand(id, this.room.place); }

  /** A scene plays: everyone else steps out of the picture until it is over. */
  hush(on) {
    this.room.visit?.hush(on);
    this.room.odin?.hush(on);
    this.strolls?.hush(on);
    this.fade(on);
  }

  /** Who is here now? The room calls it once everything else stands, then every few seconds. */
  sync() {
    if (this.hushed) return;
    const sc = this.room;
    for (const [id] of liveEntries(VISITORS)) {
      const here = whereabouts.in(id, sc.place), it = this.list[id];
      if (here && !it) this.arrive(id);
      else if (!here && it && !it.busy) this.leave(id);
      this.mark(id);
      if (this.list[id]) this.list[id].img.setTint(sc.props.tintColor ?? 0xffffff);
    }
  }

  arrive(id) {
    const v = VISITORS[id], sc = this.room, stand = whereabouts.stand(id, sc.place);
    if (!picturesOf(v).every((k) => !k || sc.textures.exists(k))) { const here = sc.still(); ensure(picturesOf(v)).then((missing) => here() && !missing.length && this.sync()); return; }
    const spot = stand.spot || this.strolls.spotFor(id);
    if (!spot) return;   // no room just now: tried again at the next look
    this.show(id, spot, () => this.tap(id));
    if (!stand.visit) { this.pose(id, 'wave', 1500); return; }
    if (visits.fresh) { this.place(id, WAYS_IN[sc.place]); this.settle(id); }
  }

  /** Whoever lives here says one of these, if they are in and nobody else has the word. */
  remark(lines) {
    const id = Object.keys(this.list).find((who) => VISITORS[who].den?.zone === this.room.place);
    if (!id || this.hushed || panelOpen()) return;
    const all = [lines].flat(), left = all.filter((l) => l !== this.lastRemark);
    this.lastRemark = left[Math.floor(Math.random() * left.length)] || all[0];
    this.speak(id, friends.voice(id, [this.lastRemark])[0]);
  }

  /** A few words over a friend's head, in the bubble their place uses already (a walk, a visit), so two never lie on each other. */
  speak(id, text) {
    const bubble = this.strolls?.bubble || (this.room.visit?.on ? this.room.visit.bubble : null) || (this.bubble ||= new FriendBubble(this.room));
    bubble.say(() => (this.list[id]?.img.active ? headOf(this.list[id].img) : null), text);
  }

  // ---- moving about -------------------------------------------------------------------------------
  /** A scene is about to start: whoever is in it walks to their first spot in it, so nobody jumps. */
  async toPlaces(steps) {
    await Promise.all(Object.keys(this.list).map((id) => {
      const at = steps.find((s) => s.actor === id)?.at;
      return at && at[1] >= this.room.room.floor.top && !whereabouts.stand(id, this.room.place)?.visit ? this.glide(id, at) : null;
    }));
  }

  /** To where they stand today (by way of the floor in front of a seat), and make themselves at home. */
  async settle(id) {
    const it = this.list[id], stand = whereabouts.stand(id, this.room.place);
    it.busy = true;
    if (stand.beside && Math.abs(it.img.x - stand.spot[0]) > 60) await this.glide(id, stand.beside);
    await this.glide(id, stand.spot, !!stand.beside || it.up);
    it.busy = false;
    it.up = !!stand.beside;
    if (this.list[id] === it) { this.fit(id); this.mark(id); }
  }

  /** The Visitor size setting moved. */
  resize() {
    this.strolls?.replan();
    super.resize();
    if (!this.hushed) for (const id of Object.keys(this.list)) this.mark(id);
  }

  /** The 8 or 10 heart scene that starts with a tap on this friend, or null. */
  bigScene(id) { const s = bigScenes.due(id); return s && !BIG_SCENES[s].mark && bigScenes.place(s) === this.room.place ? s : null; }

  /** "!" above their head while a quest waits (new or ready to hand in), 💗 while a big scene does, 🎁 while the Present Job wants theirs. */
  mark(id) {
    const it = this.list[id];
    if (!it) return;
    const st = friends.questState(id), want = presentJob.can(id) ? JOB_TEXT.icon : this.bigScene(id) ? '💗' : (st === 'new' || st === 'ready') && friends.fits(id, this.room.place) ? '!' : null;
    if (it.mark && it.mark.name !== want) { it.mark.destroy(); it.mark = null; }
    if (want && !it.mark) {
      const sc = this.room, t = sc.add.text(0, 0, want, { fontFamily: 'Trebuchet MS', fontSize: '34px', fontStyle: 'bold', color: '#ffffff', stroke: '#d9789f', strokeThickness: 8 }).setOrigin(0.5, 1);
      it.mark = sc.add.container(0, 0, [t]).setName(want).setDepth(20000);
      sc.tweens.add({ targets: t, y: -8, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.overHead(it.mark, it.img);
    }
  }

  /** Show a moment picture for ms, then back to standing. `name` is a moment (wave, liked, bye…) or a kind of line
   *  (greet, chat… see MOMENTS in data/visitors.js); a visitor without that picture falls back (MOMENT_FALLBACK), then idle. */
  pose(id, name, ms = 1200) {
    const v = VISITORS[id];
    if (!this.list[id]) return;
    const moment = MOMENTS[name] || name;
    const key = [moment, ...(MOMENT_FALLBACK[moment] || [])].map((n) => v.sprites[n]).find(Boolean);
    if (!key || key === whereabouts.look(id)) return;
    this.wear(id, key, ms);
  }

  /** A friend who stays where they are and would hide Lara at p (in the park and in town they step aside by themselves), or undefined. */
  hider(p) {
    if (this.strolls || this.hushed) return undefined;
    const her = herBox(p, this.heightAt(p.y));
    return this.everyone().find(({ img }) => img.y > p.y && hides(seenBox(info(img.texture.key), img.x, img.y, img.displayWidth, img.displayHeight, img.flipX), her) > VIEW.most);
  }

  /** p, or the nearest place beside whoever would hide her there. */
  outOfShade(p) {
    const it = this.hider(p);
    if (!it) return p;
    const f = this.room.room.floor, aside = (dir) => { for (let d = 20; d < 400; d += 20) { const q = this.room.clampToFloor({ x: p.x + dir * d, y: p.y }); if (q.x <= f.left || q.x >= f.right) return null; if (!this.hider(q)) return { ...q, d }; } return null; };
    const [a, b] = [aside(p.x < it.img.x ? -1 : 1), aside(p.x < it.img.x ? 1 : -1)], q = !a || (b && b.d < a.d) ? b : a;
    return q ? this.room.standPoint({ x: q.x, y: q.y }) : p;
  }

  /** Where Lara stands to talk: beside them, or the free side of what they sit on. */
  besidePoint(id) {
    const beside = whereabouts.stand(id, this.room.place)?.beside;
    return beside ? this.inside({ x: beside[0], y: beside[1] }) : super.besidePoint(id);
  }

  /** Lara walks over and it starts: the Present Job, their big scene, or the talk. play = straight to their game (the dock of their own place, or on the way from the park). */
  tap(id, play = false) {
    if (!play && this.room.residents.soothe(id)) return;   // he only wanted a look (the circus)
    const sc = this.room;
    this.come(id, (it, done) => {
      if (!play && presentJob.can(id)) { playTake(sc.meetings, id, [it.img.x, it.img.y]).finally(done); return; }
      const big = !play && this.bigScene(id);
      if (big) { sc.meetings.playBig(big).finally(done); return; }
      bus.emit('visitor:talk', { id, play, done });
    }, () => this.sync());
  }

  /** Gojo's orb fetch: he throws, she runs to it, brings it back; resolves when she is back beside him. A clear layer keeps taps off meanwhile, as in every little scene: a tap on the grass would call her away for good. */
  async playOrb(id) {
    const sc = this.room, L = sc.lara, here = sc.still();
    await ensure([ORB]);
    const it = this.list[id];
    if (!it || !here()) return;
    const layer = document.createElement('div');
    layer.className = 'cutscene';
    document.getElementById('app').append(layer);
    await new Promise((done) => {
      sc.events.once('shutdown', done);
      const f = sc.room.floor, from = { x: it.img.x, y: it.img.y - it.img.displayHeight * 0.6 };
      const dir = it.img.x > (f.left + f.right) / 2 ? -1 : 1;
      const reach = sc.room.orbReach || ORB_REACH;
      const landings = Array.from({ length: 12 }, () => this.inside({ x: it.img.x + dir * Phaser.Math.Between(...reach.x), y: it.img.y + Phaser.Math.Between(...reach.y) }));
      const to = landings.reduce((a, b) => (this.cover(b) < this.cover(a) ? b : a));
      this.pose(id, 'throw', 900);
      const orb = sc.add.image(from.x, from.y, ORB).setDepth(20000);
      orb.setScale((this.heightAt(to.y) * ORB_SIZE) / orb.height);
      sc.tweens.add({ targets: orb, x: to.x, angle: dir * 360, duration: 700, ease: 'Sine.easeOut' });
      sc.tweens.add({ targets: orb, y: { from: from.y, to: to.y - 8 }, duration: 700, ease: 'Quad.easeIn' });
      const back = this.besidePoint(id);
      sc.brain.setPlan([
        { pose: 'bow', ms: 400 },
        { walk: to, run: true },
        { pose: 'happy', ms: 500, call: () => { orb.destroy(); sc.fx('magic_twinkle', to, 0.7); L.hop(20); } },
        { walk: back, run: true },
        { pose: 'happy', ms: 700, call: () => { L.face(it.img.x - L.x); this.pose(id, 'celebrate', 1400); sc.fx('happy_bounce', L); done(); } },
        { pose: 'idle', ms: 3000 },
      ]);
    });
    layer.remove();
  }
}
