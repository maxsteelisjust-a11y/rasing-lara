// The rounded speech bubble with its little tail: Lara's own (actors/Lara.js) and the ones over a friend who visits the house (scenes/roomVisit.js). The look only: the owner places and moves it.
import { state } from '../core/state.js';

const BIG = 28;   // letters with "Bigger text" on
const FONT = { fontFamily: '"Trebuchet MS", system-ui, sans-serif', fontSize: '24px', fontStyle: 'bold', align: 'center' };
export const BUBBLE = {
  lara:   { fill: 0xfff7fb, line: 0xf2a9c8, text: '#7a3b66' },
  daddy:  { fill: 0xf3efff, line: 0xb8a6ec, text: '#4f4380' },
  friend: { fill: 0xfffdf6, line: 0xc79ad6, text: '#5b3050' },
};

/** Draw one around (0, 0): { parts: [graphics, text], w, h }; its tail points down, `tail` to the side of the middle. */
export function drawBubble(scene, text, look = BUBBLE.lara, wrap = 260, tail = 0) {
  const t = scene.add.text(0, 0, text, { ...FONT, ...(state.settings.bigText ? { fontSize: `${BIG}px` } : {}), color: look.text, wordWrap: { width: wrap }, padding: { y: 3 } }).setOrigin(0.5);
  const w = t.width + 30, h = t.height + 14, g = scene.add.graphics();
  g.fillStyle(look.fill, 0.97).lineStyle(3, look.line, 1);
  g.fillRoundedRect(-w / 2, -h / 2, w, h, 18).strokeRoundedRect(-w / 2, -h / 2, w, h, 18);
  g.fillTriangle(tail - 11, h / 2 - 2, tail + 11, h / 2 - 2, tail, h / 2 + 15);
  g.lineBetween(tail - 11, h / 2, tail, h / 2 + 15).lineBetween(tail + 11, h / 2, tail, h / 2 + 15);
  return { parts: [g, t], w, h };
}
