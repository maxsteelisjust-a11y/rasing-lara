// Minigame feedback kit: Daddy's praise as quick pop-up WORDS (no bubble border, random line from data/praise.js,
// tier colours) placed just above the finger or Lara's head and clear of the targets still to come, combo number,
// the slim "Ready? Go!" line, tap ripple, sparkle trail behind the finger, star burst, little notes ("Too fast!")
// and the results banner with stars, ribbon and rewards.
import { bus } from '../core/bus.js';
import { PRAISE, RESULT_WORDS } from '../data/praise.js';
import { RATING } from '../data/minigames.js';

const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const FONT = 'Georgia, "Times New Roman", serif';
// Call-outs use a chunky rounded sans so they pop; each rating tier has its own colour.
const POP_FONT = '"Arial Rounded MT Bold", "Trebuchet MS", "Segoe UI", system-ui, sans-serif';
const TIER_COLOUR = { perfect: '#ffd45e', great: '#ff8fbd', good: '#c4a6ff', almost: '#8fcfff' };
export const PLUM = '#7a3b66';

export const FEEDBACK_IMAGES = [
  'ui/fb_star_burst', 'ui/fb_tap_ripple',
  'ui/award_stars_1', 'ui/award_stars_2', 'ui/award_stars_3', 'ui/award_ribbon_recipe', 'ui/award_ribbon_blank',
  'ui/mg_btn_skip', 'ui/mg_btn_retry', 'ui/hand62', 'fx/confetti',
];

export function text(scene, x, y, str, size = 30, extra = {}) {
  return scene.add.text(x, y, str, {
    fontFamily: FONT, fontSize: `${size}px`, fontStyle: 'bold', color: PLUM, align: 'center',
    stroke: '#fff7fb', strokeThickness: Math.round(size / 6), ...extra,
  }).setOrigin(0.5);
}

/** Big call-out word: chunky rounded font, colour fill, thick plum edge, soft drop shadow. */
export function popText(scene, x, y, str, size, colour) {
  return scene.add.text(x, y, str, {
    fontFamily: POP_FONT, fontSize: `${size}px`, fontStyle: 'bold', color: colour, align: 'center',
    stroke: PLUM, strokeThickness: Math.round(size / 4.5),
  }).setOrigin(0.5).setShadow(0, Math.round(size / 11), '#7a3b6688', Math.round(size / 9), true, true);
}

export class Feedback {
  constructor(scene, depth = 1000) {
    this.scene = scene;
    this.depth = depth;
    this.trailAt = 0;
    this.sparks = scene.add.particles(0, 0, 'glow', {
      lifespan: 550, speed: { min: 10, max: 45 }, scale: { start: 0.9, end: 0 }, alpha: { start: 1, end: 0 },
      tint: [0xffe9a8, 0xe6c8ff, 0xffc4e1], blendMode: 'ADD', emitting: false,
    }).setDepth(depth + 2);
  }

  /** Where a w×h popup goes: centred just above `at`, kept on screen, and moved above (or, with no room
   *  there, below) any `avoid` box ({ x, y, w, h }: targets still to come) it would cover. */
  spot(at, w, h, avoid = []) {
    const W = this.scene.scale.width, minY = 40 + h / 2, pad = 10;
    const x = Phaser.Math.Clamp(at.x, w / 2 + 12, W - w / 2 - 12);
    let y = Math.max(minY, at.y - h / 2);
    for (let pass = 0; pass < 2; pass++) {
      for (const r of avoid) {
        const hitX = Math.abs(x - (r.x + r.w / 2)) < (w + r.w) / 2 + pad;
        const hitY = Math.abs(y - (r.y + r.h / 2)) < (h + r.h) / 2 + pad;
        if (!hitX || !hitY) continue;
        const up = r.y - h / 2 - pad;
        y = up >= minY ? up : r.y + r.h + h / 2 + pad;
      }
    }
    return { x, y };
  }

  /** Praise for a hit: a random line from data/praise.js pops just above `at` (the finger, or Lara's head when the
   *  step is done on her), clear of the `avoid` boxes, and is gone again in about 0.8 s. Returns where it popped. */
  praise(tier, at, avoid = [], line = null) {
    const sc = this.scene;
    this.last?.active && sc.tweens.add({ targets: this.last, alpha: 0, duration: 100, onComplete: (_, [o]) => o.destroy() });
    const t = popText(sc, 0, 0, line || pick(PRAISE[tier]), tier === 'perfect' ? 46 : 40, TIER_COLOUR[tier]);
    const s = Math.min(1, 270 / t.width);
    const p = this.spot(at, t.width * s, t.height * s, avoid);
    t.setPosition(p.x, p.y).setDepth(this.depth + 5).setScale(s * 0.4).setAngle(Phaser.Math.Between(-5, 5));
    this.last = t;
    sc.tweens.add({ targets: t, scale: s, duration: 180, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: t, y: p.y - 34, alpha: 0, delay: 480, duration: 300, ease: 'Sine.easeIn', onComplete: () => t.destroy() });
    return p;
  }

