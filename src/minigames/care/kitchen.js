// Cooking's stage: the kitchen window brought close, the counter in front of it, and Lara who peeps over the far edge, sniffs, drools and tastes. On the counter one place after the other slides in: the bowl, the board, the stove, the oven, the dish.
// The moves (mechanics/crack, pour, whisk, chop, pan, pot, oven, top, twirl) hang their things on it with cook.js. Numbers: KITCHEN in data/careGames.js.
import { KITCHEN } from '../../data/careGames.js';
import { SURPRISES } from '../../data/surprises.js';
import { CareRoom, roomPicture, isDark } from './room.js';
import { Pet } from './pet.js';
import { Bowl } from './bowl.js';
import { Dish, DISH, dishImages } from './dish.js';
import { Sign } from './sign.js';

const PLUM = 0x7a3b66, FUR = 0xf6e6f6, EDGE = 0x4b2b63, NIGHT = 0xbcaede, SLIDE_MS = 260, BOWL_W = 430, SERVED = { own: 580, painted: 500 };
const FACES = { perfect: 'happy', great: 'happy', good: 'idle', almost: 'tilt' };
const pick = (a) => a[Math.floor(Math.random() * a.length)];

export class Kitchen {
  static images(def) { return [roomPicture(KITCHEN.room), 'blink/idle_shut', 'lara/idle', 'lara/happy', 'lara/tilt', 'lara/yawn', 'lara/startled', 'fx/steam', 'ui/cook_bowl', ...(def.plate ? [def.plate] : []), ...def.steps.flatMap((s) => [...(s.things || []), ...(s.drops || []), ...(s.lumps || []).filter((l) => typeof l === 'string'), ...dishImages(s.dish)])]; }

  constructor(mg) {
    const room = this.room = new CareRoom(mg, KITCHEN.room), { W, H, sc } = room, h = W * KITCHEN.lara.tall, night = isDark();
    Object.assign(this, { mg, sc, def: sc.def, night, edge: Math.round(H * KITCHEN.edge), clock: 0, sniffAt: 2600, places: {}, now: null });
    this.mid = { x: W / 2, y: this.edge + (H - KITCHEN.front - this.edge) * KITCHEN.mid };
    this.pet = new Pet(room, { x: W / 2 - h * 0.03, y: this.edge + h * KITCHEN.lara.under, h });
    this.home = { x: this.pet.body.x, y: this.pet.body.y };
    Object.assign(this.pet, { corner: true, visit: (_, spot) => this.steal(null, spot) });
    this.pet.shade.setVisible(false);
    this.counter();
    this.drops = room.add(sc.make.particles({ x: 0, y: 0, key: 'glow', add: false, config: { speed: { min: 160, max: 520 }, angle: { min: 200, max: 340 }, gravityY: 1200, lifespan: 620, scale: { start: 1.5, end: 0.7 }, alpha: { start: 1, end: 0.3 }, emitting: false } }), 25);
    this.dish = new Dish(sc);
    this.sign = new Sign(room, this.edge + KITCHEN.line, 13.5);      // under the edge, over the food; what flies up passes in front of it
  }

  /** The counter: its top from the far edge to the front board, and her two paws on it. */
  counter() {
    const { room: { W, H }, edge } = this, g = this.top = this.room.pen(12), low = H - KITCHEN.front;
    g.fillStyle(PLUM, 1).fillRect(0, edge - 7, W, H).fillStyle(0xfff4e8, 1).fillRect(0, edge, W, 14).fillStyle(0xf9e3cf, 1).fillRect(0, edge + 14, W, low - edge);
    for (let i = 0, y = edge + 14; y < low; i++) { const h = 62 + i * 26; if (i % 2) g.fillStyle(0xf4d8c2, 1).fillRect(0, y, W, Math.min(h, low - y)); g.fillStyle(0xe6c0a8, 0.7).fillRect(0, y, W, 3); y += h; }
    for (const [x, y, w] of [[60, 70, 120], [430, 128, 170], [90, 330, 90], [520, 470, 110], [210, 600, 150]]) if (edge + y < low - 10) g.fillStyle(0xe6c0a8, 0.55).fillRoundedRect(x, edge + y, w, 5, 2);
    g.fillStyle(PLUM, 1).fillRect(0, low - 6, W, 6).fillStyle(0xf6b9cc, 1).fillRect(0, low, W, KITCHEN.front).fillStyle(0xfde3ec, 1).fillRect(0, low, W, 15);
    for (let x = 17; x < W + 20; x += 34) g.fillStyle(0xffffff, 0.95).fillCircle(x, low + 15, 17);
    for (let x = 17; x < W + 20; x += 34) g.fillStyle(0xf6b9cc, 1).fillCircle(x, low + 19, 5);
    const p = this.paws = this.room.pen(13);
    for (const x of [-1, 1]) {
      const at = W / 2 + x * 118;
      p.fillStyle(EDGE, 1).fillEllipse(at, edge + 6, 92, 62).fillStyle(FUR, 1).fillEllipse(at, edge + 5, 80, 50).fillStyle(0xd9bfe6, 1).fillRoundedRect(at - 15, edge + 10, 5, 20, 2).fillRoundedRect(at + 10, edge + 10, 5, 20, 2);
    }
    if (this.night) { this.shadow = this.room.pen(26); this.shadow.setBlendMode('MULTIPLY').fillStyle(NIGHT, 1).fillRect(0, edge - 7, W, H); }
  }

