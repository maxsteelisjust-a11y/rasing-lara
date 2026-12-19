// Room camera: zooms the square room art to fill a tall phone screen between the floating HUD and the
// bottom bar, glides after Lara, lets Daddy drag to look around, and lifts the room when a sheet covers her.
const MIN_VIEW = 460;      // always show at least this many room pixels across
const HUD_TUCK = 0.55;     // share of the HUD height the room may slide under
const BAR_TUCK = 0.6;      // same for the bottom bar
const LOOK_MS = 3500;      // after dragging, drift back to Lara after this long

export class RoomCamera {
  constructor(scene, target) {
    this.scene = scene;
    this.target = target;
    this.cover = null;     // a sheet element covering the bottom of the screen
    this.shift = 0;        // extra downward look so Lara stays above that sheet
    this.lookX = null;
    this.lookUntil = 0;
    this.fit();
    this.x = this.clampX(target.x);
    this.apply();
  }

  /** Game pixels per CSS pixel (the canvas is scaled to fit the screen). */
  k() { return this.scene.scale.height / (this.scene.scale.displaySize.height || this.scene.scale.height); }

  /** Zoom and vertical placement from the screen shape and the HUD / bar sizes. Call on resize. */
  fit() {
    const H = this.scene.scale.height, k = this.k();
    const top = (document.getElementById('hud')?.offsetHeight || 0) * k * HUD_TUCK;
    const bottom = (document.getElementById('bar')?.offsetHeight || 0) * k * BAR_TUCK;
    this.zoom = Phaser.Math.Clamp((H - top - bottom) / 720, 1, 720 / MIN_VIEW);
    // Sit the floor just above the bar (close to Daddy's thumbs); any spare height goes under the HUD.
    const roomTop = H - bottom - 720 * this.zoom;
    this.cy = (H / 2 - roomTop) / this.zoom;
    if (this.x !== undefined) this.x = this.clampX(this.x);
  }

  clampX(x) { const half = 360 / this.zoom; return Phaser.Math.Clamp(x, half, 720 - half); }

  /** Drag to look around: dx in canvas pixels. */
  look(dx) {
    this.lookX = this.clampX((this.lookX ?? this.x) - dx / this.zoom);
    this.lookUntil = this.scene.time.now + LOOK_MS;
  }

  setCover(el) { this.cover = el; }

  update(dt) {
    if (this.lookX !== null && this.scene.time.now > this.lookUntil) this.lookX = null;
    const tx = this.clampX(this.lookX ?? this.target.x);
    this.x += (tx - this.x) * Math.min(1, dt / 450);
    let want = 0;
    if (this.cover?.isConnected) {
      const H = this.scene.scale.height, k = this.k();
      const sheetTop = (this.cover.getBoundingClientRect().top - this.scene.game.canvas.getBoundingClientRect().top) * k;
      const feet = (this.target.y - this.cy) * this.zoom + H / 2;
      want = Math.max(0, (feet - (sheetTop - 24 * k)) / this.zoom);
    }
    this.shift += (want - this.shift) * Math.min(1, dt / 250);
    this.apply();
  }

  apply() {
    const cam = this.scene.cameras.main;
    cam.setZoom(this.zoom);
    cam.centerOn(this.x, this.cy + this.shift);
  }
}
