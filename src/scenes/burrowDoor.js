// Mahito's front door (data/zones.js painted.burrow): the curtain is shut until he asks Lara in (data/zonesFriends.js `opens`), a tap on it makes it wobble and he calls something rude through it.
// Inside, he says a word when she comes in, once a game day; the very first one is about the furniture (data/burrow.js).
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { places } from '../systems/places.js';
import { whereabouts } from '../systems/whereabouts.js';
import { help } from '../systems/help.js';
import { CURTAIN, NIGHT, HELLO } from '../data/burrow.js';
import { toast } from '../ui/toast.js';
import { FriendBubble } from './friendBubble.js';

const WHO = 'mahito', PLACE = 'mahito_burrow';
const HELLO_AFTER = 2600;                 // ms after she comes in: the name of the place goes first
const DOOR = { x: 597, y: 735 };          // where the words come out of the curtain
const LET_GO = 900;

export class BurrowDoor {
  constructor(room) {
    this.room = room;
    if (room.place === PLACE) { room.time.delayedCall(HELLO_AFTER, () => this.hello()); return; }
    if (!room.painted.has('burrow')) return;
    this.bubble = new FriendBubble(room);
    this.said = {};
    this.draw();
    const offs = [bus.on('prop:burrow', () => this.knock()), ...['friend:heart', 'clock:newDay'].map((e) => bus.on(e, () => this.draw()))];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
  }

  get shut() { return !places.open(PLACE); }
  draw() { this.room.painted.setState('burrow', this.shut ? 'shut' : null); }

  /** Which of his lines fit now. */
  pool() {
    if (!state.friends[WHO]?.met) return 'unmet';
    const zone = whereabouts.at(WHO)?.zone, m = state.clock.minutes;
    return zone === 'park' ? 'park' : zone ? 'town' : m >= NIGHT[0] || m < NIGHT[1] ? 'night' : 'inside';
  }

  knock() {
    const { room } = this;
    if (!this.shut || room.leaving || room.meetings.running || room.brain.onWay('curtain')) return;
    if (room.brain.sleeping) { room.touch.hush(); return; }
    const pool = this.pool(), list = CURTAIN[pool], i = this.said[pool] = ((this.said[pool] ?? Math.floor(Math.random() * list.length) - 1) + 1) % list.length;
    const [x, y] = room.room.exits.burrow.spot;
    room.brain.goDo('curtain', [{ walk: { x: x - 70, y: y + 14 } }, { pose: 'sniff', ms: 1100, fx: 'sniff_puff', call: () => room.lara.face(1) }, { pose: 'tilt', ms: 700, call: () => this.answer(pool, list[i]) }, { pose: 'idle', ms: LET_GO }], 'curtain');
  }

  answer(pool, line) {
    const { room } = this, him = room.visitors.list[WHO];
    room.painted.wobble('burrow', 'shut');
    if (him && pool === 'park') room.visitors.strolls.say(WHO, line); else this.bubble.say(() => DOOR, line);
    if (pool !== 'unmet') toast(help.first('burrow') && CURTAIN.hint, 3000);
  }

  hello() {
    const { room } = this, b = state.burrow;
    if (!room.sys.isActive() || room.leaving || room.meetings.running || b.day === state.clock.day || !room.visitors.list[WHO]) return;
    room.visitors.remark(b.n ? HELLO[1 + ((b.n - 1) % (HELLO.length - 1))] : HELLO[0]);
    state.burrow = { n: b.n + 1, day: state.clock.day };
  }
}
