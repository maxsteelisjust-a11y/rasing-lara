// Room scene (any home room from data/rooms.js): day/night art, furniture, lantern glow, ambient
// particles, perspective, edge fill for tall screens, and Lara (rig + brain) with stroke/tap input.
import { queue, ensure } from '../core/assets.js';
import { clock } from '../core/clock.js';
import { bus } from '../core/bus.js';
import { state } from '../core/state.js';
import { ROOMS } from '../data/rooms.js';
import { Lara } from '../actors/Lara.js';
import { Brain } from '../actors/brain.js';
import { RoomCamera } from './roomCamera.js';

const FX_FRAMES = 16;

export class RoomScene extends Phaser.Scene {
  constructor() { super('Room'); }

  init({ place }) { this.place = place; this.room = ROOMS[place]; }

  preload() {
    const r = this.room;
    queue(this, [r.day, r.night, ...r.furniture.map((f) => f.img)]);
  }

  create() {
    const r = this.room;
    this.makeEdges();
    this.dayBg = this.add.image(360, 360, r.day).setDisplaySize(720, 720);
    this.nightBg = this.add.image(360, 360, r.night).setDisplaySize(720, 720);
    this.furniture = r.furniture.map((f) => {
      const img = this.add.image(f.x, f.y, f.img).setOrigin(0.5, 1);
      img.setScale(f.w / img.width).setDepth(f.y);
      return img;
    });
    // The room gets the day/night tint; Lara is drawn above it with her own softer tint so she stays the star.
    this.tint = this.add.rectangle(360, 360, 720, 720 + 1800, 0xffffff).setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(1000);
    this.glows = r.lanterns.map((l) => this.add.image(l.x, l.y, 'glow-big')
      .setScale((l.r * 2) / 128).setBlendMode(Phaser.BlendModes.ADD).setDepth(2001).setData('soft', l.soft));
    this.makeAmbient();

    const start = state.place === this.place ? state.lara : r.home;
    this.lara = new Lara(this, start.x ?? r.home.x, start.y ?? r.home.y);
    this.lara.face(state.lara.facing);
    this.lara.setWear(state.lara.wear);
    this.brain = new Brain(this, this.lara, this);
    this.setupTouch();

    const offs = [
      bus.on('wear:changed', () => this.lara.setWear(state.lara.wear)),
      bus.on('game:resumed', () => { this.brain.sync(); this.brain.greet(); }),
      bus.on('lara:hold', (on) => this.brain.hold(on)),
      bus.on('lara:showoff', () => this.brain.showOff()),
      bus.on('view:cover', (el) => this.cam.setCover(el)),
    ];
    const refit = () => this.cam.fit();
    this.scale.on('resize', refit);
    this.events.once('shutdown', () => this.scale.off('resize', refit));
    this.events.once('shutdown', () => offs.forEach((off) => off()));
    this.cam = new RoomCamera(this, this.lara);
    this.applySky();
    this.cameras.main.fadeIn(350, 251, 228, 239);
    bus.emit('room:ready', this);
  }

  /** Wall and floor colours continue past the art so a tall screen never shows empty edges. */
  makeEdges() {
    const key = this.room.day;
    const avg = (y) => {
      let r = 0, g = 0, b = 0;
      for (let x = 30; x < 720; x += 60) { const c = this.textures.getPixel(x, y, key); r += c.red; g += c.green; b += c.blue; }
      return Phaser.Display.Color.GetColor(r / 12, g / 12, b / 12);
    };
    const top = avg(3), floor = avg(712);
    const shade = (c, f) => Phaser.Display.Color.ValueToColor(c).darken(f).color;
    const g = this.add.graphics().setDepth(-1);
    g.fillGradientStyle(shade(top, 25), shade(top, 25), top, top, 1).fillRect(0, -900, 720, 902);
    g.fillGradientStyle(floor, floor, shade(floor, 18), shade(floor, 18), 1).fillRect(0, 718, 720, 900);
    // Soft seams over the art's top and bottom edges.
    this.add.graphics().setDepth(1)
      .fillGradientStyle(top, top, top, top, 1, 1, 0, 0).fillRect(0, 0, 720, 36)
      .fillGradientStyle(floor, floor, floor, floor, 0, 0, 1, 1).fillRect(0, 676, 720, 44);
  }

