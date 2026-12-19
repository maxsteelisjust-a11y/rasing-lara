// Toy play in a room: Lara fetches her favourite toy from the basket on her own and plays with it, and
// Daddy's games from the toy sheet: fetch (the toy flies, she runs after it and brings it back; tap the
// toy to throw again) and tug (swipe to pull). A toy left lying around hops back into the basket.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { needs } from '../systems/needs.js';
import { TOYS, PLAY } from '../data/toys.js';
import { SPEECH } from '../data/speech.js';
import { STEER } from '../data/behaviours.js';
import { POSES, SIZE } from '../data/lara.js';
import { FLOOR_DEPTH } from '../scenes/roomProps.js';
import { toast } from '../ui/toast.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** How fond she is of a toy (starting love + what play added). */
export const toyLove = (id) => (TOYS[id]?.love ?? 0) + (state.lara.toyLove?.[id] ?? 0);

/** Her favourite toy among the ones Daddy owns. */
export function favouriteToy() {
  return state.bag.toys.filter((id) => TOYS[id]).sort((a, b) => toyLove(b) - toyLove(a))[0] || null;
}

export class ToyPlay {
  constructor(room) {
    this.room = room;
    this.mode = null;     // 'solo' | 'fetch' | 'tug' while a game runs
    this.token = null;    // owner of the brain plan for the current game
    this.sprite = null;   // the toy when it is out of the basket and not in her mouth
    this.returnAt = 0;
    const off = bus.on('toy:play', ({ id, mode }) => this.start(id, mode));
    room.events.once('shutdown', () => { off(); this.sprite?.destroy(); });
  }

  get lara() { return this.room.lara; }
  get brain() { return this.room.brain; }
  basketTop() {
    const b = this.room.props.spot('toy_basket');
    return b ? { x: b.x, y: b.y - b.h * 0.55, floor: b.y } : { x: this.lara.x, y: this.lara.y - 60, floor: this.lara.y };
  }
  toyHeight(y) { return TOYS[this.id].size * POSES.idle.h * SIZE.base * this.room.scaleAt(y); }

  /** The brain asks before picking "play with her favourite toy" on her own. */
  canSolo() {
    return !this.mode && !this.sprite && !!this.room.props.spot('toy_basket') && !!favouriteToy()
      && state.lara.needs.energy >= PLAY.energyMin;
  }

  /** Daddy picked a toy and a game in the toy sheet. */
  start(id, mode) {
    if (!TOYS[id]) return;
    if (this.brain.sleeping) { toast('Shh… Lara is sleeping 💤'); return; }
    if (state.lara.needs.energy < PLAY.energyMin) { this.lara.say(pick(SPEECH.low.energy)); return; }
    this.withToy(id, () => (mode === 'tug' ? this.tug(id) : this.fetch(id)));
  }

  /** Run fn once the toy's picture is loaded (right away when it already is). */
  withToy(id, fn) {
    if (this.room.textures.exists(TOYS[id].img)) { fn(); return; }
    this.brain.setPlan([{ pose: 'idle', ms: 600 }]);
    ensure(this.room, [TOYS[id].img]).then(() => { if (this.room.sys.isActive()) fn(); });
  }

  begin(mode, id) {
    this.clearToy();
    this.mode = mode;
    this.id = id;
    this.token = { mode };
    this.tugging = null;
    return this.token;
  }

  live(tok) { return tok === this.token && this.room.sys.isActive(); }

  // ---- on her own: favourite toy from the basket -----------------------------------------
  solo() {
    const id = favouriteToy();
    this.withToy(id, () => {
      if (!this.canSolo()) return;
      const tok = this.begin('solo', id);
      const b = this.room.props.spot('toy_basket');
      const side = b.x < 360 ? 1 : -1;
      const stand = this.room.clampToFloor({ x: b.x + side * b.w * 0.6, y: b.y + 14 });
      this.brain.setPlan([
        { walk: stand },
        { pose: 'sniff', ms: 1000, call: () => this.lara.face(b.x - this.lara.x) },
        { pose: 'happy', ms: 800, call: () => this.pullOut(tok) },
        { walk: this.room.randomPoint() },
        { pose: 'bow', ms: 1100, call: () => this.drop(tok) },
        { pose: 'pounce', ms: 700, call: () => this.pounce(tok) },
        { pose: 'happy', ms: 1300, say: SPEECH.toy, call: () => this.finish(tok, PLAY.solo) },
      ], tok);
    });
  }

