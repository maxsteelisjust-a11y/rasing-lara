// A quest's lost things lying about a zone (quest need { find }, data/questItems.js; the spots are the zone's `finds`): each waits
// at its spot and twinkles now and then. Tap one: Lara trots over, sniffs and picks it up. The last one starts the quest's `found`
// scene (scenes/meetingScene.js), which also starts when the room opens with everything already found.
import { bus } from '../core/bus.js';
import { friends } from '../systems/friends.js';
import { QUEST_ITEMS } from '../data/questItems.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { toast } from '../ui/toast.js';

const TAP = 76;             // least tap area (room units): a flyer is small under a thumb
const REACH = 34;           // she stands this far beside it
const TWINKLE_MS = 2600;
const SCENE_MS = 700;       // a breath between the last pick-up and the scene

export const itemImages = (def) => Object.keys(def.finds || {}).map((id) => QUEST_ITEMS[id]?.img).filter(Boolean);

export class QuestItems {
  constructor(room) {
    this.room = room;
    this.items = {};          // "visitor:spot" → image
    if (!room.room.finds) return;
    this.timer = room.time.addEvent({ delay: TWINKLE_MS, loop: true, callback: () => this.twinkle() });
    const offs = [bus.on('quest:accepted', () => this.sync()), bus.on('quest:done', () => this.sync())];
    room.events.once('shutdown', () => offs.forEach((off) => off()));
    this.sync();
  }

  /** Show what still lies about; play the scene of a quest that has everything. */
  sync() {
    const sc = this.room, wanted = {};
    for (const s of friends.searching()) {
      const { find } = s.quest.need;
      (sc.room.finds[find] || []).forEach((at, spot) => { if (!s.found.includes(spot)) wanted[`${s.id}:${spot}`] = { who: s.id, item: find, at, spot }; });
      if (s.quest.found && friends.questState(s.id) === 'ready' && sc.room.finds[find]) {   // it plays where the things lay
        for (const key of Object.keys(wanted)) if (key.startsWith(`${s.id}:`)) delete wanted[key];
        sc.time.delayedCall(SCENE_MS, () => sc.meetings.playQuest(s.id));
      }
    }
    for (const [key, img] of Object.entries(this.items)) if (!wanted[key]) { delete this.items[key]; img.destroy(); }
    for (const [key, w] of Object.entries(wanted)) if (!this.items[key]) this.items[key] = this.make(key, w);
  }

  make(key, { item, at: [x, y], spot }) {
    const sc = this.room, img = sc.add.image(x, y, QUEST_ITEMS[item].img).setDepth(FLOOR_DEPTH + y - 2).setAngle([-14, 11, -8, 16][spot % 4]);
    const k = (QUEST_ITEMS[item].size * sc.props.laraHeightAt(y)) / img.width, pad = TAP / k;
    img.setScale(k).setTint(sc.props.tintColor ?? 0xffffff);
    const w = Math.max(img.width, pad), h = Math.max(img.height, pad);
    img.setInteractive(new Phaser.Geom.Rectangle((img.width - w) / 2, (img.height - h) / 2, w, h), Phaser.Geom.Rectangle.Contains).setData('tap', () => this.tap(key));
    sc.tweens.add({ targets: img, alpha: { from: 0, to: 1 }, duration: 500 });
    return img;
  }

  twinkle() {
    const all = Object.values(this.items);
    for (const img of all) img.setTint(this.room.props.tintColor ?? 0xffffff);
    if (all.length) { const img = Phaser.Utils.Array.GetRandom(all); this.room.fx('magic_twinkle', { x: img.x, y: img.y - 10 }, 0.6); }
  }

  tap(key) {
    const sc = this.room, img = this.items[key], b = sc.brain;
    if (!img) return;
    if (b.sleeping) { toast('Shh… Lara is sleeping 💤', 2000); return; }
    const side = sc.lara.x < img.x ? -1 : 1;
    b.setPlan([{ walk: sc.clampToFloor({ x: img.x + side * REACH, y: img.y + 6 }) },
      { pose: 'sniff', ms: 550, call: () => sc.lara.face(img.x - sc.lara.x) },
      { pose: 'happy', ms: 500, call: () => this.pick(key) }]);
  }

  pick(key) {
    const sc = this.room, img = this.items[key], L = sc.lara;
    if (!img) return;
    delete this.items[key];
    const [who, spot] = key.split(':');
    const n = friends.pickUp(who, +spot), q = friends.quest(who), item = QUEST_ITEMS[q.need.find];
    img.disableInteractive();
    sc.tweens.add({ targets: img, x: L.x, y: L.y - 90 * sc.scaleAt(L.y), alpha: 0, angle: 0, scale: img.scale * 0.6, duration: 450, onComplete: () => img.destroy() });
    L.hop(16);
    sc.fx('happy_bounce', L);
    toast(`${item.icon} ${Math.min(n, q.need.count)} of ${q.need.count} ${item.name}`, 1800);
    if (n >= q.need.count) this.sync();
  }

  destroy() { this.timer?.remove(); }
}
