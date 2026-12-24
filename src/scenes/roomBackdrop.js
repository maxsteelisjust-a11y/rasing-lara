// Room backdrop: the empty shell's day + night portrait art (crossfaded; edge colour carried a little past it for the camera's
// overshoot), the day/night light over it, lantern glows, seasonal wall decorations and ambient petals / fireflies / snow.
// Light rule: furniture and carpets are day pictures, so they get the clock's tint as it is. The shell shows
// its night picture at night, which is already darker, so its light is the tint divided by how much darker
// the night art is (measured once per room). That way walls, floor, rugs and props always match.
import { WORLD } from '../data/camera.js';
import { state } from '../core/state.js';
import { seasons } from '../systems/seasons.js';
const GRID = 14;                       // samples per side when measuring the art

/** The wall decorations of a room that are up today (also what has to be loaded). */
export const wallsOn = (def) => (def.walls || []).filter((w) => !w.season || seasons.active(w.season));

export class RoomBackdrop {
  constructor(scene, def) {
    this.scene = scene;
    this.def = def;
    this.nightRatio = this.measureNight();
    this.edges = [def.day, def.night].map((key, i) => this.makeEdges(key, i));
    this.dayBg = scene.add.image(WORLD.w / 2, WORLD.h / 2, def.day).setDisplaySize(WORLD.w, WORLD.h).setDepth(0);
    this.nightBg = scene.add.image(WORLD.w / 2, WORLD.h / 2, def.night).setDisplaySize(WORLD.w, WORLD.h).setDepth(0.5).setVisible(def.night !== def.day);
    // Light over the shell and its edges (furniture and Lara get theirs as a tint, so they can sort by depth).
    this.tint = scene.add.rectangle(WORLD.w / 2, WORLD.h / 2, WORLD.w, WORLD.h + 2400, 0xffffff)
      .setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(2);
    this.glows = (def.lanterns || []).map((l) => scene.add.image(l.x, l.y, 'glow-big')
      .setScale((l.r * 2) / 128).setBlendMode(Phaser.BlendModes.ADD).setDepth(3).setData('soft', l.soft));
    // A lantern's flame breathes: a slow, slightly different swell for each one (cheap: one tween each).
    this.glows.forEach((g, i) => scene.tweens.add({ targets: g, scale: g.scale * 1.06, duration: 1700 + (i % 4) * 330, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', delay: i * 210 }));
    // Soft sunbeams through the windows by day (data `beams`): one big additive glow each, drifting a little.
    this.beams = (def.beams || []).map((b, i) => {
      const img = scene.add.image(b.x, b.y, 'glow-big').setTint(b.tint ?? 0xfff1c4).setBlendMode(Phaser.BlendModes.ADD).setDepth(2.6)
        .setScale(b.w / 128, b.h / 128).setAngle(b.angle || 0).setData('a', b.alpha ?? 0.2).setAlpha(0);
      scene.tweens.add({ targets: img, x: b.x + (b.drift ?? 14), scaleX: img.scaleX * 1.08, duration: 5200 + i * 900, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
      return img;
    });
    // Seasonal wall decorations (data `walls`: { img, x, y, w, season }): part of the wall, so they keep their own glow and sit under every prop.
    for (const w of wallsOn(def)) { const img = scene.add.image(w.x, w.y, w.img).setDepth(2.8); img.setScale(w.w / img.width); }
    this.makeAmbient();
  }

  /** Average colour of a picture over a grid of points (r, g, b 0..255). */
  average(key, y0 = 0, y1 = 1) {
    const sc = this.scene, src = sc.textures.get(key).getSourceImage();
    const sum = [0, 0, 0];
    let n = 0;
    for (let i = 0; i < GRID; i++) for (let j = 0; j < GRID; j++) {
      const x = ((i + 0.5) / GRID) * src.width, y = (y0 + ((j + 0.5) / GRID) * (y1 - y0)) * src.height;
      const c = sc.textures.getPixel(Math.floor(x), Math.floor(y), key);
      if (!c) continue;
      sum[0] += c.red; sum[1] += c.green; sum[2] += c.blue; n++;
    }
    return n ? sum.map((v) => v / n) : [200, 180, 200];
  }

  /** How much darker the night art is than the day art, per colour channel. */
  measureNight() {
    const d = this.average(this.def.day), nt = this.average(this.def.night);
    return d.map((v, i) => Phaser.Math.Clamp(nt[i] / Math.max(1, v), 0.25, 1.2));
  }

  /** The camera may look a little past the picture's bottom (a sheet lifting the room): carry the art's bottom and top edge colour on. */
  makeEdges(key, isNight) {
    const sc = this.scene, z = isNight ? 0.5 : 0;
    const rgb = ([r, g, b]) => Phaser.Display.Color.GetColor(r, g, b);
    const top = rgb(this.average(key, 0, 0.01)), bottom = rgb(this.average(key, 0.99, 1));
    return [
      sc.add.rectangle(WORLD.w / 2, -600, WORLD.w, 1200, top).setDepth(-1 + z),
      sc.add.rectangle(WORLD.w / 2, WORLD.h + 600, WORLD.w, 1200, bottom).setDepth(-1 + z),
    ];
  }

  /** Ambient life from the room data: drifting petals by day, fireflies by night. */
  makeAmbient() {
    const sc = this.scene, amb = this.def.ambient || {};
    this.petals = amb.day === 'petals' && sc.add.particles(0, 0, 'petal', {
      x: { min: -20, max: 740 }, y: { min: this.def.floor.top - 500, max: this.def.floor.bottom - 500 }, lifespan: 9000, speedY: { min: 25, max: 55 }, speedX: { min: -20, max: 25 },
      rotate: { start: 0, end: 360 }, scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.3 }, frequency: 900,
    }).setDepth(2002);
    this.motes = amb.day === 'motes' && sc.add.particles(0, 0, 'glow', {
      x: { min: 60, max: 660 }, y: { min: this.def.floor.top, max: this.def.floor.bottom - 150 }, lifespan: 7000, speedY: { min: -10, max: -3 }, speedX: { min: -4, max: 4 },
      scale: { min: 0.08, max: 0.17 }, alpha: { start: 0, end: 0.7, yoyo: true }, frequency: 800, maxAliveParticles: 12, blendMode: 'ADD', tint: 0xfff0c0,
    }).setDepth(2002);
    // Snow (data `ambient.snow`: all year, `ambient.seasonal`: { seasonId: 'snow' }: while that season is on). Gentle and cheap: one emitter, a few dozen small sprites.
    const snowing = amb.snow || Object.entries(amb.seasonal || {}).some(([id, kind]) => kind === 'snow' && seasons.active(id));
    this.snow = snowing && sc.add.particles(0, 0, 'snow', {
      x: { min: -20, max: 740 }, y: { min: -40, max: 700 }, lifespan: 11000, speedY: { min: 45, max: 85 }, speedX: { min: -14, max: 10 },
      scale: { min: 0.3, max: 0.75 }, alpha: { start: 0, end: 1, ease: (t) => Math.min(1, t * 6, (1 - t) * 4) }, frequency: 220, maxAliveParticles: 45, advance: 11000,
    }).setDepth(2003);
    this.flies = amb.night === 'fireflies' && sc.add.particles(0, 0, 'glow', {
      x: { min: 40, max: 680 }, y: { min: this.def.floor.top - 150, max: this.def.floor.bottom }, lifespan: 4000, speed: { min: 4, max: 18 },
      scale: { start: 0.2, end: 0.6, ease: 'Sine.easeInOut', yoyo: true }, alpha: { start: 0, end: 1, yoyo: true },
      frequency: 350, blendMode: 'ADD',
    }).setDepth(2002);
  }

  /** The shell's light: the tint, lifted by how much of the (already darker) night art is showing. */
  shellLight(night, tint) {
    const ch = [16, 8, 0].map((s, i) => {
      const art = 1 + (this.nightRatio[i] - 1) * night;
      return Math.min(255, Math.round(((tint >> s) & 255) / art));
    });
    return Phaser.Display.Color.GetColor(...ch);
  }

  /** night 0..1 and the day/night tint colour from the clock; hush = how much of the lantern glow is put out (bedtime). */
  applySky(night, tint, hush = 0) {
    if (night === this.night && tint === this.tintColor && hush === this.hush) return;
    this.night = night; this.tintColor = tint; this.hush = hush;
    this.nightBg.setAlpha(night);
    for (const g of this.edges[1]) g.setAlpha(night);
    this.light = this.shellLight(night, tint);
    this.tint.setFillStyle(this.light, 1);
    // Lanterns sit on the walls, under furniture and Lara, so their glow never haloes a prop.
    for (const g of this.glows) g.setAlpha(Math.max(0, night - 0.15) * (g.getData('soft') ? 0.45 : 0.85) * (1 - hush));
    for (const b of this.beams) b.setAlpha(Math.max(0, 1 - night * 1.6) * b.getData('a'));
    this.drift();
  }

  /** What floats about now. "Less effects" (Settings) leaves only the snow, and half of it. */
  drift() {
    const { night } = this, less = state.settings.lessEffects;
    if (this.motes) this.motes.frequency = less || night > 0.6 ? -1 : 800;
    if (this.petals) this.petals.frequency = less || night > 0.6 ? -1 : 900;
    if (this.flies) this.flies.frequency = !less && night > 0.5 ? 350 : -1;
    if (this.snow) this.snow.frequency = less ? 440 : 220;
  }
}
