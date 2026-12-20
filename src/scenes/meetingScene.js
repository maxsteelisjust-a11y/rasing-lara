// Meeting scenes in a room (data/meetings.js, systems/meetings.js): a "!" marks a meeting that is due in this zone (tap
// it to start), a blocked gate or a tapped TV can start one too. The scene plays its steps: people appear and change
// pictures, the dialogue panel, Lara poses and trots, and two tiny minigames (a paw-print trail to tap, barking a goose
// away). A clear layer keeps taps off the room meanwhile. Afterwards the visitor is unlocked (systems/meetings.js).
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { meetings } from '../systems/meetings.js';
import { friends } from '../systems/friends.js';
import { MEETINGS, TV_SHOWS } from '../data/meetings.js';
import { VISITORS, FRIENDSHIP } from '../data/visitors.js';
import { FLOOR_DEPTH } from './roomProps.js';
import { standScale } from './visitors.js';
import { openPanel, closePanel, say } from '../ui/dialogue.js';
import { toast } from '../ui/toast.js';

const CHECK_MS = 3000;
const HOLD = { meeting: true };
const GOOSE = 'goose-placeholder';
const GOOSE_SIZE = 0.75;          // next to Lara's height
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** A plain code-drawn goose until real art exists (art wishlist). Faces left. */
function gooseTexture(sc) {
  if (sc.textures.exists(GOOSE)) return;
  const g = sc.make.graphics({ x: 0, y: 0, add: false });
  g.fillStyle(0xf4a340).fillRect(52, 92, 5, 16).fillRect(66, 92, 5, 16).fillRect(46, 106, 14, 4).fillRect(60, 106, 14, 4);
  g.fillStyle(0xfdfbf7).lineStyle(3, 0xbdb3c8).fillEllipse(68, 74, 76, 44).strokeEllipse(68, 74, 76, 44);
  g.fillStyle(0xe9e3ee).fillEllipse(80, 70, 40, 20);
  g.fillStyle(0xfdfbf7).fillRoundedRect(26, 18, 14, 58, 7).fillCircle(32, 18, 13).lineStyle(3, 0xbdb3c8).strokeCircle(32, 18, 13);
  g.fillStyle(0xf4a340).fillTriangle(8, 20, 22, 14, 22, 26);
  g.fillStyle(0x3a2a3a).fillCircle(28, 15, 2.6);
  g.generateTexture(GOOSE, 112, 112);
  g.destroy();
}

export class MeetingScenes {
  constructor(room) {
    this.room = room;
    this.marks = {};          // meeting id → "!" text
    this.actors = {};
    this.running = null;
    this.timer = room.time.addEvent({ delay: CHECK_MS, loop: true, callback: () => this.sync() });
    const offs = [
      bus.on('gate:blocked', ({ to }) => { const id = meetings.forGate(to, room.place); if (id) this.run(id); }),
      bus.on('prop:tv', () => { const id = meetings.forProp('tv', room.place); if (id) this.run(id); else toast(TV_SHOWS[Math.floor(Math.random() * TV_SHOWS.length)], 2400); }),
    ];
    room.events.once('shutdown', () => { offs.forEach((off) => off()); this.layer?.remove(); closePanel(); });
    this.sync();
  }

