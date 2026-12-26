// Lara in the care games: she sits on her feet at (x, y) in the room of the tall window, in one of her looks (data/careGames.js) or poses, and everything that lies on her (foam, dry patches) hangs in `body`,
// so it leans, trembles and hops with her. Points on her are measured from her feet. Also what the small surprises need (surprise.js, passer.js): nose, emote, act.
import { POSES } from '../../data/lara.js';
import { CARE_LOOKS, ON_HER } from '../../data/careGames.js';
import { popText } from '../feedback.js';

const LEAN = { most: 2.4, ms: 170 }, SIGN_MS = 2400, HEARTS = { perfect: 6, great: 4, good: 3 };
const AT = CARE_LOOKS.idle.face[0] - 0.53;      // how far right of her feet her face is (share of her height)
const inside = ([x, y, rx, ry], u, v, grow = 1) => ((u - x) / (rx * grow)) ** 2 + ((v - y) / (ry * grow)) ** 2 < 1;

export class Pet {
  /** The picture of a look. */
  static picture(look) { return CARE_LOOKS[look].img; }

  constructor(room, { x, y, h, look = 'idle' }) {
    const sc = room.sc;
    Object.assign(this, { room, scene: sc, h, clock: 0, signAt: 0, tremble: 0, big: 1, squash: 1, lean: 0, tilt: 0, look: null, corner: false });
    this.shade = room.add(sc.make.graphics({ add: false }).fillStyle(0x3b1a4a, 0.24).fillEllipse(0, 0, h * 0.86, h * 0.15), 9);
    this.body = room.add(new Phaser.GameObjects.Container(sc, x, y), 10);
    this.img = sc.make.image({ key: 'lara/idle', add: false }).setOrigin(0.5, 1);
    this.lids = sc.make.image({ key: 'blink/idle_shut', add: false }).setVisible(false);
    this.body.add([this.img, this.lids]);
    this.hearts = sc.add.particles(0, 0, 'mg-heart', { speedX: { min: -130, max: 130 }, speedY: { min: -260, max: -130 }, gravityY: 170, lifespan: 900, scale: { start: 1.1, end: 0.4 }, alpha: { start: 1, end: 0 }, emitting: false }).setDepth(14);
    this.wear(look);
  }
  get x() { return this.room.box.x + this.body.x; }
  get y() { return this.room.box.y + this.body.y; }

  /** Another look or pose, with her head in the same place. pop = a small jump into it. */
  wear(name, pop = false) {
    this.name = name;
    const L = CARE_LOOKS[name], p = L || POSES[name], img = this.img.setTexture(p.img), tall = this.h * (L ? L.k : p.h / POSES.idle.h);
    this.place(img, name, tall);
    this.shut(false);
    if (pop) this.scene.tweens.add({ targets: this, squash: { from: 1.09, to: 1 }, duration: 260, ease: 'Back.easeOut' });
    return this;
  }
  place(img, name, tall = this.h * CARE_LOOKS[name].k) {
    const L = CARE_LOOKS[name], k = tall / img.height, w = img.width * k;
    img.setScale(k).setPosition(L ? AT * this.h + (0.5 - L.face[0]) * w : 0, 0);
  }

  /** Her eyes: squeezed shut or open (only her usual look has lids). */
  shut(on) { this.lids.setVisible(on && this.name === 'idle').setOrigin(0.5, 1).setPosition(this.img.x, 0).setScale(this.img.scale); }

  /** A place on her usual picture as a point from her feet, and back. */
  local(u, v) { const w = (this.h * 297) / 296; return { x: AT * this.h + (u - CARE_LOOKS.idle.face[0]) * w, y: (v - 1) * this.h }; }
  share({ x, y }) { const w = (this.h * 297) / 296; return [(x - AT * this.h) / w + CARE_LOOKS.idle.face[0], 1 + y / this.h]; }
  /** A finger on the screen as a point from her feet. */
  touch(p) { return { x: p.x - this.x, y: p.y - this.y }; }
  out({ x, y }) { return { x: this.x + x, y: this.y + y }; }
  on(part, p) { const [u, v] = this.share(p); return inside(ON_HER[part], u, v); }

