// Toy play in a room: Lara fetches her favourite toy from the basket on her own and plays with it, and
// Daddy's games from the toy sheet: fetch (she waits with the toy; Daddy HOLDS the floor to aim a dotted arch
// and lets go to throw; she runs after it and brings it back; tap the toy to go again) and tug (swipe to pull).
// Plushies live on their pads of the lounge plush display (plushShelf.js), other toys in the basket; a toy left
// lying around hops back home.
import { state } from '../core/state.js';
import { bus } from '../core/bus.js';
import { ensure } from '../core/assets.js';
import { needs } from '../systems/needs.js';
import { help } from '../systems/help.js';
import { TOYS, PLAY } from '../data/toys.js';
import { isOn } from '../core/content.js';
import { SPEECH } from '../data/speech.js';
import { STEER } from '../data/behaviours.js';
import { POSES, SIZE } from '../data/lara.js';
import { FLOOR_DEPTH } from '../scenes/roomProps.js';
import { toast } from '../ui/toast.js';
import { drawArc, arcHeight, arcPoint } from './aimArc.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];

/** How fond she is of a toy (starting love + what play added). */
export const toyLove = (id) => (TOYS[id]?.love ?? 0) + (state.lara.toyLove?.[id] ?? 0);

/** Her favourite toy among the ones Daddy owns. */
/** Her favourite: the toy Daddy picked in the house toy sheet, else the one she loves most. It is the toy she takes
 *  along (Play on the tap-Lara ring, anywhere) and fetches on her own. */
