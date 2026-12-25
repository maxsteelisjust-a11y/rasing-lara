// A "Help wanted" paper hanging in the town street, swinging in a soft glow until Lara takes the job (the bakery's: townSigns.js, the Noodle Bar's:
// noodleLantern.js). at = { x, y (middle), w, sniff: [x, y] } in data/zones.js. Tap it: she trots over and Daddy reads it out (open).
export const PAPER = 'items/help_wanted';

/** Hang one up. Returns its objects, so whoever hung it can take it down. */
export function hangPaper(room, at, depth, open) {
  const img = room.add.image(at.x, at.y, PAPER).setDepth(depth);
  img.setScale(at.w / img.width).setOrigin(0.5, 0.04).setY(at.y - img.displayHeight / 2).setInteractive().setData('tap', () => read(room, at, open));
  room.tweens.add({ targets: img, angle: { from: -4, to: 4 }, duration: 1500, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  const glow = room.add.image(at.x, at.y, 'glow-big').setTint(0xfff0b8).setBlendMode(Phaser.BlendModes.ADD).setDepth(depth - 1).setScale(at.w / 60).setAlpha(0.35);
  room.tweens.add({ targets: glow, alpha: 0.75, duration: 1100, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
  return [img, glow];
}

function read(room, { sniff: [x, y] }, open) {
  const b = room.brain;
  if (b.sleeping) { open(); return; }
  b.goDo('paper', [{ walk: { x, y } }, { pose: 'sniff', ms: 500, call: open }, { pose: 'look', ms: 2500 }]);
}
