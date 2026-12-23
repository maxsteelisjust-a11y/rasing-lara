// The running gags of the customers at her jobs (data/townsfolk.js `gag`), acted out in the shop: one small thing when they reach the counter, one when they are served.
// w = the ShopFloor (scenes/shopFloor.js): its customer w.who, the duck, the room. Cheap tweens only.
import { FLOOR_DEPTH } from './roomProps.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const tween = (w, config) => new Promise((done) => w.room.tweens.add({ ...config, onComplete: done }));
const float = (w, text, { x, y }) => {
  const t = w.room.add.text(x, y, text, { fontFamily: 'Trebuchet MS, sans-serif', fontSize: '34px', padding: { y: 6 } }).setOrigin(0.5).setDepth(w.depth + 5);
  w.room.tweens.add({ targets: t, y: y - 46, alpha: 0, delay: 500, duration: 700, onComplete: () => t.destroy() });
};
const twinkle = (w, x, y) => w.room.fx('magic_twinkle', { x, y }, 0.6);

const ARRIVE = {
  /** Ducks under the counter, peeks, then stands up as if nothing happened. */
  async hide(w) {
    const { img } = w.who, y = img.y, h = img.displayHeight;
    float(w, '❗', { x: img.x, y: y - h });
    await tween(w, { targets: img, y: y + h * 1.05, duration: 220, ease: 'Quad.easeIn' });
    await wait(650);
    await tween(w, { targets: img, y: y + h * 0.62, duration: 420, ease: 'Sine.easeOut' });
    await wait(500);
    await tween(w, { targets: img, y, duration: 380, ease: 'Back.easeOut' });
  },
  /** Polishes along the counter for as long as she waits. */
  async clean(w) {
    const { img } = w.who, x = img.x;
    w.who.idle = w.room.tweens.add({ targets: img, x: { from: x - 46, to: x + 46 }, duration: 620, yoyo: true, repeat: -1, ease: 'Sine.easeInOut', onYoyo: () => twinkle(w, img.x, w.def.top + 30), onRepeat: () => twinkle(w, img.x, w.def.top + 30) });
  },
  /** Shivers at the oven, as far from it as the counter allows. */
  async shiver(w) {
    const { img } = w.who;
    w.who.idle = w.room.tweens.add({ targets: img, x: { from: img.x - 2, to: img.x + 2 }, duration: 55, yoyo: true, repeat: -1, repeatDelay: 20 });
  },
  /** Perfectly normal. Very straight. One slow blink of a sway. */
  async normal(w) { const { img } = w.who; await tween(w, { targets: img, angle: { from: -3, to: 3 }, duration: 420, yoyo: true, ease: 'Sine.easeInOut' }); img.setAngle(0); },
  async duck(w) { GAGS.squeak(w); float(w, '💛', { x: w.who.img.x, y: w.head().y + 10 }); await wait(500); },
};

const SERVED = {
  /** One thank-you hop, and another, and one more. */
  async thanks(w) { const { img } = w.who, y = img.y; await tween(w, { targets: img, y: y - 26, duration: 150, yoyo: true, repeat: 2, ease: 'Quad.easeOut' }); img.setY(y); },
  async normal(w, good) { if (good) { const { img } = w.who; await tween(w, { targets: img, angle: { from: -7, to: 7 }, duration: 90, yoyo: true, repeat: 3 }); img.setAngle(0); } },
  async mask(w, good) { if (!good) { float(w, '💧', { x: w.who.img.x + 30, y: w.head().y + 60 }); await tween(w, { targets: w.who.img, x: w.who.img.x + 4, duration: 60, yoyo: true, repeat: 4 }); } },
  async hide(w, good) { if (good) float(w, '💡', { x: w.who.img.x, y: w.head().y }); },
  async clean(w) { for (const dx of [-60, 0, 60]) { if (w.closed) return; twinkle(w, w.who.img.x + dx, w.def.top + 30); await wait(120); } },
  /** The coins he hopes nobody saw. */
  async tip(w, good) { if (good) { await wait(700); if (!w.closed) float(w, '🪙', { x: w.who.img.x - 70, y: w.def.top + 40 }); } },
  async duck(w) { GAGS.squeak(w); },
};

export const GAGS = {
  async arrive(w, gag) { await ARRIVE[gag]?.(w); },
  async served(w, gag, good) { w.who.idle?.remove(); await SERVED[gag]?.(w, good); },
  /** The little duck on the shelf bounces. */
  squeak(w) {
    const d = w.duck, { y } = w.room.room.duck;
    if (w.room.tweens.isTweening(d)) return;
    d.setDepth(FLOOR_DEPTH + y);
    w.room.tweens.add({ targets: d, y: y - 16, angle: 10, duration: 130, yoyo: true, repeat: 1, ease: 'Quad.easeOut', onComplete: () => d.setAngle(0).setY(y) });
    twinkle(w, d.x, y - 20);
  },
};
