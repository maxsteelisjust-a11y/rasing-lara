// Room camera: zooms the square room so a set share of it fits the phone (Zoom slider in Settings, eased
// smoothly), stays still while Lara is near the middle and glides along once she nears a screen edge, and
// lifts the room when a sheet covers her. No drag-to-look: the camera always belongs to Lara.
import { state } from '../core/state.js';
import { ZOOM, FOLLOW } from '../data/camera.js';

const HUD_TUCK = 0.55;     // share of the HUD height the room may slide under
const DOCK_TUCK = 0.6;     // same for the bottom dock
const ROOM = 720;          // rooms are 720×720 world units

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
    this.apply();
  }

  /** Game pixels per CSS pixel (the canvas is scaled to fit the screen). */
  k() { return this.scene.scale.height / (this.scene.scale.displaySize.height || this.scene.scale.height); }

  /** The zoom the setting asks for (eased to in update), from the screen shape and the top bar / dock sizes. */
  fit() {
    const H = this.scene.scale.height, W = this.scene.scale.width, k = this.k();
    this.top = (document.getElementById('hud')?.offsetHeight || 0) * k * HUD_TUCK;
    this.bottom = H - (document.getElementById('dock')?.offsetHeight || 0) * k * DOCK_TUCK;
    const view = Phaser.Math.Clamp((Number(state.settings.zoom) || ZOOM.default) + (this.scene.room.wider || 0), ZOOM.min, ZOOM.max);
    // Show `view` of the room's width, but never so close that the floor slips under the dock.
    this.goalZoom = Phaser.Math.Clamp(W / (ROOM * view), 1, this.bottom / ROOM);
    this.setZoom(this.zoom ?? this.goalZoom);   // new top bar / dock / screen sizes apply at once; zoom eases in update
    if (this.x !== undefined) { this.x = this.clampX(this.x); this.goalX = this.clampX(this.goalX); }
  }

  /** Use a zoom now: the room sits between the top bar and the dock, spare height split into wall and floor. */
  setZoom(z) {
    const H = this.scene.scale.height;
    this.zoom = z;
    const spare = (this.bottom - this.top) - ROOM * z;
    const roomBottom = spare > 0 ? this.bottom - spare * FOLLOW.below : this.bottom;
    this.cy = (H / 2 - (roomBottom - ROOM * z)) / z;
  }

  /** The room y shown just above the dock (the lowest point she can be seen standing at). */
  worldBottom() { return this.cy + (this.bottom - this.scene.scale.height / 2) / this.zoom; }

  /** Half the visible room width, in room units. */
  half() { return this.scene.scale.width / 2 / this.zoom; }

  clampX(x) { const h = this.half(); return h >= ROOM / 2 ? ROOM / 2 : Phaser.Math.Clamp(x, h, ROOM - h); }

  /** Glide back so Lara is in the middle (after showing a spot). */
  recenter() { this.goalX = this.clampX(this.target.x); }

  setCover(el) { this.cover = el; }

  /** Show a spot {x, y} instead of following Lara (null = back to Lara). */
  setFocus(p) { this.focus = p || null; if (!p) this.recenter(); }

  update(dt) {
    if (Math.abs(this.goalZoom - this.zoom) > 0.0005) {
      this.setZoom(this.zoom + (this.goalZoom - this.zoom) * Math.min(1, dt / ZOOM.glideMs));
      this.goalX = this.clampX(this.goalX);
    }
    // Dead zone: only follow once Lara walks into the band near either screen edge.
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
      const feet = ((this.focus || this.target).y - this.cy) * this.zoom + H / 2;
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
