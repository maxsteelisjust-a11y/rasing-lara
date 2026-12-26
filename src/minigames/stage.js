// Minigame stage helpers: small pictures made in code (foam bubble, water drop, mud, crumb, empty bubble, heart, arrows, star, hit and miss marks) and the
// ghost hand on the tip card that shows each mechanic's gesture.

import { LOOK, ring } from './look.js';

/** The points of a star. */
const star = (x, y, R, r, n = 5) => Array.from({ length: n * 2 }, (_, i) => { const a = -Math.PI / 2 + (i * Math.PI) / n, d = i % 2 ? r : R; return { x: x + Math.cos(a) * d, y: y + Math.sin(a) * d }; });

/** Make the little textures once per game. */
export function makeMinigameTextures(scene) {
  if (scene.textures.exists('mg-bubble')) return;
  const g = scene.make.graphics({ add: false });
  g.fillStyle(0xd8c4f0, 0.9).fillCircle(24, 24, 22).fillStyle(0xffffff, 0.97).fillCircle(24, 24, 19)
    .fillStyle(0xf3e9ff, 1).fillCircle(28, 28, 11).fillStyle(0xffffff, 1).fillCircle(17, 16, 5).generateTexture('mg-bubble', 48, 48).clear();
  g.fillStyle(0x9fd4f5, 0.95).fillTriangle(14, 0, 3, 22, 25, 22).fillCircle(14, 25, 11)
    .fillStyle(0xe8f7ff, 1).fillCircle(10, 24, 4).generateTexture('mg-drop', 28, 38).clear();
  for (const [grow, c] of [[2.5, 0x4a2a22], [0, 0x9a6844]]) g.fillStyle(c, 1).fillCircle(21, 22, 13 + grow).fillCircle(32, 17, 8 + grow).fillCircle(13, 13, 6 + grow).fillCircle(30, 29, 7 + grow);
  g.fillStyle(0xc08a5e, 1).fillCircle(18, 17, 5).generateTexture('mg-dirt', 46, 42).clear();
  g.fillStyle(0xe7c08f, 1).fillCircle(8, 8, 6).fillStyle(0xd2a46c, 1).fillCircle(20, 12, 5).fillCircle(11, 19, 4)
    .generateTexture('mg-crumb', 28, 26).clear();
  g.lineStyle(7, LOOK.edge, 0.5).strokeCircle(24, 24, 18).lineStyle(3.5, 0xffffff, 1).strokeCircle(24, 24, 18).generateTexture('mg-empty', 48, 48).clear();
  const heart = (c, k) => g.fillStyle(c, 1).fillCircle(20 - 7 * k, 16, 8 * k).fillCircle(20 + 7 * k, 16, 8 * k).fillTriangle(20 - 14.4 * k, 19, 20 + 14.4 * k, 19, 20, 19 + 17 * k);
  heart(LOOK.edge, 1.2); heart(LOOK.pink, 0.88);
  g.fillStyle(0xffffff, 0.8).fillCircle(13, 13, 2.6).generateTexture('mg-heart', 40, 42).clear();
  // Trace: the start (a round button with an arrow, pointing right), the small arrow that runs along the line, and the star at its end.
  g.fillStyle(LOOK.edge, 1).fillCircle(34, 34, 32).fillStyle(LOOK.pink, 1).fillCircle(34, 34, 27)
    .fillStyle(0xffffff, 1).fillTriangle(27, 18, 27, 50, 51, 34).fillRect(17, 28, 12, 12).generateTexture('mg-start', 68, 68).clear();
  g.fillStyle(LOOK.edge, 1).fillTriangle(2, 2, 2, 46, 40, 24).fillStyle(LOOK.pink, 1).fillTriangle(8, 11, 8, 37, 31, 24).generateTexture('mg-arrow', 42, 48).clear();
  g.fillStyle(LOOK.edge, 1).fillPoints(star(34, 35, 33, 17), true).fillStyle(LOOK.gold, 1).fillPoints(star(34, 35, 24, 12), true).generateTexture('mg-goal', 68, 68).clear();
  // Stir: the marker on the speed guide (points outwards along +x).
  g.fillStyle(LOOK.edge, 1).fillCircle(26, 26, 24).fillStyle(LOOK.white, 1).fillCircle(26, 26, 18).fillStyle(LOOK.edge, 1).fillCircle(26, 26, 7).generateTexture('mg-marker', 52, 52).clear();
  // Every hit: a gold ring with rays; every miss: a blue wobbly puff. The shapes differ, not only the colours.
  for (const [w, c] of [[15, LOOK.edge], [7, LOOK.gold]]) for (let i = 0; i < 8; i++) {
    const a = (i * Math.PI) / 4; g.lineStyle(w, c, 1).lineBetween(100 + Math.cos(a) * 70, 100 + Math.sin(a) * 70, 100 + Math.cos(a) * 90, 100 + Math.sin(a) * 90);
  }
  ring(g, 100, 100, 50, 10, LOOK.gold);
  g.generateTexture('mg-hit', 200, 200).clear();
  for (const [grow, c] of [[5, LOOK.edge], [0, 0xbfe2ff]]) g.fillStyle(c, 1).fillCircle(44, 62, 26 + grow).fillCircle(80, 48, 32 + grow).fillCircle(116, 62, 26 + grow).fillCircle(80, 72, 26 + grow);
  for (const [w, c] of [[13, LOOK.edge], [6, LOOK.blue]]) g.lineStyle(w, c, 1).lineBetween(68, 46, 92, 70).lineBetween(92, 46, 68, 70);
  g.generateTexture('mg-miss', 160, 112);
  g.destroy();
}

