// A friend's speech bubble in a room (house visits: scenes/roomVisit.js, walks: scenes/strolls.js, the circus: scenes/residents.js): over their head, kept on the screen and below the top bar, and it walks along with them. One at a time.
import { drawBubble, BUBBLE } from '../actors/speechBubble.js';
import { splitMood } from '../ui/dialogue.js';

const TOP_PX = 74;                    // CSS px at the top a bubble stays below (the bar)
const LINE_MS = [1500, 52];           // it stays this long, plus this per letter
export const lineMs = (text) => LINE_MS[0] + text.length * LINE_MS[1];
/** Where the head of a standing picture is. */
export const headOf = (img) => { const a = (img.angle * Math.PI) / 180; return { x: img.x + Math.sin(a) * img.displayHeight, y: img.y - Math.cos(a) * img.displayHeight }; };

export class FriendBubble {
  constructor(room) { this.room = room; }

  /** head() = where it points now, or null once they are gone (then it stays put). look = its colours. '[staff] …' = the Jester's puppet staff says it. */
  say(head, text, ms = lineMs(text), look = BUBBLE.friend) {
    const { room } = this, cam = room.cameras.main, view = cam.worldView, h0 = head(), [mood, line] = splitMood(text), words = mood === 'staff' ? `🃏 ${line}` : line;
    this.drop();
    if (!h0) return;
    const probe = drawBubble(room, words, look, 280), { w, h } = probe;
    probe.parts.forEach((o) => o.destroy());
    const inView = (x, v) => Phaser.Math.Clamp(x, v.left + w / 2 + 10, v.right - w / 2 - 10);
    const x = inView(h0.x, view), top = view.top + (TOP_PX * room.cam.k()) / cam.zoom, y = Math.max(h0.y - h / 2 - 20, top + h / 2);
    const { parts } = drawBubble(room, words, look, 280, Phaser.Math.Clamp(h0.x - x, -w / 2 + 30, w / 2 - 30));
    const b = this.on = room.add.container(x, y, parts).setDepth(20001).setScale(0.5), off = [x - h0.x, y - h0.y];
    const follow = () => { const p = head(); if (p) b.setPosition(inView(p.x + off[0], cam.worldView), p.y + off[1]); };
    room.events.on('update', follow);
    b.once('destroy', () => room.events.off('update', follow));
    room.tweens.add({ targets: b, scale: 1, duration: 240, ease: 'Back.easeOut' });
    room.time.delayedCall(ms - 150, () => { if (this.on !== b) return; this.on = null; room.tweens.add({ targets: b, alpha: 0, duration: 250, onComplete: () => b.destroy() }); });
  }

  drop() { this.on?.destroy(); this.on = null; }
}
