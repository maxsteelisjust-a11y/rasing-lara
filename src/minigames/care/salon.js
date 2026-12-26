// Brushing's stage: the bathroom brought close and Lara on the floor, big, her fur dull until the brush has been there (coat.js). At the end a mirror. The moves: groom, fluff.
import { BRUSH, CARE_LOOKS } from '../../data/careGames.js';
import { CareRoom, roomPicture } from './room.js';
import { Pet } from './pet.js';
import { Coat } from './coat.js';
import { Sign } from './sign.js';

const GLASS = 220;      // the mirror's picture

export class Salon {
  static images() { return [roomPicture(BRUSH.room), CARE_LOOKS.fluffy.img, 'lara/idle', 'blink/idle_shut', 'items/brush_rose', 'ui/mg_tangle', 'ui/mg_tangle_smooth', 'fx/brush_glint', 'fx/landing_poof', 'fx/magic_twinkle']; }

  constructor(mg) {
    const room = this.room = new CareRoom(mg, BRUSH.room), { W, H, sc } = room;
    this.sc = sc;
    this.pet = new Pet(room, { x: W / 2 + BRUSH.lara.right, y: H - BRUSH.lara.low, h: W * BRUSH.lara.tall });
    this.sign = new Sign(room, H - BRUSH.lara.low - W * BRUSH.lara.tall - BRUSH.line);
    this.glints = room.add(sc.make.particles({ x: 0, y: 0, key: 'glow', add: false, config: { speed: { min: 10, max: 60 }, lifespan: 620, scale: { start: 1.3, end: 0 }, alpha: { start: 1, end: 0 }, tint: [0xfff3c4, 0xffffff, 0xffd3ea], blendMode: 'ADD', emitting: false } }), 24);
  }

  /** Dull fur with the shiny one over it, not to be seen yet; her face is never dull. */
  dull() {
    const { pet } = this;
    this.still();
    pet.wear('idle');
    pet.busy = true;
    this.coat = new Coat(pet, { look: 'idle', across: BRUSH.strokes.cells, paint: shine });
    pet.img.setTint(BRUSH.dull);
    this.coat.turnFace(1);
    pet.body.bringToTop(pet.lids);
    return this.coat;
  }
  /** All of her shines, nothing lies over her any more. */
  still() {
    const { pet, sc } = this;
    sc.tweens.killTweensOf([pet, pet.body]);
    this.coat?.destroy(); this.coat = null;
    this.mirror?.destroy(); this.mirror = null;
    Object.assign(pet, { busy: false, big: 1, tilt: 0, squash: 1 });
    pet.body.setY(this.room.H - BRUSH.lara.low);
    pet.img.clearTint();
  }

  /** A hand mirror comes in from the right and she is in it. */
  show() {
    const { sc, room } = this, name = 'care-mirror', src = sc.textures.get(CARE_LOOKS.fluffy.img).getSourceImage();
    room.canvas(name, GLASS, GLASS * 1.6, (c) => {
      const r = GLASS / 2, disc = (rad, col) => { c.fillStyle = col; c.beginPath(); c.arc(r, r, rad, 0, Math.PI * 2); c.fill(); }, stick = (w, col) => { c.fillStyle = col; c.beginPath(); c.roundRect(r - w / 2, r * 1.8, w, r * 1.3, w / 2); c.fill(); };
      stick(38, '#7a3b66'); stick(26, '#f4c76a'); disc(r - 2, '#7a3b66'); disc(r - 8, '#f4c76a'); disc(r - 20, '#cfe6fb');
      c.save(); c.beginPath(); c.arc(r, r, r - 20, 0, Math.PI * 2); c.clip();
      c.translate(GLASS, 0); c.scale(-1, 1); c.drawImage(src, src.width * 0.06, src.width * 0.0, src.width * 0.94, src.width * 0.78, 8, 24, GLASS - 16, (GLASS - 16) * 0.83);
      c.restore();
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(r, r, r - 34, Math.PI * 1.08, Math.PI * 1.36); c.stroke();
    });
    const m = this.mirror = room.put(name, room.W + 160, room.H * 0.42, 26, 250).setAngle(14);
    sc.tweens.add({ targets: m, x: room.W - 122, duration: 340, ease: 'Back.easeOut' });
    return m;
  }

  update(dt) { this.pet.update(dt); this.sign.update(dt); this.room.update(); }
  destroy() { this.still(); this.sign.destroy(); this.pet.destroy(); this.room.destroy(); }
}

/** Shiny fur: brighter, with a few soft streaks of light. */
function shine(c, w, h) {
  c.globalCompositeOperation = 'source-atop';
  c.fillStyle = 'rgba(255,250,255,.16)'; c.fillRect(0, 0, w, h);
  c.lineCap = 'round';
  for (const [x, y, rx, from, to] of [[0.56, 0.3, 0.3, 1.15, 1.45], [0.56, 0.3, 0.27, 1.55, 1.8], [0.2, 0.5, 0.09, 1.05, 1.5], [0.9, 0.42, 0.08, 1.45, 1.9], [0.3, 0.84, 0.13, 1.05, 1.5], [0.12, 0.8, 0.08, 1.0, 1.5]]) {
    c.strokeStyle = 'rgba(255,255,255,.42)'; c.lineWidth = w * 0.022; c.beginPath(); c.ellipse(x * w, y * h, rx * w, rx * h * 0.8, 0, from * Math.PI, to * Math.PI); c.stroke();
  }
  c.globalCompositeOperation = 'source-over';
}
