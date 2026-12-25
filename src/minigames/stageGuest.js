// A friend on the minigame stage (the circus acts, data/acts.js): stands in the play area, changes pose and says things in a speech bubble. Also the room
// picture behind such a stage. spec = the game's stage.guest: { at: [x, y] of the feet, h (share of the area, standing), rest: usual pose, bubble: [x, y],
// hit / miss: the picture they answer a hit or a miss with (optional: the circus acts' own mechanics do that themselves) }.
import { VISITORS } from '../data/visitors.js';
import { readMs } from '../systems/talks.js';
import { text } from './feedback.js';

const BUBBLE_W = 0.46;      // speech bubble width, share of the area
const TALK_MS = 2300;       // how long a line stays at least
const POSE_MS = 1300;

/** The square cut out of a room picture that fills the play area; crop = its top edge as a share of the picture's height. */
export function stagePicture(scene, a, { picture, crop = 0 }) {
  const img = scene.add.image(0, 0, picture).setOrigin(0).setDepth(0), k = a.s / img.width, top = crop * img.height;
  img.setScale(k).setCrop(0, top, img.width, img.width).setPosition(a.x - a.s / 2, a.y - a.s / 2 - top * k);
}

export class StageGuest {
  static images(who) { return who ? Object.values(VISITORS[who].sprites) : []; }

  constructor(scene, who, spec, lines = {}) {
    Object.assign(this, { scene, spec, lines, sprites: VISITORS[who].sprites, tint: Phaser.Display.Color.HexStringToColor(VISITORS[who].bubble).color, last: {} });
    const a = scene.area;
    this.at = { x: a.x + (spec.at[0] - 0.5) * a.s, y: a.y + (spec.at[1] - 0.5) * a.s };
    this.img = scene.add.image(this.at.x, this.at.y, this.sprites.idle).setOrigin(0.5, 1).setDepth(1);
    this.img.setScale((spec.h * a.s) / this.img.height);   // every pose keeps this scale
    this.pose(spec.rest, 0);
  }

  /** Show a pose for a moment (ms 0 = until the next one), with a little hop. */
  pose(name, ms = POSE_MS) {
    const sc = this.scene;
    this.img.setTexture(this.sprites[name] || this.sprites.idle);
    sc.tweens.killTweensOf(this.img);
    this.img.y = this.at.y;
    this.back?.remove();
    if (!ms) return;
    sc.tweens.add({ targets: this.img, y: this.at.y - 14, duration: 110, yoyo: true, ease: 'Quad.easeOut' });
    this.back = sc.time.delayedCall(ms, () => this.pose(this.spec.rest, 0));
  }

  /** Their answer to a hit, if the stage gives them one (`hit` / `miss` in the spec): a picture and, now and then, a line. */
  answer(tier) {
    const good = tier !== 'almost';
    if (!this.spec.hit) return;
    this.pose(good ? this.spec.hit : this.spec.miss, 900);
    this.say(good ? 'good' : 'miss', { calm: good });
  }

  /** Say a line from a pool, never the same one twice running. calm = skip it while an earlier line is still up. */
  say(pool, { calm = false } = {}) {
    const list = this.lines[pool] || [], sc = this.scene, a = sc.area;
    if (!list.length || (calm && this.bubble)) return;
    const options = list.length > 1 ? list.filter((l) => l !== this.last[pool]) : list;
    const line = this.last[pool] = options[Math.floor(Math.random() * options.length)];
    this.hush();
    const w = a.s * BUBBLE_W, t = text(sc, 0, 0, line, 25, { fontFamily: '"Trebuchet MS", sans-serif', strokeThickness: 0, wordWrap: { width: w - 30 } }), h = t.height + 26;
    const x = a.x + (this.spec.bubble[0] - 0.5) * a.s, y = a.y - a.s / 2 + 14 + h / 2;
    const tail = Phaser.Math.Clamp(this.img.x - x, -w / 2 + 34, w / 2 - 34);
    const bg = sc.add.graphics().fillStyle(this.tint, 0.97).lineStyle(4, 0xe8b8d2, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 24).strokeRoundedRect(-w / 2, -h / 2, w, h, 24)
      .fillTriangle(tail - 11, h / 2 - 3, tail + 11, h / 2 - 3, tail + Math.sign(this.img.x - x) * 8, h / 2 + 16);
    this.bubble = sc.add.container(x, y, [bg, t]).setDepth(3).setScale(0.5);
    sc.tweens.add({ targets: this.bubble, scale: 1, duration: 180, ease: 'Back.easeOut' });
    this.quiet = sc.time.delayedCall(readMs(line, TALK_MS), () => this.hush());
  }

  hush() { this.quiet?.remove(); if (this.bubble) this.scene.tweens.killTweensOf(this.bubble); this.bubble?.destroy(); this.bubble = null; }
}