  /** The toy pops out of the basket into her mouth. */
  pullOut(tok) {
    if (!this.live(tok)) return;
    const from = this.basketTop();
    this.room.fx('magic_twinkle', from, 0.8);
    const s = this.room.add.image(from.x, from.y, TOYS[this.id].img).setDepth(FLOOR_DEPTH + from.floor + 1);
    s.setScale(this.toyHeight(from.floor) / Math.max(s.width, s.height));
    const to = this.lara.headPoint();
    this.room.tweens.add({ targets: s, x: to.x, y: to.y + 30, duration: 320, ease: 'Quad.easeOut', onComplete: () => {
      s.destroy();
      if (this.live(tok)) this.lara.carry(TOYS[this.id].img, TOYS[this.id].size);
    } });
  }

  /** Put the toy down just in front of her. */
  drop(tok) {
    if (tok && !this.live(tok)) return;
    const L = this.lara;
    L.carry(null);
    this.placeToy(L.x + L.facing * L.dw * L.scaleX * 0.42, L.y + 4);
  }

  pounce(tok) {
    if (!this.live(tok) || !this.sprite) return;
    const s = this.sprite;
    this.room.tweens.add({ targets: s, y: s.y - 18, angle: s.angle + 40, duration: 160, yoyo: true, ease: 'Quad.easeOut' });
    if (TOYS[this.id].squeak) this.lara.say('Squeak!', 900);
  }

  /** Game over: needs go up, she grows fonder of the toy, and the toy goes home after a while. */
  finish(tok, cfg, share = 1) {
    if (!this.live(tok)) return;
    for (const [k, v] of Object.entries(cfg.gain)) needs.add(k, v * share);
    (state.lara.toyLove ||= {})[this.id] = (state.lara.toyLove[this.id] || 0) + cfg.love * share;
    this.mode = null;
    this.token = null;
    this.returnAt = this.room.time.now + PLAY.returnMs * (cfg === PLAY.fetch ? 1 : 0.4);
  }

  // ---- fetch -----------------------------------------------------------------------------
  fetch(id) {
    const tok = this.begin('fetch', id);
    const home = this.room.homePoint();
    this.brain.setPlan([
      { walk: home, run: Math.abs(this.lara.x - home.x) + Math.abs(this.lara.y - home.y) > 260 },
      { pose: 'bow', ms: 600, say: Math.random() < 0.5 ? SPEECH.fetch : null, call: () => this.lara.face(1) },
      { pose: 'look', ms: 1e9, call: () => this.throwToy(tok, { x: home.x, y: home.y + 70 }) },
    ], tok);
  }

  /** Throw the toy in an arc to a spot further back, then she races after it. */
  throwToy(tok, from) {
    if (!this.live(tok)) return;
    this.clearToy();
    const f = this.room.room.floor;
    let to;
    for (let i = 0; i < 10; i++) {
      to = { x: Phaser.Math.Between(f.left + 20, f.right - 20), y: Phaser.Math.Between(f.top, f.top + (f.bottom - f.top) * 0.55) };
      if (!this.room.props.blocks(to) && Math.abs(to.x - this.lara.x) > 90) break;
    }
    const s = this.room.add.image(from.x, from.y, TOYS[this.id].img).setDepth(2500);
    const t = { v: 0 };
    this.room.tweens.add({ targets: t, v: 1, duration: 850, ease: 'Sine.easeInOut',
      onUpdate: () => {
        const y = from.y + (to.y - from.y) * t.v;
        s.setPosition(from.x + (to.x - from.x) * t.v, y - Math.sin(Math.PI * t.v) * 170);
        s.setScale(this.toyHeight(y) / Math.max(s.width, s.height)).setAngle(t.v * 540);
      },
      onComplete: () => {
        s.destroy();
        if (!this.live(tok)) return;
        this.placeToy(to.x, to.y);
        const side = to.x > this.lara.x ? -1 : 1;
        this.brain.setPlan([
          { walk: this.room.clampToFloor({ x: to.x + side * 26, y: to.y + 2 }), run: true },
          { pose: 'idle', ms: 250, call: () => this.pickUp(tok) },
          { walk: this.room.homePoint(), run: true },
          { pose: 'happy', ms: 1200, say: SPEECH.fetch, call: () => this.bringBack(tok) },
          { pose: 'idle', ms: STEER.resumeMs },
        ], tok);
      } });
  }

  pickUp(tok) {
    if (!this.live(tok)) return;
    this.clearToy();
    this.lara.carry(TOYS[this.id].img, TOYS[this.id].size);
  }

  bringBack(tok) {
    if (!this.live(tok)) return;
    this.drop();
    this.lara.hop(30);
    this.room.fx('belly_hearts', this.lara);
    navigator.vibrate?.(14);
    this.finish(tok, PLAY.fetch);
    this.lastFetch = this.id;
  }