  /** Combo number (x2, x3 …) pinned at `at` (the stage frame's top corner, outside the play field); grows a little
   *  with the combo. */
  combo(n, at) {
    const sc = this.scene;
    if (n < RATING.comboFrom) { this.badge?.setVisible(false); return; }
    if (!this.badge) this.badge = popText(sc, at.x, at.y, '', 36, TIER_COLOUR.perfect).setDepth(this.depth + 4);
    this.badge.setText(`x${n}`);
    const s = Math.min(1.3, 0.9 + n * 0.05);
    this.badge.setVisible(true).setScale(s * 1.3);
    sc.tweens.add({ targets: this.badge, scale: s, duration: 200, ease: 'Back.easeOut' });
  }

  ripple(at) {
    const r = this.scene.add.image(at.x, at.y, 'ui/fb_tap_ripple').setDepth(this.depth + 1).setScale(0.12);
    this.scene.tweens.add({ targets: r, scale: 0.42, alpha: 0, duration: 380, ease: 'Quad.easeOut', onComplete: () => r.destroy() });
  }

  trail(at) {
    const now = this.scene.time.now;
    if (now - this.trailAt < 30) return;
    this.trailAt = now;
    this.sparks.emitParticleAt(at.x, at.y, 2);
  }

  burst(at) {
    const b = this.scene.add.image(at.x, at.y, 'ui/fb_star_burst').setDepth(this.depth + 3).setScale(0.2);
    this.scene.tweens.add({ targets: b, scale: 0.55, alpha: 0, angle: 25, duration: 520, ease: 'Quad.easeOut', onComplete: () => b.destroy() });
  }

  /** What every judged action leaves where it happened: a hit opens a gold ring with rays (bigger for better), a miss is a blue puff with a cross that
   *  wobbles and sinks. */
  mark(tier, at) {
    const sc = this.scene, hit = tier !== 'almost', m = sc.add.image(at.x, at.y, hit ? 'mg-hit' : 'mg-miss').setDepth(this.depth + 1);
    const big = { perfect: 1.7, great: 1.4, good: 1.15 }[tier];
    if (hit) sc.tweens.add({ targets: m.setScale(0.5), scale: big, angle: 24, alpha: { from: 1, to: 0, ease: 'Quad.easeIn' }, duration: 460, ease: 'Quad.easeOut', onComplete: () => m.destroy() });
    else {
      sc.tweens.add({ targets: m, x: { from: at.x - 12, to: at.x + 12 }, duration: 75, yoyo: true, repeat: 2 });
      sc.tweens.add({ targets: m, y: at.y + 44, alpha: { from: 1, to: 0, ease: 'Quad.easeIn' }, duration: 700, onComplete: () => m.destroy() });
    }
  }

  /** A small floating word, e.g. "Too fast!". */
  note(str, at) {
    const now = this.scene.time.now;
    if (now - (this.noteAt || 0) < 700) return;
    this.noteAt = now;
    const t = text(this.scene, at.x, at.y, str, 30).setDepth(this.depth + 4);
    this.scene.tweens.add({ targets: t, y: at.y - 50, alpha: 0, duration: 900, ease: 'Sine.easeOut', onComplete: () => t.destroy() });
  }

  /** "Ready? Go!" as one slim line on a soft strip at height y (the title row, upper third): "Ready?" shows, "Go!"
   *  pops in beside it 0.36 s later and onGo() runs right then; the line is gone after about 0.8 s, then done(). */
  readyGo(y, onGo, done) {
    const sc = this.scene;
    const ready = popText(sc, 0, 0, 'Ready?', 38, TIER_COLOUR.good);
    const go = popText(sc, 0, 0, 'Go!', 44, TIER_COLOUR.perfect).setAlpha(0);
    const gap = 26, w = ready.width + gap + go.width, h = 66;
    ready.setX(-w / 2 + ready.width / 2);
    go.setX(w / 2 - go.width / 2);
    const line = this.strip(y, w, h, [ready, go]);
    // One timeline (tweens only), so "Go!", the start of play and the fade can never drift apart.
    sc.tweens.add({ targets: go, alpha: 1, scale: { from: 1.7, to: 1 }, delay: 360, duration: 170, ease: 'Back.easeOut', onStart: () => onGo?.() });
    sc.tweens.add({ targets: ready, alpha: 0.6, delay: 360, duration: 170 });
    sc.tweens.add({ targets: line, alpha: 0, y: y - 16, delay: 720, duration: 150, onComplete: () => { line.destroy(); done?.(); } });
  }

  /** A step's name for a moment, in the same place. onGo runs almost at once (now: at once): the play does not wait for it. */
  stepName(y, name, onGo, done, now = false) {
    const sc = this.scene, t = popText(sc, 0, 0, name, 36, TIER_COLOUR.good), line = this.strip(y, t.width, 66, [t]);
    sc.tweens.add({ targets: t, scale: { from: 0.8, to: 1 }, delay: now ? 0 : 140, duration: 140, ease: 'Back.easeOut', onComplete: () => { if (!now) onGo?.(); } });
    if (now) onGo?.();
    sc.tweens.add({ targets: line, alpha: 0, y: y - 16, delay: 1000, duration: 180, onComplete: () => { line.destroy(); done?.(); } });
  }

