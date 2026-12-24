// The little scenes at the things in Mahito's burrow (data/homeSpots.js `burrow_…`, part of spotActs.js) and in the park's training tunnel. Each gets the room and the painted piece (data/zonesFriends.js, data/zones.js).
import { FLOOR_DEPTH } from './roomProps.js';
import { FONT } from '../minigames/feedback.js';

const SINK = 0.44, PEEK = 0.3;   // how deep the armchair swallows her (share of her height): only the ears are left; two eyes over the edge
const TEA = 0xb06a3a, POUR_MS = 1500;
const THROUGH_MS = 1100;         // how long she is in the tunnel

/** A word that pops up and floats away. */
function word(room, text, { x, y }) {
  const t = room.add.text(x, y, text, { fontFamily: FONT, fontSize: '30px', fontStyle: 'bold', color: '#ffffff', stroke: '#7a3b66', strokeThickness: 8 }).setOrigin(0.5).setDepth(20000).setScale(0.4);
  room.tweens.chain({ targets: t, tweens: [{ scale: 1, duration: 200, ease: 'Back.easeOut' }, { y: y - 36, alpha: 0, delay: 700, duration: 500 }], onComplete: () => t.destroy() });
}

export const BURROW_ACTS = {
  /** Down into the cushions; the next step she takes brings her up again (Lara.trot, Lara.hop). */
  sink(room) { const L = room.lara; room.tweens.add({ targets: L.hopper, y: L.dh * SINK, duration: 900, ease: 'Sine.easeInOut' }); },
  peek(room) { const L = room.lara; room.tweens.add({ targets: L.hopper, y: L.dh * PEEK, duration: 500, ease: 'Back.easeOut' }); },
  rise(room) { room.tweens.add({ targets: room.lara.hopper, y: 0, duration: 320, ease: 'Back.easeOut' }); },

  quack(room, { at: [x, y] }) { word(room, 'Quack!', { x, y: y - 34 }); navigator.vibrate?.(15); },
  /** Tea, out of the end where the handle is. */
  pour(room, { tail: [x, y], drip }) {
    const g = room.add.graphics().setDepth(FLOOR_DEPTH), t = { k: 0 };
    room.tweens.add({ targets: t, k: 1, duration: POUR_MS, onUpdate: () => {
      const a = Math.max(0, t.k * 1.6 - 0.6), b = Math.min(1, t.k * 2.4), at = (q) => [x + 34 * q, y - 16 * Math.sin(q * Math.PI) + (drip - y) * q * q];
      g.clear().lineStyle(7, TEA, 0.95).beginPath().moveTo(...at(a));
      for (let q = a; q < b; q += 0.05) g.lineTo(...at(q));
      g.lineTo(...at(b)).strokePath();
    }, onComplete: () => g.destroy() });
    room.time.delayedCall(POUR_MS * 0.45, () => room.fx('water_splash', { x: x + 34, y: drip }, 0.8));
  },

  /** She looks away for a moment, and the sock bunny is on another shelf. */
  away(room) { room.lara.face(-1); },
  bunny(room, piece) { room.painted.setState('burrow_bunny', room.painted.shown('burrow_bunny') ? null : 'up'); room.time.delayedCall(250, () => room.lara.face(piece.face)); },

  chime(room, { at: [x, y] }) { word(room, 'Cuddle o’clock!', { x: x - 20, y: y - 160 }); room.fx('magic_twinkle', { x, y }, 0.8); },

  /** The flower lamp turns its head to her for a while. */
  bend(room) {
    room.painted.setState('burrow_lamp', 'bent');
    room.time.delayedCall(9000, () => room.sys.isActive() && room.painted.setState('burrow_lamp', null));
  },

  /** A string is pulled, and somewhere a paw goes up. The wrong one. */
  pluck(room, { spots }) { const [x, y] = spots[Math.floor(Math.random() * spots.length)]; room.fx('magic_twinkle', { x, y }, 0.7); word(room, '♪', { x: x + 26, y: y - 20 }); },
  wrong_paw(room) { room.lara.face(-room.lara.facing); room.lara.hop(12); },

  /** In at the front of the tunnel, a rumble, and out at the far end. */
  tunnel(room, { tunnel: { mouth, far } }) {
    const L = room.lara, { brain } = room;
    room.tweens.add({ targets: L, alpha: 0, delay: 260, duration: 200 });
    brain.hopAcross([{ x: mouth[0], y: mouth[1] }], 460, () => {
brain.hopAcross([{ x: far[0], y: far[1] }], THROUGH_MS, () => { room.tweens.add({ targets: L, alpha: 1, duration: 160 }); L.face(1); L.hop(30); room.fx('landing_poof', { x: L.x, y: L.y }, 0.8); });
      for (let i = 0; i < 3; i++) room.time.delayedCall(i * (THROUGH_MS / 3.4), () => room.fx('sniff_puff', { x: mouth[0] + (i + 0.6) * 34, y: mouth[1] - 52 - i * 9 }, 0.8));
    });
  },
};
