// Dig, "Where is it?": three bones lie under a lawn of patches. Tap a patch and she trots there and digs (a few quick taps); every hole tells how near the next bone is, by her nose, a colour and a small sign.
// Higher up there are a stone, a treasure chest, more patches, and a mole who carries a bone next door. In his first lesson a hand taps the first hole and a line says what her nose means (lessons/once.js).
// What lies where, and the score: lessons/plans.js; numbers and words: LESSONS.search in data/lessons.js.
import { LESSONS } from '../../data/lessons.js';
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';
import { World } from '../lessons/world.js';
import { Pup } from '../lessons/pup.js';
import { Once } from '../lessons/once.js';
import { Extra } from '../lessons/extras.js';
import { searchPlan, searchScore, nose, steps, oneOf } from '../lessons/plans.js';

const S = LESSONS.search;
const TOP = 0.19, SIDE = 20, GAP = 12;                                // the lawn: from this share of the window down; px at its edges and between two patches
const HEAT = { cold: { sign: '❄️', colour: 0x6cb8f5, word: 'Cold', ink: '#1f62ad' }, warm: { sign: '☀️', colour: 0xffd24a, word: 'Warm', ink: '#8f5200' }, hot: { sign: '🔥', colour: 0xff6f5a, word: 'Hot!', ink: '#c0261a' } };
const INK = '#4b1d43', plain = (t) => t.setStroke('#ffffff', 0).setShadow(0, 0, '#ffffff', 0);      // dark words on the light panel
const NOSE = { cold: { pose: 'tilt', ms: 0 }, warm: { pose: 'sniff', ms: 170 }, hot: { pose: 'bow', ms: 75 } };     // how she stands over a hole and how quickly she sniffs
const TROT = 0.95, DIG = 150;                                     // px a ms; ms for one scratch

export class Search {
  static images = ['items/bone', 'items/soil_mound', 'items/dig_crack', 'items/chest_open', ...Pup.images];

  constructor(mg) {
    const w = this.world = new World(mg), { W, H } = w, plan = searchPlan(mg.level, mg.luck);
    Object.assign(this, { mg, plan, under: [...plan.under], left: plan.digs, used: 0, found: 0, holes: 0, since: 0, queue: 0, heat: null, moved: !plan.mole });
    w.still(740);
    const cw = (W - SIDE * 2 - GAP * (plan.cols - 1)) / plan.cols, top = H * TOP, ch = (H - top - 26 - GAP * (plan.rows - 1)) / plan.rows;
    this.patches = plan.under.map((_, i) => {
      const x = SIDE + (i % plan.cols) * (cw + GAP) + cw / 2, y = top + Math.floor(i / plan.cols) * (ch + GAP) + ch / 2, g = w.pen(1).setPosition(x, y);
      const p = { i, x, y, w: cw, h: ch, g, open: false, taps: 0, dirt: null, sign: null };
      this.draw(p);
      return p;
    });
    this.pup = new Pup(w, { x: W * 0.5, y: top - 14, h: Math.min(190, ch * 1.12), pose: 'happy', z: 500 });
    this.dirt = w.add(w.sc.make.particles({ x: 0, y: 0, key: 'mg-dirt', add: false, config: { speedX: { min: -260, max: 260 }, speedY: { min: -420, max: -160 }, gravityY: 1100, lifespan: 620, scale: { start: 1, end: 0.5 }, rotate: { min: 0, max: 360 }, alpha: { start: 1, end: 0.2 }, emitting: false } }), 900);
    this.panel();
    this.once = new Once(mg, w);
    this.wordsY = H - 26 - ch - GAP / 2;                              // where a line of the first time stands: between the last two rows
    if (this.once.wants('dig')) { const p = this.patches[plan.cols + 1]; this.once.show('dig', { words: S.words.dig, y: this.wordsY, size: 46, hand: w.out(p.x + 20, p.y) }); }
    this.extra = new Extra(w, this.pup, mg.luck, { spot: { x: 96, y: top - 8, h: 165, z: 0.5, side: -1 }, want: mg.surprise });
  }

  anchor() { return this.pup.above(); }
  focus() { const p = this.at || this.pup; return this.world.out(p.x, p.y); }

