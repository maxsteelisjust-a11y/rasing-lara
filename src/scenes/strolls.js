// Friends walking about in the park and in town (data/strolls.js, the ways: systems/strollPlan.js): one at a time takes a slow walk, stops and looks round; now and then somebody says a
// short word, to Lara or to a friend who is there too. A tap stops them (scenes/visitors.js). Whoever has a crack, a lost thing or a "!" come up under their feet steps aside.
import manifest from '../../assets/manifest.js';
import { bus } from '../core/bus.js';
import { standing } from '../core/layout.js';
import { state } from '../core/state.js';
import { VISITORS as FIT } from '../data/roomFit.js';
import { STROLL as S, WORDS, CHATS } from '../data/strolls.js';
import { decor } from '../systems/decor.js';
import { friends } from '../systems/friends.js';
import { StrollPlan } from '../systems/strollPlan.js';
import { panelOpen } from '../ui/dialogue.js';
import { FriendBubble, headOf, lineMs } from './friendBubble.js';

const TICK_MS = 500, REST_AT_FIRST = 2200;
const MARK = { half: 46, up: 150 };   // the room a "!" and Lara beside it take
const between = ([a, b]) => a + Math.random() * (b - a);
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export class Strolls {
  constructor(room, visitors) {
    this.room = room;
    this.visitors = visitors;
    this.bubble = new FriendBubble(room);
    this.last = {};          // friend → what they said last
    this.replan();
    this.walkAt = room.time.now + REST_AT_FIRST;
    this.wordAt = room.time.now + between(S.word);
    room.time.addEvent({ delay: TICK_MS, loop: true, callback: () => this.tick() });
    const off = bus.on('decor:changed', () => this.replan());
    room.events.once('shutdown', off);
  }

  /** The furniture or the size of the friends changed: other spots are free now. */
  replan() {
    const { place, room } = this.room, picks = Object.fromEntries(Object.keys(room.slots || {}).map((slot) => [slot, decor.chosen(place, slot)]));
    this.plan = new StrollPlan(standing(manifest, place, picks, state.settings.visitorSize ?? FIT.size.base));
  }

  get list() { return this.visitors.list; }
  /** Where everybody else is: the end of their way while they walk. */
  others(id) { return Object.entries(this.list).filter(([other]) => other !== id).map(([other, it]) => ({ id: other, spot: it.to || [it.img.x, it.shadow.y + 2] })); }

  /** What comes and goes: a crack, a quest's lost things, the marks of scenes. */
  extras() {
    const sc = this.room, box = (o) => { const b = o.getBounds(); return { x0: b.left, y0: b.top, x1: b.right, y1: b.bottom }; };
    return [sc.digs?.crack, ...Object.values(sc.questItems?.items || {})].filter((o) => o?.active).map(box)
      .concat(Object.values(sc.meetings?.wanted() || {}).map(({ at: [x, y] }) => ({ x0: x - MARK.half, x1: x + MARK.half, y0: y - MARK.up, y1: y + 20 })));
  }

  /** Where a friend who comes in stands; the ones who are there already make room if they have to. */
  spotFor(id) {
    const at = Object.fromEntries(this.others(id).map((o) => [o.id, o.spot])), out = this.plan.arrange([...Object.keys(at), id], at, this.extras());
    for (const [other, spot] of Object.entries(out)) if (other !== id && !this.list[other].busy && (spot[0] !== at[other][0] || spot[1] !== at[other][1])) this.walk(other, spot);
    return out[id];
  }

  get quiet() { const sc = this.room; return this.hushed || sc.leaving || sc.meetings?.running || panelOpen() || document.body.classList.contains('minigame'); }

  tick() {
    const sc = this.room, now = sc.time.now;
    if (!sc.sys.isActive() || this.quiet) return;
    const free = Object.keys(this.list).filter((id) => !this.list[id].busy && !this.list[id].way);
    const more = this.extras(), stuck = free.find((id) => { const { img, shadow } = this.list[id]; return !this.plan.fine(id, [img.x, shadow.y + 2], this.others(id), more); });
    const id = stuck || (now > this.walkAt && free.length && !Object.values(this.list).some((it) => it.way) ? pick(free) : null);
    if (id) {
      const { img, shadow } = this.list[id], from = [img.x, shadow.y + 2], L = sc.lara, r = L ? sc.props.laraHeightAt(L.y) / 2 : 0;
      const to = this.plan.next(id, from, this.others(id), L ? [...more, { x0: L.x - r, x1: L.x + r, y0: L.y - r, y1: L.y + 10 }] : more) || (stuck && this.plan.arrange([id], {}, more)[id]);
      this.walkAt = now + between(S.rest);
      if (to) { this.walk(id, to); return; }
    }
    if (now > this.wordAt && !sc.brain?.sleeping) { this.wordAt = now + between(S.word); this.word(free); }
  }

  async walk(id, to) {
    const it = this.list[id];
    it.to = to;
    await this.visitors.glide(id, to, false, S.walk);
    it.to = null;
    this.walkAt = this.room.time.now + between(S.rest);
    if (this.list[id] !== it || it.busy || it.way || !it.img.active || this.hushed) return;
    this.visitors.fit(id);
    this.look(it.img);
  }

  /** At a stop: a look to one side, then the other. */
  look(img) {
    const lean = Math.random() < 0.5 ? 2.2 : -2.2;
    this.room.tweens.chain({ targets: img, tweens: [{ angle: lean, duration: 420, ease: 'Sine.easeInOut' }, { angle: -lean, delay: between(S.look) / 3, duration: 560, ease: 'Sine.easeInOut' }, { angle: 0, delay: between(S.look) / 3, duration: 420, ease: 'Sine.easeInOut' }] });
  }

  /** Somebody says something: a few words with a friend who is there, or a line of their own. */
  async word(free) {
    const chats = CHATS.filter((c) => c.every(([who]) => free.includes(who)) && c !== this.lastChat);
    if (chats.length && Math.random() < S.chat) {
      this.lastChat = pick(chats);
      for (const [who, line] of this.lastChat) { if (this.quiet || !this.list[who]) return; await this.say(who, line); }
      return;
    }
    const who = free.length ? pick(free) : null;
    if (!who) return;
    const line = pick(WORDS[who].filter((l) => l !== this.last[who]));
    this.last[who] = line;
    await this.say(who, line);
  }

  async say(id, line) {
    const text = friends.voice(id, [line])[0], ms = lineMs(text);
    this.bubble.say(() => { const it = this.list[id]; return it?.img.active ? headOf(it.img) : null; }, text, ms);
    await wait(ms + 150);
  }

  hush(on) { this.hushed = on; if (on) this.bubble.drop(); }
}
