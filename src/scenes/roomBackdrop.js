// Room backdrop: the empty shell's day + night art (crossfaded), wall and floor colour carried past the
// art's edges for tall screens, the day/night light over it, lantern glows and ambient petals/fireflies.
const ROOM = 720;

export class RoomBackdrop {
  constructor(scene, def) {
    this.scene = scene;
    this.def = def;
    this.makeEdges();
    this.dayBg = scene.add.image(ROOM / 2, ROOM / 2, def.day).setDisplaySize(ROOM, ROOM).setDepth(0);
    this.nightBg = scene.add.image(ROOM / 2, ROOM / 2, def.night).setDisplaySize(ROOM, ROOM).setDepth(0);
    // Light over the shell and its edges (furniture and Lara get theirs as a tint, so they can sort by depth).
    this.tint = scene.add.rectangle(ROOM / 2, ROOM / 2, ROOM, ROOM + 1800, 0xffffff)
      .setBlendMode(Phaser.BlendModes.MULTIPLY).setDepth(2);
    this.glows = (def.lanterns || []).map((l) => scene.add.image(l.x, l.y, 'glow-big')
      .setScale((l.r * 2) / 128).setBlendMode(Phaser.BlendModes.ADD).setDepth(2001).setData('soft', l.soft));
    this.makeAmbient();
  }

  /** Wall and floor colours continue past the art so a tall screen never shows empty edges. */
  makeEdges() {
    const sc = this.scene, key = this.def.day;
    const src = sc.textures.get(key).getSourceImage();
    const k = src.width / ROOM;
    const avg = (y) => {
      let r = 0, g = 0, b = 0, n = 0;
      for (let x = 150; x < 570; x += 30) { const c = sc.textures.getPixel(Math.round(x * k), Math.round(y * k), key); if (!c) continue; r += c.red; g += c.green; b += c.blue; n++; }
      return n ? Phaser.Display.Color.GetColor(r / n, g / n, b / n) : 0xf3c9d8;
    };
    const top = avg(2), floor = avg(716);
    const shade = (c, f) => Phaser.Display.Color.ValueToColor(c).darken(f).color;
    sc.add.graphics().setDepth(-1)
      .fillGradientStyle(shade(top, 22), shade(top, 22), top, top, 1).fillRect(0, -900, ROOM, 902)
      .fillGradientStyle(floor, floor, shade(floor, 14), shade(floor, 14), 1).fillRect(0, ROOM - 2, ROOM, 900);
    // Soft seams over the art's top and bottom edges.
    sc.add.graphics().setDepth(1)
      .fillGradientStyle(top, top, top, top, 1, 1, 0, 0).fillRect(0, 0, ROOM, 28)
      .fillGradientStyle(floor, floor, floor, floor, 0, 0, 1, 1).fillRect(0, ROOM - 40, ROOM, 40);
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

  /** night 0..1 and the day/night tint colour from the clock. */
  applySky(night, tint) {
    this.nightBg.setAlpha(night);
    this.tint.setFillStyle(tint, 1);
    for (const g of this.glows) g.setAlpha(Math.max(0, night - 0.15) * (g.getData('soft') ? 0.45 : 0.85));
    if (this.petals) this.petals.frequency = night > 0.6 ? -1 : 900;
    if (this.flies) this.flies.frequency = night > 0.5 ? 350 : -1;
  }
}
