// Minigame feedback kit: Daddy's praise as big pop-up WORDS (no bubble border, random line from data/praise.js,
// tier colours), combo number, Ready/Go words, tap ripple, sparkle trail behind the finger, star burst,
// little notes ("Too fast!") and the results banner with stars, ribbon and rewards.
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

  /** Keep a popup inside the screen. */
  clamp(at, halfW = 170, top = 130) {
    const W = this.scene.scale.width;
    return { x: Phaser.Math.Clamp(at.x, halfW + 10, W - halfW - 10), y: Math.max(top, at.y) };
  }

  /** Praise for a hit: a random line from data/praise.js as a big pop-up word, no bubble. */
  praise(tier, at, line = null) {
    const sc = this.scene, p = this.clamp(at, 150);
    this.last?.active && sc.tweens.add({ targets: this.last, alpha: 0, duration: 120, onComplete: (_, [o]) => o.destroy() });
    const t = popText(sc, p.x, p.y, line || pick(PRAISE[tier]), tier === 'perfect' ? 58 : 50, TIER_COLOUR[tier]);
    t.setScale(Math.min(1, 300 / t.width)).setDepth(this.depth + 5);
    const s = t.scale;
    t.setScale(s * 0.3).setAngle(Phaser.Math.Between(-6, 6));
    this.last = t;
    sc.tweens.add({ targets: t, scale: s, duration: 260, ease: 'Back.easeOut' });
    sc.tweens.add({ targets: t, y: p.y - 70, alpha: 0, delay: 600, duration: 600, ease: 'Sine.easeIn', onComplete: () => t.destroy() });
  }

  /** Combo badge (x2, x3 …) in the top corner of the play area; grows a little with the combo. */
  combo(n, at) {
    const sc = this.scene;
    if (n < RATING.comboFrom) { this.badge?.setVisible(false); return; }
    if (!this.badge) this.badge = popText(sc, at.x, at.y, '', 44, TIER_COLOUR.perfect).setDepth(this.depth + 4);
    this.badge.setText(`x${n}`);
    const s = Math.min(1.35, 0.9 + n * 0.06);
    this.badge.setVisible(true).setScale(s * 1.3);
    sc.tweens.add({ targets: this.badge, scale: s, duration: 220, ease: 'Back.easeOut' });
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

  /** A small floating word, e.g. "Too fast!". */
  note(str, at) {
    const now = this.scene.time.now;
    if (now - (this.noteAt || 0) < 700) return;
    this.noteAt = now;
    const t = text(this.scene, at.x, at.y, str, 30).setDepth(this.depth + 4);
    this.scene.tweens.add({ targets: t, y: at.y - 50, alpha: 0, duration: 900, ease: 'Sine.easeOut', onComplete: () => t.destroy() });
  }

  /** "Ready?" then "Go!" as pop-up words, then onGo(). */
  readyGo(at, onGo) {
    const sc = this.scene;
    const show = (str, colour, delay, done) => {
      const t = popText(sc, at.x, at.y, str, 72, colour).setDepth(this.depth + 6).setScale(0.2).setAlpha(0);
      sc.tweens.add({ targets: t, scale: 1, alpha: 1, duration: 240, delay, ease: 'Back.easeOut' });
      sc.tweens.add({ targets: t, alpha: 0, scale: 0.9, delay: delay + 520, duration: 160, onComplete: () => { t.destroy(); done?.(); } });
    };
    show('Ready?', TIER_COLOUR.good, 0);
    show('Go!', TIER_COLOUR.perfect, 680, onGo);
  }

  /** Results banner: ribbon, 1–3 stars, a result word, reward lines and a Done button. */
  results({ stars, tier, title, ribbon = 'blank', lines = [], onDone }) {
    const sc = this.scene, W = sc.scale.width, H = sc.scale.height, d = this.depth + 20;
    const cy = H * 0.46;
    const veil = sc.add.rectangle(W / 2, H / 2, W, H, 0x7a3b66, 0.25).setDepth(d).setInteractive();
    const card = sc.add.graphics().setDepth(d).fillStyle(0xfff7fb, 0.98).fillRoundedRect(70, cy - 250, W - 140, 540, 42)
      .lineStyle(6, 0xe6c8ff, 1).strokeRoundedRect(70, cy - 250, W - 140, 540, 42);
    const rib = sc.add.image(W / 2, cy - 250, `ui/award_ribbon_${ribbon}`).setDepth(d);
    rib.setScale(470 / rib.width);
    const parts = [veil, card, rib];
    if (ribbon === 'blank') parts.push(text(sc, W / 2, cy - 256, title, 30, { strokeThickness: 0 }).setDepth(d));
    const st = sc.add.image(W / 2, cy - 66, `ui/award_stars_${stars}`).setDepth(d).setScale(0.2);
    sc.tweens.add({ targets: st, scale: 420 / st.width, duration: 420, delay: 150, ease: 'Back.easeOut' });
    parts.push(st, text(sc, W / 2, cy + 42, pick(RESULT_WORDS[tier]), 44).setDepth(d));
    lines.forEach((l, i) => parts.push(text(sc, W / 2, cy + 100 + i * 40, l, 29, { strokeThickness: 0 }).setDepth(d)));
    const by = cy + 228;
    const btn = sc.add.graphics().setDepth(d).fillStyle(0xd9789f, 1).fillRoundedRect(W / 2 - 130, by - 38, 260, 76, 38);
    const bt = text(sc, W / 2, by, 'Done ✨', 34, { color: '#ffffff', strokeThickness: 0 }).setDepth(d);
    const hit = sc.add.zone(W / 2, by, 260, 76).setDepth(d + 1).setInteractive();
    parts.push(btn, bt, hit);
    hit.once('pointerup', () => { parts.forEach((o) => o.destroy()); onDone?.(); });
    this.confetti(W / 2, cy - 200);
    return parts;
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