  /** Where the egg rolls along, on the screen: the far edge, to her nose, behind the line. */
  get shelf() { return this.room.box.y + this.edge - 8; }

  // ---- the places on the counter -----------------------------------------------------------
  /** Slides this place in (the one before goes out to the left) and returns its box. A move that is begun again finds everything as it was. */
  show(name, step) {
    if (this.last?.step === step) this.bowl?.set(this.last.bowl); else this.last = { step, bowl: this.bowl?.copy() || {} };
    const { sc, room: { W } } = this, box = this.places[name] ||= this.build(name), old = this.now;
    this.calm();
    if (old === box) return box;
    this.now = box;
    sc.tweens.killTweensOf(box);
    box.setVisible(true).setX(this.mid.x);
    if (old) {
      sc.tweens.killTweensOf(old);
      sc.tweens.add({ targets: old, x: this.mid.x - W, duration: SLIDE_MS, ease: 'Quad.easeIn', onComplete: () => old.setVisible(false) });
      sc.tweens.add({ targets: box, x: { from: this.mid.x + W, to: this.mid.x }, duration: SLIDE_MS, ease: 'Quad.easeOut' });
    }
    return box;
  }
  build(name) {
    const { sc } = this, box = this.room.add(new Phaser.GameObjects.Container(sc, this.mid.x, this.mid.y), 14), g = sc.make.graphics({ add: false }), shade = (y, w, h) => g.fillStyle(0x7a3b4a, 0.2).fillEllipse(0, y, w, h);
    box.add(g);
    if (name === 'bowl') { shade(BOWL_W * 0.36, BOWL_W * 0.86, 74); this.bowl = new Bowl(sc, BOWL_W); this.bowl.set(this.last.bowl); box.add(this.bowl.box); }
    if (name === 'board') {
      shade(150, 620, 80);
      g.fillStyle(PLUM, 1).fillRoundedRect(-296, -146, 592, 306, 46).fillStyle(0xb79be0, 1).fillRoundedRect(-289, -130, 578, 282, 40).fillStyle(0xdccbf5, 1).fillRoundedRect(-289, -139, 578, 278, 40).fillStyle(0xeadffb, 1).fillRoundedRect(-268, -120, 536, 238, 30);
      for (const y of [-58, 6, 68]) g.fillStyle(0xd3bff0, 0.7).fillRoundedRect(-240, y, 480, 5, 2);
    }
    if (name === 'stove') {
      shade(196, 560, 90);
      g.fillStyle(PLUM, 1).fillRoundedRect(-286, 74, 572, 148, 40).fillStyle(0xe9d6fa, 1).fillRoundedRect(-279, 80, 558, 134, 34).fillStyle(0xcdb0ea, 1).fillRoundedRect(-279, 172, 558, 42, 20);
      g.fillStyle(0x5a4356, 1).fillEllipse(0, 132, 420, 84).fillStyle(0x3f2c3f, 1).fillEllipse(0, 130, 372, 66);
      for (let i = 0; i < 4; i++) g.fillStyle(0xe9b04c, 1).fillCircle(-120 + i * 80, 194, 13).fillStyle(0xfff0c4, 1).fillCircle(-123 + i * 80, 190, 4);
    }
    if (name === 'dish') shade(190, 520, 84);
    return box;
  }

