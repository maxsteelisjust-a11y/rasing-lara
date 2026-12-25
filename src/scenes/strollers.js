// Parody customers strolling past in town now and then (data/townsfolk.js STROLL): they hop in from one side, may stop to look in a shop
// window, and leave by the other. Dressing only: not tappable, hidden while a scene plays.
import { ensure } from '../core/assets.js';
import { meetings } from '../systems/meetings.js';
import { FOLK, STROLL } from '../data/townsfolk.js';
import { LOOK } from '../data/lara.js';
import { FLOOR_DEPTH } from './roomProps.js';

const OFF = 90;          // how far outside the picture they start and end
const HOP = { units: 9, perSecond: 3.4 };
const between = ([a, b]) => a + Math.random() * (b - a);
const keys = (who) => [`townsfolk/${who}_waiting`, `townsfolk/${who}_happy`];

export class Strollers {
  constructor(room) {
    this.room = room;
    this.list = [];
    if (room.place !== STROLL.place) return;
    const step = (_, dt) => this.update(Math.min(dt, 100) / 1000);
    room.events.on('update', step);
    room.events.once('shutdown', () => room.events.off('update', step));
    this.wait(between(STROLL.first));
  }

  wait(secs) { this.room.time.delayedCall(secs * 1000, () => { this.spawn(); this.wait(between(STROLL.every)); }); }

  async spawn() {
    const sc = this.room;
    if (this.list.length >= STROLL.max || sc.meetings.running || !meetings.isDone(STROLL.after)) return;
    const out = Object.keys(FOLK).filter((id) => !this.list.some((s) => s.who === id)), who = out[Math.floor(Math.random() * out.length)];
    const here = sc.still();
    await ensure(keys(who));
    if (!here() || this.list.length >= STROLL.max) return;
    const lane = STROLL.lanes.find((y) => !this.list.some((s) => s.y === y)) ?? STROLL.lanes[0], dir = Math.random() < 0.5 ? 1 : -1;
    const img = sc.add.image(0, lane, keys(who)[0]).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + lane);
    img.setScale((FOLK[who].size * sc.props.laraHeightAt(lane)) / img.height);
    const shadow = sc.add.image(0, lane - 2, 'contact-shadow').setDisplaySize(img.displayWidth * 0.7, img.displayWidth * 0.14)
      .setTint(LOOK.shadow.color).setAlpha(0.3).setDepth(FLOOR_DEPTH + lane - 1);
    const stops = lane === STROLL.lanes[0] && Math.random() < STROLL.pause.chance;
    this.list.push({ who, img, shadow, y: lane, dir, x: dir > 0 ? -OFF : 720 + OFF, t: 0, rest: 0,
      stopAt: stops ? STROLL.pause.at[Math.floor(Math.random() * STROLL.pause.at.length)] : null });
  }

  update(dt) {
    const sc = this.room, hidden = !!sc.meetings.running, tint = sc.props.tintColor ?? 0xffffff;
    for (const s of [...this.list]) {
      s.img.setVisible(!hidden).setTint(tint);
      s.shadow.setVisible(!hidden);
      if (hidden) continue;
      if (s.rest > 0) {
        s.rest -= dt;
        if (s.rest <= 0) s.img.setTexture(keys(s.who)[0]);
      } else {
        const before = s.x;
        s.x += s.dir * STROLL.speed * sc.scaleAt(s.y) * dt;
        s.t += dt;
        if (s.stopAt !== null && (before - s.stopAt) * (s.x - s.stopAt) <= 0) {
          s.rest = between(STROLL.pause.ms) / 1000;
          s.stopAt = null;
          s.t = 0;
          s.img.setTexture(keys(s.who)[1]);
        }
      }
      const up = s.rest > 0 ? 0 : Math.abs(Math.sin(s.t * Math.PI * HOP.perSecond)) * HOP.units;
      s.img.setPosition(s.x, s.y - up);
      s.shadow.setPosition(s.x, s.y - 2);
      if (s.x < -OFF - 1 || s.x > 720 + OFF + 1) {
        s.img.destroy();
        s.shadow.destroy();
        this.list.splice(this.list.indexOf(s), 1);
      }
    }
  }
}
