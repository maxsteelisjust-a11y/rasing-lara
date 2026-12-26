// The world of a care game: a piece of the house brought close and a little out of focus behind Lara, in the tall window (lessons/world.js holds and cuts everything). It stays from the first step to the last.
import { clock } from '../../core/clock.js';
import { World } from '../lessons/world.js';

const SOFT = 2.6, SMALL = 0.5, DUSK = 0.25;      // how much out of focus (px of the small canvas), how small that canvas is, and from how much night on it is dark

/** Dark here as soon as the room at home looks dark (its night picture fades in from half past seven). */
export const isDark = () => clock.sky().night > DUSK;
/** The picture of a room as it is now, by day or by night. */
export const roomPicture = (room) => (isDark() ? room.night : room.day);

export class CareRoom extends World {
  /** room = { day, night: pictures, from: [x, y], wide } = the piece of it that fills the window. */
  constructor(mg, room) {
    super(mg);
    this.key = roomPicture(room);
    const { W, H, sc } = this, k = W / room.wide, src = sc.textures.get(this.key).getSourceImage(), w = Math.round(W * SMALL), h = Math.round(H * SMALL);
    const name = this.canvas('care-room', w, h, (c) => {
      c.filter = `blur(${SOFT}px)`;
      c.drawImage(src, room.from[0], room.from[1], room.wide, H / k, -4, -4, w + 8, h + 8);
      c.filter = 'none';
      c.fillStyle = 'rgba(255,244,250,.12)'; c.fillRect(0, 0, w, h);
    });
    this.back = this.put(name, 0, 0, -10).setOrigin(0).setScale(1 / SMALL);
  }
  /** A point of the screen in here. */
  into(p) { return { x: p.x - this.box.x, y: p.y - this.box.y }; }
}