  // ---- tug -------------------------------------------------------------------------------
  tug(id) {
    const tok = this.begin('tug', id);
    this.brain.setPlan([
      { walk: this.room.homePoint() },
      { pose: 'idle', ms: 300, call: () => {
        if (!this.live(tok)) return;
        this.lara.carry(TOYS[id].img, TOYS[id].size);
        this.lara.face(1);
        this.tugging = { pulls: 0, last: this.room.time.now };
        toast('Swipe on the room to tug! 🪢', 2200);
      } },
      { pose: 'bow', ms: 1e9 },
    ], tok);
  }

  /** RoomInput asks: should swipes go to the tug game right now? */
  capturing() { return !!this.tugging && this.mode === 'tug'; }

  /** One swipe = one pull. */
  pull() {
    const g = this.tugging, tok = this.token;
    if (!g || !this.live(tok)) return;
    g.pulls++;
    g.last = this.room.time.now;
    const L = this.lara;
    this.room.tweens.add({ targets: L.hopper, x: -10 * L.facing, duration: 90, yoyo: true, ease: 'Quad.easeOut', onComplete: () => { L.hopper.x = 0; } });
    L.squish();
    this.room.fx('tug_streak', L.headPoint(), 0.7);
    navigator.vibrate?.(15);
    if (g.pulls === 2) L.say(pick(SPEECH.tug), 1500);
    if (g.pulls >= PLAY.tug.pulls) this.endTug(tok, 1);
  }

  endTug(tok, share) {
    this.tugging = null;
    this.brain.setPlan([
      { pose: 'happy', ms: 1300, say: share >= 1 ? SPEECH.tug : null, call: () => { this.lara.hop(26); this.room.fx('belly_hearts', this.lara); } },
      { pose: 'idle', ms: 400, call: () => { this.drop(); this.finish(tok, PLAY.tug, share); } },
      { pose: 'idle', ms: STEER.resumeMs },
    ], tok);
  }

  // ---- the toy on the floor ---------------------------------------------------------------
  placeToy(x, y) {
    this.clearToy();
    const p = this.room.clampToFloor({ x, y });
    const s = this.room.add.image(p.x, p.y, TOYS[this.id].img).setOrigin(0.5, 0.92).setDepth(FLOOR_DEPTH + p.y);
    s.setScale(this.toyHeight(p.y) / Math.max(s.width, s.height)).setTint(this.room.props.tintColor);
    s.setInteractive({ pixelPerfect: true, alphaTolerance: 40 });
    s.setData('tap', () => this.tapToy());
    this.room.tweens.add({ targets: s, y: p.y - 14, duration: 140, yoyo: true, ease: 'Quad.easeOut' });
    this.sprite = s;
  }

  /** Tapping a toy on the floor throws it again (any fetch toy), or tidies it away. */
  tapToy() {
    if (this.mode || !this.sprite) return;
    if (this.brain.sleeping) return;
    if (TOYS[this.id].play.includes('fetch')) {
      const from = { x: this.sprite.x, y: this.sprite.y - 10 };
      const tok = this.begin('fetch', this.id);
      this.brain.setPlan([{ pose: 'bow', ms: 500, call: () => this.lara.face(from.x - this.lara.x) }, { pose: 'look', ms: 1e9, call: () => this.throwToy(tok, from) }], tok);
    } else this.goHome();
  }

  clearToy() { this.sprite?.destroy(); this.sprite = null; }

  /** Toy hops back into the basket. */
  goHome() {
    const s = this.sprite;
    if (!s) return;
    this.sprite = null;
    const to = this.basketTop();
    s.disableInteractive().setDepth(2500);
    this.room.tweens.add({ targets: s, x: to.x, y: to.y, scale: s.scale * 0.8, angle: s.angle + 200, duration: 600, ease: 'Sine.easeInOut',
      onComplete: () => { this.room.fx('magic_twinkle', to, 0.7); s.destroy(); } });
  }

  update() {
    // Daddy steered her elsewhere mid-game: drop what she carries; the toy stays where it fell.
    if (this.mode && !this.brain.busyWith(this.token)) {
      if (this.lara.carryKey) this.drop();
      this.mode = null;
      this.token = null;
      this.tugging = null;
      this.returnAt = this.room.time.now + PLAY.returnMs;
    }
    if (this.tugging && this.room.time.now - this.tugging.last > 8000) this.endTug(this.token, this.tugging.pulls / PLAY.tug.pulls);
    if (!this.mode && this.sprite && this.room.time.now > this.returnAt) this.goHome();
    if (this.sprite) this.sprite.setTint(this.room.props.tintColor);
  }
}
