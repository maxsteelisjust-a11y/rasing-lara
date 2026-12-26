// Bath, third move: she trembles, first a little, then more, holds still for a blink, and shakes. A swipe up lifts the towel, which catches the splash. Too late: Daddy is wet and she is delighted. Too early: it sinks again.
// The very first time she holds still till he has done it (`teach`), so the line and the hand can be read.
// Step: waits = ms of trembling before each shake. Numbers: BATH.shake in data/careGames.js, windows RATING.timing.
import { bus } from '../../core/bus.js';
import { help } from '../../systems/help.js';
import { rate } from '../rating.js';
import { popText } from '../feedback.js';
import { BATH } from '../../data/careGames.js';
import { Move } from '../care/move.js';

const S = BATH.shake, SAY = BATH.says.shake, NEW = 'new_shake', CLOTH = { pink: 0xf9bfd3, light: 0xfde0ea, dark: 0xee9dbb, edge: 0x7a3b66 }, SHAKE_MS = 620;

export class Shake extends Move {
  constructor(mg, step) {
    super(mg, step);
    this.set.bathe('wet');
    this.windows = mg.windows('timing');
    const { W, H } = this.room, w = W * 0.96, h = H * 0.5;
    // The towel Daddy holds: its upper edge shows at the bottom, the rest comes when he lifts it.
    const g = this.cloth = this.own(this.room.pen(32));
    this.low = H - 74; this.high = this.set.rim - 30;
    g.fillStyle(CLOTH.edge, 1).fillRoundedRect(-w / 2 - 5, -5, w + 10, h + 10, 40).fillStyle(CLOTH.pink, 1).fillRoundedRect(-w / 2, 0, w, h, 36);
    g.fillStyle(CLOTH.light, 1).fillRect(-w / 2, 44, w, 12).fillRect(-w / 2, 66, w, 26).fillRect(-w / 2, 102, w, 12);
    for (const x of [-0.36, -0.22, 0.2, 0.35]) g.fillStyle(CLOTH.dark, 0.35).fillRoundedRect(x * w, 130, 16, h - 150, 8);
    for (const [x, y, rx, ry] of [[0, 250, 74, 60], [-52, 196, 30, 40], [-18, 172, 30, 42], [18, 172, 30, 42], [52, 196, 30, 40]]) g.fillStyle(CLOTH.dark, 0.6).fillEllipse(x, y, rx, ry);      // the paw on it
    g.setPosition(W / 2, this.low);
    this.arrow = this.own(this.room.add(popText(this.sc, W / 2, this.low - 46, '⌃', 74, '#ffffff'), 33));
    this.n = 0;
    this.begin();
  }

  begin() {
    if (this.over) return;
    if (this.n >= this.step.waits.length) { this.finish(null); return; }
    this.pet.wear('wet'); this.pet.img.clearTint();
    Object.assign(this, { s: 0, liftedAt: null, best: 420 + this.step.waits[this.n], state: 'wait' });
    this.teach = help.count(NEW) ? 0 : S.teach;
    this.ask(this.step.tip);
    this.lower(0);
    this.arrow.setVisible(true);
    this.mg.progress(this.n / this.step.waits.length);
  }

  down(p) { this.from = p.y; }
  move(p) {
    if (this.from === undefined) return;
    if (p.y > this.from) this.from = p.y;
    if (this.from - p.y > S.swipe) { this.from = undefined; this.lift(); }
  }
  up() { this.from = undefined; }

  /** Up with the towel. */
  lift() {
    if (this.over || this.state === 'done' || this.raised) return;
    this.raised = true;
    this.liftedAt = this.s;
    this.sc.tweens.killTweensOf(this.cloth);
    this.sc.tweens.add({ targets: this.cloth, y: this.high, duration: 130, ease: 'Back.easeOut' });
    this.arrow.setVisible(false);
    if (this.state === 'shake') this.judge();
    else if (this.best - this.s > S.early) this.after(260, () => { if (this.state === 'wait') { this.lower(260); this.pet.emote('?'); this.slip(SAY.early); this.arrow.setVisible(true); } });      // much too early: his arms sink, try again
  }
  lower(ms) {
    this.raised = false; this.liftedAt = null;
    this.sc.tweens.killTweensOf(this.cloth);
    this.sc.tweens.add({ targets: this.cloth, y: this.low, duration: Math.max(1, ms), ease: 'Quad.easeIn' });
  }

  update(dt) {
    if (this.over) return;
    this.t += dt;
    this.arrow.setY(this.low - 40 - Math.abs(Math.sin(this.t / 190)) * 16);
    if (this.state === 'done') return;
    this.holds = this.state === 'wait' && this.hushed && !this.raised && this.teach > 0 && this.best - this.s <= S.lead + 17;
    if (this.holds) { this.teach -= dt; return; }
    this.s += dt;
    const left = this.best - this.s, wait = this.step.waits[this.n];
    if (this.state === 'wait') {
      const grown = Math.max(0, 1 - Math.max(0, left - S.hush) / wait), hush = left < S.hush;
      this.pet.tremble = hush ? 0 : (0.4 + grown * 3.4) * (Math.sin(this.s / 170) > -0.35 ? 1 : 0.25);
      if (hush && !this.hushed) { this.hushed = true; this.pet.emote('!'); this.ask(SAY.now, true); this.sc.tweens.add({ targets: this.pet, squash: 0.92, duration: 160 }); this.arrow.setColor('#ffd45e').setScale(1.4); bus.emit('tap'); }
      if (left <= 0) this.go();
      return;
    }
    if (!this.judged && this.s - this.best > S.late) this.judge();
  }

  /** She shakes: water everywhere. */
  go() {
    const { pet, set } = this;
    this.state = 'shake';
    pet.squash = 1; pet.tremble = 11;
    this.hushed = false; this.arrow.setColor('#ffffff').setScale(1);
    bus.emit('minigame:sound', 'water');
    for (let i = 0; i < 5; i++) this.after(i * 95, () => set.drops.emitParticleAt(pet.body.x, pet.body.y - pet.h * (0.45 + 0.1 * (i % 3)), 13));
    this.after(SHAKE_MS, () => { pet.tremble = 0; });
    if (this.liftedAt !== null) this.judge();
  }

  judge() {
    if (this.judged) return;
    this.judged = true;
    const off = this.liftedAt === null ? Infinity : this.liftedAt - (this.best - S.lead), tier = off < 0 && -off <= S.early && -off > this.windows.good ? 'good' : rate(off, this.windows);
    this.mg.hit(tier);
    this.ask('');
    if (tier === 'almost') this.slip(SAY.late); else { this.did(); help.enough(NEW); }
    if (tier === 'almost') this.after(this.liftedAt === null ? 0 : 60, () => { this.set.wetDaddy(S.wet); this.pet.tremble = 0; this.pet.wear('happy', true); this.pet.img.setTint(0xd3d6f4); this.pet.hop(34); this.pet.love(6); });
    this.state = 'done';
    this.n++;
    this.mg.progress(this.n / this.step.waits.length);
    this.after(tier === 'almost' ? S.wet + 200 : 900, () => { this.judged = false; this.lower(200); this.pet.tremble = 0; this.after(120, () => this.begin()); });
  }
  avoid() { return [{ ...this.pet.box(), h: this.pet.h * 0.7 }]; }
  helps() { return !!this.holds; }
  hint() { const x = this.room.box.x + this.room.W / 2, y = this.room.box.y + this.low; return [{ x, y }, { x, y: y - 210 }]; }
  destroy() { super.destroy(); this.pet.img.clearTint(); }
}