  draw(p, colour = null) {
    const { g, w, h } = p, odd = (p.i + Math.floor(p.i / this.plan.cols) * (this.plan.cols % 2 ? 0 : 1)) % 2;
    g.clear().fillStyle(p.open ? 0x7a5236 : odd ? 0xffffff : 0x3f7a2a, p.open ? 0.3 : odd ? 0.2 : 0.16).fillRoundedRect(-w / 2, -h / 2, w, h, 26)
      .lineStyle(colour === null ? 4 : 9, colour ?? 0xffffff, colour === null ? 0.75 : 1).strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 24);
  }

  /** Under the window: her nose (cold, warm, hot), the bones, and the digs that are left. */
  panel() {
    const sc = this.mg.scene, r = this.mg.window, top = r.y + r.h + 64, W = sc.scale.width, parts = this.bits = [], put = (o, d = 21) => { parts.push(o.setDepth(d)); return o; };
    const box = put(sc.add.graphics(), 20.9), h = Math.min(250, sc.scale.height - top - 24);
    box.fillStyle(0xfff7fb, 0.95).fillRoundedRect(24, top, W - 48, h, 40).lineStyle(5, 0xe6c8ff, 1).strokeRoundedRect(24, top, W - 48, h, 40);
    this.lamps = Object.entries(HEAT).map(([id, d], i) => ({ id, d, x: 130 + i * 112, y: top + h * 0.36, g: put(sc.add.graphics()), t: put(popText(sc, 130 + i * 112, top + h * 0.36, d.sign, 46, '#ffffff').setStroke('#ffffff', 0), 21.1), word: put(plain(popText(sc, 130 + i * 112, top + h * 0.77, d.word, 32, INK)), 21.1) }));
    this.slots = Array.from({ length: S.bones }, (_, i) => put(sc.add.image(W - 226 + i * 78, top + h * 0.34, 'items/bone')).setScale(74 / 198).setTint(0xcbb7d6).setAlpha(0.45));
    this.digsText = put(plain(popText(sc, W - 148, top + h * 0.77, '', 36, INK)));
    this.show();
  }
  show() {
    for (const l of this.lamps) {
      const on = this.heat === l.id;
      l.g.clear().fillStyle(on ? l.d.colour : 0xf0e6f6, 1).fillCircle(l.x, l.y, on ? 46 : 38).lineStyle(on ? 7 : 4, on ? LOOK.edge : 0xd9b8e8, 1).strokeCircle(l.x, l.y, on ? 46 : 38);
      l.t.setAlpha(on ? 1 : 0.4).setScale(on ? 1.12 : 0.85); l.word.setColor(on ? l.d.ink : INK).setScale(on ? 1.15 : 1);
    }
    this.digsText.setText(this.left === 1 ? '1 dig left' : `${Math.max(0, this.left)} digs left`).setColor(this.left <= 2 ? '#c0261a' : INK);
  }

  // ---- his finger -------------------------------------------------------------------------
  down(p) {
    if (this.over || this.busy) return;
    const x = p.x - this.world.box.x, y = p.y - this.world.box.y, hit = this.patches.find((q) => !q.open && Math.abs(x - q.x) <= q.w / 2 + 6 && Math.abs(y - q.y) <= q.h / 2 + 6);
    if (!hit) return;
    if (hit !== this.at) { if (this.at && !this.at.open) this.draw(this.at); this.at = hit; this.queue = 0; this.draw(hit, LOOK.pink); }
    this.queue++;
    this.once.handAway();
  }

  update(dt) {
    const { pup, at } = this;
    this.wait = Math.max(0, (this.wait || 0) - dt);
    if (at && !at.open && !this.busy && !this.over) {
      const x = at.x, y = at.y + at.h * 0.26, far = Math.hypot(x - pup.x, y - pup.y), go = TROT * dt;
      if (far > go) { pup.x += ((x - pup.x) / far) * go; pup.y += ((y - pup.y) / far) * go; if (Math.abs(x - pup.x) > 8) pup.flip = x < pup.x; pup.gallop(dt, 1.2); this.walks = true; } else {
        if (this.walks) { this.walks = false; pup.pose('sniff'); }
        pup.x = x; pup.y = y;
        if (this.queue > 0 && !this.wait) this.scratch(at);
      }
    } else if (this.heat && !this.busy && !this.over) { const n = NOSE[this.heat]; pup.squash = n.ms ? 1 + Math.sin(pup.clock / n.ms) * 0.035 : 1; }
    pup.img.layer = pup.y; pup.shade.layer = 2;
    pup.update(dt);
    this.extra.update(dt);
    this.world.sort();
  }

  /** One tap = one scratch; after the last one she sees what lies there. */
  scratch(p) {
    const { pup, world: w } = this;
    this.queue--; this.wait = DIG; p.taps++;
    pup.pose(p.taps % 2 ? 'bow' : 'pounce'); pup.squash = 0.94;
    this.dirt.emitParticleAt(p.x + (pup.flip ? -50 : 50), p.y + p.h * 0.16, 6);
    this.mg.nibble(w.out(p.x, p.y + p.h * 0.2));
    if (!p.dirt) p.dirt = w.put('items/dig_crack', p.x, p.y + p.h * 0.22, 3, p.w * 0.6);
    else w.sc.tweens.add({ targets: p.dirt, scale: p.dirt.scale * 1.1, duration: 90 });
    if (p.taps >= S.taps) { this.busy = true; this.queue = 0; w.sc.time.delayedCall(DIG, () => w.box.active && this.open(p)); }
  }

  open(p) {
    const { pup, world: w } = this, what = this.under[p.i];
    p.open = true; this.under[p.i] = null;
    this.left--; this.used++; this.holes++; this.since++;
    this.draw(p);
    p.dirt.setTexture('items/soil_mound').setScale((p.w * 0.72) / 300).setPosition(p.x, p.y + p.h * 0.3);
    pup.squash = 1;
    if (what === 'bone') this.bone(p); else if (what === 'stone') this.stone(p); else if (what === 'chest') this.chest(p);
    this.sniff(p);
    this.smell();
    this.show();
    this.mg.progress(Math.max(this.found / S.bones, 0.02));
    w.sc.time.delayedCall(what ? 620 : 200, () => { if (w.box.active) this.after(p); });
  }

  bone(p) {
    const { pup, world: w } = this, o = w.put('items/bone', p.x, p.y, 700, p.w * 0.5);
    this.found++;
    pup.pose('happy'); pup.love(6);
    w.sc.tweens.chain({ targets: o, tweens: [{ y: p.y - 120, scale: o.scale * 1.5, angle: 360, duration: 380, ease: 'Back.easeOut' }, { y: p.y - p.h * 0.1, scale: o.scale * 0.9, duration: 260, onComplete: () => { o.layer = 3.5; } }] });
    p.bone = o;
    this.slots[this.found - 1].clearTint().setAlpha(1);
    this.mg.hit(this.since <= 2 ? 'perfect' : this.since <= 3 ? 'great' : 'good');
    this.since = 0;
  }
  stone(p) {
    const w = this.world, g = w.pen(3.4).setPosition(p.x, p.y + 6);
    g.fillStyle(LOOK.edge, 1).fillEllipse(0, 0, 96, 70).fillStyle(0xb9b3c6, 1).fillEllipse(0, -1, 84, 58).fillStyle(0xdedaea, 1).fillEllipse(-14, -13, 34, 16);
    this.left -= S.stone.costs;
    this.pup.pose('startled');
    w.word('Clonk! A stone', p.x, p.y - 120, 38, '#d6d0e4');
    w.sc.tweens.add({ targets: this.pup, up: 40, duration: 110, yoyo: true });
  }
  chest(p) {
    const w = this.world, o = w.put('items/chest_open', p.x, p.y + 10, 700, 20);
    this.left += S.chest.gives;
    this.pup.pose('celebrate'); this.pup.love(5);
    w.sc.tweens.add({ targets: o, scale: (p.w * 0.72) / o.width, duration: 300, ease: 'Back.easeOut', onComplete: () => { o.layer = 3.5; } });
    w.word('Treasure! +1 dig', p.x, p.y - 130, 38, '#ffe27a');
  }

  /** What her nose says over this hole. */
  sniff(p) { this.heat = nose(p.i, this.under, this.plan.cols); }
  /** Every hole's sign tells about the bones that are still there. */
  smell() {
    for (const p of this.patches) {
      if (!p.open) continue;
      const h = p.bone && !this.under.includes('bone') ? null : nose(p.i, this.under, this.plan.cols);
      if (p.heat === h) continue;
      p.heat = h;
      p.sign?.destroy(); p.sign = null;
      this.draw(p, h ? HEAT[h].colour : null);
      if (h) p.sign = this.world.add(popText(this.world.sc, p.x + p.w * 0.3, p.y - p.h * 0.3, HEAT[h].sign, 44, '#ffffff').setStroke('#ffffff', 0), 720);
    }
  }

  after(p) {
    this.busy = false;
    if (this.once.id === 'dig' || (this.once.id && this.holes > 2)) this.once.learnt(this.once.id);      // what her nose means stays for two holes
    if (this.found >= S.bones || this.left <= 0) { this.finish(); return; }
    const { pup } = this;
    if (!this.moved && this.holes >= S.mole.after && this.mole()) return;
    pup.pose(NOSE[this.heat].pose);
    this.world.word(HEAT[this.heat].word, pup.x, pup.y - pup.tall - 34, 40, ['#8fcfff', '#ffe27a', '#ff9d8a'][['cold', 'warm', 'hot'].indexOf(this.heat)]);
    if (this.once.wants('nose') && !this.once.id) this.once.show('nose', { words: S.words.nose, y: this.wordsY, size: 40 });
  }

  /** A mole comes up, takes a bone under his arm and is off next door with it: one sees where. */
  mole() {
    const w = this.world, { cols } = this.plan, ways = this.under.flatMap((u, a) => (u !== 'bone' ? [] : this.under.flatMap((v, b) => (v === null && !this.patches[b].open && steps(a, b, cols) === 1 ? [[a, b]] : []))));
    this.moved = true;
    if (!ways.length) return false;
    const [a, b] = oneOf(ways, this.mg.luck), A = this.patches[a], B = this.patches[b];
    this.busy = true;
    this.pup.pose('startled'); this.pup.flip = A.x < this.pup.x;
    const mound = w.put('items/soil_mound', A.x, A.y + 24, 600, 130), m = w.pen(610).setPosition(A.x, A.y - 14), loot = w.put('items/bone', A.x + 34, A.y - 6, 611, 66);
    m.fillStyle(LOOK.edge, 1).fillEllipse(0, 0, 92, 84).fillStyle(0x8a6a86, 1).fillEllipse(0, 0, 82, 74).fillStyle(0xffb7cf, 1).fillEllipse(0, 8, 26, 18).fillStyle(0xffffff, 1).fillCircle(-17, -12, 8).fillCircle(17, -12, 8).fillStyle(0x2a1430, 1).fillCircle(-16, -11, 4).fillCircle(18, -11, 4);
    const all = [mound, m, loot];
    w.word('A mole!', A.x, A.y - 90, 42, '#ffe9a3');
    w.sc.tweens.add({ targets: [m, loot], y: '-=16', duration: 130, yoyo: true, repeat: 1 });
    w.sc.tweens.add({ targets: all, x: `+=${B.x - A.x}`, y: `+=${B.y - A.y}`, delay: 720, duration: 900, ease: 'Sine.easeInOut', onUpdate: () => this.dirt.emitParticleAt(mound.x, mound.y, 1), onComplete: () => {
      if (!w.box.active) return;
      this.under[a] = null; this.under[b] = 'bone';
      w.sc.tweens.add({ targets: all, alpha: 0, y: '+=30', duration: 260, onComplete: () => all.forEach((o) => o.destroy()) });
      this.smell(); this.sniff(this.at); this.show();
      this.pup.pose(NOSE[this.heat].pose);
      this.busy = false;
    } });
    return true;
  }

  finish() {
    this.once.hide();
    const { pup, world: w } = this, all = this.found >= S.bones;
    this.over = true; this.heat = null; this.show();
    // what was not found shows itself
    for (const p of this.patches) if (this.under[p.i] === 'bone') { const o = w.put('items/bone', p.x, p.y, 3.5, p.w * 0.4).setAlpha(0); w.sc.tweens.add({ targets: o, alpha: 0.75, y: p.y - 10, duration: 300 }); }
    if (!all) this.mg.hit('almost');
    pup.pose(all ? 'celebrate' : 'lap'); pup.turn = 0;
    if (all) { pup.love(9); w.sc.tweens.add({ targets: pup, up: 50, duration: 160, yoyo: true, repeat: 2, ease: 'Quad.easeOut' }); }
    this.mg.progress(1);
    this.timer = w.sc.time.delayedCall(1100, () => this.mg.done(searchScore(this.found, this.used, this.plan.par)));
  }

  rest() { this.once.hide(); for (const o of this.bits || []) o.destroy(); this.bits = null; }
  destroy() { this.timer?.remove(); this.rest(); this.world.sc.tweens.killTweensOf(this.pup); this.world.destroy(); }
}
