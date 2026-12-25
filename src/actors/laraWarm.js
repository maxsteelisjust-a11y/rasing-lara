// Makes Lara's pictures ready in quiet moments, one after the other: every pose she has not taken yet (laraLook.js), and what lies behind and over a collar while she wears one
// (laraNeck.js). So the game starts sooner, and a new pose or a new collar never costs a dropped frame. busy() = not now (moving house, a minigame).
import { lookWaiting, poseLook } from './laraLook.js';
import { neckWaiting, neckLook } from './laraNeck.js';

const REST = 60, WAIT = 400;   // ms between two pictures, and while something is going on
let textures = null, busy = () => false, going = false;

export function warmUp(scene, isBusy) { textures = scene.textures; busy = isBusy; warmOn(); }

/** Something new to make ready (she put on a collar). */
export function warmOn() {
  if (going || !textures) return;
  going = true;
  const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, REST));
  const next = () => {
    const img = lookWaiting(textures), neck = !img && neckWaiting(textures);
    if (!img && !neck) { going = false; return; }
    if (!busy()) { if (img) poseLook({ textures }, img); else neckLook({ textures }, neck); }
    setTimeout(() => idle(next, { timeout: 500 }), busy() ? WAIT : REST);
  };
  next();
}
