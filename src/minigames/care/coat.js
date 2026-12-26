// Lara's fur turning from one look into another patch by patch where Daddy rubs (soaked → fluffy, dull → shiny). The new picture is cut once into soft round patches that lie over the old one; each comes in with
// its own share, so nothing is painted while he plays. Her face is one patch of its own and changes at once.
import { ON_HER } from '../../data/careGames.js';

const CORE = 0.74, EDGE = 1.22;      // a patch is full this far from its middle and gone from there on (in half-widths of the grid)

export class Coat {
  /** look = the new one (data/careGames.js); across = patches side by side; paint(context, w, h) = something painted over the new picture first. */
  constructor(pet, { look, across, paint = null }) {
    const sc = this.sc = pet.scene, src = pet.scene.textures.get(pet.constructor.picture(look)).getSourceImage();
    Object.assign(this, { pet, look, name: `care-coat-${look}` });
    this.box = new Phaser.GameObjects.Container(sc);
    pet.body.add(this.box);
    const W = src.width, H = src.height, half = W / across / 2, size = Math.ceil(half * EDGE * 2), pic = document.createElement('canvas'), [fu, fv, frx, fry] = ON_HER.face;
    pic.width = W; pic.height = H;
    const pc = pic.getContext('2d'); pc.drawImage(src, 0, 0); paint?.(pc, W, H);
    const probe = sc.make.image({ key: pet.constructor.picture(look), add: false }); pet.place(probe, look);
    const k = this.k = probe.scale, px = (at) => ({ x: (at.x - probe.x) / k + W / 2, y: at.y / k + H });      // a point from her feet in the new picture
    probe.destroy();
    this.spots = pet.spots(across, { look }).filter((s) => ((s.u - fu) / frx) ** 2 + ((s.v - fv) / fry) ** 2 > 0.8).map((s) => ({ ...s, n: 0, ...{ p: px(s) } }));
    const face = { ...pet.local(fu, fv), n: 0 }, F = { rx: (frx * pet.h * 1.12) / k, ry: (fry * pet.h * 1.25) / k };
    const cols = Math.floor(1000 / size), rows = Math.ceil(this.spots.length / cols), fw = Math.ceil(F.rx * 2), fh = Math.ceil(F.ry * 2);
    if (sc.textures.exists(this.name)) sc.textures.remove(this.name);
    const t = this.tex = sc.textures.createCanvas(this.name, Math.max(cols * size, fw), rows * size + fh), c = t.getContext(), tile = document.createElement('canvas'), tc = tile.getContext('2d');
    const cut = (id, at, rx, ry, x, y, core) => {
      tile.width = Math.ceil(rx * 2); tile.height = Math.ceil(ry * 2);
      tc.drawImage(pic, rx - at.x, ry - at.y);
      tc.globalCompositeOperation = 'destination-in';
      const g = tc.createRadialGradient(0, 0, core, 0, 0, 1); g.addColorStop(0, '#000'); g.addColorStop(1, 'rgba(0,0,0,0)');
      tc.setTransform(rx, 0, 0, ry, rx, ry); tc.fillStyle = g; tc.fillRect(-1, -1, 2, 2); tc.setTransform(1, 0, 0, 1, 0, 0);
      c.drawImage(tile, x, y);
      t.add(id, 0, x, y, tile.width, tile.height);
    };
    this.spots.forEach((s, i) => cut(i, s.p, half * EDGE, half * EDGE, (i % cols) * size, Math.floor(i / cols) * size, CORE / EDGE * 1.1));
    cut('face', px(face), F.rx, F.ry, 0, rows * size, 0.78);
    t.refresh();
    const put = (s, frame) => { s.o = sc.make.image({ x: s.x, y: s.y, key: this.name, frame, add: false }).setScale(k).setAlpha(0); this.box.add(s.o); return s; };
    this.spots.forEach((s, i) => put(s, i));
    this.face = put(face, 'face');
  }

  share() { return this.spots.reduce((n, s) => n + s.n, 0) / this.spots.length; }
  /** Rubbed `far` of a spot's need at p. each(spot) = when one is done, open(spot) = may it change yet. Returns how much came on. */
  rub(p, reach, more, each, open) {
    let got = 0;
    for (const s of this.spots) {
      if (s.n >= 1 || (s.x - p.x) ** 2 + (s.y - p.y) ** 2 > reach * reach || (open && !open(s))) continue;
      const n = Math.min(1, s.n + more); got += n - s.n; s.n = n; s.o.setAlpha(n * n);
      if (n >= 1) each?.(s);
    }
    return got;
  }
  /** Her face turns (once). */
  turnFace(ms = 220) { if (this.face.n) return false; this.face.n = 1; this.sc.tweens.add({ targets: this.face.o, alpha: 1, duration: ms }); return true; }
  destroy() { this.sc.tweens.killTweensOf(this.face.o); this.box.destroy(); if (this.sc.textures.exists(this.name)) this.sc.textures.remove(this.name); }
}
