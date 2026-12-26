// Bath, second move: the finger moves the shower over her. Where the water runs the foam slides down and is gone; on her head she squeezes her eyes shut. Then she sits there, soaked and offended.
// Step: goal = share of the foam that has to go, secs = it ends by itself then. Numbers: BATH.rinse in data/careGames.js.
import { bus } from '../../core/bus.js';
import { BATH } from '../../data/careGames.js';
import { Move } from '../care/move.js';

const R = BATH.rinse, SOUND_MS = 520, WET = [0xffffff, 0xc9cbee];

export class Rinse extends Move {
  constructor(mg, step) {
    super(mg, step);
    this.set.bathe('idle', 1);
    this.foam = this.set.foam;
    this.all = this.foam.spots.length + this.foam.hat.length; this.gone = 0;
    this.stream = this.own(this.room.pen(29));
    this.tool('items/shower_nozzle', 104, [0.72, 0.24]).setFlipX(true).setAngle(-52);
  }
  down(p) { this.on = p; this.move(p); }
  move(p) { if (this.over) return; this.on = this.at = p; this.pet.watch(p); }
  up() { this.on = null; this.hand.setVisible(false); this.stream.clear(); this.pet.shut(false); this.pet.watch(null); }

  update(dt) {
    if (this.over) return;
    this.t += dt;
    if (this.on) this.run(dt);
    if (this.t > this.step.secs * 1000) this.end();
  }

  /** The water runs: from the shower beside the finger to where the finger is. */
  run(dt) {
    const { pet, set } = this, h = pet.h, a = this.room.into(this.on), x = Math.max(60, Math.min(this.room.W - 60, a.x + R.hose[0] * h)), y = Math.max(70, a.y + R.hose[1] * h), g = this.stream.clear();
    this.hand.setVisible(true).setPosition(x, y);
    for (let i = 0; i < 7; i++) {
      const s = (i - 3) / 3, w = Math.sin(this.t / 55 + i * 1.7) * 4, x1 = a.x + s * R.reach * h * 0.7 + w, y1 = a.y + Math.abs(s) * 10;
      g.lineStyle(i % 2 ? 5 : 8, i % 2 ? 0xffffff : 0x8fd0f7, i % 2 ? 0.75 : 0.6).lineBetween(x - 14 + s * 20, y + 16 + s * 8, x1, y1);
    }
    if (this.t > (this.dripAt || 0)) { this.dripAt = this.t + 45; set.drops.emitParticleAt(a.x, a.y, 1); }
    const at = pet.touch(this.on);
    this.gone += this.foam.rinse(at, dt);
    pet.shut(pet.on('crown', at) || pet.on('face', at));
    if (this.t > (this.heard || 0)) { this.heard = this.t + SOUND_MS; bus.emit('minigame:sound', 'water'); }
    const share = this.gone / this.all / this.step.goal, wet = Phaser.Display.Color.ValueToColor, mix = Phaser.Display.Color.Interpolate.ColorWithColor(wet(WET[0]), wet(WET[1]), 100, Math.min(100, share * 100));
    const tint = Phaser.Display.Color.GetColor(mix.r, mix.g, mix.b);
    pet.img.setTint(tint); pet.lids.setTint(tint);
    this.grows(share);
    this.mg.progress(share);
    this.quarters(share, this.step.secs);
    if (share >= 1) this.end();
  }

  end() {
    const share = this.gone / this.all, { pet, set } = this;
    this.stream.clear();
    this.finish(this.rated(share, this.step.goal, this.step.secs), { ms: 1100, show: () => {
      this.foam.fill(0);
      pet.img.clearTint(); pet.lids.clearTint();
      pet.wear('wet', true);
      set.splash(16, pet.body.x, set.rim - 40);
      this.after(420, () => pet.emote('…'));
    } });
  }
  hint() { return this.across(this.foam.spots.filter((s) => s.n > 0)); }
  destroy() { super.destroy(); this.pet.img.clearTint(); this.pet.lids.clearTint(); }
}
