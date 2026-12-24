// The little scenes at Lara's spots (data/homeSpots.js `act`): birds past the window, twinkling stars, a splash from the tap, a bubble from the tub, a warm towel, a roll on the rug, and what Daddy hands her
// when she asks (a cookie from the jar, the yarn ball from the shelf). Each gets the room and the painted piece (data/rooms.js `painted`). Drawn by code or with pictures the game already has.
import { FLOOR_DEPTH } from './roomProps.js';
import { BURROW_ACTS } from './burrowActs.js';

const WALL = 2.95;          // on the wall, behind everything that stands
const BIRDS = 2, BIRD_MS = 4200;
const BACK = 70;            // how far she jumps back from the splash
const TOWEL = 0.52, YARN = 0.27, COOKIE = 0.26;   // height next to Lara

const tall = (room, y, share) => share * room.props.laraHeightAt(y);
/** A small picture lying or flying in the room, sized next to Lara. */
function thing(room, key, x, y, share, depth) {
  const o = room.add.image(x, y, key).setDepth(depth).setTint(room.props.tintColor);
  return o.setScale(tall(room, room.lara.y, share) / o.height);
}

export const ACTS = {
  ...BURROW_ACTS,

  /** Two tiny birds flap across the window panes. */
  birds(room, { glass: [x0, y0, x1, y1] }) {
    for (let i = 0; i < BIRDS; i++) {
      const g = room.add.graphics({ x: x0, y: y0 + (y1 - y0) * (0.35 + i * 0.22) }).setDepth(WALL).setAlpha(0).setScale(1.3), t = { k: 0 };
      room.tweens.add({ targets: t, k: 1, duration: BIRD_MS, delay: i * 500, onUpdate: () => {
        const wing = Math.sin(t.k * 60 + i * 2) * 5;
        g.clear().lineStyle(3, 0x6a4a78, 1).beginPath().moveTo(-9, -wing).lineTo(-3, 1).lineTo(0, 3).lineTo(3, 1).lineTo(9, -wing).strokePath();
        g.setPosition(x0 + 10 + (x1 - x0 - 20) * t.k, y0 + (y1 - y0) * (0.42 + i * 0.2 - t.k * 0.22) + Math.sin(t.k * 9) * 4).setAlpha(Math.min(1, t.k * 8, (1 - t.k) * 8));
      }, onComplete: () => g.destroy() });
    }
  },

  /** The hanging stars light up one after the other. */
  twinkle(room, { spots }) { spots.forEach(([x, y], i) => room.time.delayedCall(i * 260, () => room.fx('magic_twinkle', { x, y }, 0.55))); },

  /** Water jumps out of the sink. */
  splash(room, { at: [x, y] }) {
    [[0, -10, 2.2], [-34, 0, 1.4], [32, 2, 1.4]].forEach(([dx, dy, s], i) => room.time.delayedCall(i * 90, () => room.fx('water_splash', { x: x + dx, y: y + dy }, s)));
    navigator.vibrate?.(20);
  },
  back(room) { const L = room.lara, f = room.room.floor; room.brain.hopAcross([{ x: L.x, y: Math.min(f.bottom, L.y + BACK) }], 380); },

  /** A soap bubble floats up out of the tub and down to her nose; `pop` ends it. */
  bubble(room, { at: [x, y] }) {
    ACTS.pop(room, null, true);
    const g = room.add.graphics({ x, y: y + 20 }).setDepth(FLOOR_DEPTH + room.lara.y + 2).setScale(0.3);
    g.fillStyle(0xdff2ff, 0.45).fillCircle(0, 0, 17).lineStyle(3, 0xffffff, 0.95).strokeCircle(0, 0, 17).fillStyle(0xffffff, 0.95).fillCircle(-6, -7, 4);
    room.spotBubble = g;
    const head = room.lara.headPoint();
    room.tweens.chain({ targets: g, tweens: [{ y: y - 46, scale: 1, duration: 900, ease: 'Sine.easeOut' }, { x: head.x + 46, y: head.y + 40, duration: 1300, ease: 'Sine.easeInOut' }] });
    room.time.delayedCall(6000, () => { if (room.spotBubble === g) ACTS.pop(room, null, true); });
  },
  pop(room, _piece, quiet = false) {
    const g = room.spotBubble;
    room.spotBubble = null;
    if (!g?.scene) return;
    if (!quiet) room.fx('magic_twinkle', { x: g.x, y: g.y }, 0.7);
    room.tweens.killTweensOf(g);
    g.destroy();
  },

  /** A warm towel from the pile, right under her nose; it goes back when she is done. */
  towel(room) {
    const L = room.lara, s = room.scaleAt(L.y), o = thing(room, 'items/towel_lilac', L.x + L.facing * 92 * s, L.y + 10, TOWEL, FLOOR_DEPTH + L.y + 2).setOrigin(0.5, 1).setAlpha(0);
    room.tweens.add({ targets: o, alpha: 1, duration: 250 });
    const off = () => { room.tweens.add({ targets: o, alpha: 0, duration: 350, onComplete: () => o.destroy() }); };
    const watch = room.time.addEvent({ delay: 200, loop: true, callback: () => { if (L.pose === 'sniff') return; watch.remove(); off(); } });
  },

  /** A wiggle on her back. */
  roll(room) {
    const h = room.lara.hopper;
    room.tweens.add({ targets: h, angle: { from: -9, to: 9 }, duration: 260, yoyo: true, repeat: 1, ease: 'Sine.easeInOut', onComplete: () => h.setAngle(0), onStop: () => h.setAngle(0) });
  },

  /** The cookie jumps out of the jar and into her mouth. */
  cookie(room, { at: [x, y] }) {
    const L = room.lara, head = L.headPoint(), o = thing(room, 'items/biscuit', x, y, COOKIE, 3001);
    const size = o.scale;
    room.tweens.chain({ targets: o, tweens: [
      { y: y - 60, scale: { from: size * 0.4, to: size }, duration: 300, ease: 'Back.easeOut' },
      { x: head.x, y: head.y + 50, scale: size * 0.5, duration: 420, ease: 'Quad.easeIn' },
    ], onComplete: () => { o.destroy(); room.fx('food_crumbs', { x: head.x, y: head.y + 70 }, 0.8); } });
  },

  /** The yarn ball drops from the shelf, rolls past her, and goes home again. */
  yarn(room, { at: [x, y] }) {
    const L = room.lara, floor = L.y + 24, o = thing(room, 'items/yarn_ball', x, y, YARN, FLOOR_DEPTH + floor + 2), r = o.displayHeight / 2;
    room.tweens.chain({ targets: o, tweens: [
      { x: L.x + 70, y: floor - r, angle: 200, duration: 620, ease: 'Bounce.easeOut' },
      { x: L.x + 150, angle: 560, duration: 900, delay: 500, ease: 'Quad.easeOut' },
      { alpha: 0, duration: 350, delay: 1200 },
    ], onComplete: () => o.destroy() });
  },
};
