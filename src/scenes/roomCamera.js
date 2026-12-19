// Room camera: zooms the square room so a set share of it fits the phone (Zoom setting: Close / Normal /
// Wide), stays still while Lara is near the middle and glides along once she nears a screen edge, and
// lifts the room when a sheet covers her. No drag-to-look: the camera always belongs to Lara.
import { state } from '../core/state.js';
import { ZOOMS, DEFAULT_ZOOM, FOLLOW } from '../data/camera.js';

const HUD_TUCK = 0.55;     // share of the HUD height the room may slide under
const BAR_TUCK = 0.6;      // same for the bottom bar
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

  /** Zoom and vertical placement from the Zoom setting, the screen shape and the HUD / bar sizes. */
  fit() {
    const H = this.scene.scale.height, W = this.scene.scale.width, k = this.k();
    const top = (document.getElementById('hud')?.offsetHeight || 0) * k * HUD_TUCK;
    const bottom = H - (document.getElementById('bar')?.offsetHeight || 0) * k * BAR_TUCK;
    const z = ZOOMS.find((o) => o.id === state.settings.zoom) || ZOOMS.find((o) => o.id === DEFAULT_ZOOM);
    // Show `view` of the room's width, but never so close that the floor slips under the bar.
    this.zoom = Phaser.Math.Clamp(W / (ROOM * z.view), 1, bottom / ROOM);
    const spare = (bottom - top) - ROOM * this.zoom;
    const roomBottom = spare > 0 ? bottom - spare * FOLLOW.below : bottom;
    const roomTop = roomBottom - ROOM * this.zoom;
    this.cy = (H / 2 - roomTop) / this.zoom;
    if (this.x !== undefined) { this.x = this.clampX(this.x); this.goalX = this.clampX(this.goalX); }
  }

  /** Half the visible room width, in room units. */
  half() { return this.scene.scale.width / 2 / this.zoom; }

  clampX(x) { const h = this.half(); return h >= ROOM / 2 ? ROOM / 2 : Phaser.Math.Clamp(x, h, ROOM - h); }

  /** Glide back so Lara is in the middle (Home button, arriving in a room). */
  recenter() { this.goalX = this.clampX(this.target.x); }

  setCover(el) { this.cover = el; }

  /** Show a spot {x, y} instead of following Lara (null = back to Lara). */
  setFocus(p) { this.focus = p || null; if (!p) this.recenter(); }

  update(dt) {
    // Dead zone: only follow once Lara walks into the band near either screen edge.
    const h = this.half(), reach = h * (1 - 2 * FOLLOW.edge);
    const lx = this.target.x;
    if (this.focus) this.goalX = this.focus.x;
    else if (lx > this.goalX + reach) this.goalX = lx - reach;
    else if (lx < this.goalX - reach) this.goalX = lx + reach;
    this.goalX = this.clampX(this.goalX);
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