  /** "!" over each meeting due in this zone. */
  sync() {
    if (this.running) return;
    const due = meetings.dueHere(this.room.place), sc = this.room;
    for (const id of Object.keys(this.marks)) if (!due.includes(id)) { this.marks[id].destroy(); delete this.marks[id]; }
    for (const id of due) {
      if (this.marks[id]) continue;
      const [x, y] = MEETINGS[id].at;
      const t = sc.add.text(x, y - 40, '!', { fontFamily: 'Trebuchet MS', fontSize: '40px', fontStyle: 'bold', color: '#ffffff', stroke: '#d9789f', strokeThickness: 9 })
        .setOrigin(0.5, 1).setDepth(20000).setInteractive({ useHandCursor: true }).setData('tap', () => this.walkTo(id));
      t.input.hitArea.setTo(-30, -20, t.width + 60, t.height + 50);
      sc.tweens.add({ targets: t, y: t.y - 10, duration: 650, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      this.marks[id] = t;
    }
  }

  walkTo(id) {
    const sc = this.room;
    if (this.running || sc.brain.sleeping) return;
    const [x, y] = MEETINGS[id].at;
    sc.brain.setPlan([{ walk: sc.clampToFloor({ x, y: y + 70 }) }, { pose: 'tilt', ms: 400, call: () => this.run(id) }]);
  }

  imagesOf(m) {
    const keys = [];
    for (const s of m.steps) if (s.actor && VISITORS[s.actor]) keys.push(...Object.values(VISITORS[s.actor].sprites), VISITORS[s.actor].portrait);
    for (const s of m.steps) if (s.fx) keys.push(`fx/${s.fx}`);
    return keys;
  }

  async run(id) {
    if (this.running || meetings.isDone(id)) return;
    const sc = this.room, m = MEETINGS[id];
    this.running = id;
    this.marks[id]?.destroy(); delete this.marks[id];
    this.layer = document.createElement('div');
    this.layer.className = 'cutscene';
    document.getElementById('app').appendChild(this.layer);
    sc.brain.setPlan([{ pose: 'idle', ms: 1e9 }], HOLD);
    try {
      await ensure(sc, this.imagesOf(m));
      for (const step of m.steps) { if (!sc.sys.isActive()) return; await this.step(step); }
      const r = meetings.finish(id);
      const v = VISITORS[m.who];
      toast(`💗 Lara met ${v.name}! First heart${r.coins ? ` · +${r.coins} 🪙` : ''}`, 2800);
    } finally {
      this.layer?.remove(); this.layer = null;
      closePanel();
      for (const [key, a] of Object.entries(this.actors)) { delete this.actors[key]; sc.tweens.add({ targets: a, alpha: 0, delay: 900, duration: 600, onComplete: () => a.destroy() }); }
      if (sc.brain.busyWith(HOLD)) sc.brain.setPlan([{ pose: 'happy', ms: 700 }, { pose: 'idle', ms: 2000 }]);
      this.running = null;
      sc.visitors?.sync();
      this.sync();
    }
  }

  spriteKey(actor, name) { return name === 'goose' ? GOOSE : VISITORS[actor]?.sprites[name] || VISITORS[actor]?.sprites.idle; }

  /** Visitors keep the standing scale for every picture (seated ones stay shorter); the goose scales by its own picture. */
  scaleOf(actor, size, img, y) { return VISITORS[actor] ? standScale(this.room, actor, size, y) : (size * this.room.props.laraHeightAt(y)) / img.height; }
  sizeOf(actor, s) { return s.size ?? (actor === 'goose' ? GOOSE_SIZE : VISITORS[actor]?.size ?? 1); }

  async step(s) {
    const sc = this.room, L = sc.lara;
    if (s.actor) {
      if (s.sprite === 'goose') gooseTexture(sc);
      const [x, y] = s.at, img = sc.add.image(x, y, this.spriteKey(s.actor, s.sprite)).setOrigin(0.5, 1).setDepth(FLOOR_DEPTH + y).setAlpha(0);
      img.setScale(this.scaleOf(s.actor, this.sizeOf(s.actor, s), img, y)).setTint(sc.props.tintColor ?? 0xffffff);
      img.setData('size', this.sizeOf(s.actor, s));
      this.actors[s.actor] = img;
      if (s.fx) sc.fx(s.fx, { x, y: y - img.displayHeight * 0.5 }, 1.4);
      sc.tweens.add({ targets: img, alpha: 1, duration: 500 });
      await wait(550);
    } else if (s.sprite) {
      const a = this.actors[s.sprite.actor];
      if (a) { a.setTexture(this.spriteKey(s.sprite.actor, s.sprite.name)); a.setScale(this.scaleOf(s.sprite.actor, a.getData('size'), a, a.y)); }
      await wait(300);
    } else if (s.leave) {
      const a = this.actors[s.leave];
      if (!a) return;
      delete this.actors[s.leave];
      if (s.fx) sc.fx(s.fx, { x: a.x, y: a.y - a.displayHeight * 0.5 }, 1.4);
      if (s.to) a.setFlipX(s.to[0] > a.x);
      sc.tweens.add({ targets: a, x: s.to?.[0] ?? a.x, y: s.to?.[1] ?? a.y, alpha: 0, duration: s.to ? 1300 : 500, onComplete: () => a.destroy() });
      await wait(s.to ? 900 : 500);
    } else if (s.say) {
      const v = VISITORS[s.say];
      openPanel({ name: v.name, portrait: v.portrait, head: v.head, bubble: v.bubble, hearts: friends.hearts(s.say), max: FRIENDSHIP.max });
      await say(s.lines, s.mood);
      closePanel();
      await wait(220);
    } else if (s.lara) {
      sc.brain.setPlan([{ pose: s.lara, ms: 1e9 }], HOLD);
      if (s.line) L.say(s.line);
      await wait(s.ms ?? 600);
    } else if (s.walk) {
      await this.walk({ x: s.walk[0], y: s.walk[1] });
    } else if (s.fx) {
      sc.fx(s.fx, s.at === 'lara' ? L : { x: s.at[0], y: s.at[1] }, 1.2);
      await wait(400);
    } else if (s.trail) {
      await this.trail(s);
    } else if (s.bark) {
      await this.bark(s);
    } else if (s.wait) {
      await wait(s.wait);
    }
  }

  /** Lara trots to p; resolves when she is there (or after a while, whatever happens). */
  walk(p) {
    const sc = this.room, to = sc.clampToFloor(p);
    sc.brain.setPlan([{ walk: to }, { pose: 'idle', ms: 1e9 }], HOLD);
    return new Promise((done) => {
      const t0 = Date.now();
      const tick = () => {
        if (!sc.sys.isActive() || Math.hypot(sc.lara.x - to.x, sc.lara.y - to.y) < 14 || Date.now() - t0 > 7000) { done(); return; }
        requestAnimationFrame(tick);
      };
      tick();
    });
  }

  /** Tiny minigame: a paw print shows on the lawn; tap it, she trots there and sniffs, the next one shows. */
  trail(s) {
    const sc = this.room;
    toast(s.tip, 2400);
    return new Promise((done) => {
      let i = 0;
      const btn = document.createElement('button');
      btn.className = 'pawmark';
      btn.textContent = '🐾';
      this.layer.appendChild(btn);
      let raf;
      const place = () => {
        const [x, y] = s.trail[i], p = sc.screenPoint({ x, y });
        btn.style.left = `${p.x}px`; btn.style.top = `${p.y}px`;
        raf = requestAnimationFrame(place);
      };
      place();
      btn.addEventListener('click', async () => {
        if (btn.disabled) return;
        btn.disabled = true;
        btn.classList.add('found');
        await this.walk({ x: s.trail[i][0], y: s.trail[i][1] + 6 });
        sc.brain.setPlan([{ pose: 'sniff', ms: 1e9 }], HOLD);
        sc.fx('sniff_puff', sc.lara, 1);
        await wait(700);
        i++;
        if (i >= s.trail.length) { cancelAnimationFrame(raf); btn.remove(); done(); return; }
        btn.disabled = false;
        btn.classList.remove('found');
      });
    });
  }

  /** Tiny minigame: tap anywhere to bark; the target hops back with each bark. */
  bark(s) {
    const sc = this.room, L = sc.lara, target = this.actors[s.at];
    const hint = document.createElement('p');
    hint.className = 'cuetip';
    hint.textContent = s.tip;
    this.layer.appendChild(hint);
    return new Promise((done) => {
      let n = 0;
      const tap = () => {
        n++;
        sc.brain.setPlan([{ pose: 'howl', ms: 1e9 }], HOLD);
        L.say('Woof!');
        L.hop(10);
        navigator.vibrate?.(10);
        if (target) {
          const away = Math.sign(target.x - L.x) || 1;
          target.setFlipX(away > 0);
          sc.tweens.add({ targets: target, x: target.x + away * 26, y: target.y - 2, duration: 220, ease: 'Quad.easeOut' });
          if (n < s.bark) sc.fx('surprise_bubble', { x: target.x, y: target.y - target.displayHeight }, 0.8);
        }
        if (n >= s.bark) { this.layer.removeEventListener('pointerdown', tap); hint.remove(); setTimeout(done, 400); }
      };
      this.layer.addEventListener('pointerdown', tap);
    });
  }

  destroy() { this.timer?.remove(); }
}