  /** The middles of a grid over her picture (`across` of them side by side): [{ x, y, u, v, r }] from her feet, only where there is fur; low = down to this share of her picture. */
  spots(across, { look = 'idle', low = 1 } = {}) {
    const L = CARE_LOOKS[look], t = this.scene.textures.get(L.img).getSourceImage(), tall = this.h * L.k, wide = (tall * t.width) / t.height, size = wide / across, left = AT * this.h + (0.5 - L.face[0]) * wide - wide / 2, out = [];
    for (let y = size / 2; y < tall; y += size) for (let x = size / 2; x < wide; x += size) {
      const px = this.scene.textures.getPixel(Math.floor((x / wide) * t.width), Math.floor((y / tall) * t.height), L.img), at = { x: left + x, y: y - tall }, [u, v] = this.share(at);
      if (px?.alpha > 140 && v < low) out.push({ ...at, u, v, r: size / 2 });
    }
    return out;
  }

  // ---- what she does ----------------------------------------------------------------------
  love(n = 5) { const f = this.head(); this.hearts.emitParticleAt(f.x, f.y - this.h * 0.1, n); }
  hop(up = 26, ms = 130) { this.scene.tweens.add({ targets: this.body, y: this.body.y - up, duration: ms, yoyo: true, ease: 'Quad.easeOut' }); }
  wiggle(by = 3, times = 3) { this.scene.tweens.add({ targets: this, tilt: { from: -by, to: by }, duration: 75, yoyo: true, repeat: times, onComplete: () => { this.tilt = 0; } }); }
  react(tier) { if (tier !== 'almost') { this.hearts.emitParticleAt(this.nose().x, this.nose().y - this.h * 0.28, HEARTS[tier]); this.wiggle(2, 2); } }
  /** She leans towards his hand. */
  watch(at) { this.look = at ? { x: at.x, y: at.y } : null; }
  sign(str) { if (this.clock - this.signAt > SIGN_MS) this.emote(str); }
  emote(str) {
    this.signAt = this.clock;
    const f = this.head(), sc = this.scene, t = popText(sc, f.x + this.h * 0.28, f.y - this.h * 0.12, str, 42, '#ffd1e6').setDepth(14).setScale(0.4);
    sc.tweens.add({ targets: t, scale: 1, duration: 160, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: t, y: t.y - 34, angle: 14, alpha: 0, delay: 420, duration: 520, onComplete: () => t.destroy() });
  }
  /** For a surprise: a moment in a pose if nothing lies on her and she wears her usual look, else only the hop. */
  act(name, ms, up = 0) {
    if (this.name === 'idle' && !this.busy) { this.wear(name); this.back?.remove(); this.back = this.scene.time.delayedCall(ms, () => { if (this.name === name) this.wear('idle'); }); }
    if (up) this.hop(up, 110);
  }

  // ---- where things are on the screen -----------------------------------------------------
  nose() { return { ...this.out(this.local(0.6, 0.47)), r: this.h * 0.05 }; }
  head() { return this.out(this.local(0.56, 0.2)); }
  above() { return this.out({ x: AT * this.h * 0.5, y: -this.h * 1.06 }); }
  box() { return { x: this.x - this.h * 0.5, y: this.y - this.h, w: this.h, h: this.h }; }

  update(dt) {
    this.clock += dt;
    const want = this.look ? Math.max(-1, Math.min(1, (this.look.x - this.x) / (this.h * 0.6))) * LEAN.most : 0, breath = Math.sin(this.clock / 640) * 0.006;
    this.lean += (want - this.lean) * Math.min(1, dt / LEAN.ms);
    this.body.setAngle(this.lean + this.tilt + (this.tremble ? Math.sin(this.clock / 21) * this.tremble : 0)).setScale(this.big * (2 - this.squash), this.big * (this.squash + breath));
    this.shade.setPosition(this.body.x, this.body.y - 4);
  }
  destroy() { this.back?.remove(); this.scene.tweens.killTweensOf([this, this.body]); this.hearts.destroy(); }
}
