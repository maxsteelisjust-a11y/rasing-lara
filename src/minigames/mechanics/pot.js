// Cooking: the pot. While he holds, the flame is big: bubbles rise, the lid begins to dance and foam looks out. Let go when it dances most, before it boils over. Let go much too early: it calms down, hold again. A finger that stays down heats it again as soon as it is calm.
// Step: count = how often, drops = pictures that go in first, broth = the colour in it, heat = how much slower than usual (1). Numbers: KITCHEN.pot in data/careGames.js.
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';

const P = KITCHEN.pot, SAY = KITCHEN.says.pot, KEY = 'items/cooking_pot', K = 440 / 360, Y = -62, LID = { x: 180, y: 112, rx: 146, ry: 49 };      // where the lid ends, in the picture's own pixels

export class Pot extends CookMove {
  static images = [KEY];
  constructor(mg, step) {
    super(mg, step, 'stove');
    const src = this.sc.textures.get(KEY).getSourceImage(), { width: w, height: h } = src, shape = (c) => { c.beginPath(); c.rect(LID.x - LID.rx, 0, LID.rx * 2, LID.y); c.ellipse(LID.x, LID.y, LID.rx, LID.ry, 0, 0, Math.PI * 2); };
    const lid = this.room.canvas('care-lid', w, h, (c) => { shape(c); c.clip(); c.drawImage(src, 0, 0); });
    const pot = this.room.canvas('care-pot', w, h, (c) => {
      c.drawImage(src, 0, 0); c.globalCompositeOperation = 'destination-out'; shape(c); c.fill(); c.globalCompositeOperation = 'destination-over';
      c.fillStyle = '#7a3b4a'; c.beginPath(); c.ellipse(LID.x, LID.y + 2, LID.rx, LID.ry - 2, 0, 0, Math.PI * 2); c.fill();
      c.globalCompositeOperation = 'source-over';
      c.fillStyle = '#fff1e2'; c.beginPath(); c.ellipse(LID.x, LID.y + 2, LID.rx - 5, LID.ry - 7, 0, 0, Math.PI * 2); c.fill();
      c.fillStyle = `#${(step.broth ?? 0xf0c878).toString(16).padStart(6, '0')}`; c.beginPath(); c.ellipse(LID.x, LID.y + 8, LID.rx - 16, LID.ry - 16, 0, 0, Math.PI * 2); c.fill();
    });
    this.flame = this.pen(0, 120);
    this.potPic = this.put(pot, 0, Y).setScale(K);
    this.inside = (step.drops || []).map((key, i, all) => this.put(key, (i - (all.length - 1) / 2) * 110, Y - 300, 118).setAngle(i * 40 - 20));
    this.foam = this.pen();
    this.lid = this.put(lid, 0, Y).setScale(K);
    this.home = this.lid.y;
    this.heat = 0; this.n = 0; this.steals = null;
    this.count('pot', step.count, 0);
    this.ask(SAY.in);
    // What belongs in it hops in, then the lid goes on.
    this.lid.setPosition(230, Y - 190).setAngle(24);
    this.inside.forEach((o, i) => this.run(o, 300, { y: Y - 50, scale: o.scale * 0.7 }, { delay: 260 + i * 110, ease: 'Quad.easeIn', onComplete: () => { o.setVisible(false); this.set.splash(0xfff1c9, 7, { x: o.x, y: Y - 40 }); bus.emit('minigame:sound', 'water'); } }));
    this.after(420 + this.inside.length * 130, () => { this.run(this.lid, 220, { x: 0, y: this.home, angle: 0 }, { ease: 'Quad.easeIn', onComplete: () => { this.shut = true; this.ask(this.step.tip); } }); });
  }
  down(p) { this.busy(); this.at = p; this.held = true; }
  move() {}
  up() {
    if (!this.held) return;
    this.held = false;
    if (this.over || this.judged || !this.shut) return;
    if (this.heat > P.low) this.judge(); else { this.ask(this.step.tip); if (this.heat > 0.12) this.slip(SAY.early); }
  }

