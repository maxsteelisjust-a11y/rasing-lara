// Room camera: the room is a tall portrait picture (WORLD in data/camera.js). It zooms so a set share of the room's width fits
// the phone (Zoom slider in Settings, eased smoothly, never so far out that the picture stops covering the screen), glides
// sideways once Lara nears a screen edge and follows her up and down the floor, and lifts the room when a sheet covers her.
// No drag-to-look: the camera always belongs to Lara.
import { state } from '../core/state.js';
import { ZOOM, FOLLOW, WORLD } from '../data/camera.js';

export class RoomCamera {
  constructor(scene, target) {
    this.scene = scene;
    this.target = target;
    this.cover = null;     // a sheet element covering the bottom of the screen
    this.focus = null;     // a spot to show instead of Lara (e.g. the slot being decorated)
    this.shift = 0;        // extra downward look so Lara stays above that sheet
    this.fit();
    this.x = this.clampX(target.x);
    this.goalX = this.x;
    this.cy = this.clampY(this.lookY());
    this.apply();
  }

  /** Game pixels per CSS pixel (the canvas is scaled to fit the screen). */
  k() { return this.scene.scale.height / (this.scene.scale.displaySize.height || this.scene.scale.height); }

  /** The zoom the setting asks for (eased to in update), never less than what makes the picture cover the screen. */
  fit() {
    const H = this.scene.scale.height, W = this.scene.scale.width;
    const view = Phaser.Math.Clamp((Number(state.settings.zoom) || ZOOM.default) + (this.scene.room.wider || 0), ZOOM.min, ZOOM.max);
    this.goalZoom = Math.max(W / (WORLD.w * view), W / WORLD.w, H / WORLD.h);
    this.zoom = this.zoom ?? this.goalZoom;   // new screen sizes apply at once; zoom eases in update
    if (this.x !== undefined) { this.x = this.clampX(this.x); this.goalX = this.clampX(this.goalX); }
  }

  /** Half the visible room width / height, in room units. */
  half() { return this.scene.scale.width / 2 / this.zoom; }
  halfH() { return this.scene.scale.height / 2 / this.zoom; }

  clampX(x) { const h = this.half(); return h >= WORLD.w / 2 ? WORLD.w / 2 : Phaser.Math.Clamp(x, h, WORLD.w - h); }
  clampY(y) { const h = this.halfH(); return h >= WORLD.h / 2 ? WORLD.h / 2 : Phaser.Math.Clamp(y, h, WORLD.h - h); }

  /** A sheet may lift the room until the camera looks FOLLOW.overshoot past the bottom of the picture, no further. */
  lowestY(y) { return this.halfH() >= WORLD.h / 2 ? WORLD.h / 2 : Math.min(y, WORLD.h - this.halfH() + FOLLOW.overshoot); }

  /** Where the camera wants to look: Lara (or the focus spot) sits a little below the middle of the screen. */
  lookY() { return (this.focus || this.target).y - this.halfH() * FOLLOW.lift; }

  /** Glide back so Lara is in the middle (after showing a spot). */
  recenter() { this.goalX = this.clampX(this.target.x); }

  setCover(el) { this.cover = el; }

  /** Show a spot {x, y} instead of following Lara (null = back to Lara). */
  setFocus(p) { this.focus = p || null; if (!p) this.recenter(); }

  update(dt) {
    if (Math.abs(this.goalZoom - this.zoom) > 0.0005) {
      this.zoom += (this.goalZoom - this.zoom) * Math.min(1, dt / ZOOM.glideMs);
      this.goalX = this.clampX(this.goalX);
    }
    // Dead zone: only follow sideways once Lara walks into the band near either screen edge.
    const h = this.half(), reach = h * (1 - 2 * FOLLOW.edge);
    const lx = this.target.x;
    if (this.focus) this.goalX = this.focus.x;
    else if (lx > this.goalX + reach) this.goalX = lx - reach;
    else if (lx < this.goalX - reach) this.goalX = lx + reach;
    this.goalX = this.clampX(this.goalX);
    this.x = this.clampX(this.x);
    this.x += (this.goalX - this.x) * Math.min(1, dt / FOLLOW.glideMs);
    let want = 0;
    if (this.cover?.isConnected) {
      const H = this.scene.scale.height, k = this.k();
      const sheetTop = (this.cover.getBoundingClientRect().top - this.scene.game.canvas.getBoundingClientRect().top) * k;
      const feet = ((this.focus || this.target).y - (this.cy - this.shift)) * this.zoom + H / 2;
      want = Math.max(0, (feet - (sheetTop - 24 * k)) / this.zoom);
    }
    this.shift += (want - this.shift) * Math.min(1, dt / 250);
    this.cy += (this.lowestY(this.clampY(this.lookY()) + this.shift) - this.cy) * Math.min(1, dt / FOLLOW.glideYMs);
    this.apply();
  }

  apply() {
    const cam = this.scene.cameras.main;
    cam.setZoom(this.zoom);
    cam.centerOn(this.x, this.cy);
  }
}
