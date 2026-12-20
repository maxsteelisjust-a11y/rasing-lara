// Room backdrop: the empty shell's day + night art (crossfaded), wall and floor colour carried past the
// art's edges for tall screens (day and night versions, crossfaded the same way), the day/night light over it,
// lantern glows and ambient petals/fireflies.
// Light rule: furniture and carpets are day pictures, so they get the clock's tint as it is. The shell shows
// its night picture at night, which is already darker, so its light is the tint divided by how much darker
// the night art is (measured once per room). That way walls, floor, rugs and props always match.
const ROOM = 720;
const GRID = 14;                       // samples per side when measuring the art

export class RoomBackdrop {
  constructor(scene, def) {
    this.scene = scene;
    this.def = def;
    this.nightRatio = this.measureNight();
    this.edges = [def.day, def.night].map((key, i) => this.makeEdges(key, i));
    this.dayBg = scene.add.image(ROOM / 2, ROOM / 2, def.day).setDisplaySize(ROOM, ROOM).setDepth(0);
    this.nightBg = scene.add.image(ROOM / 2, ROOM / 2, def.night).setDisplaySize(ROOM, ROOM).setDepth(0.5);
    // Light over the shell and its edges (furniture and Lara get theirs as a tint, so they can sort by depth).
    this.tint = scene.add.rectangle(ROOM / 2, ROOM / 2, ROOM, ROOM + 2400, 0xffffff)
      .setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(2);
    this.glows = (def.lanterns || []).map((l) => scene.add.image(l.x, l.y, 'glow-big')
      .setScale((l.r * 2) / 128).setBlendMode(Phaser.BlendModes.ADD).setDepth(3).setData('soft', l.soft));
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

  /** Wall and floor colours continue past the art so a tall screen never shows empty edges. */
  makeEdges(key, isNight) {
    const sc = this.scene;
    const src = sc.textures.get(key).getSourceImage();
    const k = src.width / ROOM;
    const avg = (y) => {
      let r = 0, g = 0, b = 0, n = 0;
      for (let x = 150; x < 570; x += 30) { const c = sc.textures.getPixel(Math.round(x * k), Math.round(y * k), key); if (!c) continue; r += c.red; g += c.green; b += c.blue; n++; }
      return n ? Phaser.Display.Color.GetColor(r / n, g / n, b / n) : 0xf3c9d8;
    };
    const top = avg(2), floor = avg(716);
    const shade = (c, f) => Phaser.Display.Color.ValueToColor(c).darken(f).color;
    const z = isNight ? 0.5 : 0;
    const out = sc.add.graphics().setDepth(-1 + z)
      .fillGradientStyle(shade(top, 22), shade(top, 22), top, top, 1).fillRect(0, -1200, ROOM, 1202)
      .fillGradientStyle(floor, floor, shade(floor, 14), shade(floor, 14), 1).fillRect(0, ROOM - 2, ROOM, 1200);
    // Soft seams over the art's top and bottom edges.
    const seam = sc.add.graphics().setDepth(1 + z)
      .fillGradientStyle(top, top, top, top, 1, 1, 0, 0).fillRect(0, 0, ROOM, 28)
      .fillGradientStyle(floor, floor, floor, floor, 0, 0, 1, 1).fillRect(0, ROOM - 40, ROOM, 40);
    return [out, seam];
  }

  /** Ambient life from the room data: drifting petals by day, fireflies by night. */
  makeAmbient() {
    const sc = this.scene, amb = this.def.ambient || {};
    this.petals = amb.day === 'petals' && sc.add.particles(0, 0, 'petal', {
      x: { min: -20, max: 740 }, y: -20, lifespan: 9000, speedY: { min: 25, max: 55 }, speedX: { min: -20, max: 25 },
      rotate: { start: 0, end: 360 }, scale: { min: 0.5, max: 1 }, alpha: { start: 0.9, end: 0.3 }, frequency: 900,
    }).setDepth(2002);
    this.flies = amb.night === 'fireflies' && sc.add.particles(0, 0, 'glow', {
      x: { min: 40, max: 680 }, y: { min: 120, max: 640 }, lifespan: 4000, speed: { min: 4, max: 18 },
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

  /** night 0..1 and the day/night tint colour from the clock. */
  applySky(night, tint) {
    if (night === this.night && tint === this.tintColor) return;
    this.night = night; this.tintColor = tint;
    this.nightBg.setAlpha(night);
    for (const g of this.edges[1]) g.setAlpha(night);
    this.tint.setFillStyle(this.shellLight(night, tint), 1);
    // Lanterns sit on the walls, under furniture and Lara, so their glow never haloes a prop.
    for (const g of this.glows) g.setAlpha(Math.max(0, night - 0.15) * (g.getData('soft') ? 0.45 : 0.85));
    if (this.petals) this.petals.frequency = night > 0.6 ? -1 : 900;
    if (this.flies) this.flies.frequency = night > 0.5 ? 350 : -1;
  }
}