  tick(dt) {
    const on = this.held && !this.judged && this.shut;
    this.fire = (this.fire || 0) + ((on ? 1 : 0.25) - (this.fire || 0)) * Math.min(1, dt / 120);
    this.heat = Math.max(0, this.heat + (on ? dt / (P.heat * (this.step.heat ?? 1)) : -dt / P.cool));
    if (on) { this.idle = 0; this.did(); const now = this.heat > P.best - P.tell; this.ask(now ? SAY.now : SAY.on, now); }
    if (this.judged && !this.over && this.heat < P.calm && this.t > this.rests) { this.judged = false; if (!this.held) this.ask(this.step.tip); }
    const g = this.flame.clear();
    for (let i = -6; i <= 6; i++) { const h = (12 + 44 * this.fire) * (0.8 + 0.25 * Math.sin(this.t / 65 + i * 2.1)); g.fillStyle(0xff8a3c, 0.95).fillTriangle(i * 27 - 15, 0, i * 27 + 15, 0, i * 27, -h).fillStyle(0xffe08a, 1).fillTriangle(i * 27 - 8, 0, i * 27 + 8, 0, i * 27, -h * 0.55); }
    const v = Math.min(1.05, this.heat), f = this.foam.clear();
    if (this.shut) {
      // The lid dances: from half of the heat on, more and more.
      const dance = Math.max(0, (v - 0.42) / 0.5), up = dance * 20 * (0.55 + 0.45 * Math.abs(Math.sin(this.t / 48)));
      this.lid.setPosition(Math.sin(this.t / 37) * dance * 4, this.home - up).setAngle(Math.sin(this.t / 53) * dance * 5);
      const n = Math.round(v * 13);
      for (let i = 0; i < n; i++) {      // bubbles along the rim, foam when it is about to run over
        const u = ((i * 0.618) % 1) * 2 - 1, r = (7 + (i % 3) * 5) * (0.5 + v * 0.7) + (v > 0.86 ? (v - 0.86) * 90 : 0), y = Y + (LID.y - 147) * K + Math.sqrt(1 - u * u) * LID.ry * K * 0.95 - up * 0.4 - Math.abs(Math.sin(this.t / 130 + i)) * 7;
        f.fillStyle(0xb9d6ea, 1).fillCircle(u * LID.rx * K * 0.97, y, r + 3).fillStyle(0xffffff, 1).fillCircle(u * LID.rx * K * 0.97, y, r);
      }
    }
    if (on && this.t > (this.hiss || 0)) { this.hiss = this.t + 800; bus.emit('minigame:sound', v > 0.5 ? 'foam' : 'heat'); if (v > 0.35) this.set.steam(this.out(v > 0.6 ? 120 : -110, Y - 40), 1.3 + v); }
    this.set.drool(v > 0.55);
    if (!this.judged) this.mg.progress(Math.min(1, (this.n + Math.min(1, v / P.best) * 0.98) / this.step.count));
    if (on && this.heat >= 1) this.judge();
  }
  judge() {
    const over = this.heat >= 1, tier = over ? 'almost' : rate((this.heat - P.best) / P.off, this.mg.windows('share'));
    this.judged = true;
    this.rests = this.t + 650;
    if (over) this.slip(SAY.over); else if (tier === 'almost' && this.heat < P.best) this.slip(SAY.early);
    this.at = this.out(0, Y - 60);
    if (over) { this.set.splash(0xffffff, 26, { x: 0, y: Y - 30 }); this.pet.act('startled', 700, 30); bus.emit('minigame:sound', 'water'); }
    this.n++;
    this.count('pot', this.step.count, this.n);
    this.mg.hit(tier === 'almost' && !over ? 'good' : tier);
    this.mg.progress(this.n / this.step.count);
    if (this.n >= this.step.count) {
      this.finish(null, { ms: 760, show: () => { this.lid.setAngle(0); this.foam.clear(); this.run(this.lid, 260, { x: 250, y: this.home - 170, angle: 26 }, { ease: 'Back.easeOut' }); this.set.steam(this.out(0, Y - 40), 3); this.set.drool(false); this.pet.act('happy', 650); } });
    } else this.ask(this.step.tip);
  }
  helps() { return !!this.shut && !this.judged; }
  hint() { return { path: [this.out(0, 110)], hold: true }; }
  destroy() { this.set.drool(false); super.destroy(); }
}