  /** A light rounded strip with words on it, popping up at height y. */
  strip(y, w, h, words) {
    const sc = this.scene, back = sc.add.graphics().fillStyle(0xfff7fb, 0.94).fillRoundedRect(-w / 2 - 34, -h / 2, w + 68, h, h / 2)
      .lineStyle(4, 0xe6c8ff, 1).strokeRoundedRect(-w / 2 - 34, -h / 2, w + 68, h, h / 2);
    const line = sc.add.container(sc.scale.width / 2, y, [back, ...words]).setDepth(this.depth + 6).setAlpha(0).setScale(0.9, 0.5);
    sc.tweens.add({ targets: line, alpha: 1, scaleX: 1, scaleY: 1, duration: 150, ease: 'Back.easeOut' });
    return line;
  }

  /** Results banner: ribbon, 1–3 stars, a result word, reward lines and a Done button. face = Lara's picture that looks over the card (what she thinks of a dish), dish = the picture of it where it stands: it moves under the card, still to be seen. */
  results({ stars, tier, title, ribbon = 'blank', lines = [], face = null, dish = null, onDone }) {
    const sc = this.scene, W = sc.scale.width, H = sc.scale.height, d = this.depth + 20;
    const cy = H * 0.46, by = cy + Math.max(228, 134 + lines.length * 40), h = by - cy + 312;   // the button stands under the last line
    const veil = sc.add.rectangle(W / 2, H / 2, W, H, 0x7a3b66, 0.25).setDepth(d).setInteractive();
    const her = face && sc.add.image(W / 2, cy - 250, face).setDepth(d).setOrigin(0.5, 0.58);
    if (her) { her.setScale(270 / her.height); sc.tweens.add({ targets: her, y: { from: cy - 90, to: cy - 318 }, duration: 380, delay: 120, ease: 'Back.easeOut' }); }
    const food = dish?.active && this.serve(dish, cy - 250 + h, d);
    const card = sc.add.graphics().setDepth(d).fillStyle(0xfff7fb, 0.98).fillRoundedRect(70, cy - 250, W - 140, h, 42)
      .lineStyle(6, 0xe6c8ff, 1).strokeRoundedRect(70, cy - 250, W - 140, h, 42);
    const rib = sc.add.image(W / 2, cy - 250, `ui/award_ribbon_${ribbon}`).setDepth(d);
    rib.setScale(470 / rib.width);
    const parts = [veil, ...(her ? [her] : []), ...(food ? [food] : []), card, rib];
    if (ribbon === 'blank') parts.push(text(sc, W / 2, cy - 256, title, 30, { strokeThickness: 0 }).setDepth(d));
    const st = sc.add.image(W / 2, cy - 66, `ui/award_stars_${stars}`).setDepth(d).setScale(0.2);
    sc.tweens.add({ targets: st, scale: 420 / st.width, duration: 420, delay: 150, ease: 'Back.easeOut' });
    parts.push(st, text(sc, W / 2, cy + 42, pick(RESULT_WORDS[tier]), 44).setDepth(d));
    lines.forEach((l, i) => parts.push(text(sc, W / 2, cy + 100 + i * 40, l, 29, { strokeThickness: 0 }).setDepth(d)));
    const btn = sc.add.graphics().setDepth(d).fillStyle(0xd9789f, 1).fillRoundedRect(W / 2 - 130, by - 38, 260, 76, 38);
    const bt = text(sc, W / 2, by, 'Done ✨', 34, { color: '#ffffff', strokeThickness: 0 }).setDepth(d);
    const hit = this.doneButton = sc.add.zone(W / 2, by, 260, 76).setDepth(d + 1).setInteractive();
    parts.push(btn, bt, hit);
    hit.once('pointerup', () => { bus.emit('tap'); parts.forEach((o) => o.destroy()); onDone?.(); });
    this.confetti(W / 2, cy - 200);
    return parts;
  }

  /** The dish goes from the counter to the free place under the card. */
  serve(dish, top, d) {
    const sc = this.scene, m = dish.getWorldTransformMatrix(), o = sc.add.image(m.tx, m.ty, dish.texture.key).setScale(dish.scale).setDepth(d), room = sc.scale.height - top - 24, k = Math.min(dish.scale, room / o.height);
    dish.setVisible(false);
    sc.tweens.add({ targets: o, y: top + 6 + (room - 6) / 2, scale: k, duration: 380, ease: 'Back.easeOut' });
    return o;
  }

  confetti(x, y) {
    const sc = this.scene;
    if (!sc.anims.exists('mg-confetti')) sc.anims.create({ key: 'mg-confetti', frames: sc.anims.generateFrameNumbers('fx/confetti'), frameRate: 14, hideOnComplete: true });
    for (const dx of [-160, 0, 160]) {
      const s = sc.add.sprite(x + dx, y + Math.abs(dx) * 0.3, 'fx/confetti').setScale(2.4).setDepth(this.depth + 30);
      s.play('mg-confetti');
      s.once('animationcomplete', () => s.destroy());
    }
  }
}
