// The bath's stage: the bathroom brought close, the tub (its back, Lara, the water, its front wall), the foam on her and splashes. For drying she sits on the floor in front of us and the tub is gone. The moves: scrub, rinse, shake, towel.
import { BATH, CARE_LOOKS } from '../../data/careGames.js';
import { CareRoom, roomPicture } from './room.js';
import { Pet } from './pet.js';
import { Foam } from './foam.js';
import { Sign } from './sign.js';

const PAW = { fur: 0xf6e6f6, shade: 0xd9bfe6, edge: 0x4b2b63 };

export class Tub {
  static images() { return [roomPicture(BATH.room), 'care/bathtub', 'care/bathtub_front', ...Object.values(CARE_LOOKS).map((l) => l.img), 'blink/idle_shut', 'items/bath_sponge', 'items/shower_nozzle', 'fx/water_splash', 'fx/landing_poof', 'fx/magic_twinkle']; }

  constructor(mg) {
    const room = this.room = new CareRoom(mg, BATH.room), { W, H, sc } = room, T = BATH.tub, w = W * T.wide, k = w / 794, h = 472 * k;
    this.sc = sc;
    this.top = H - T.low - h; this.rim = this.top + h * T.rim;       // the front rim's middle: her fur is seen down to here
    this.tub = [room.put('care/bathtub', W / 2, this.top, 1, w).setOrigin(0.5, 0), room.put('care/bathtub_front', W / 2, this.top, 20, w).setOrigin(0.5, 0)];
    this.water = room.pen(15).setPosition(W / 2, this.water0 = this.rim - 22);
    this.water.fillStyle(0xa9dcf7, 0.72).fillEllipse(0, 6, w * 0.74, 74).fillStyle(0xe9f8ff, 0.8).fillEllipse(0, 0, w * 0.7, 46).fillStyle(0xbfe6fb, 0.9).fillEllipse(0, 5, w * 0.68, 42);
    const tall = W * BATH.lara.tub;
    this.seat = { x: W / 2, y: this.rim + tall * T.sits, h: tall };
    this.pet = new Pet(room, this.seat);
    this.sign = new Sign(room, this.seat.y - tall - BATH.line);
    this.drops = room.add(sc.make.particles({ x: 0, y: 0, key: 'mg-drop', add: false, config: { speed: { min: 260, max: 760 }, angle: { min: 190, max: 350 }, gravityY: 1300, lifespan: 760, scale: { start: 0.9, end: 0.4 }, alpha: { start: 0.9, end: 0.2 }, emitting: false } }), 25);
    this.bubbles = room.add(sc.make.particles({ x: 0, y: 0, key: 'mg-bubble', add: false, config: { speedX: { min: -50, max: 50 }, speedY: { min: -120, max: -50 }, lifespan: 1700, scale: { start: 0.5, end: 0.2 }, alpha: { start: 0.9, end: 0 }, emitting: false } }), 24);
  }

  /** Where the rubber duck swims, on the screen. */
  get waterline() { return this.room.box.y + this.rim + 26; }

  /** She sits in the tub in this look; foam = how much is on her (null = none at all). */
  bathe(look, foam = null) {
    const { pet, seat, sc, room } = this;
    this.still();
    this.coatOff();
    for (const o of [...this.tub, this.water]) o.setVisible(true);
    this.tub.forEach((o) => o.setY(this.top)); this.water.setY(this.water0);
    pet.body.setPosition(seat.x, seat.y);
    Object.assign(pet, { h: seat.h, big: 1, squash: 1, tremble: 0, tilt: 0 });
    pet.shade.setVisible(false);
    pet.img.clearTint();
    pet.wear(look);
    if (foam !== null) { this.foam ||= new Foam(pet); this.foam.show(true); this.foam.fill(foam); } else { this.foam?.destroy(); this.foam = null; }
    room.sorted = false;
    return sc;
  }

  /** Out she hops: the tub goes down out of the picture and she sits on the floor, big. */
  out() {
    const { pet, room, sc } = this, y = room.H - BATH.lara.low, h = room.W * BATH.lara.floor;
    this.still();
    this.foam?.destroy(); this.foam = null;
    this.coatOff();
    pet.wear('wet');
    pet.shade.setVisible(true);
    Object.assign(pet, { big: 1, squash: 1, tremble: 0 });
    sc.tweens.add({ targets: [...this.tub, this.water], y: `+=${room.H * 0.5}`, duration: 380, ease: 'Quad.easeIn', onComplete: () => { for (const o of [...this.tub, this.water]) o.setVisible(false); } });
    pet.h = h; pet.wear('wet');
    pet.body.setPosition(room.W / 2 + BATH.lara.right, y);
    sc.tweens.add({ targets: pet.body, y: { from: y - 130, to: y }, duration: 380, ease: 'Bounce.easeOut' });
  }
  /** Nothing moves on from a step that was left in the middle. */
  still() { this.sc.tweens.killTweensOf([this.pet, this.pet.body, ...this.tub, this.water]); }
  coatOff() { this.coat?.destroy(); this.coat = null; }

  splash(n = 12, x = this.room.W / 2, y = this.rim) { this.drops.emitParticleAt(x, y, n); }

  /** Her hind paw comes up over the rim and kicks, on the left (-1) or the right (1). */
  kick(side) {
    const { room, sc } = this, x = room.W * (side < 0 ? 0.24 : 0.76), g = room.pen(18).setPosition(x, this.rim + 120);
    for (const [grow, c] of [[6, PAW.edge], [0, PAW.fur]]) g.fillStyle(c, 1).fillRoundedRect(-27 - grow, -10, 54 + grow * 2, 150, 20).fillEllipse(0, -22, 84 + grow * 2, 70 + grow * 2, 40);
    g.fillStyle(PAW.shade, 1).fillEllipse(0, -10, 34, 26).fillCircle(-22, -34, 8).fillCircle(0, -42, 8.5).fillCircle(22, -34, 8);
    sc.tweens.chain({ targets: g, tweens: [{ y: this.rim - 34, duration: 130, ease: 'Back.easeOut' }, { angle: { from: -20, to: 20 }, duration: 85, yoyo: true, repeat: 4 }, { y: this.rim + 130, duration: 170 }], onComplete: () => g.destroy() });
    this.splash(14, x, this.rim - 10);
  }

  /** Daddy is wet: big drops run down the picture. */
  wetDaddy(ms) {
    const { room, sc } = this;
    for (let i = 0; i < 9; i++) {
      const o = room.put('mg-drop', room.W * (0.08 + 0.105 * i) + Math.random() * 30, room.H * (0.12 + Math.random() * 0.5), 40, 26 + Math.random() * 30).setAlpha(0.6);
      sc.tweens.add({ targets: o, scale: { from: o.scale * 1.7, to: o.scale }, duration: 140 });
      sc.tweens.add({ targets: o, y: o.y + 190 + Math.random() * 160, alpha: 0, delay: 200, duration: ms, ease: 'Quad.easeIn', onComplete: () => o.destroy() });
    }
  }

  update(dt) { this.pet.update(dt); this.sign.update(dt); this.foam?.update(dt); this.room.update(); }
  destroy() { this.still(); this.sign.destroy(); this.foam?.destroy(); this.coatOff(); this.pet.destroy(); this.room.destroy(); }
}