/** What the hand taps on in the lessons (their games have the pictures anyway). */
const TAPS = { course: 'furniture/train_hurdle', says: 'lara/paw', search: 'items/soil_mound' };

/** Ghost hand showing the gesture for a mechanic, around point `at`. Returns the objects (caller destroys them). */
export function ghostHand(scene, mechanic, at) {
  const hand = scene.add.image(at.x, at.y, 'ui/hand62').setOrigin(1, 0.35).setAlpha(0.92);
  hand.setScale(150 / hand.width);
  const out = [hand];
  const thing = TAPS[mechanic] && scene.add.image(at.x, at.y - 2, TAPS[mechanic]);
  if (thing) out.unshift(thing.setScale(116 / Math.max(thing.width, thing.height)));
  const loop = (cfg) => scene.tweens.add({ targets: hand, repeat: -1, ...cfg });
  if (mechanic === 'stir') {
    const t = { a: 0 };
    scene.tweens.add({ targets: t, a: Math.PI * 2, duration: 1300, repeat: -1, onUpdate: () => hand.setPosition(at.x + Math.cos(t.a) * 70, at.y + Math.sin(t.a) * 45) });
    out.push(scene.add.ellipse(at.x, at.y, 150, 100).setStrokeStyle(16, LOOK.edge), scene.add.ellipse(at.x, at.y, 150, 100).setStrokeStyle(8, LOOK.pink));
  } else if (mechanic === 'rub' || mechanic === 'dash') {
    hand.x = at.x - 70;
    loop({ x: at.x + 70, y: { from: at.y - 20, to: at.y + 20 }, duration: 380, yoyo: true, ease: 'Sine.easeInOut' });
  } else if (mechanic === 'hold') {
    loop({ y: at.y + 14, scale: hand.scale * 0.92, duration: 260, yoyo: true, hold: 900, repeatDelay: 300, ease: 'Quad.easeOut' });
    out.push(scene.add.rectangle(at.x, at.y + 62, 220, 24, 0x5a2a5c).setStrokeStyle(4, LOOK.edge), scene.add.rectangle(at.x + 50, at.y + 62, 50, 24, LOOK.pink));
  } else if (mechanic === 'trace' || mechanic === 'trail') {
    hand.x = at.x - 110;
    for (let i = 1; i < 6; i++) out.push(scene.add.circle(at.x - 110 + i * 37, at.y, 8, LOOK.white).setStrokeStyle(4, LOOK.edge));
    out.push(scene.add.image(at.x - 110, at.y, 'mg-start').setScale(0.75), scene.add.image(at.x + 110, at.y, 'mg-goal').setScale(0.75));
    loop({ x: at.x + 110, duration: 1100, repeatDelay: 350, ease: 'Sine.easeInOut' });
  } else if (thing) {
    loop({ y: at.y - 4, scale: hand.scale * 0.9, duration: 150, yoyo: true, repeatDelay: 520, ease: 'Quad.easeOut' });
  } else {
    const g = scene.add.graphics(), o = { r: 80 };
    out.push(g);
    scene.tweens.add({ targets: o, r: 34, duration: 900, repeat: -1, repeatDelay: 200, onUpdate: () => {
      const good = o.r < 42; g.clear(); ring(g, at.x, at.y, 34, good ? 11 : 7, good ? LOOK.gold : LOOK.white); ring(g, at.x, at.y, o.r, good ? 11 : 7, good ? LOOK.gold : LOOK.pink);
    } });
    loop({ y: at.y + 12, duration: 150, yoyo: true, delay: 750, repeatDelay: 950 });
  }
  return out;
}

/** The hand in a running care game: it goes along `path` (points on the screen) again and again until the first touch; hold = it presses there, taps = it taps. */
export function guideHand(scene, path) {
  const list = Array.isArray(path) ? path : path.path, hand = scene.add.image(list[0].x, list[0].y, 'ui/hand62').setOrigin(1, 0.35).setDepth(30), s = 150 / hand.width, o = { t: 0 };
  hand.setScale(s);
  if (path.hold || path.taps) scene.tweens.add({ targets: hand, y: list[0].y + 12, scale: s * 0.88, duration: 170, yoyo: true, hold: path.hold ? 900 : 60, repeatDelay: path.hold ? 300 : 260, repeat: -1, ease: 'Quad.easeOut' });
  else scene.tweens.add({ targets: o, t: list.length - 1, duration: 520 * (list.length - 1), yoyo: !!path.back, repeatDelay: 280, repeat: -1, ease: 'Sine.easeInOut', onUpdate: () => {
    const i = Math.min(list.length - 2, Math.floor(o.t)), k = o.t - i;
    if (hand.active) hand.setPosition(list[i].x + (list[i + 1].x - list[i].x) * k, list[i].y + (list[i + 1].y - list[i].y) * k);
  } });
  return { destroy: () => { scene.tweens.killTweensOf([o, hand]); hand.destroy(); } };
}