  /** Ambient life from the room data: drifting petals by day, fireflies by night. */
  makeAmbient() {
    const amb = this.room.ambient || {};
    this.petals = amb.day === 'petals' && this.add.particles(0, 0, 'petal', {
      x: { min: -20, max: 740 }, y: -20, lifespan: 9000, speedY: { min: 25, max: 55 }, speedX: { min: -20, max: 25 },
      rotate: { start: 0, end: 360 }, scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.3 }, frequency: 900,
    }).setDepth(2002);
    this.flies = amb.night === 'fireflies' && this.add.particles(0, 0, 'glow', {
      x: { min: 40, max: 680 }, y: { min: 120, max: 640 }, lifespan: 4000, speed: { min: 4, max: 18 },
      scale: { start: 0.2, end: 0.6, ease: 'Sine.easeInOut', yoyo: true }, alpha: { start: 0, end: 1, yoyo: true },
      frequency: 350, blendMode: 'ADD',
    }).setDepth(2002);
  }

  // ---- helpers the brain uses -----------------------------------------------------------
  scaleAt(y) {
    const d = this.room.depth;
    const t = Phaser.Math.Clamp((y - d.top) / (d.bottom - d.top), 0, 1);
    return d.topScale + (d.bottomScale - d.topScale) * t;
  }

  randomPoint() {
    const f = this.room.floor;
    return { x: Phaser.Math.Between(f.left, f.right), y: Phaser.Math.Between(f.top, f.bottom) };
  }

  homePoint() { return { ...this.room.home }; }
  denPoint() { return this.room.den ? { ...this.room.den } : null; }

  /** Play an fx sheet at a point, or above Lara's head when given the rig. */
  fx(name, at, scale = 1) {
    const key = `fx/${name}`;
    ensure(this, [key]).then(() => {
      if (!this.anims.exists(name)) this.anims.create({ key: name, frames: this.anims.generateFrameNumbers(key), frameRate: FX_FRAMES, hideOnComplete: true });
      const p = at === this.lara ? this.lara.headPoint() : at;
      const s = this.add.sprite(p.x, p.y, key).setScale(scale * (at === this.lara ? this.lara.scaleX * 1.3 : 1)).setDepth(3000);
      s.play(name);
      s.once('animationcomplete', () => s.destroy());
    });
  }

  // ---- touch: stroke = petting, quick tap = happy hop -----------------------------------
  setupTouch() {
    let down = null, travelled = 0, last = null, panning = false;
    this.lara.img.on('pointerdown', (p) => { down = this.time.now; travelled = 0; last = { x: p.x, y: p.y }; });
    this.input.on('pointerdown', (p, over) => {
      if (over.includes(this.lara.img)) return;
      panning = true; last = { x: p.x, y: p.y };
    });
    this.input.on('pointermove', (p) => {
      if (!p.isDown || !last) return;
      if (panning) { // drag the room to look around; it drifts back to Lara after a moment
        this.cam.look(p.x - last.x);
        last = { x: p.x, y: p.y };
        return;
      }
      if (down === null) return;
      travelled += Phaser.Math.Distance.Between(last.x, last.y, p.x, p.y);
      last = { x: p.x, y: p.y };
      if (travelled > 70) { travelled = 0; this.brain.onStroke(p.worldX, p.worldY); }
    });
    this.input.on('pointerup', () => {
      panning = false;
      if (down === null) return;
      const quick = this.time.now - down < 240 && travelled < 30;
      down = null;
      if (quick) this.brain.onTap();
    });
  }

  applySky() {
    const { night, tint } = clock.sky();
    this.nightBg.setAlpha(night);
    this.tint.setFillStyle(tint, 1);
    for (const g of this.glows) g.setAlpha(Math.max(0, night - 0.15) * (g.getData('soft') ? 0.45 : 0.85));
    if (this.petals) this.petals.frequency = night > 0.6 ? -1 : 900;
    if (this.flies) this.flies.frequency = night > 0.5 ? 350 : -1;
    const lt = Math.round(255 - night * 25);
    this.lara.setTintAll(night > 0.05 ? Phaser.Display.Color.GetColor(lt - 6, lt - 14, 255) : 0xffffff);
  }

  update(_t, dt) {
    this.applySky();
    this.brain.update(dt);
    this.lara.setDepthScale(this.scaleAt(this.lara.y));
    this.lara.setDepth(1500 + this.lara.y);
    this.cam.update(dt);
  }
}
