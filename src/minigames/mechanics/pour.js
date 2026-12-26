// Cooking: milk into the bowl. As long as he holds, the carton tips and the bowl fills; let go at the golden line in it. Too little: hold again. Too much: it runs over and Lara is glad.
// Step: line = where the golden line is (0 empty .. 1 full), colour = what is poured, img = what it comes out of. Numbers: KITCHEN.pour in data/careGames.js.
import { bus } from '../../core/bus.js';
import { rate } from '../rating.js';
import { KITCHEN } from '../../data/careGames.js';
import { CookMove } from '../care/cook.js';

const P = KITCHEN.pour, SAY = KITCHEN.says.pour, TIERS = ['perfect', 'great', 'good', 'almost'], JUG = { x: 196, y: -262, w: 176, tip: -104 };

export class Pour extends CookMove {
  constructor(mg, step) {
    super(mg, step, 'bowl');
    const { bowl } = this.set, s = bowl.state;
    this.start = Math.min(s.level, step.line - 0.35);
    this.level = this.start;
    this.colour = step.colour ?? 0xffffff;
    bowl.set({ ...s, level: this.start, line: step.line });
    this.stream = this.pen();
    this.jug = this.put(step.img, JUG.x, JUG.y, JUG.w).setOrigin(0.5, 0.4);
    this.tip = 0; this.holds = 0; this.quiet = 0;
  }
  down(p) { if (this.over) return; this.at = p; this.held = true; this.holds++; this.busy(); }
  move() {}
  up() { if (!this.held) return; this.held = false; this.quiet = 0; if (!this.over && this.level < this.step.line - P.off) this.ask(SAY.more); }

  tick(dt) {
    const { bowl } = this.set, { line } = this.step;
    this.tip += ((this.held ? 1 : 0) - this.tip) * Math.min(1, dt / 110);
    this.jug.setAngle(JUG.tip * this.tip).setPosition(JUG.x - 40 * this.tip, JUG.y - 6 * this.tip);
    const flows = this.tip > 0.55, g = this.stream.clear();
    if (flows) {
      this.idle = 0;
      this.did();
      if (this.held) this.ask(this.level > line - P.tell ? SAY.now : SAY.on, this.level > line - P.tell);
      this.level += dt / P.ms;
      const e = bowl.at(this.level), wide = 26 * this.tip + Math.sin(this.t / 60) * 3, x = JUG.x - 40 - 96, y = JUG.y + 14;
      g.fillStyle(0xd9b9c9, 1).fillRoundedRect(x - wide / 2 - 3, y, wide + 6, e.y - y + 6, 12).fillStyle(this.colour, 1).fillRoundedRect(x - wide / 2, y, wide, e.y - y + 8, 12).fillStyle(0xffffff, 1).fillEllipse(x, e.y + 4, 74 + Math.sin(this.t / 70) * 8, 22);
      if (this.t > (this.gurgle || 0)) { this.gurgle = this.t + 620; bus.emit('minigame:sound', 'water'); }
      this.pet.watch(this.out(x, e.y));
      bowl.state.level = Math.min(1.1, this.level); bowl.state.turn += dt / 900;
      bowl.draw();
      this.mg.progress(Math.min(1, (this.level - this.start) / (line - this.start)));
      if (this.level > 1.1) { this.spill(); return; }
    } else if (!this.held && this.level > line - P.off && (this.quiet += dt) > P.calm) this.judge();
  }
  judge() {
    const off = rate((this.level - this.step.line) / P.off, this.mg.windows('share')), tier = TIERS[Math.min(3, TIERS.indexOf(off) + (this.holds > 3 ? 1 : 0))];
    if (tier === 'almost') this.slip(this.level < this.step.line ? SAY.early : SAY.over);
    this.done(tier);
  }
  /** Over the rim: she laps it up. */
  spill() { this.slip(SAY.over); this.set.splash(this.colour, 22); this.set.steal(null, this.out(0, 0)); this.done('almost'); }
  done(tier) {
    this.stream.clear();
    this.at = this.out(0, this.set.bowl.at().y);
    this.finish(tier, { show: () => { const { bowl } = this.set; bowl.state.line = null; bowl.draw(); this.run(this.jug, 300, { x: 520, angle: 0 }, { ease: 'Quad.easeIn' }); } });
  }
  hint() { return { path: [this.out(JUG.x - 30, JUG.y + 60)], hold: true }; }
}
