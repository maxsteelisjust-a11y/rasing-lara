// Room backdrop: the empty shell's day + night art (crossfaded), wall and floor colour carried past the
// art's edges for tall screens (day and night versions, crossfaded the same way), the day/night light over it,
// lantern glows and ambient petals/fireflies.
// Light rule: furniture and carpets are day pictures, so they get the clock's tint as it is. The shell shows
// its night picture at night, which is already darker, so its light is the tint divided by how much darker
// the night art is (measured once per room). That way walls, floor, rugs and props always match.
const ROOM = 720;
import { SKY, GROUND } from '../data/bands.js';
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

  /** The art's own top and bottom edge colours carry on past it, column by column, so a tall screen shows sky above and soft floor
   *  below that match the picture (no stretching of the art itself). Two small canvases, scaled smooth; seams blend the art's edge in. */
  makeEdges(key, isNight) {
    const sc = this.scene, src = sc.textures.get(key).getSourceImage(), k = src.width / ROOM;
    const z = isNight ? 0.5 : 0;
    const strip = (y, cols) => {
      const out = [];
      for (let i = 0; i < cols; i++) {
        let r = 0, g = 0, b = 0, n = 0;
        const x0 = (i / cols) * ROOM, x1 = ((i + 1) / cols) * ROOM;
        for (let x = x0 + 4; x < x1; x += Math.max(4, (x1 - x0) / 3)) for (const dy of [0, 10, 20, 30, 40]) {
          const c = sc.textures.getPixel(Math.min(src.width - 1, Math.round(x * k)), Math.round(Phaser.Math.Clamp(y + dy * (y < 100 ? 1 : -1), 0, ROOM - 1) * k), key);
          if (!c) continue; r += c.red; g += c.green; b += c.blue; n++;
        }
        out.push(n ? [r / n, g / n, b / n] : [243, 201, 216]);
      }
      // blur the columns (twice) so the band is soft across, not stripy
      const soft = (a) => a.map((c, i) => c.map((_, ch) => (a[Math.max(0, i - 2)][ch] + a[Math.max(0, i - 1)][ch] * 2 + c[ch] * 3 + a[Math.min(a.length - 1, i + 1)][ch] * 2 + a[Math.min(a.length - 1, i + 2)][ch]) / 9));
      return soft(soft(out));
    };
    // seam = the edge colour fading to clear (laid over the art's own edge); otherwise the band fading from the edge colour to a deeper one.
    const band = (id, cols, y, deepen, up, seam) => {
      if (sc.textures.exists(id)) return id;   // same art, same bands (a room's day and night can share one picture)
      const H = 64, cv = sc.textures.createCanvas(id, cols, H), ctx = cv.getContext('2d');
      const cs = strip(y, cols), mean = [0, 1, 2].map((ch) => cs.reduce((t, c) => t + c[ch], 0) / cs.length);
      cs.forEach((c, i) => {
        const grad = ctx.createLinearGradient(0, 0, 0, H), rgb = (v, a = 1) => `rgba(${v.map(Math.round)},${a})`;
        const far = c.map((v, ch) => Math.max(0, (v * 0.5 + mean[ch] * 0.5) * (1 - deepen / 100)));
        if (seam) { grad.addColorStop(up ? 0 : 1, rgb(c, 1)); grad.addColorStop(up ? 1 : 0, rgb(c, 0)); }
        else { grad.addColorStop(up ? 0 : 1, rgb(far)); grad.addColorStop(up ? 1 : 0, rgb(c)); }
        ctx.fillStyle = grad; ctx.fillRect(i, 0, 1, H);
      });
      cv.refresh();
      sc.textures.get(id).setFilter(Phaser.Textures.FilterMode.LINEAR);
      return id;
    };
    const id = (n) => `band-${n}:${key}`;
    band(id('top'), SKY.columns, 2, SKY.deepen, true); band(id('bot'), GROUND.columns, ROOM - 3, GROUND.deepen, false);
    band(id('seamtop'), SKY.columns, 2, 0, true, true); band(id('seambot'), GROUND.columns, ROOM - 3, 0, false, true);
    const place = (n, y, h, oy, d) => sc.add.image(0, y, id(n)).setOrigin(0, oy).setDisplaySize(ROOM, h).setDepth(d + z);
    return [
      place('top', 0, 1300, 1, -1), place('bot', ROOM - 1, 1300, 0, -1),
      place('seamtop', 0, SKY.seam, 0, 1), place('seambot', ROOM - GROUND.seam, GROUND.seam, 0, 1),
    ];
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
