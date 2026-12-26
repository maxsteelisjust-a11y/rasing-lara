// The first time something new comes in a lesson: one short line and a hand that does it, and the game waits for him. Each only until he has done it once, in every save (also in one that knows the lesson
// already); "Show help again" in Settings starts it over. When and with which words: the lesson (mechanics/) and data/lessons.js.
import { help } from '../../systems/help.js';
import { LOOK } from '../look.js';
import { popText } from '../feedback.js';
import { guideHand } from '../stage.js';

export class Once {
  constructor(mg, world) { Object.assign(this, { mg, world, id: null }); }

  /** Is this still new to him? */
  wants(id) { return !help.count(`new_${id}`); }

  /** Show it: words at (x, y) of the window; hand = the point of the screen it does it at, how = { hold: true } or { taps: true }; arrow = [from, to] in the window, to what he has to look at. */
  show(id, { words, x = this.world.W / 2, y, size = 38, hand = null, how = { taps: true }, arrow = null }) {
    this.hide();
    this.id = id;
    const w = this.world, t = this.text = w.add(popText(w.sc, x, y, words, size, '#fff1c9'), 90);
    t.setScale(Math.min(1, (w.W - 40) / t.width));
    if (hand) this.hand = guideHand(w.sc, { path: [hand], ...how });
    if (!arrow) return;
    const [a, b] = arrow, n = Math.hypot(b.x - a.x, b.y - a.y), g = this.arrow = w.pen(89).setPosition(b.x, b.y).setRotation(Math.atan2(b.y - a.y, b.x - a.x));
    for (const [grow, c] of [[6, LOOK.edge], [0, LOOK.gold]]) g.fillStyle(c, 1).fillRoundedRect(-n - grow, -9 - grow, n - 24 + grow * 2, 18 + grow * 2, 9 + grow).fillTriangle(-40 - grow, -30 - grow * 1.6, -40 - grow, 30 + grow * 1.6, grow * 1.7, 0);
    w.sc.tweens.add({ targets: g, x: b.x + (a.x - b.x) * 0.16, y: b.y + (a.y - b.y) * 0.16, duration: 380, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  }
  /** Other words, while he does it. */
  say(words) { this.text?.setText(words); this.text?.setScale(Math.min(1, (this.world.W - 40) / this.text.width)); }
  handAway() { this.hand?.destroy(); this.hand = null; }

  hide() {
    this.handAway();
    for (const o of [this.text, this.arrow]) if (o) { this.world.sc.tweens.killTweensOf(o); o.destroy(); }
    this.text = this.arrow = this.id = null;
  }
  /** He has done it: it never comes again. */
  learnt(id) { help.enough(`new_${id}`); if (this.id === id) this.hide(); }
}