export function favouriteToy() {
  const owned = state.bag.toys.filter((id) => isOn(TOYS[id]));
  if (owned.includes(state.lara.favToy)) return state.lara.favToy;
  return owned.sort((a, b) => toyLove(b) - toyLove(a))[0] || null;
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
  /** Where a toy lives: its plush pad (lounge display), or the basket (also for plushies in other rooms). */
  source(id) {
    if (!id || !TOYS[id]) return null;
    const pad = TOYS[id].plush && this.room.plush.spotOf(id);
    if (pad) return pad;
    const b = this.room.props.spot('toy_basket');
    return b && { x: b.x, y: b.y, w: b.w, h: b.h, topY: b.y - b.h * 0.55 };
  }
  sourceTop(id) {
    const s = this.source(id);
    return s ? { x: s.x, y: s.topY, floor: s.y } : { x: this.lara.x, y: this.lara.y - 60, floor: this.lara.y };
  }
  toyHeight(y) { return TOYS[this.id].size * POSES.idle.h * SIZE.base * this.room.scaleAt(y); }

  /** The brain asks before picking "play with her favourite toy" on her own. */
  canSolo() {
    return !this.mode && !this.sprite && !!this.source(favouriteToy()) && state.lara.needs.energy >= PLAY.energyMin;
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
    ensure([TOYS[id].img]).then(() => { if (this.room.sys.isActive()) fn(); });
  }

  begin(mode, id, keepToy = false) {
    if (!keepToy) this.clearToy();
    if (this.outId && this.outId !== id) this.putBackPlush();
    this.mode = mode;
    this.id = id;
    if (TOYS[id].plush) { this.outId = id; this.room.plush.hide(id); }
    this.aim = null;
    this.clearArc();
    this.token = { mode };
    this.tugging = null;
    return this.token;
  }

  live(tok) { return tok === this.token && this.room.sys.isActive(); }

  /** A plush that was out playing goes back on its pad. */
  putBackPlush() { if (this.outId) this.room.plush.show(this.outId); this.outId = null; }

  // ---- on her own: favourite toy from the basket -----------------------------------------
  solo() {
    const id = favouriteToy();
    this.withToy(id, () => {
      if (!this.canSolo()) return;
      const tok = this.begin('solo', id);
      const b = this.source(id);
      const side = b.x < 360 ? 1 : -1;
      const stand = this.room.clampToFloor(b.stand || { x: b.x + side * b.w * 0.6, y: b.y + 14 });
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
    const from = this.sourceTop(this.id);
    if (TOYS[this.id].plush) this.room.plush.hide(this.id);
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
    bus.emit('toy:played', this.id);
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
      { pose: 'look', ms: 1e9, call: () => this.awaitThrow(tok) },
    ], tok);
  }

  /** She sits holding the toy and waits; Daddy holds the floor to aim and lets go to throw. */
  awaitThrow(tok) {
    if (!this.live(tok)) return;
    this.lara.carry(TOYS[this.id].img, TOYS[this.id].size);
    const now = this.room.time.now;
    this.aim = { held: false, at: null, since: now, nag: now + PLAY.aim.waitMs };
    toast(help.first('throw') && 'Hold the floor to aim, let go to throw 🎾', 2800);
  }

  /** RoomInput asks: is she waiting for a throw right now? */
  aiming() { return !!this.aim && this.mode === 'fetch' && this.live(this.token); }

  aimDown(p) {
    this.aim.held = true;
    this.aim.nag = this.room.time.now + PLAY.aim.holdMs;
    this.aimMove(p);
  }

  aimMove(p) {
    if (!this.aiming()) return;
    const f = this.room.room.floor;
    const at = this.room.clampToFloor({ x: p.x, y: Phaser.Math.Clamp(p.y, f.top, f.bottom) });
    for (let i = 0; i < 6 && this.room.props.blocks(at); i++) at.y += 22;   // not inside the bed
    this.aim.at = this.room.clampToFloor(at);
    this.lara.face(at.x - this.lara.x);
    this.arc ||= this.room.add.graphics().setDepth(2600);
    drawArc(this.arc, this.lara.headPoint(), this.aim.at);
  }

  /** Let go = throw to where the arch lands. */
  aimRelease() {
    const aim = this.aim, tok = this.token;
    if (!this.aiming() || !aim.at) return;
    this.aim = null;
    this.clearArc();
    this.lara.carry(null);
    this.throwToy(tok, this.lara.headPoint(), aim.at);
  }

  clearArc() { this.arc?.destroy(); this.arc = null; }

  /** Nag while she waits (or while Daddy holds the aim too long), and put the toy down if he never throws. */
  aimUpdate() {
    const a = this.aim, now = this.room.time.now;
    if (!a) return;
    if (now > a.nag) {
      this.lara.say(pick(a.held ? SPEECH.holding : SPEECH.waiting), 2400);
      this.lara.squish();
      a.nag = now + (a.held ? PLAY.aim.holdMs : PLAY.aim.waitMs);
    }
    if (a.held && this.arc) drawArc(this.arc, this.lara.headPoint(), a.at, Math.sin(now / 160));
    if (!a.held && now - a.since > PLAY.aim.giveUpMs) {
      this.aim = null;
      this.lara.say(pick(SPEECH.giveUp), 2400);
      this.drop();
      this.mode = null;
      this.token = null;
      this.brain.setPlan([{ pose: 'idle', ms: STEER.resumeMs }]);
      this.returnAt = now + PLAY.returnMs * 0.4;
    }
  }

  /** Throw the toy in an arch to `to`, then she races after it. */
  throwToy(tok, from, to) {
    if (!this.live(tok)) return;
    this.clearToy();
    const s = this.room.add.image(from.x, from.y, TOYS[this.id].img).setDepth(2500);
    const t = { v: 0 }, h = arcHeight(from, to);
    this.room.tweens.add({ targets: t, v: 1, duration: Phaser.Math.Clamp(520 + Math.hypot(to.x - from.x, to.y - from.y) * 1.1, 700, 1300), ease: 'Sine.easeInOut',
      onUpdate: () => {
        const p = arcPoint(from, to, t.v, h);
        s.setPosition(p.x, p.y);
        s.setScale(this.toyHeight(from.y + (to.y - from.y) * t.v) / Math.max(s.width, s.height)).setAngle(t.v * 540);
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
        toast(help.first('tug') && 'Swipe on the room to tug! 🪢', 2200);
      } },
      { pose: 'tug', ms: 1e9 },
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

  /** Tapping a toy on the floor: she fetches it and waits for the next throw (any fetch toy), or tidies it away. */
  tapToy() {
    if (this.mode || !this.sprite) return;
    if (this.brain.sleeping) return;
    if (TOYS[this.id].play.includes('fetch')) {
      const at = { x: this.sprite.x, y: this.sprite.y };
      const side = at.x > this.lara.x ? -1 : 1;
      const tok = this.begin('fetch', this.id, true);
      this.brain.setPlan([
        { walk: this.room.clampToFloor({ x: at.x + side * 26, y: at.y + 2 }), run: true },
        { pose: 'idle', ms: 250, call: () => this.pickUp(tok) },
        { pose: 'look', ms: 1e9, call: () => this.awaitThrow(tok) },
      ], tok);
    } else this.goHome();
  }

  clearToy() { this.sprite?.destroy(); this.sprite = null; }

  /** Toy hops back into the basket. */
  goHome() {
    const s = this.sprite;
    if (!s) return;
    this.sprite = null;
    const id = this.id, to = this.sourceTop(id);
    s.disableInteractive().setDepth(2500);
    this.room.tweens.add({ targets: s, x: to.x, y: to.y, scale: s.scale * 0.8, angle: s.angle + 200, duration: 600, ease: 'Sine.easeInOut',
      onComplete: () => { this.room.fx('magic_twinkle', to, 0.7); s.destroy(); if (this.outId === id && !this.mode) this.putBackPlush(); } });
  }

  update() {
    // Daddy steered her elsewhere mid-game: drop what she carries; the toy stays where it fell.
    if (this.mode && !this.brain.busyWith(this.token)) {
      if (this.lara.carryKey) this.drop();
      this.mode = null;
      this.token = null;
      this.tugging = null;
      this.aim = null;
      this.clearArc();
      this.returnAt = this.room.time.now + PLAY.returnMs;
    }
    this.aimUpdate();
    if (this.tugging && this.room.time.now - this.tugging.last > 8000) this.endTug(this.token, this.tugging.pulls / PLAY.tug.pulls);
    if (!this.mode && this.sprite && this.room.time.now > this.returnAt) this.goHome();
    if (this.sprite) this.sprite.setTint(this.room.props.tintColor);
  }
}
