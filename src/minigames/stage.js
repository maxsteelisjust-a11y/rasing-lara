// Minigame stage helpers: small pictures made in code (foam bubble, water drop, mud, crumb, trace dot, spoon) and the
// ghost hand on the tip card that shows each mechanic's gesture.

/** Make the little textures once per game. */
export function makeMinigameTextures(scene) {
  if (scene.textures.exists('mg-bubble')) return;
  const g = scene.make.graphics({ add: false });
  g.fillStyle(0xd8c4f0, 0.9).fillCircle(24, 24, 22).fillStyle(0xffffff, 0.97).fillCircle(24, 24, 19)
    .fillStyle(0xf3e9ff, 1).fillCircle(28, 28, 11).fillStyle(0xffffff, 1).fillCircle(17, 16, 5).generateTexture('mg-bubble', 48, 48).clear();
  g.fillStyle(0x9fd4f5, 0.95).fillTriangle(14, 0, 3, 22, 25, 22).fillCircle(14, 25, 11)
    .fillStyle(0xe8f7ff, 1).fillCircle(10, 24, 4).generateTexture('mg-drop', 28, 38).clear();
  g.fillStyle(0xa98163, 0.75).fillCircle(20, 22, 14).fillCircle(32, 16, 9).fillCircle(12, 12, 7).fillCircle(30, 30, 7)
    .generateTexture('mg-dirt', 46, 42).clear();
  g.fillStyle(0xe7c08f, 1).fillCircle(8, 8, 6).fillStyle(0xd2a46c, 1).fillCircle(20, 12, 5).fillCircle(11, 19, 4)
    .generateTexture('mg-crumb', 28, 26).clear();
  g.fillStyle(0x9a5c8c, 1).fillCircle(11, 11, 11).fillStyle(0xffffff, 1).fillCircle(11, 11, 7).generateTexture('mg-dot', 22, 22).clear();
  g.fillStyle(0xf3d6a4, 1).fillRoundedRect(17, 34, 10, 86, 5).fillStyle(0xf8e3bd, 1).fillEllipse(22, 22, 34, 44)
    .lineStyle(3, 0xc99a5e, 1).strokeEllipse(22, 22, 34, 44).generateTexture('mg-spoon', 44, 122);
  g.destroy();
}

/** Ghost hand showing the gesture for a mechanic, around point `at`. Returns the objects (caller destroys them). */
export function ghostHand(scene, mechanic, at) {
  const hand = scene.add.image(at.x, at.y, 'ui/hand62').setOrigin(1, 0.35).setAlpha(0.92);
  hand.setScale(150 / hand.width);
  const out = [hand];
  const loop = (cfg) => scene.tweens.add({ targets: hand, repeat: -1, ...cfg });
  if (mechanic === 'stir') {
    const t = { a: 0 };
    scene.tweens.add({ targets: t, a: Math.PI * 2, duration: 1300, repeat: -1, onUpdate: () => hand.setPosition(at.x + Math.cos(t.a) * 70, at.y + Math.sin(t.a) * 45) });
    out.push(scene.add.ellipse(at.x, at.y, 150, 100).setStrokeStyle(4, 0xd9b8e8, 0.9));
  } else if (mechanic === 'rub') {
    hand.x = at.x - 70;
    loop({ x: at.x + 70, y: { from: at.y - 20, to: at.y + 20 }, duration: 380, yoyo: true, ease: 'Sine.easeInOut' });
  } else if (mechanic === 'hold') {
    loop({ y: at.y + 14, scale: hand.scale * 0.92, duration: 260, yoyo: true, hold: 900, repeatDelay: 300, ease: 'Quad.easeOut' });
    out.push(scene.add.rectangle(at.x, at.y + 60, 220, 18, 0xeadcf2).setStrokeStyle(3, 0xd9b8e8));
  } else if (mechanic === 'trace') {
    hand.x = at.x - 110;
    for (let i = 0; i < 8; i++) out.push(scene.add.image(at.x - 110 + i * 31, at.y, 'mg-dot').setScale(0.6));
    loop({ x: at.x + 110, duration: 1100, repeatDelay: 350, ease: 'Sine.easeInOut' });
  } else {
    const ring = scene.add.circle(at.x, at.y, 30).setStrokeStyle(5, 0xd9789f, 0.9);
    out.push(ring);
    scene.tweens.add({ targets: ring, scale: { from: 2.2, to: 1 }, duration: 900, repeat: -1, repeatDelay: 200 });
    loop({ y: at.y + 12, duration: 150, yoyo: true, delay: 750, repeatDelay: 950 });
  }
  return out;
}