  // ---- what she does -----------------------------------------------------------------------
  /** Nothing goes on from a move that was left in the middle. */
  calm() { const { pet, sc } = this; sc.tweens.killTweensOf([pet, pet.body]); pet.body.setPosition(this.home.x, this.home.y); Object.assign(pet, { squash: 1, tilt: 0, big: 1 }); if (pet.name !== 'idle') pet.wear('idle'); this.drool(false); }
  /** She takes a piece: it flies into her mouth. from = where, on the screen. */
  steal(key, from) {
    const { sc, pet, room } = this, to = pet.nose(), words = SURPRISES.lick.words;
    sc.tweens.add({ targets: pet.body, y: this.home.y - 34, duration: 190, yoyo: true, hold: 420, ease: 'Quad.easeOut' });
    if (!key) { pet.emote('*slurp*'); return; }
    const o = room.put(key, from.x - room.box.x, from.y - room.box.y, 27, 92);
    sc.tweens.add({ targets: o, x: to.x - room.box.x, y: to.y - room.box.y + 20, scale: o.scale * 0.3, angle: 200, delay: 120, duration: 380, ease: 'Quad.easeIn', onComplete: () => { o.destroy(); pet.act('happy', 700); pet.love(3); } });
    pet.emote(pick(words));
  }
  /** Something smells very good. */
  drool(on) {
    if (on === !!this.wet) return;
    this.wet = on;
    this.drop?.destroy(); this.drop = null;
    if (on) { const f = this.pet.local(0.5, 0.52); this.drop = this.sc.make.image({ key: 'mg-drop', x: f.x, y: f.y, add: false }).setOrigin(0.5, 0).setScale(0.2); this.pet.body.add(this.drop); }
  }
  /** Splashes on the counter, one on her nose. */
  splash(colour, n = 12, at = { x: 0, y: -60 }) { this.drops.setParticleTint(colour); this.drops.emitParticleAt(this.mid.x + at.x, this.mid.y + at.y, n); }
  steam(at, size = 2) { this.sc.fxAt('steam', at, size, 1); }

  /** The dish is done: it stands before her, big, to be looked at; then she tastes it. then() when she has. */
  taste(tier, then) {
    const { sc, room, pet, mid } = this, wait = (ms, fn) => sc.time.delayedCall(ms, fn), own = !this.def.plate, key = own ? DISH : this.def.plate, look = KITCHEN.seen;
    if (own && !this.dish.kind) { then(); return; }      // every step was skipped
    if (own) this.dish.finish(this.def.bakes);
    this.sign.hide();
    const old = this.now;
    if (old) sc.tweens.add({ targets: old, x: mid.x - room.W, duration: SLIDE_MS, ease: 'Quad.easeIn', onComplete: () => old.setVisible(false) });
    this.now = null;
    this.calm();
    const o = this.served = room.put(key, mid.x + room.W, this.edge + 330, 24, own ? SERVED.own : SERVED.painted), glint = (dx, dy, size) => sc.fxAt('magic_twinkle', { x: room.box.x + mid.x + dx, y: room.box.y + o.y + dy }, size);
    sc.tweens.add({ targets: o, x: mid.x, duration: SLIDE_MS, ease: 'Back.easeOut' });
    this.steam({ x: room.box.x + mid.x, y: room.box.y + o.y - 60 }, 2.6);
    pet.watch({ x: room.box.x + mid.x, y: room.box.y + o.y }); this.drool(true);
    [[-190, -120, 2.8], [180, -40, 2.4], [-60, 90, 2.2], [120, -170, 2.6]].forEach(([dx, dy, size], i) => wait(SLIDE_MS + 90 + i * 230, () => glint(dx, dy, size)));
    wait(SLIDE_MS + look, () => { this.drool(false); pet.watch(null); pet.shut(true); sc.tweens.add({ targets: pet.body, y: this.home.y + 26, duration: 170, yoyo: true, repeat: 2, ease: 'Sine.easeInOut' }); pet.emote('*nom*'); });
    wait(SLIDE_MS + look + 1020, () => { pet.wear(FACES[tier], true); if (tier !== 'almost') { pet.love(tier === 'perfect' ? 12 : 7); pet.hop(26); } else pet.emote('?'); });
    wait(look + KITCHEN.taste, then);
  }

  /** Her face at the results, by how well he cooked. */
  face(tier) { return `lara/${FACES[tier]}`; }

  update(dt) {
    this.clock += dt;
    if (this.clock > this.sniffAt && !this.wet) { const [a, b] = KITCHEN.sniff; this.sniffAt = this.clock + a + Math.random() * (b - a); this.pet.sign('*sniff*'); this.sc.tweens.add({ targets: this.pet, squash: 1.025, duration: 110, yoyo: true, repeat: 2 }); }
    if (this.drop) this.drop.setScale(0.2, 0.2 + 0.24 * (0.5 + 0.5 * Math.sin(this.clock / 420)));
    this.dish.update();
    this.sign.update(dt);
    this.pet.update(dt);
    this.room.update();
  }
  destroy() { this.sc.tweens.killTweensOf([this.pet, this.pet.body]); for (const b of Object.values(this.places)) this.sc.tweens.killTweensOf(b); this.sign.destroy(); this.pet.destroy(); this.room.destroy(); }
}
